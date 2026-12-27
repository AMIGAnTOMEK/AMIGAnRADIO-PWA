"""Confirm exact test revision and separate install manifest via HTTPS."""
import json, os, time, urllib.request
from urllib.parse import urlparse
url=os.environ["TEST_URL"]
p=urlparse(url)
assert p.scheme=="https" and p.hostname.endswith(".pages.dev")
commit=os.environ["GITHUB_SHA"]
def fetch(name):
    req=urllib.request.Request(url+name+"?verify="+commit,headers={"Cache-Control":"no-cache"})
    with urllib.request.urlopen(req,timeout=20) as r: return json.load(r)
for attempt in range(10):
    try:
        version=fetch("version.json")
        manifest=fetch("manifest.webmanifest")
        assert version["commit"]==commit and manifest["name"]=="AMIGAnRADIO TEST"
        break
    except Exception:
        if attempt==9: raise
        time.sleep(6)
with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:
    f.write(f"## AMIGAnRADIO TEST\n\n[Open and install TEST]({url})\n\nVersion: {version['version']} · commit: `{commit[:7]}`\n\nPublic GitHub Pages and Download Center were not deployed.\n")
print("Verified exact TEST version:",version["version"],url)
