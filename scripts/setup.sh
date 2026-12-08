#!/usr/bin/env sh
set -eu

if [ -f .env ]; then
  echo ".env sudah tersedia; tidak akan ditimpa."
  exit 0
fi

database_password=$(openssl rand -hex 24)
session_secret=$(openssl rand -hex 32)
super_admin_password=$(openssl rand -base64 18 | tr -d '/+=' | head -c 18)

cat > .env <<EOF
DATABASE_PASSWORD=${database_password}
DATABASE_URL=postgresql://si_kpp:${database_password}@db:5432/si_kpp
APP_PORT=3000
SESSION_SECRET=${session_secret}
SUPER_ADMIN_ACCOUNT_ID=ADMIN001
SUPER_ADMIN_PASSWORD=${super_admin_password}
EOF

echo ".env berhasil dibuat."
