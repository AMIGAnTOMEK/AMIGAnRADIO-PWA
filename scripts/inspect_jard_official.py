import urllib.request, concurrent.futures
urls={"centrum":"https://www.rc.fm/onair/onair.txt","nasze":"https://www.nasze.fm/nowplaying.php","parada":"https://parada.nazwa.pl/www/playlista/onair.php"}
def probe(item):
    key,url=item
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"AMIGAnRADIO-RDS/diagnostic","Origin":"https://amigantomek.github.io","Cache-Control":"no-cache"})
        with urllib.request.urlopen(req,timeout=12) as res:
            data=res.read(32768).decode("utf-8","replace")
            print("PROBE",key,res.status,res.url,dict((k,res.headers.get(k)) for k in ("Content-Type","Last-Modified","Access-Control-Allow-Origin")),"BODY",repr(data[:1500]),flush=True)
    except Exception as e: print("ERROR",key,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(probe,urls.items()))
