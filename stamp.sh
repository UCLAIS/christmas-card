#!/bin/sh
# Stamp each script and stylesheet link with a short hash of the file.
for a in films.css copy.js send.js titles.js films.js; do
 v=$(shasum "$a" | cut -c1-8)
 for f in index.html studio.html; do
  sed -E "s#(src|href)=\"$a(\?v=[0-9a-f]+)?\"#\1=\"$a?v=$v\"#" "$f" > "$f.tmp" && mv "$f.tmp" "$f"
 done
done
