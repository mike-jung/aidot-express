# Upgrade the Public edition

Back up the database, `.env` and your `workspace` before upgrading. Stop the
supervisor, desktop app or Windows service that uses those files. Keep the source
and database backup together so a rollback can restore a compatible pair.

The [Public 1.57.2 desktop release](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.2) uses a separate installer. For the [Public 1.57.11 server ZIP](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.11), follow the [server guide](SERVER_INSTALL.md).

1. For the 1.57.11 source, use a fresh clone. Preserve local work as reviewed patches and reapply only the changes you need. Merging a branch from before the history cleanup can restore removed files.
2. Reconnect your local configuration and workspace. Keep them outside the
   framework source replacement. Review `.env.example` for new settings.
3. Install the root and `admin-client` dependencies with `npm ci` in each folder.
4. Start the application with `npm start`. This builds the Public runtime console
   into `admin-client/dist` and applies pending database migrations.
5. Confirm successful migration, login, role permissions, console access and one
   representative application transaction before allowing normal traffic.

## Upgrading from versions before 1.43.0

Authentication migrations add account versions and refresh issuance versions:
`009_user_token_version` for application accounts and `014_admin_token_version`
for console accounts. MariaDB and SQLite variants are provided. Start one instance
first and confirm those migrations complete before starting additional instances.
Do not mix old and new authentication implementations against the same database.

Use an empty `CORS_ORIGIN` for the same-origin console, or list exact trusted frontend origins.
Legacy `*` entries now produce a warning and grant no additional access. Reflective settings remain invalid. Review cookie security and
proxy trust in [Security operations](SECURITY_OPERATIONS.md).
Initial-password accounts must change their password before using protected APIs.
Password and account changes invalidate earlier sessions; verify login and refresh.

Uploaded documents are served as attachments with an isolated CSP. Do not use the
upload directory to host executable application pages. Check unusually deeply
nested request schemas against the configured input limits.

## Rollback

Stop the new application, restore the backed-up source/database pair and local
configuration, then restart. Replacing source alone does not reverse migrations or
restore previous account versions. Reconcile data written after the backup.
