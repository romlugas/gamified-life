#!/bin/sh
# Container start: check /data, apply migrations, seed, start the server.
set -eu

DATA_DIR=/data
if [ ! -d "$DATA_DIR" ] || ! touch "$DATA_DIR/.write-test" 2>/dev/null; then
  echo "ERROR: $DATA_DIR is not writable by uid $(id -u) gid $(id -g)." >&2
  echo "Fix the permissions of the host ./data folder, or set 'user: \"UID:GID\"' in docker-compose.yml to its owner." >&2
  exit 1
fi
rm -f "$DATA_DIR/.write-test"

# Existing database files may belong to another uid (folder writable, files not).
for f in "$DATA_DIR"/*.db "$DATA_DIR"/*.db-wal "$DATA_DIR"/*.db-shm "$DATA_DIR"/*.db-journal; do
  [ -e "$f" ] || continue
  if [ ! -w "$f" ]; then
    owner=$(stat -c '%u:%g' "$f" 2>/dev/null || echo unknown)
    echo "ERROR: database file $f is owned by $owner and is not writable by the current user $(id -u):$(id -g)." >&2
    echo "Fix: set 'user: \"$owner\"' in docker-compose.yml, or run 'chown -R $(id -u):$(id -g) ./data' on the host." >&2
    exit 1
  fi
done

echo "Applying database migrations..."
(cd /opt/prisma && node node_modules/prisma/build/index.js migrate deploy --config prisma.config.mjs)

echo "Seeding..."
node /app/apps/web/prisma/dist/seed.mjs

echo "Starting Gamified Life on port ${PORT:-3000}"
exec node /app/apps/web/server.js
