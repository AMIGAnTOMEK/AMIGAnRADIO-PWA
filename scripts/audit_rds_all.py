"""One-off audit: all bundled stations, no proxy, no publication of song titles."""
import json, re, subprocess, tempfile
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, unquote
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
import diagnose_rds

ORIGIN = "https://amigantomek.github.io"
ROOT = Path(__file__).resolve().parents[1]
def read_targets():
    rows = [l.split("\t") for l in (ROOT/"public/default_playlist.csv").read_text().split("#FAVORITES")[0].splitlines() if "\t" in l]
    preferred = json.loads(re.search(r"const PREFERRED_DSP=(\{[^\n]+\});", (ROOT/"public/app.js").read_text()).group(1))
    return [{"name":r[0],"urls":list(dict.fromkeys(([preferred[r[1]]] if r[1] in preferred else []) + ([] if r[0]=="Antyradio - Classic Rock" else [r[1]]) + (["https://stream.rcs.revma.com/uwey4ye0gfcwv"] if r[0]=="Yanosik 80" else [])))} for r in rows]

def https_url(url):
    p = urlsplit(url)
    return p.scheme == "https" and not p.username and not p.password

def cors(hops):
    return bool(hops) and all(h.get("access-control-allow-origin") in ("*", ORIGIN) for h in hops)

def status_endpoint(url):
    p = urlsplit(url)
    # Relay origins are not the broadcaster; do not infer station metadata from them.
    if p.hostname == "a.tunzilla.com" or not https_url(url): return None
    if p.path.lower().endswith(".m3u8"): return None
    if p.path in ("","/","/;"): return None
    return urlunsplit(("https",p.netloc,"/status-json.xsl","",""))

def fetch_status(endpoint):
    with tempfile.TemporaryDirectory() as d:
        h=Path(d)/"headers"; b=Path(d)/"body"
        try:
            p=subprocess.run(["curl","-sS","-L","--max-redirs","3","--proto","=https","--proto-redir","=https","--connect-timeout","4","--max-time","8","--max-filesize","1048576","-H","Origin: "+ORIGIN,"-D",str(h),"-o",str(b),endpoint],capture_output=True,timeout=10)
            hops=diagnose_rds.blocks(h)
            if p.returncode or not hops: return {"result":"HTTP_OR_NETWORK"}
            data=json.loads(b.read_text(encoding="utf-8-sig"))
            sources=data.get("icestats",{}).get("source",[])
            if isinstance(sources,dict): sources=[sources]
            if not isinstance(sources,list): return {"result":"INVALID_JSON"}
            return {"result":"JSON","cors":cors(hops),"sources":[s for s in sources if isinstance(s,dict)]}
        except Exception:
            return {"result":"UNAVAILABLE"}

def match_status(url, results):
    endpoint=status_endpoint(url)
    if not endpoint: return None
    result=results.get(endpoint,{})
    if result.get("result")!="JSON": return {"url":endpoint,"result":result.get("result","UNAVAILABLE")}
    target=unquote(urlsplit(url).path)
    matches=[s for s in result["sources"] if isinstance(s.get("listenurl"),str) and unquote(urlsplit(s["listenurl"]).path)==target]
    # Do not use another mount's song, even if it is the only one on the server.
    if len(matches)!=1: return {"url":endpoint,"result":"NO_EXACT_MOUNT","cors":result["cors"]}
    title=matches[0].get("title")
    return {"url":endpoint,"mount":target,"result":"TITLE_AVAILABLE" if isinstance(title,str) and title.strip() else "EMPTY_TITLE","cors":result["cors"]}

def probe_icy(task):
    name,url=task
    if urlsplit(url).path.lower().endswith(".m3u8"): return {"station":name,"url":url,"result":"HLS_NOT_ICY"}
    with tempfile.TemporaryDirectory() as d:
        h=Path(d)/"headers"; b=Path(d)/"body"; opt=Path(d)/"options"
        common=["curl","-sS","--connect-timeout","4","--max-time","9","--proto","=http,https","--proto-redir","=http,https","-H","Origin: "+ORIGIN]
        try:
            if https_url(url):
                subprocess.run(common+["-X","OPTIONS","-H","Access-Control-Request-Method: GET","-H","Access-Control-Request-Headers: icy-metadata","-D",str(opt),"-o","/dev/null",url],capture_output=True,timeout=11)
            subprocess.run(common+["-L","--max-redirs","5","-H","Icy-MetaData: 1","--max-filesize","800000","-D",str(h),"-o",str(b),url],capture_output=True,timeout=11)
            hops=diagnose_rds.blocks(h); pre=diagnose_rds.blocks(opt); final=hops[-1] if hops else {}
            data=b.read_bytes() if b.exists() else b""
            interval=int(final.get("icy-metaint") or 0)
            available=False
            if 0<interval<=262144:
                offset=0
                for _ in range(3):
                    offset+=interval
                    if offset>=len(data): break
                    size=data[offset]*16; offset+=1
                    if offset+size>len(data): break
                    m=re.search(rb"StreamTitle='(.*?)'(?:;|$)",data[offset:offset+size].rstrip(b"\0"),re.S)
                    if m and m.group(1).strip(): available=True; break
                    offset+=size
            exposed=[x.strip() for x in (final.get("access-control-expose-headers") or "").lower().split(",")]
            allowed=[x.strip() for x in ((pre[-1].get("access-control-allow-headers") or "") if pre else "").lower().split(",")]
            # Header checks are candidates, not a real browser test (redirect preflight may still fail).
            browser_candidate=https_url(url) and cors(hops) and cors(pre) and ("icy-metadata" in allowed or "*" in allowed) and ("icy-metaint" in exposed or "*" in exposed)
            return {"station":name,"url":url,"result":"TITLE_AVAILABLE" if available else "NO_TITLE_IN_SAMPLE" if interval else "NO_ICY_HEADER","interval":interval,"browser_candidate":browser_candidate,"get_cors":cors(hops),"preflight_headers":allowed,"exposed_headers":exposed}
        except Exception as e:
            return {"station":name,"url":url,"result":"ERROR","error":type(e).__name__}

def main():
    targets=read_targets()
    assert len(targets)>0
    endpoints=sorted({e for t in targets for u in t["urls"] if (e:=status_endpoint(u))})
    with ThreadPoolExecutor(max_workers=8) as pool:
        stats=dict(zip(endpoints,pool.map(fetch_status,endpoints)))
        probes=list(pool.map(probe_icy,[(t["name"],u) for t in targets for u in t["urls"]]))
    by_station={}
    for p in probes:
        by_station.setdefault(p["station"],[]).append(p)
    counts=Counter()
    for t in targets:
        icy=by_station[t["name"]]
        status=[x for u in t["urls"] if (x:=match_status(u,stats))]
        if any(s.get("result")=="TITLE_AVAILABLE" and s.get("cors") for s in status): classification="STATUS_JSON_CANDIDATE"
        elif any(s.get("result")=="TITLE_AVAILABLE" and s.get("browser_candidate") for s in icy): classification="ICY_BROWSER_CANDIDATE"
        elif any(s.get("result")=="TITLE_AVAILABLE" for s in icy+status): classification="TITLE_PRESENT_BROWSER_BLOCKED_OR_UNVERIFIED"
        else: classification="NO_TITLE_CONFIRMED"
        counts[classification]+=1
        print(json.dumps({"station":t["name"],"classification":classification,"icy":icy,"status":status},ensure_ascii=False),flush=True)
    print(json.dumps({"summary":dict(counts),"stations":len(targets),"icy_probes":len(probes),"unique_status_endpoints":len(endpoints)}),flush=True)
if __name__=="__main__":
    main()
