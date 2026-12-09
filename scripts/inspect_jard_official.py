import urllib.request, concurrent.futures, json,re
urls={"centrum":"https://www.rc.fm/onair/onair.txt","centrum-orb":"https://scraper2.onlineradiobox.com/pl.radiocentrum?l=0","rdc":"https://www.rdc.pl/radioscheduling/player_info","wasze":"https://sluchaj.online/player/audycje-proxy.php","radio7":"https://radio7.pl/player/schedule.php","wnet":"https://wnet.fm/ramowka","park":"https://radiopark.fm/radio","warta":"https://www.radiowarta.pl/s/5/nasz-program","pop":"https://popradio.pl/sluchaj-online/","hit":"https://www.radiohit.net.pl/","hit-orb":"https://scraper2.onlineradiobox.com/pl.radiohit1076?l=0","oko":"https://radiooko.pl/ramowka/sroda/","bayer":"https://bayerfm.eu/audycje/","wasze-status":"https://sluchaj.link:5443/status-json.xsl","pop-status":"https://sluchaj.link:5443/status-json.xsl","park-status":"https://sluchaj2.radiopark.biz.pl:8443/status-json.xsl","radio7-status":"https://stream.radio7.pl:443/status-json.xsl","rdc-status":"https://stream2.nadaje.com:11141/status-json.xsl","bayer-status":"https://streaming.radio5.com.pl:8888/status-json.xsl","rmf":"https://api.rmfon.pl/stations"}
def probe(item):
 k,u=item
 try:
  req=urllib.request.Request(u,headers={"User-Agent":"AMIGAnRADIO-RDS/diagnostic","Origin":"https://amigantomek.github.io","Cache-Control":"no-cache"})
  with urllib.request.urlopen(req,timeout=10) as res:
   raw=res.read(3000000);data=raw.decode("iso-8859-2" if k=="radio7" else "utf-8","replace")
   detail=""
   try:
    j=json.loads(data)
    if k=="rmf":
     rows=j if isinstance(j,list) else j.get("stations",[])
     detail=str([{a:v.get(a) for a in ("id","name","mountpoint_mp3","mountpoint_aac")} for v in rows if re.search(r"vibe|funk",str(v.get("mountpoint_mp3",""))+" "+str(v.get("name","")),re.I)])
    elif k.endswith("-status"):
     v=j.get("icestats",{}).get("source",[]);v=v if isinstance(v,list) else [v]
     detail=str([{a:x.get(a) for a in ("listenurl","artist","title","server_name")} for x in v])[:2000]
    else: detail=json.dumps(j,ensure_ascii=False)[:2000]
   except:
    if k=="radio7":detail=data[:1200]
    elif k=="centrum":detail=data[:500]
    else:
     detail=" ".join(m.group(0)[:300] for m in list(re.finditer(r'[^<>\n]{0,80}(?:scheduling_current_value|PRPS_DATA|now.playing|current.song|teraz gramy|td-page-content|container-gosc|page-content|space-y-0|accordion-body|playlist|onair)[^<>\n]{0,140}',data,re.I))[:12])
   print("PROBE",k,res.status,res.url,"CORS",res.headers.get("Access-Control-Allow-Origin"),"LEN",len(raw),"DETAIL",detail.replace("\n"," "),flush=True)
 except Exception as e: print("ERROR",k,repr(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(probe,urls.items()))
