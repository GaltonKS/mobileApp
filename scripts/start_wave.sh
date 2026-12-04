#!/usr/bin/env bash
# Start every open task in a wave by adding the agent:go label.
# Each label kicks off one Claude agent via .github/workflows/claude.yml.
#
# Usage:
#   ./scripts/start_wave.sh 1            # start all open wave-1 tasks
#   ./scripts/start_wave.sh 1 --dry-run  # just list them
#
# Tip: merge the previous wave first. Agents branch from main.

set -euo pipefail

WAVE="${1:-}"
DRY_RUN="${2:-}"

if [[ -z "$WAVE" ]]; then
  echo "Usage: $0 <wave number> [--dry-run]" >&2
  exit 1
fi

ISSUES=$(gh issue list --label "agent-task" --label "wave-${WAVE}" --state open \
  --limit 100 --json number,title,labels \
  --jq '.[] | select([.labels[].name] | index("agent:go") | not) | "\(.number)\t\(.title)"')

if [[ -z "$ISSUES" ]]; then
  echo "No open wave-${WAVE} tasks without agent:go. Nothing to start."
  exit 0
fi

COUNT=$(printf '%s\n' "$ISSUES" | wc -l | tr -d ' ')
echo "Wave ${WAVE}: ${COUNT} task(s)"
printf '%s\n' "$ISSUES" | sed 's/^/  #/'

if [[ "$DRY_RUN" == "--dry-run" ]]; then
  exit 0
fi

if (( COUNT > 5 )); then
  read -r -p "That's ${COUNT} agents at once. Continue? [y/N] " ok
  [[ "$ok" =~ ^[Yy]$ ]] || exit 0
fi

printf '%s\n' "$ISSUES" | cut -f1 | while read -r num; do
  gh issue edit "$num" --add-label "agent:go" >/dev/null
  echo "started #${num}"
done

echo "Watch progress in the Actions tab or on your project board."
