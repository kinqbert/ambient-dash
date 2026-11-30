#!/usr/bin/env bash
# Builds the frontend, starts the server, keeps the Mac awake, opens Chrome full screen.
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${PORT:-$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2 || true)}"
PORT="${PORT:-4000}"
URL="http://localhost:$PORT"

# Always rebuild (a few seconds) so a `git pull` never leaves the kiosk serving a stale frontend.
npm run build

npm start &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null || true' EXIT

until curl -sf "$URL/api/health" >/dev/null; do sleep 0.5; done

# Keep display + system awake for as long as the server runs.
caffeinate -dimsu -w "$SERVER_PID" &

# Separate Chrome profile so kiosk mode doesn't hijack your normal Chrome windows.
open -na "Google Chrome" --args \
  --kiosk --app="$URL" \
  --user-data-dir="$HOME/.ambient-dash-chrome" \
  --noerrdialogs --disable-session-crashed-bubble --disable-infobars

wait "$SERVER_PID"
