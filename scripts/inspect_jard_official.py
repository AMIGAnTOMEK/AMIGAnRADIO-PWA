import urllib.request,re,json,concurrent.futures
urls={"pop":"https://popradio.pl/sluchaj-online/","hit-js":"https://www.radiohit.net.pl/wp-content/themes/radiohit/radio/radio.js","wnet":"https://wnet.fm/ramowka"}
def probe(x):
 k,u=x
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0","Cache-Control":"no-cache"}),timeout=10) as r:
   d=r.read(1500000).decode("utf-8","replace")
   if k=="pop":
    m=re.search(r'window\.PRPS_DATA\s*=\s*',d);j=json.JSONDecoder().raw_decode(d[m.end():].lstrip())[0];d=json.dumps({a:v for a,v in j.items() if a!="schedule"},ensure_ascii=False)
   elif k=="wnet":
    d=" ".join(re.findall(r'.{0,70}(?:aria-label="Przejdź do audycji:|href="[^"]*ramowka[^"]*")[^>]*>.{0,100}',d)[:25])
   print("DETAIL",k,r.status,repr(d[:15000]),flush=True)
 except Exception as e: print("ERROR",k,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as p:list(p.map(probe,urls.items()))
