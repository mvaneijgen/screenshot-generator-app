#!/usr/bin/env bash
set -euo pipefail

selector="$(pwd)/.github/scripts/release-version.sh"
repo=$(mktemp -d)
trap 'rm -rf "$repo"' EXIT
cd "$repo"
git init -q
git config user.name test
git config user.email test@example.com
echo '{"version":"1.2.5"}' > package.json
git add package.json
git commit -qm initial
first=$(git rev-parse HEAD)

[[ $(bash "$selector") == 1.2.5 ]]
git tag v1.2.3
git commit --allow-empty -qm change
[[ $(bash "$selector") == 1.2.5 ]]
git tag v1.2.5
[[ $(bash "$selector") == 1.2.5 ]]
git commit --allow-empty -qm 'later change'
git tag v9.0.0-beta.1
[[ $(bash "$selector") == 1.2.6 ]]
git checkout -q --detach "$first"
[[ -z $(bash "$selector") ]]
