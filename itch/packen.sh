#!/usr/bin/env bash
# Baut itch/der-geraeuschdieb-itch.zip: index.html liegt ganz oben, wie itch.io es verlangt.
set -euo pipefail
cd "$(dirname "$0")/.."
ziel=itch/der-geraeuschdieb-itch.zip
rm -f "$ziel"
zip -X -q -r "$ziel" index.html stil.css js schriften lizenzen
unzip -l "$ziel"
