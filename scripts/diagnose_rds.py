"""Bounded ICY and browser CORS audit; never modify audio preferences."""
import json, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit
ORIGIN = "https://amigantomek.github.io"
TARGETS = json.loads("[{\"name\":\"Yanosik 80\",\"url\":\"https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210\"},{\"name\":\"Yanosik 80\",\"url\":\"https://stream.rcs.revma.com/uwey4ye0gfcwv\"},{\"name\":\"RMF FM\",\"url\":\"https://rs101-krk.rmfstream.pl/rmf_fm\"},{\"name\":\"RMF FM\",\"url\":\"https://rs6-krk2.rmfstream.pl/rmf_fm\"},{\"name\":\"Radio ZET\",\"url\":\"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/audio.livx?audio=5\"},{\"name\":\"Radio ZET\",\"url\":\"https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01\"},{\"name\":\"Radio Złote Przeboje\",\"url\":\"https://radiostream.pl/tuba8914-1.mp3\"},{\"name\":\"Antyradio\",\"url\":\"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5\"},{\"name\":\"Antyradio\",\"url\":\"https://an02.cdn.eurozet.pl/ant-web.mp3\"},{\"name\":\"Radio Wnet\",\"url\":\"https://a.tunzilla.com/http://audio.radiownet.pl:8000/stream\"},{\"name\":\"Radio Wnet\",\"url\":\"http://audio.radiownet.pl:8000/stream\"},{\"name\":\"Radio Rekord\",\"url\":\"https://stream4.nadaje.com:8309/ostrowiec\"}]")
def blocks(path):
    if not path.exists(): return []
    out=[]
    for block in path.read_text(errors="replace").replace("\r\n","\n").split("\n\n"):
        lines=block.splitlines()
        if not lines or not lines[0].startswith("HTTP/"): continue
        h={k.lower():v.strip() for k,v in (l.split(":",1) for l in lines[1:] if ":" in l)}
        out.append({"status":lines[0], **{k:h.get(k) for k in ("location","access-control-allow-origin","access-control-allow-methods","access-control-allow-headers","access-control-expose-headers","icy-metaint","content-type")}})
    return out
def probe(task):
    name,url=task["name"],task["url"]
    with tempfile.TemporaryDirectory() as d:
        h=Path(d)/"headers"; b=Path(d)/"body"; opt=Path(d)/"options"
        common=["curl","-sS","--connect-timeout","5","--max-time","12","--proto","=http,https","--proto-redir","=http,https","-H","Origin: "+ORIGIN]
        pre=subprocess.run(common+["-X","OPTIONS","-H","Access-Control-Request-Method: GET","-H","Access-Control-Request-Headers: icy-metadata","-D",str(opt),"-o","/dev/null",url],capture_output=True,timeout=15)
        get=subprocess.run(common+["-L","--max-redirs","5","-H","Icy-MetaData: 1","--max-filesize","800000","-D",str(h),"-o",str(b),url],capture_output=True,timeout=15)
        hops=blocks(h); title=None; data=b.read_bytes() if b.exists() else b""
        try:
            interval=int(hops[-1].get("icy-metaint") or 0)
            if 0<interval<=262144:
                offset=0
                for _ in range(3):
                    offset+=interval
                    if offset>=len(data): break
                    size=data[offset]*16; offset+=1
                    if offset+size>len(data): break
                    m=re.search(rb"StreamTitle='(.*?)'(?:;|$)",data[offset:offset+size].rstrip(b"\0"),re.S)
                    if m and m.group(1).strip():
                        title=m.group(1).decode("utf-8",errors="replace");break
                    offset+=size
        except (ValueError,IndexError): pass
        final=hops[-1] if hops else {}
        # A non-browser GET may yield metadata which JS cannot read.
        expose=(final.get("access-control-expose-headers") or "").lower()
        print(json.dumps({"station":name,"url":url,"preflight":blocks(opt),"get":hops,"curl_exit":get.returncode,"bytes":len(data),"title":title,"icy_header_exposed":("icy-metaint" in [s.strip() for s in expose.split(",")] or "*" in [s.strip() for s in expose.split(",")])},ensure_ascii=False),flush=True)
if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(probe,TARGETS))
