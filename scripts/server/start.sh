#!/usr/bin/env bash
set -euo pipefail
bundle="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
exec "$bundle/runtime/node" "$bundle/app/scripts/server/run.mjs" "$@"
