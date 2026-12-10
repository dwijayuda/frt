#!/usr/bin/env bash
# RA-01 execution helper: command success is not automatic assurance closure.
# Run only on a supported disposable Linux host, outside normal repository CI.
set -euo pipefail
if [[ $# != 7 ]]; then
  echo 'Usage: bash ra01-run.sh LEAN_ARCHIVE ORIGINAL_EXPORT PR41_WORKTREE RC_WORKTREE RC_SHA ORIGINAL_BUNDLE_DIR NEW_EVIDENCE_DIR' >&2
  exit 2
fi
archive=$(realpath -e "$1"); export_file=$(realpath -e "$2")
pr41=$(realpath -e "$3"); rc=$(realpath -e "$4"); rc_sha=$5
bundle=$(realpath -e "$6"); out=$(realpath -m "$7")
[[ "$rc_sha" =~ ^[0-9a-f]{40}$ ]] || exit 2
[[ "$(uname -s)" = Linux ]] || exit 2
for cmd in git sha256sum tar zstd bwrap python3 realpath cmp; do command -v "$cmd" >/dev/null; done
for w in "$pr41" "$rc" "$bundle"; do
  [[ "$out" != "$w" && "$out" != "$w/"* ]] || { echo 'Evidence must be external' >&2; exit 2; }
done
mkdir -m 700 "$out"
mkdir "$out/toolchain" "$out/home"
printf '%s  %s\n' 2b7ab1ed8b92d2e6abfaf41344823b510064dbc9c0260cac73eb496ab2dea6eb "$archive" | sha256sum -c - > "$out/archive-verification.txt"
printf '%s  %s\n' 436c57398392a7db4f998243f001c480b8988b1d230b96dd4989aab0c9f99191 "$export_file" | sha256sum -c - > "$out/export-verification.txt"
# The original evidence bundle's documented verification command is authoritative.
# If this invocation does not match that bundle, stop and inspect; never bypass it.
(cd "$bundle" && python3 verify_bundle.py) > "$out/original-bundle-integrity.log" 2>&1
tar --zstd -xf "$archive" -C "$out/toolchain" --no-same-owner
lake=$(find "$out/toolchain" -type f -path '*/bin/lake' -print)
[[ -f "$lake" && -x "$lake" ]] || { echo 'Expected one official lake binary' >&2; exit 2; }
bin=$(dirname "$lake")
[[ -x "$bin/lean" ]]
cleanenv=(env -i "HOME=$out/home" "PATH=$bin:/usr/bin:/bin" LANG=C LC_ALL=C)
"${cleanenv[@]}" "$bin/lean" --version > "$out/lean-version.txt"
grep -F '4.36.0' "$out/lean-version.txt" >/dev/null
"${cleanenv[@]}" "$lake" --version > "$out/lake-version.txt"
find "$out/toolchain" -type f -perm /111 -print0 | sort -z | xargs -0 sha256sum > "$out/executables.sha256"
uname -a > "$out/host.txt"
bwrap --version >> "$out/host.txt"
snapshot() {
  local work=$1 prefix=$2 expected=$3
  git -C "$work" rev-parse HEAD > "$out/$prefix.head"
  [[ "$(cat "$out/$prefix.head")" = "$expected" ]]
  git -C "$work" rev-parse 'HEAD^{tree}' > "$out/$prefix.tree"
  git -C "$work" status --porcelain=v1 --untracked-files=all > "$out/$prefix.status"
  [[ ! -s "$out/$prefix.status" ]]
  git -C "$work" for-each-ref --format='%(refname) %(objectname)' > "$out/$prefix.refs"
}
snapshot "$pr41" pr41-before fb997a619d006b0065d5dabd9f22839e78e931ed
snapshot "$rc" rc-before "$rc_sha"
status=0
run() {
  local name=$1 work=$2 code; shift 2
  printf '%q ' "${cleanenv[@]}" "$lake" "$@" > "$out/$name.argv"
  printf '\n' >> "$out/$name.argv"
  if (cd "$work" && "${cleanenv[@]}" "$lake" "$@") > "$out/$name.log" 2>&1; then
    code=0
  else
    code=$?; status=1
  fi
  printf '%s\n' "$code" > "$out/$name.exit"
}
run pr41-build "$pr41" build
if [[ "$(cat "$out/pr41-build.exit")" = 0 ]]; then
  run pr41-project "$pr41" check --paranoid
  run pr41-export "$pr41" check --from-export="$export_file" --paranoid
else
  printf 'NOT RUN: build failed\n' > "$out/pr41-project.exit"
  printf 'NOT RUN: build failed\n' > "$out/pr41-export.exit"
fi
run rc-build "$rc" build
if [[ "$(cat "$out/rc-build.exit")" = 0 ]]; then
  run rc-project "$rc" check --paranoid
else
  printf 'NOT RUN: build failed\n' > "$out/rc-project.exit"
fi
snapshot "$pr41" pr41-after fb997a619d006b0065d5dabd9f22839e78e931ed
snapshot "$rc" rc-after "$rc_sha"
for w in pr41 rc; do
  for k in head tree status refs; do
    cmp "$out/$w-before.$k" "$out/$w-after.$k"
  done
done
printf 'RA-01 remains OPEN pending actual checker roster, per-checker exits, exact root/transitive coverage and owner inspection. Command exit status: %s\n' "$status" > "$out/disposition.txt"
(cd "$out" && find . -maxdepth 1 -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
exit "$status"
