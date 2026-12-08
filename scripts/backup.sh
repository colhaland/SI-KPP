#!/usr/bin/env sh
set -eu

: "${BACKUP_DIR:=./backups}"
mkdir -p "$BACKUP_DIR"
timestamp=$(date +"%Y%m%d-%H%M%S")

docker compose -f docker/compose.yaml exec -T db \
  pg_dump -U si_kpp -d si_kpp -Fc > "$BACKUP_DIR/si-kpp-$timestamp.dump"

echo "Backup tersimpan di $BACKUP_DIR/si-kpp-$timestamp.dump"
