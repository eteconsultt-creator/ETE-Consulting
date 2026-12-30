#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${BACKUP_DIRECTORY:?Set BACKUP_DIRECTORY}"
: "${AGE_RECIPIENT:?Set AGE_RECIPIENT}"
mkdir -p -- "$BACKUP_DIRECTORY"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
temporary="$(mktemp "$BACKUP_DIRECTORY/.taran-$stamp.XXXXXX")"
trap 'rm -f -- "$temporary"' EXIT
destination="$BACKUP_DIRECTORY/taran-$stamp.dump.age"
test ! -e "$destination"
pg_dump --format=custom --no-owner --no-acl | age --encrypt --recipient "$AGE_RECIPIENT" > "$temporary"
test -s "$temporary"
ln -- "$temporary" "$destination"
(cd "$BACKUP_DIRECTORY" && sha256sum -- "$(basename "$destination")" > "$(basename "$destination").sha256")

