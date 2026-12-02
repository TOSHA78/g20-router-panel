#!/bin/sh
# build p8.html + index.html: inline names table, transpile panel.src.js to Safari 11, prepend vendor libs, inject into template.html
set -e; cd "$(dirname "$0")"
OUT=${1:-p8.html}
python3 - << 'PY'
import json
names=[l.rstrip("\n") for l in open("names.tbl",encoding="utf-8")]
src=open("panel.src.js",encoding="utf-8").read().replace("//NAMES//","const T = "+json.dumps(names,ensure_ascii=False)+";")
open("/tmp/panel.src.full.js","w",encoding="utf-8").write(src)
PY
npx -y esbuild@0.24 /tmp/panel.src.full.js --target=safari11 --outfile=/tmp/panel.body.js --log-level=warning
cat vendor/pako_inflate.es5.min.js vendor/qrcode.js /tmp/panel.body.js > /tmp/panel.build.js
npx -y acorn@8 --ecma2017 --silent /tmp/panel.build.js
OUT="$OUT" python3 - << 'PY'
import os
t=open("template.html",encoding="utf-8").read(); b=open("/tmp/panel.build.js",encoding="utf-8").read()
b=b.replace("</script>","<\\/script>")
out=t.replace("/*SCRIPT*/", b)
o=os.environ["OUT"]
open(o,"w",encoding="utf-8").write(out); open("index.html","w",encoding="utf-8").write(out); print("built", o, len(out))
PY
