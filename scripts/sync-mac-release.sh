#!/bin/bash
set -euo pipefail

destination=${1:?Pass the existing Proton Drive apps folder}
if [[ ! -d "$destination" ]]; then
  echo "Release destination unavailable: $destination" >&2
  exit 1
fi

releases=https://github.com/mvaneijgen/screenshot-generator-app/releases
download() {
  curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
    --connect-timeout 15 --max-time 600 --retry 3 "$@"
}

# Read the filename and digest from the same manifest, so a newer release
# appearing during the download cannot change the image we verify.
entry=$(download "$releases/latest/download/SHA256SUMS.txt" | awk '
  {
    name = $NF
    sub(/^.*\//, "", name)
    sub(/^\*/, "", name)
    if (name ~ /^screenshots-generator-[0-9]+\.[0-9]+\.[0-9]+-universal\.dmg$/ &&
        length($1) == 64 && $1 ~ /^[[:xdigit:]]+$/) {
      print tolower($1), name
      matches++
    }
  }
  END { if (matches != 1) exit 1 }
') || { echo "Could not read the universal DMG checksum from GitHub Releases." >&2; exit 1; }
read -r expected asset <<< "$entry"
version=${asset#screenshots-generator-}
version=${version%-universal.dmg}
latest="$destination/Screenshot Generator.dmg"
if [[ -d "$latest" ]]; then
  echo "Expected a file at $latest, found a folder." >&2
  exit 1
fi

digest() { shasum -a 256 < "$1" | awk '{ print $1 }'; }
if [[ -f "$latest" && $(digest "$latest") == "$expected" ]]; then
  exit 0
fi

# Stage on the destination volume so replacement is a single rename.
stage=$(mktemp "$destination/.screenshot-generator.XXXXXXXX")
trap 'rm -f "$stage"' EXIT
trap 'exit 1' HUP INT TERM
download --output "$stage" "$releases/download/v$version/$asset"
if [[ $(digest "$stage") != "$expected" ]]; then
  echo "SHA-256 mismatch for $asset" >&2
  exit 1
fi
mv -f "$stage" "$latest"
echo "Synced Screenshot Generator $version"
