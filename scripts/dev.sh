#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Backend
if [[ ! -d "$ROOT/backend/.venv" ]]; then
  python3 -m venv "$ROOT/backend/.venv"
  "$ROOT/backend/.venv/bin/pip" install -r "$ROOT/backend/requirements.txt"
fi

"$ROOT/backend/.venv/bin/uvicorn" app.main:app --host 127.0.0.1 --port 8000 --app-dir "$ROOT/backend" &
BACK_PID=$!

cleanup() { kill $BACK_PID 2>/dev/null || true; }
trap cleanup EXIT

# Frontend
cd "$ROOT/frontend"
if [[ ! -d node_modules ]]; then
  npm install
fi

echo "Backend http://127.0.0.1:8000  |  Frontend http://127.0.0.1:3000"
npm run dev -- --hostname 127.0.0.1 --port 3000
