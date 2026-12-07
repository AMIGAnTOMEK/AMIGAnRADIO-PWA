"""Resolve targeted broadcaster endpoints before building; no proxy or insecure TLS."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.parse import urlsplit
import json
import re
import html
from html.parser import HTMLParser
from urllib.parse import urljoin

root = Path(__file__).resolve().parents[1]
public = root / "public"
candidates = json.loads((root / "scripts" / "regional-candidates.json").read_text())
mapping = json.loads((public / "stream-alternatives.json").read_text())
rows = [l.split("\t") for l in (public / "default_playlist.csv").read_text().split("#FAVORITES")[0].splitlines() if l and not l.startswith("#")]
origin = "https://amigantomek.github.io"

# Inspect only the broadcaster's public player and its relevant same-site scripts.
# Candidate URLs still need an HTTPS media response before publication.
def fara_sources():
    base = "https://sluchaj.radiofara.pl/"
    allowed = ("radiofara.pl", "przemyska.pl")
    found = []
    scripts = []
    def own(host):
        return host and any(host == d or host.endswith("." + d) for d in allowed)
    def add(raw, page=base):
        raw = html.unescape(raw).replace("\\/", "/").strip()
        url = urljoin(page, raw)
        p = urlsplit(url)
        if p.username or p.password or p.scheme not in ("https", "http"):
            return
        if not (own(p.hostname) or p.hostname == "62.133.128.22" or p.hostname == "a.tunzilla.com"):
            return
        if url not in found:
            found.append(url)
        if p.scheme == "http" and p.hostname != "62.133.128.22":
            proxied = "https://a.tunzilla.com/" + url
            if proxied not in found:
                found.append(proxied)
    class Player(HTMLParser):
        def handle_starttag(self, tag, attrs):
            a = dict(attrs)
            if tag in ("audio", "source") and a.get("src"):
                add(a["src"])
            if tag == "script" and a.get("src"):
                u = urljoin(base, a["src"])
                p = urlsplit(u)
                if p.scheme == "https" and own(p.hostname) and re.search(r"radio|player|audio|stream|main|custom", p.path, re.I):
                    scripts.append(u)
            for k, v in attrs:
                if v and re.search(r"(?:stream|audio)(?:-?url|-?src)?$", k, re.I):
                    if v.startswith(("https://", "http://", "/")):
                        add(v)
    def download(u):
        with urlopen(Request(u, headers={"User-Agent":"Mozilla/5.0"}), timeout=7) as r:
            if not own(urlsplit(r.geturl()).hostname):
                return ""
            return r.read(1000000).decode("utf-8", "replace")
    def scan(body, page):
        body = html.unescape(body).replace("\\/", "/")
        for u in re.findall(r'https?://[^\s"\'<>\\]+', body):
            p = urlsplit(u)
            if p.hostname == "62.133.128.22" or re.search(r"\.(?:mp3|aac|ogg|m3u8)(?:$|\?)|/(?:stream|relay|live)(?:[/?;]|$)", u, re.I):
                add(u, page)
    try:
        body = download(base)
        parser = Player()
        parser.feed(body)
        scan(body, base)
        for script in list(dict.fromkeys(scripts))[:4]:
            try:
                scan(download(script), script)
            except Exception as e:
                print("FARA player script:", str(e)[:100], flush=True)
    except Exception as e:
        print("FARA official player:", str(e)[:100], flush=True)
    print("FARA public-player candidates:", found[:12], flush=True)
    return found[:12]

if "Radio Fara" in candidates and any(r[0]=="Radio Fara" for r in rows):
    candidates["Radio Fara"] = list(dict.fromkeys(fara_sources() + candidates["Radio Fara"]))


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
