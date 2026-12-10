import urllib.request,re,json,concurrent.futures
urls={"pop-live":"https://popradio.pl/wp-json/pop-radio/v1/now-playing","pop-history":"https://popradio.pl/wp-json/pop-radio/v1/track-history","hit-official-status":"http://77.91.63.146:8088/status-json.xsl","hit-official-stats":"http://77.91.63.146:8088/stats?sid=1&json=1","hit-trucker":"https://www.radiotrucker.com/en/stations/radio-hit-wloclawek","centrum":"https://www.rc.fm/onair/onair.txt"}
def probe(x):
 k,u=x
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"AMIGAnRADIO-RDS/diagnostic","Cache-Control":"no-cache"}),timeout=10) as r:
   d=r.read(1000000).decode("utf-8","replace")
   if k=="hit-trucker":
    d=" ".join(re.findall(r'.{0,120}(?:TERAZ GRAMY|now.playing|last.played|data-station|playlist|api/).{0,200}',d,re.I)[:25])
   print("DETAIL",k,r.status,repr(d[:10000]),flush=True)
 except Exception as e: print("ERROR",k,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as p:list(p.map(probe,urls.items()))
