#!/bin/sh
# Exports the poster, the wide picture and the medal with Microsoft Edge (Git Bash on Windows).
cd "$(dirname "$0")" && E="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" && H="file:///$(pwd -W | sed 's/ /%20/g')/poster.html"
OUT="$(pwd -W)/out"; mkdir -p out; T="${TMPDIR:-/tmp}"
# One at a time. Edge sometimes takes the picture before the drawing is done; such a file is
# small (under 500 KB), so try again.
shot() {
  for try in 1 2 3 4 5; do
    rm -f "out/$1.png"
    "$E" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --user-data-dir="$(cygpath -w "$T")\\pm-$1-$try" --force-device-scale-factor=2 --default-background-color=00000000 --virtual-time-budget=10000 --window-size=$2 --screenshot="$OUT/$1.png" "$H?v=$1" >/dev/null 2>&1
    for i in 1 2 3 4 5 6 7 8; do [ -s "out/$1.png" ] && break; sleep 1; done
    [ "$(wc -c < "out/$1.png" 2>/dev/null || echo 0)" -gt 500000 ] && echo "$1: done" && return
  done
  echo "$1: FAILED, run this again"; return 1
}
shot poster 1080,1350; shot wide 1200,630; shot medal 900,1250
