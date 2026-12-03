"""Resolve targeted broadcaster endpoints before building; no proxy or insecure TLS."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
import json
import re

root = Path(__file__).resolve().parents[1]
public = root / "public"
candidates = json.loads((root / "scripts" / "regional-candidates.json").read_text())
mapping = json.loads((public / "stream-alternatives.json").read_text())
rows = [l.split("\t") for l in (public / "default_playlist.csv").read_text().split("#FAVORITES")[0].splitlines() if l and not l.startswith("#")]
origin = "https://amigantomek.github.io"

def probe(url):
    try:
        req = Request(url, headers={"User-Agent":"Mozilla/5.0", "Origin":origin,"Accept":"audio/*,*/*","Icy-MetaData":"0"})
        with urlopen(req, timeout=7) as r:
            mime = r.headers.get_content_type().lower()
            resolved = r.geturl()
            if urlsplit(resolved).scheme != "https":
                return None
            data = r.read(2048)
            # Require recognizable media bytes, not an HTML or JSON player page.
            mp3 = data.startswith(b"ID3") or any(data[i]==255 and data[i+1]&0xe0==0xe0 for i in range(max(0,len(data)-1)))
            audio = mime.startswith("audio/") and (mp3 or data.startswith((b"OggS",b"fLaC",b"RIFF")))
            hls = data.lstrip().startswith(b"#EXTM3U") and b"#EXT-X-" in data
            if audio or hls:
                print("MEDIA "+url+" -> "+resolved, flush=True)
                return resolved
    except Exception as e:
        print("FAILED "+url+" "+str(e)[:100], flush=True)
    return None

def check(row):
    name,url,*_ = row
    if name not in candidates:
        return None
    urls = list(dict.fromkeys([url,*candidates[name]]))
    # Resolve original HTTP redirects server-side, since browsers block the initial request.
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(probe,urls))
    good = list(dict.fromkeys(v for v in results if v and v != url))
    print(name+": "+(" | ".join(good) or "No new HTTPS media endpoint"),flush=True)
    return url,good

with ThreadPoolExecutor(max_workers=8) as pool:
    for result in pool.map(check,[r for r in rows if r[0] in candidates]):
        if result:
            url,good = result
            if good: mapping[url] = list(dict.fromkeys([*good,*mapping.get(url,[])]))
(public/"stream-alternatives.json").write_text(json.dumps(mapping,ensure_ascii=False,indent=2)+"\n")
