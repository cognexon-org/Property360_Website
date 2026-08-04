#!/usr/bin/env sh
set -eu
PORT="${1:-8080}"
echo "Opening KalpAI static demo at http://localhost:${PORT}"
python3 -m http.server "$PORT" --directory dist
