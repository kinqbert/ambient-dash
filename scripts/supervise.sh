#!/usr/bin/env bash
# Production runner: keeps the server running and deploys new commits from GitHub on its own.
#
# Every UPDATE_INTERVAL seconds it fetches origin. When the branch has moved (fast-forward only), it pulls,
# reinstalls dependencies if the lockfile changed, typechecks, tests and builds, then restarts the server.
# The open kiosk page notices the new build on reconnect and reloads itself.
# If any step fails, it rolls back to the commit that was running and skips that commit until a newer one lands.
#
# Written for the macOS system bash (3.2), so no `wait -n`, no associative arrays.
set -uo pipefail
cd "$(dirname "$0")/.."

INTERVAL="${UPDATE_INTERVAL:-300}"                            # seconds between GitHub checks (default 5 min)
BRANCH="${UPDATE_BRANCH:-$(git rev-parse --abbrev-ref HEAD)}"  # branch to follow
HEALTH_EVERY=15                                               # seconds between "is the server alive" checks

SERVER_PID=""
BAD_COMMIT=""

log() { printf '%s [supervise] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }

start_server() {
  # One node process (no npm/tsx wrapper), so stopping it is a single, reliable signal.
  NODE_ENV=production node --import tsx server/src/index.ts &
  SERVER_PID=$!
  log "server started (pid $SERVER_PID)"
}

stop_server() {
  [ -n "$SERVER_PID" ] || return 0
  kill -TERM "$SERVER_PID" 2>/dev/null || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    kill -0 "$SERVER_PID" 2>/dev/null || break
    sleep 1
  done
  kill -KILL "$SERVER_PID" 2>/dev/null || true
  wait "$SERVER_PID" 2>/dev/null || true
  SERVER_PID=""
}

# Builds into web/dist-next and swaps it in only when the build succeeded, so a failed build never
# leaves the running server without a frontend.
build_frontend() {
  rm -rf web/dist-next
  npm run build -w web -- --outDir dist-next --emptyOutDir || return 1
  rm -rf web/dist.old
  [ -d web/dist ] && mv web/dist web/dist.old
  mv web/dist-next web/dist
  rm -rf web/dist.old
}

lockfile_rev() { git rev-parse "$1:package-lock.json" 2>/dev/null || echo none; }

check_for_update() {
  if ! git fetch --quiet origin "$BRANCH"; then
    log "git fetch failed (offline?); will retry"
    return
  fi

  local from to
  from=$(git rev-parse HEAD)
  to=$(git rev-parse "origin/$BRANCH")
  [ "$from" = "$to" ] && return
  [ "$to" = "$BAD_COMMIT" ] && return

  if ! git merge-base --is-ancestor HEAD "origin/$BRANCH"; then
    log "local $BRANCH has commits origin doesn't; not auto-updating"
    return
  fi
  if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
    log "working tree has local edits; not auto-updating"
    return
  fi

  log "update ${from:0:7} -> ${to:0:7}"
  local lock_before
  lock_before=$(lockfile_rev HEAD)
  git merge --ff-only --quiet "origin/$BRANCH" || { log "fast-forward failed"; return; }

  local lock_changed=0
  [ "$lock_before" != "$(lockfile_rev HEAD)" ] && lock_changed=1

  if { [ "$lock_changed" = 0 ] || npm ci --no-audit --no-fund; } &&
    npm run typecheck &&
    npm test &&
    build_frontend; then
    stop_server
    start_server
    log "deployed ${to:0:7}"
  else
    log "update ${to:0:7} failed; rolling back to ${from:0:7} and skipping it"
    BAD_COMMIT="$to"
    git reset --hard --quiet "$from"
    [ "$lock_changed" = 1 ] && npm ci --no-audit --no-fund
  fi
}

shutdown() {
  log "stopping"
  stop_server
  exit 0
}
trap shutdown INT TERM

log "following origin/$BRANCH every ${INTERVAL}s"
build_frontend || { log "initial build failed"; exit 1; }
start_server

last_check=$(date +%s)
while true; do
  # Backgrounded sleep + wait, so Ctrl-C / SIGTERM is handled immediately rather than after the sleep.
  sleep "$HEALTH_EVERY" &
  wait $!

  if ! kill -0 "$SERVER_PID" 2>/dev/null; then
    log "server exited; restarting"
    start_server
  fi

  now=$(date +%s)
  if [ $((now - last_check)) -ge "$INTERVAL" ]; then
    last_check=$now
    check_for_update
  fi
done
