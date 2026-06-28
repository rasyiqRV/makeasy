#!/usr/bin/env bash
# Menjalankan backend (FastAPI) dan frontend (Vite) sekaligus.
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "▶ Menjalankan backend di http://localhost:8000"
( cd "$ROOT/backend" && ./venv/bin/uvicorn main:app --port 8000 ) &
BACKEND_PID=$!

echo "▶ Menjalankan frontend di http://localhost:5173"
( cd "$ROOT/frontend" && npm run dev ) &
FRONTEND_PID=$!

trap "echo 'Menghentikan...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT INT TERM
wait
