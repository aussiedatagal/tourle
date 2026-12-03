#!/usr/bin/env bash
# Unlocks every sealed puzzle whose date has arrived into public/puzzles, so
# the build publishes it. Dates use the earliest time zone (TZ is set by the
# workflow), and the game itself only shows a puzzle once the player's own
# date reaches it.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -z "${PUZZLE_KEY:-}" ]]; then
  echo "No PUZZLE_KEY, sealed puzzles stay locked"
  exit 0
fi

today=$(date +%Y-%m-%d)
released=0
for sealed in sealed/*/*/*.json.enc; do
  [[ -e "$sealed" ]] || continue
  rel=${sealed#sealed/}                      # 2026/12/05_easy.json.enc
  day="${rel:0:4}-${rel:5:2}-${rel:8:2}"
  [[ "$day" > "$today" ]] && continue
  out="public/puzzles/${rel%.enc}"
  mkdir -p "$(dirname "$out")"
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:PUZZLE_KEY -in "$sealed" -out "$out"
  released=$((released + 1))
done
echo "Released $released sealed puzzle files up to $today"
