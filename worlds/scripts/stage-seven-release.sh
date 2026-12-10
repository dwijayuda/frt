#!/usr/bin/env bash
set -euo pipefail

source_sha=873e761ff70596f0a240d3953fca7b16d763f082
main_base=ea15ff16bb861f5271db3c8dcaf9157f335ca22b
evidence_run=48637936539
artifact_id=16451709107
digest=c9fef800268b38f7a4eaeda361ec620e6a64b247a2d4ea16b28d3c852d0075a3
archive="$RUNNER_TEMP/stage7.zip"

git fetch --no-tags origin refs/heads/main:refs/remotes/origin/main
test "$(git rev-parse origin/main)" = "$main_base"
git merge-base --is-ancestor "$source_sha" origin/main

repo="repos/$GITHUB_REPOSITORY/actions"
for run in 48637936764 48637948928; do
  gh api "$repo/runs/$run" |
    jq -e --arg sha "$source_sha" '.head_sha==$sha and .conclusion=="success" and .name=="FRT verification"' >/dev/null
done
gh api "$repo/runs/$evidence_run" |
  jq -e --arg sha "$source_sha" '.head_sha==$sha and .conclusion=="success" and .name=="Worlds Stage 7 evidence"' >/dev/null
gh api "$repo/artifacts/$artifact_id" |
  jq -e --arg run "$evidence_run" --arg digest "$digest" \
    '.name=="frt-worlds-stage7-review" and (.expired|not) and (.workflow_run.id|tostring)==$run and .digest==("sha256:"+$digest)' >/dev/null
gh api "$repo/artifacts/$artifact_id/zip" > "$archive"

python3 worlds/scripts/stage-canvas-release.py "$archive" "$digest" \
  "$source_sha" "$(git rev-parse "$source_sha^{tree}")" "$RUNNER_TEMP/site/frt/worlds/play"
