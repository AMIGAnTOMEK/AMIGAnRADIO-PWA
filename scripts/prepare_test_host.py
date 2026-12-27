"""Mark only the generated test distribution; never change public source assets."""
from pathlib import Path
import json
dist=Path(__file__).resolve().parents[1]/"dist"
manifest_path=dist/"manifest.webmanifest"
manifest=json.loads(manifest_path.read_text())
manifest.update(name="AMIGAnRADIO TEST",short_name="ARadio TEST",id="./test-install",start_url="./",scope="./")
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
html=dist/"index.html"
s=html.read_text()
assert "<title>ARadio PWA</title>" in s
s=s.replace("<title>ARadio PWA</title>","<title>AMIGAnRADIO TEST</title>")
s=s.replace('name="apple-mobile-web-app-title" content="ARadio PWA"','name="apple-mobile-web-app-title" content="ARadio TEST"')
s=s.replace('name="application-name" content="ARadio PWA"','name="application-name" content="ARadio TEST"')
s=s.replace('<span>AMIGAnRADIO</span></h1>','<span>AMIGAnRADIO <small class="testLabel">TEST</small></span></h1>',1)
assert 'class="testLabel"' in s
html.write_text(s)
with (dist/"style.css").open("a") as f:
    f.write('\n.testLabel{font-size:.55em;letter-spacing:.5px;color:var(--skin-accent);margin-left:3px}\n')
(dist/"robots.txt").write_text("User-agent: *\nDisallow: /\n")
(dist/"_headers").write_text("/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-cache\n")
