# Backup and recovery

Proposed targets for owner approval are a 24-hour recovery point and an 8-hour recovery time. Confirm them against actual data volume and business needs.

1. Schedule a daily PostgreSQL custom-format dump using a dedicated read-only backup account. The database includes CMS images. Keep application configuration and secret recovery material in separate protected stores. Never upload the working .env to a plain backup bucket.
2. Run scripts/backup-postgres.sh on the backup host with PostgreSQL tools and age installed. Supply PG connection parameters using its protected environment or a permission-restricted pgpass file, BACKUP_DIRECTORY and the public AGE_RECIPIENT. Set the approved backup retention and failure notifications in your scheduler or storage platform. Keep production credentials and the decryption key separate.
3. Keep the encrypted output and checksum in restricted, separate storage. Verify checksums after copying. On a scheduled exercise, decrypt into a protected temporary location and run pg_restore --list, then restore into a fresh isolated database and check schema, row counts, media and sign-in using synthetic or approved restricted fixtures.
4. During recovery, keep the restored environment isolated. Rotate secrets if there was compromise. Reapply approved erasure and restriction decisions made after the snapshot, using the protected request log and incident records. Confirm retention and legal holds before reopening access. Expire deleted records from backups under the agreed schedule. Restrict backups to restoration use.
5. For migration problems, prefer a forward corrective migration. Restore a backup into a fresh database and validate it before switching configuration. Restoring an older snapshot over the live instance can lose newer writes.

This project provides the backup command. The storage configuration, restore drill and alert delivery require verification in the deployment environment.
