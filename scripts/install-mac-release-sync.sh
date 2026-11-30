#!/bin/bash
set -euo pipefail

destination=$(cd "${1:?Pass the existing Proton Drive apps folder}" && pwd -P)
script_dir=$(cd "$(dirname "$0")" && pwd)
label=com.electron.screenshots-generator.release-sync
domain="gui/$(id -u)"
support="$HOME/Library/Application Support/Screenshot Generator"
agents="$HOME/Library/LaunchAgents"
plist="$agents/$label.plist"
log="$HOME/Library/Logs/$label.log"

mkdir -p "$support" "$agents" "$HOME/Library/Logs"
install -m 755 "$script_dir/sync-mac-release.sh" "$support/sync-mac-release.sh"
temp=$(mktemp "$agents/.$label.XXXXXXXX")
trap 'rm -f "$temp"' EXIT
plutil -create xml1 "$temp"
plutil -insert Label -string "$label" "$temp"
plutil -insert ProgramArguments -array "$temp"
plutil -insert ProgramArguments.0 -string /bin/bash "$temp"
plutil -insert ProgramArguments.1 -string "$support/sync-mac-release.sh" "$temp"
plutil -insert ProgramArguments.2 -string "$destination" "$temp"
plutil -insert RunAtLoad -bool true "$temp"
plutil -insert StartInterval -integer 900 "$temp"
plutil -insert StandardOutPath -string "$log" "$temp"
plutil -insert StandardErrorPath -string "$log" "$temp"
plutil -lint "$temp"

if launchctl print "$domain/$label" >/dev/null 2>&1; then
  launchctl bootout "$domain/$label"
fi
mv -f "$temp" "$plist"
launchctl bootstrap "$domain" "$plist"
echo "Release sync installed. Log: $log"
