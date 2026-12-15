#!/usr/bin/env bash
# Membuat ../Resume_Gradient_Boosting.pdf dari resume.md (pandoc + Chrome headless)
set -e
cd "$(dirname "$0")"
pandoc resume.md -s --mathml -c style.css -o resume.html
# rapatkan angka desimal berkoma di MathML (0,67 bukan 0, 67)
sed -i -E 's#<mn>([0-9]+)</mn><mo>,</mo><mn>([0-9]+)</mn>#<mn>\1,\2</mn>#g' resume.html
google-chrome --headless=new --no-pdf-header-footer --disable-gpu \
  --print-to-pdf="../Resume_Gradient_Boosting.pdf" "file://$PWD/resume.html"
