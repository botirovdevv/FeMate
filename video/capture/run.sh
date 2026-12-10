#!/usr/bin/env bash
# Records the real app for the video: a throwaway Postgres + the backend (mock LLM, demo seed, Uzbek replies),
# the app's web export pointed at it, then capture/record.mjs → public/app/*.mp4. Needs Homebrew postgres.
set -euo pipefail
VIDEO="$(cd "$(dirname "$0")/.." && pwd)"
ROOT="$(dirname "$VIDEO")"
TMP="$(mktemp -d)"
API_PORT=3055 WEB_PORT=4173 PG_PORT=5455
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
cleanup() { kill "${API_PID:-}" "${WEB_PID:-}" 2>/dev/null || true; lsof -t -i :$API_PORT -i :$WEB_PORT | xargs kill 2>/dev/null || true; pg_ctl -D "$TMP/pg" stop -m fast >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
if lsof -t -i :$API_PORT -i :$WEB_PORT >/dev/null; then echo "port $API_PORT or $WEB_PORT is busy" >&2; exit 1; fi

initdb -D "$TMP/pg" -U femate --auth=trust --locale=en_US.UTF-8 >/dev/null
pg_ctl -D "$TMP/pg" -o "-p $PG_PORT -k $TMP" -l "$TMP/pg.log" start >/dev/null
sleep 1
createdb -h localhost -p $PG_PORT -U femate femate

(cd "$ROOT/backend" && PORT=$API_PORT JWT_SECRET=devfest-video-local-only-0123456789abcdef \
  DATABASE_URL=postgres://femate@localhost:$PG_PORT/femate CORS_ORIGIN='*' SEED_DEMO=true LLM_PROVIDER=mock \
  npx tsx src/index.ts >"$TMP/api.log" 2>&1) & API_PID=$!

(cd "$ROOT/frontend/apps/mobile" && EXPO_PUBLIC_API_URL=http://localhost:$API_PORT/api/v1 \
  npx expo export -p web --clear --output-dir "$TMP/web" >/dev/null)
node "$VIDEO/capture/serve.mjs" "$TMP/web" $WEB_PORT >/dev/null & WEB_PID=$!

until curl -sf localhost:$API_PORT/api/v1/health >/dev/null; do sleep 1; done
node "$VIDEO/capture/record.mjs" "http://localhost:$WEB_PORT/" "$VIDEO/public/app" || { tail -5 "$TMP/api.log"; exit 1; }
