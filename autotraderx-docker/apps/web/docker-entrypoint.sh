#!/bin/sh
# ═══════════════════════════════════════════════════════════════
# AutoTradeX Web — dev entrypoint
# Re-runs `npm install` automatically when package.json changes.
# Solves the classic "named volume keeps old node_modules" issue
# in docker-compose dev mode.
# ═══════════════════════════════════════════════════════════════
set -e
cd /app

HASH_FILE="/app/node_modules/.pkg-hash"
NEW_HASH=$(sha1sum package.json | awk '{print $1}')
OLD_HASH=$(cat "$HASH_FILE" 2>/dev/null || echo "")

if [ ! -d /app/node_modules/next ] || [ ! -d /app/node_modules/react-hot-toast ] || [ "$NEW_HASH" != "$OLD_HASH" ]; then
  echo "▶ package.json changed (or first run) → running npm install..."
  npm install --no-audit --no-fund
  echo "$NEW_HASH" > "$HASH_FILE"
  echo "✅ Dependencies installed"
else
  echo "✓ node_modules in sync with package.json"
fi

# Always restore +x on local bin shims (named-volume safety net)
if [ -d /app/node_modules/.bin ]; then
  chmod -R +x /app/node_modules/.bin 2>/dev/null || true
fi

exec npm run dev
