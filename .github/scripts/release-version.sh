#!/usr/bin/env bash
set -euo pipefail

# Only stable release tags participate. git's version sort compares numeric components.
stable='(0|[1-9][0-9]*)[.](0|[1-9][0-9]*)[.](0|[1-9][0-9]*)'
package_version=$(node -p "require('./package.json').version")
[[ $package_version =~ ^${stable}$ ]] || { echo "Expected a stable package version" >&2; exit 1; }
latest=$(git tag --sort=-version:refname | awk -v pattern="^v${stable}$" '$0 ~ pattern && !found { print; found=1 }')

if [[ -z $latest ]]; then
  echo "$package_version"
elif [[ $(git rev-parse "$latest^{commit}") == "$(git rev-parse HEAD)" ]]; then
  echo "${latest#v}"
elif git merge-base --is-ancestor "$latest" HEAD; then
  previous=${latest#v}
  next="${previous%.*}.$(( ${previous##*.} + 1 ))"
  printf '%s\n' "$next" "$package_version" | sort -V | tail -1
else
  echo "Skipping commit outside the history following $latest." >&2
fi
