"""Provision only the dedicated direct-upload project; never touch public Pages."""
import json, os, re, urllib.request, urllib.error
NAME="amiganradio-pwa-test"
account=os.environ["CLOUDFLARE_ACCOUNT_ID"]
assert re.fullmatch(r"[a-fA-F0-9]{32}",account), "Invalid Cloudflare account ID"
base=f"https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects"
headers={"Authorization":"Bearer "+os.environ["CLOUDFLARE_API_TOKEN"],"Content-Type":"application/json"}
def call(url,method="GET",payload=None):
    req=urllib.request.Request(url,method=method,headers=headers,data=json.dumps(payload).encode() if payload is not None else None)
    with urllib.request.urlopen(req,timeout=30) as resp:
        obj=json.load(resp)
    if not obj.get("success"):
        raise RuntimeError("Cloudflare Pages API rejected project operation")
    return obj["result"]
try:
    p=call(base+"/"+NAME)
except urllib.error.HTTPError as e:
    if e.code!=404:
        raise
    p=call(base,"POST",{"name":NAME,"production_branch":"main"})
assert p.get("name")==NAME, "Unexpected project name"
assert not p.get("source"), "Refusing to deploy to a Git-integrated project"
assert p.get("production_branch")=="main", "Unexpected production branch"
assert not [d for d in (p.get("domains") or []) if not d.endswith(".pages.dev")], "Refusing to update a project with a custom domain"
domain=p["subdomain"]
assert re.fullmatch(r"amiganradio-pwa-test(?:-[a-z0-9]+)?\.pages\.dev",domain), "Unexpected test domain"
url="https://"+domain+"/"
with open(os.environ["GITHUB_OUTPUT"],"a") as f: f.write("url="+url+"\n")
print("Dedicated TEST address:",url)
