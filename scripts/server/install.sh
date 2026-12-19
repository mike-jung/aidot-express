#!/usr/bin/env bash
set -euo pipefail
bundle="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
data_dir="${1:?Usage: sudo bash service/install.sh /var/lib/aidot-express-server-public}"
node="$bundle/runtime/node"
[[ $EUID -eq 0 ]] || { echo 'Run as root.' >&2; exit 1; }
[[ "$bundle" =~ ^/opt/aidot-express-server-[A-Za-z0-9._/-]+$ ]] || { echo 'Extract the release under /opt/aidot-express-server-<version>-<edition>-linux-x64.' >&2; exit 1; }
[[ "$data_dir" =~ ^/var/lib/aidot-express-server-[A-Za-z0-9._/-]+$ ]] || { echo 'Use a dedicated /var/lib/aidot-express-server-* data directory.' >&2; exit 1; }
python3 "$bundle/service/verify.py" "$bundle"
edition="$("$node" -p 'JSON.parse(require("node:fs").readFileSync(process.argv[1])).edition' "$bundle/SERVER_MANIFEST.json")"
[[ "$edition" == public || "$edition" == full ]] || exit 1
id="aidot-express-server-$edition"
unit="/etc/systemd/system/$id.service"
[[ ! -e "$unit" && ! -L "$unit" ]] || { echo 'A service already exists. Back up the database and use the documented manual upgrade procedure.' >&2; exit 1; }
[[ "$(realpath -m -- "$data_dir")" == "$data_dir" ]] || { echo 'Use a canonical data path without links or traversal.' >&2; exit 1; }
[[ -z "$(find "$bundle" -type l -print -quit)" ]] || { echo 'Linked files are not supported in installed server trees.' >&2; exit 1; }
if [[ -d "$data_dir" && -n "$(find "$data_dir" -type l -print -quit)" ]]; then
  echo 'Linked data files are not supported in installed server trees.' >&2
  exit 1
fi
# Prepare online dependencies before the application becomes root-owned and
# read-only to the unprivileged service account. Existing settings are retained.
db_args=()
if [[ $# -gt 1 ]]; then
  [[ $# -eq 3 && $2 == --db-config ]] || { echo 'Use install.sh DATA_DIR [--db-config FILE]' >&2; exit 1; }
  db_args=(--db-config "$3")
fi
"$node" "$bundle/app/scripts/server/run.mjs" --data-dir "$data_dir" --prepare-only "${db_args[@]}"
[[ -z "$(find "$data_dir" -type l -print -quit)" ]] || { echo 'Linked data files are not supported in installed server trees.' >&2; exit 1; }
getent passwd "$id" >/dev/null || useradd --system --user-group --home-dir "$data_dir" --shell /usr/sbin/nologin "$id"
chown -R root:root "$bundle"
chmod -R go-w "$bundle"
# An archive extracted with umask 077 is root-only. Give the service just
# enough read/traverse access, including the release mode in the manifest.
chgrp "$id" "$bundle" "$bundle/SERVER_MANIFEST.json"
chmod g+rx "$bundle"
chmod g+r "$bundle/SERVER_MANIFEST.json"
chgrp -R "$id" "$bundle/app" "$bundle/runtime"
chmod -R g+rX "$bundle/app" "$bundle/runtime"
chown -R "$id:$id" "$data_dir"
chmod 700 "$data_dir"
runuser -u "$id" -- "$node" "$bundle/app/scripts/server/config.mjs" --data-dir "$data_dir" --check
# Only roll back a unit created by this invocation, never an existing unit.
set -o noclobber
cat > "$unit" <<EOF
[Unit]
Description=Aidot Express HTTPS server ($edition)
After=network-online.target docker.service
Wants=network-online.target
[Service]
Type=simple
User=$id
Group=$id
WorkingDirectory=$bundle/app
ExecStart=$node $bundle/app/scripts/server/run.mjs --data-dir $data_dir
Restart=on-failure
RestartSec=10
TimeoutStopSec=30
KillMode=mixed
UMask=0077
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$data_dir
[Install]
WantedBy=multi-user.target
EOF
set +o noclobber
rollback_service() {
  echo "$1 failed. Configuration and data are preserved." >&2
  # enable --now can create boot links before the start job fails.
  if [[ "$2" == disable ]] && ! systemctl disable --now "$id"; then
    echo "Could not disable and stop $id. Check its status and run sudo bash service/uninstall.sh $edition before retrying." >&2
    exit 1
  fi
  if ! rm -- "$unit" || ! systemctl daemon-reload; then
    echo "Service cleanup failed. Check $unit and reload systemd before retrying." >&2
    exit 1
  fi
  echo 'Service registration rolled back. Fix the error and retry with the same data directory without --db-config.' >&2
  exit 1
}
systemctl daemon-reload || rollback_service 'Loading the service' reload
systemctl enable --now "$id" || rollback_service 'Enabling or starting the service' disable
runuser -u "$id" -- "$node" "$bundle/app/scripts/server/health.mjs" --data-dir "$data_dir" --wait 60 || rollback_service 'Readiness' disable
echo "Service ready: $id"
