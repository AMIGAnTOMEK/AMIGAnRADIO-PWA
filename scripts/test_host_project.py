"""Provision the dedicated direct-upload project; fail closed on auth errors."""
import json, os, re, urllib.request, urllib.error
NAME="amiganradio-pwa-test"
account=os.environ["CLOUDFLARE_ACCOUNT_ID"].strip()
token=os.environ["CLOUDFLARE_API_TOKEN"].strip()
assert re.fullmatch(r"[a-fA-F0-9]{32}",account), "Invalid Cloudflare account ID"
base=f"https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects"
headers={"Authorization":"Bearer "+token,"Content-Type":"application/json","User-Agent":"AMIGAnRADIO-PWA-CI/1.0"}
def fail(status,obj,operation):
    codes=[str(e.get("code")) for e in obj.get("errors",[]) if isinstance(e,dict) and isinstance(e.get("code"),int)]
    raise SystemExit(f"Cloudflare {operation}: HTTP {status}; API error codes: {', '.join(codes) or 'unavailable'}. Verify account ID and token's Pages Edit scope if access is denied.")
def call(url,method="GET",payload=None,operation="request"):
    req=urllib.request.Request(url,method=method,headers=headers,data=json.dumps(payload).encode() if payload is not None else None)
    try:
        with urllib.request.urlopen(req,timeout=30) as resp:
            obj=json.load(resp)
            status=resp.status
    except urllib.error.HTTPError as e:
        try: obj=json.loads(e.read(65536))
        except (ValueError,UnicodeError): obj={}
        fail(e.code,obj,operation)
    if not obj.get("success"):
        fail(status,obj,operation)
    return obj
# A lookup by name can fail with access denial even before a new project exists.
# Establish account-level Pages access first, and only create after a successful listing.
projects=[]
for page in range(1,101):
    data=call(base+f"?page={page}&per_page=10",operation="list projects")
    rows=data["result"]
    projects.extend(rows)
    info=data.get("result_info") or {}
    if page>=info.get("total_pages",page) and len(rows)<10: break
    if isinstance(info.get("total_pages"),int) and page>=info["total_pages"]: break
else:
    raise SystemExit("Cannot safely establish complete project list")
matches=[p for p in projects if p.get("name")==NAME]
assert len(matches)<=1,"Duplicate project name"
p=matches[0] if matches else call(base,"POST",{"name":NAME,"production_branch":"main"},operation="create project")["result"]
assert p.get("name")==NAME, "Unexpected project name"
assert not p.get("source"), "Refusing to deploy to a Git-integrated project"
assert p.get("production_branch")=="main", "Unexpected production branch"
assert not [d for d in (p.get("domains") or []) if not d.endswith(".pages.dev")], "Refusing to update a project with a custom domain"
domain=p["subdomain"]
assert re.fullmatch(r"amiganradio-pwa-test(?:-[a-z0-9]+)?\.pages\.dev",domain), "Unexpected test domain"
url="https://"+domain+"/"
with open(os.environ["GITHUB_OUTPUT"],"a") as f: f.write("url="+url+"\n")
print("Dedicated TEST address:",url)
