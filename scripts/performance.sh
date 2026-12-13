#!/usr/bin/env bash
set -euo pipefail
report=$(mktemp -d)
serve -l tcp://127.0.0.1:4191 dist >"$report/server.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
echo "Lighthouse results in $report"
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:4191/ >/dev/null
kill -0 "$server"
for route in home playground; do
  path=/
  if [[ $route == playground ]]; then path=/playground/; fi
  lighthouse "http://127.0.0.1:4191$path" --chrome-flags="--headless ${EXTRA_CHROME_FLAGS:-}" --quiet --output=json --output-path="$report/$route.json"
done
node scripts/check-performance.mjs "$report"
