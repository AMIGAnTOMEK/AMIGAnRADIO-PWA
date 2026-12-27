"""Read-only authentication diagnostics. Do not output token, IDs or API response bodies."""
import os, re, json, urllib.request, urllib.error
account=os.environ.get("CLOUDFLARE_ACCOUNT_ID","").strip()
token=os.environ.get("CLOUDFLARE_API_TOKEN","").strip()
if not re.fullmatch(r"[a-fA-F0-9]{32}",account) or not token:
    raise SystemExit("Missing or malformed environment secrets.")
base="https://api.cloudflare.com/client/v4"
headers={"Authorization":"Bearer "+token,"User-Agent":"AMIGAnRADIO-PWA-CI/1.0","Accept":"application/json"}
def check(label,path,verify=False):
    req=urllib.request.Request(base+path,headers=headers)
    try:
        with urllib.request.urlopen(req,timeout=20) as r:
            code=r.status
            obj=json.load(r)
    except urllib.error.HTTPError as e:
        code=e.code
        try: obj=json.loads(e.read(65536))
        except (ValueError,UnicodeError): obj={}
    except (OSError,ValueError):
        print(f"{label}: transport or response error")
        return False
    errors=[str(e["code"]) for e in obj.get("errors",[]) if isinstance(e,dict) and isinstance(e.get("code"),int)]
    ok=bool(obj.get("success")) and 200<=code<300
    if verify: ok=ok and isinstance(obj.get("result"),dict) and obj["result"].get("status")=="active"
    print(f"{label}: HTTP {code}; {'OK' if ok else 'FAILED'}; error codes: {','.join(errors) or 'none'}")
    return ok
user=check("User token verification","/user/tokens/verify",True)
owned=False if user else check("Account token verification",f"/accounts/{account}/tokens/verify",True)
pages=check("Pages list",f"/accounts/{account}/pages/projects")
if pages:
    print("Pages access works. No changes were made.")
elif user or owned:
    print("Token is active, but Pages access to configured account is denied. Check account resource and Pages Edit.")
else:
    print("Neither verification endpoint confirmed an active token. Check the actual secret value; use the generated token, not token ID or a curl command.")
if not pages: raise SystemExit(1)
