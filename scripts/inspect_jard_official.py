import urllib.request, concurrent.futures, json,re
urls={"centrum-mro":"https://radioplayer.myradioonline.pl/radio/aktualis-statusz/rc-fm","hit-mro":"https://radioplayer.myradioonline.pl/radio/aktualis-statusz/radio-hit","vibe":"https://api.rmfon.pl/stations/234/playlist","centrum-page":"https://myradioonline.pl/rc-fm","hit-page":"https://myradioonline.pl/radio-hit","radio7":"https://radio7.pl/player/schedule.php","wnet-stream-status":"https://audio.radiownet.pl:8000/status-json.xsl"}
def probe(item):
 k,u=item
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"AMIGAnRADIO-RDS/diagnostic","Origin":"https://amigantomek.github.io","Cache-Control":"no-cache"}),timeout=10) as r:
   raw=r.read(1000000);d=raw.decode("iso-8859-2" if k=="radio7" else "utf-8","replace")
   if k.endswith("-page"):
    d=" ".join(m.group(0) for m in list(re.finditer(r'.{0,80}(?:data-radio-id|radio_id|radioId|rid=|get-song|data-rid).{0,100}',d,re.I))[:8])
   print("DETAIL",k,r.status,"CORS",r.headers.get("Access-Control-Allow-Origin"),repr(d[:1800]),flush=True)
 except Exception as e: print("ERROR",k,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=7) as p:list(p.map(probe,urls.items()))
