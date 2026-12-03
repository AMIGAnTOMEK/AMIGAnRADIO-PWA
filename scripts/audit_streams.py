"""HTTP media probes, not browser playback tests."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import ipaddress,json
from urllib.parse import urlsplit,urlunsplit
from urllib.request import Request,urlopen
root=Path(__file__).resolve().parents[1]/"public"
rows=[l.split("\t") for l in (root/"default_playlist.csv").read_text().split("#FAVORITES")[0].splitlines() if l and not l.startswith("#")]
alts=json.loads((root/"stream-alternatives.json").read_text())
origin="https://amigantomek.github.io"
def candidates(url):
    p=urlsplit(url)
    upgraded=[]
    if p.scheme=="http":
        try: ipaddress.ip_address(p.hostname)
        except ValueError: upgraded=[urlunsplit(p._replace(scheme="https"))]
    return list(dict.fromkeys([url,*alts.get(url,[]),*upgraded]))
def probe(url):
    try:
        req=Request(url,headers={"User-Agent":"AMIGAnRADIO-PWA/0.1.1","Origin":origin,"Icy-MetaData":"0","Accept":"*/*"})
        with urlopen(req,timeout=9) as r:
            mime=r.headers.get_content_type().lower()
            data=r.read(1024)
            hls=data.lstrip().startswith(b"#EXTM3U") and b"#EXT-X-" in data
            audio=mime.startswith("audio/") and bool(data) and not data.lstrip().lower().startswith((b"<html",b"<!doctype",b"{"))
            return {"result":"HLS" if hls else "AUDIO" if audio else "UNCONFIRMED","https":urlsplit(r.geturl()).scheme=="https","cors":r.headers.get("Access-Control-Allow-Origin","") in ("*",origin),"mime":mime}
    except Exception as e:
        return {"result":"ERROR","detail":str(e)[:160],"https":False,"cors":False}
def check(row):
    name,url,*_=row
    return name,[(u,probe(u)) for u in candidates(url)]
ok=0
with ThreadPoolExecutor(max_workers=12) as pool:
    for name,results in pool.map(check,rows):
        success=any(r["result"] in ("HLS","AUDIO") and r["https"] for _,r in results)
        ok+=int(success)
        print(f"{'HTTPS candidate' if success else 'CHECK REQUIRED'} | {name}",flush=True)
        for url,result in results: print("  "+url+" "+json.dumps(result,ensure_ascii=False),flush=True)
print(f"HTTPS media responses: {ok}/{len(rows)}. Browser playback and HLS segment CORS still require device tests.")
