#!/usr/bin/env bash
# Sends the branches of the documented Figma files to the review page, which
# offers them for a comparison. The page has no Figma access of its own.
# Usage: FIGMA_TOKEN=... REVIEW_PUBLISH_TOKEN=... review/branches.sh <review page> [config]
set -euo pipefail

origin="${1:?Usage: review/branches.sh <review page> [config]}"
config="${2:-components.config.json}"
: "${FIGMA_TOKEN:?FIGMA_TOKEN is required}"
: "${REVIEW_PUBLISH_TOKEN:?REVIEW_PUBLISH_TOKEN is required}"

branches='[]'
while IFS=$'\t' read -r source key name documents; do
  file=$(curl -sS --fail-with-body --retry 3 --retry-all-errors \
    -H "X-Figma-Token: $FIGMA_TOKEN" \
    "https://api.figma.com/v1/files/$key?branch_data=true&depth=1")
  # The number of documented pages lets the page estimate how long a comparison takes
  branches=$(jq -c --arg source "$source" --arg file "$name" --argjson documents "$documents" --argjson all "$branches" \
    '$all + [(.branches // [])[] | {key, source: $source, fileName: $file, name, lastModified: .last_modified, documents: $documents}]' \
    <<<"$file")
done < <(jq -r '.documents as $documents | .sources[]
  | [.id, .fileKey, .name, (.id as $id | $documents | map(select(.source == $id)) | length)] | @tsv' "$config")

echo "Figma branches: $(jq 'length' <<<"$branches")"
jq -c '{branches: .}' <<<"$branches" |
  curl -sS --fail-with-body -X POST \
    -H "Authorization: Bearer $REVIEW_PUBLISH_TOKEN" \
    -H 'Content-Type: application/json' \
    --data-binary @- "$origin/api/branch-jobs/branches"
echo
