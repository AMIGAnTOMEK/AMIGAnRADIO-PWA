import urllib.request,concurrent.futures,re,json
urls={"pop":"https://popradio.pl/sluchaj-online/","wnet":"https://wnet.fm/ramowka","oko":"https://radiooko.pl/ramowka/czwartek/","hit":"https://www.radiohit.net.pl/","hit-status":"https://mpc.my-control-panel.eu/status-json.xsl","hit-azura":"https://mpc.my-control-panel.eu/api/nowplaying/radiohit","hit-stats":"https://mpc.my-control-panel.eu/stats?sid=1&json=1","centrum":"https://www.rc.fm/onair/onair.txt"}
def get(k,u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"AMIGAnRADIO-RDS/diagnostic","Cache-Control":"no-cache"}),timeout=10) as r:
   d=r.read(1500000).decode("utf-8","replace")
   if k=="pop":
    m=re.search(r'<script[^>]*id=["\x27]prps-frontend-js-before["\x27][^>]*>([\s\S]*?)</script>',d,re.I)
    if m:
     x=re.search(r'window\.PRPS_DATA\s*=\s*',m[1]);j=json.JSONDecoder().raw_decode(m[1][x.end():].lstrip())[0];d=json.dumps({"keys":list(j),"schedule":j.get("schedule")},ensure_ascii=False)[:15000]
    else:d=" ".join(re.findall(r'.{0,100}PRPS_DATA.{0,300}',d)[:4])
   elif k=="wnet":
    d=" ".join(re.findall(r'.{0,100}(?:aria-label="Przejdź do audycji:|href="[^"]*ramowka[^"]*")[^>]*>.{0,150}',d)[:40])
   elif k=="oko":
    m=re.search(r'td-page-content[^>]*>([\s\S]{0,8000})',d);d=m[1] if m else ""
   elif k=="hit":
    d=" ".join(re.findall(r'.{0,100}(?:my-control-panel|radiohit[^"\x27 ]*\.js|nowplaying|now-playing|player\.js).{0,140}',d,re.I)[:30])
   print("DETAIL",k,r.status,repr(d[:15000]),flush=True)
 except Exception as e:print("ERROR",k,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as p:list(p.map(lambda x:get(*x),urls.items()))
