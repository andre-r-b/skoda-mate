#!/usr/bin/env bash
# The docs used to live under /skoda-mate/docs/. Now they are the site root, so every old address gets a small redirect
# page that keeps the #anchor. Run on the built docs folder:
#
#   scripts/docs_redirects.sh docs-site/.vitepress/dist
#
# Pages that already exist under docs/ (the hand-written redirects in docs-site/public/docs/) are left alone.
set -euo pipefail

dist="${1:?usage: docs_redirects.sh DIST_DIR}"
cd "$dist"

find . -name '*.html' -not -path './docs/*' -not -name '404.html' | while read -r file; do
  rel="${file#./}"
  target="${rel%.html}"
  [ "$target" = "index" ] && target=""
  out="docs/$rel"
  [ -e "$out" ] && continue
  mkdir -p "$(dirname "$out")"
  url="/skoda-mate/$target"
  cat > "$out" <<HTML
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Škoda Mate docs</title>
<link rel="canonical" href="https://steffenr.github.io$url">
<meta http-equiv="refresh" content="0; url=$url">
<script>location.replace('$url' + location.hash)</script>
</head><body><p>The docs moved: <a href="$url">open the page</a>.</p></body></html>
HTML
done
