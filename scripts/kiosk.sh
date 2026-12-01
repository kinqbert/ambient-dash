#!/usr/bin/env bash
# The whole kiosk: production server with auto-update (scripts/supervise.sh), the Mac kept awake,
# and Chrome full screen on the dashboard.
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${PORT:-$(grep -E '^PORT=' .env 2>/dev/null | cut -d= -f2 || true)}"
PORT="${PORT:-4000}"
URL="http://localhost:$PORT"

./scripts/supervise.sh &
SUPERVISOR_PID=$!
trap 'kill -TERM $SUPERVISOR_PID 2>/dev/null || true' EXIT

until curl -sf "$URL/api/health" >/dev/null; do
  kill -0 "$SUPERVISOR_PID" 2>/dev/null || { echo "server failed to start" >&2; exit 1; }
  sleep 0.5
done

# Keep display + system awake for as long as the supervisor runs.
caffeinate -dimsu -w "$SUPERVISOR_PID" &

# Separate Chrome profile so kiosk mode doesn't hijack your normal Chrome windows.
open -na "Google Chrome" --args \
  --kiosk --app="$URL" \
  --user-data-dir="$HOME/.ambient-dash-chrome" \
  --noerrdialogs --disable-session-crashed-bubble --disable-infobars

wait "$SUPERVISOR_PID"
