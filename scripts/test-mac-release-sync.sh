#!/bin/bash
set -euo pipefail

script_dir=$(cd "$(dirname "$0")" && pwd)
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
export fixture
mkdir "$fixture/apps" "$fixture/bin"
printf 'test disk image' > "$fixture/image"
asset=screenshots-generator-1.2.3-universal.dmg
printf '%s  %s\n' "$(shasum -a 256 < "$fixture/image" | awk '{ print $1 }')" "$asset" > "$fixture/manifest"
cat > "$fixture/bin/curl" <<'STUB'
#!/bin/bash
set -eu
case "${!#}" in
  */latest/download/SHA256SUMS.txt) cat "$fixture/manifest" ;;
  */download/v1.2.3/screenshots-generator-1.2.3-universal.dmg)
    while [[ $1 != --output ]]; do shift; done
    cat "$fixture/image" > "$2"
    echo fetch >> "$fixture/requests" ;;
  *) exit 2 ;;
esac
STUB
chmod +x "$fixture/bin/curl"
export PATH="$fixture/bin:$PATH"
latest="$fixture/apps/Screenshot Generator.dmg"
"$script_dir/sync-mac-release.sh" "$fixture/apps"
cmp "$fixture/image" "$latest"
"$script_dir/sync-mac-release.sh" "$fixture/apps"
[[ $(cat "$fixture/requests") == fetch ]]

printf 'previous release' > "$latest"
printf 'damaged download' > "$fixture/image"
if "$script_dir/sync-mac-release.sh" "$fixture/apps"; then exit 1; fi
[[ $(cat "$latest") == 'previous release' ]]
if "$script_dir/sync-mac-release.sh" "$fixture/absent"; then exit 1; fi
[[ ! -e "$fixture/absent" ]]
