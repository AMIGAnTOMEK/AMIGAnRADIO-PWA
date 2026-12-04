"""Bounded read-only HTTP timing; not a browser PCM test."""
from concurrent.futures import ThreadPoolExecutor
import json, subprocess, tempfile
from pathlib import Path
from urllib.parse import urlsplit, parse_qsl

TARGETS = json.loads("[{\"name\":\"Radio Złote Przeboje\",\"urls\":[\"https://radiostream.pl/tuba8914-1.mp3\"]},{\"name\":\"Radio Kraków\",\"urls\":[\"https://stream3.nadaje.com:9117/radiokrakow\"]},{\"name\":\"Radio Tok FM\",\"urls\":[\"https://radiostream.pl/tuba10-1.mp3\"]},{\"name\":\"Rock Radio Polska\",\"urls\":[\"https://radiostream.pl/tuba9000-1.mp3\"]},{\"name\":\"Antyradio - Classic Rock\",\"urls\":[\"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5\"]},{\"name\":\"Radio dla Ciebie - RDC\",\"urls\":[\"https://a.tunzilla.com/http://stream2.nadaje.com:11140/rdc\",\"https://stream2.nadaje.com:11141/rdc\"]},{\"name\":\"Polskie Radio PiK\",\"urls\":[\"https://a.tunzilla.com/http://stream1.radiopik.pl:9004/;\",\"http://stream1.radiopik.pl:9004/;\"]},{\"name\":\"Radio Jard\",\"urls\":[\"https://stream4.nadaje.com:8745/jard1\",\"http://online.jard.pl:8744/jard1\"]},{\"name\":\"Radio Centrum\",\"urls\":[\"https://a.tunzilla.com/http://shot2.inten.pl:8888/rcfm.mp3\",\"http://shot4.inten.pl:8888/rcfm.mp3\"]},{\"name\":\"Twoje Radio\",\"urls\":[\"https://a.tunzilla.com/http://65.ip-51-77-59.eu:8100/stream.mp3\",\"http://65.ip-51-77-59.eu:8100/stream.mp3\"]},{\"name\":\"Radio Parada\",\"urls\":[\"https://stream4.nadaje.com:15275/live\"]},{\"name\":\"Trendy Radio\",\"urls\":[\"https://stream.trendyradio.pl/mi\",\"http://stream.trendyradio.pl:8000/h\",\"https://stream.trendyradio.pl/h\",\"https://stream.trendyradio.pl/l\"]},{\"name\":\"Radio Ram\",\"urls\":[\"https://stream2.prw.pl:8001/radioram\"]},{\"name\":\"Pop Radio\",\"urls\":[\"https://sluchaj.link:5443/popradio\"]},{\"name\":\"Radio Bon Ton\",\"urls\":[\"https://streaming.inten.pl:8020/bonton.mp3\",\"http://streaming.inten.pl:8022/bonton.mp3\"]},{\"name\":\"Radio Strefa FM\",\"urls\":[\"https://play.strefa.fm:8443/strefa.mp3\"]},{\"name\":\"Radio Bayer FM\",\"urls\":[\"https://streaming.radio5.com.pl:8888/bayerfm\"]},{\"name\":\"Radio Afera\",\"urls\":[\"https://a.tunzilla.com/http://radio.afera.com.pl/afera128.mp3\",\"https://radio.afera.com.pl/afera128.mp3\"]}]")
ORIGIN = "https://amigantomek.github.io"
def probe(task):
    name,url=task
    with tempfile.TemporaryDirectory() as d:
        headers=Path(d)/"headers"
        sample=Path(d)/"sample"
        cmd=["curl","--silent","--show-error","--location","--max-redirs","5",
             "--connect-timeout","5","--max-time","9","--proto","=http,https","--proto-redir","=http,https",
             "-H","Origin: "+ORIGIN,"-H","Icy-MetaData: 0","-A","Mozilla/5.0",
             "--max-filesize","65536","-D",str(headers),"-o",str(sample),"-w","%{json}",url]
        p=subprocess.run(cmd,capture_output=True,text=True,timeout=12)
        try: metrics=json.loads(p.stdout)
        except ValueError: metrics={}
        hops=[]
        for block in headers.read_text(errors="replace").replace("\r\n","\n").split("\n\n") if headers.exists() else []:
            lines=block.splitlines()
            if not lines or not lines[0].startswith("HTTP/"): continue
            h=dict((k.lower(),v.strip()) for k,v in (line.split(":",1) for line in lines[1:] if ":" in line))
            hops.append({"status":lines[0],"location":h.get("location"),"acao":h.get("access-control-allow-origin"),"mime":h.get("content-type")})
        data=sample.read_bytes()[:4096] if sample.exists() else b""
        print(json.dumps({"station":name,"url":url,"curl_exit":p.returncode,
             "metrics":{k:metrics.get(k) for k in ("http_code","url_effective","num_redirects","time_namelookup","time_connect","time_appconnect","time_redirect","time_starttransfer","time_total","size_download","content_type")},
             "hops":hops,"sample_bytes":len(data),"sample_prefix":data[:12].hex(),
             "note":"A size-limit or time-limit exit can be normal for a live stream; header and byte timings remain useful."},ensure_ascii=False),flush=True)
if __name__=="__main__":
    tasks=[(t["name"],u) for t in TARGETS for u in t["urls"]]
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(probe,tasks))
