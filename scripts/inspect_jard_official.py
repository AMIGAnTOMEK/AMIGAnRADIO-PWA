import urllib.request, json, time
from datetime import datetime, timezone
url="https://radio.jard.pl/rds/uploads/current_song.json"
for i in range(2):
    try:
        req=urllib.request.Request(url+"?_="+str(int(time.time()*1000)),headers={"User-Agent":"AMIGAnRADIO-RDS/diagnostic","Accept":"application/json","Origin":"https://amigantomek.github.io","Cache-Control":"no-cache"})
        with urllib.request.urlopen(req,timeout=12) as res:
            print("JARD_PROBE",datetime.now(timezone.utc).isoformat(),"HTTP",res.status,"URL",res.url,flush=True)
            print("JARD_HEADERS",json.dumps({k:res.headers.get(k) for k in ("Content-Type","Date","Last-Modified","Age","Cache-Control","ETag","Access-Control-Allow-Origin","Vary","CF-Cache-Status")},ensure_ascii=False),flush=True)
            raw=res.read(32768)
            print("JARD_JSON",json.dumps(json.loads(raw),ensure_ascii=False),flush=True)
    except Exception as e: print("JARD_ERROR",repr(e),flush=True)
    if i==0: time.sleep(5)
