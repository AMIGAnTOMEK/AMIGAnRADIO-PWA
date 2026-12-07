"""Read bounded public metadata and stream headers; compare official channel identity."""
import asyncio,json,re,urllib.request,ssl
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
EURO="https://rds.eurozet.pl/reader/var/"
STREAMS=[
("Classic official","https://an.cdn.eurozet.pl/ANTCLA.mp3"),
("Classic existing","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5"),
("Covers existing","https://an03.cdn.eurozet.pl/ANTCOV.mp3"),
("Classic proxy","https://a.tunzilla.com/http://an.cdn.eurozet.pl/ANTCLA.mp3"),
("Covers proxy","https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTCOV.mp3"),
("RMF FM","https://rs101-krk.rmfstream.pl/rmf_fm"),
("RMF FM AAC","https://rs101-krk.rmfstream.pl/RMFFM48"),
("RMF rock","https://rs6-krk2.rmfstream.pl/rmf_polski_rock")]
def icy(n,u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"Icy-MetaData":"1","User-Agent":"AMIGAnRADIO diagnostic","Origin":"https://amigantomek.github.io"}),timeout=7) as r:
   h=r.headers;interval=int(h.get("icy-metaint","0"));title=None
   if 0<interval<100000:
    for _ in range(8):
     if len(r.read(interval))!=interval:break
     length=r.read(1)
     if not length:break
     raw=r.read(length[0]*16)
     m=re.search(rb"StreamTitle='(.*?)';",raw)
     if m and m.group(1):title=m.group(1).decode("utf-8","replace");break
   emit(kind="icy",station=n,status=r.status,url=r.url,name=h.get("icy-name"),mime=h.get("Content-Type"),interval=interval,title=title,cors=h.get("Access-Control-Allow-Origin"))
 except Exception as e:emit(kind="icy_error",station=n,error=str(e)[:200])
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  req=await pw.request.new_context()
  targets=[("Classic JSON",EURO+"antcla_new.json"),("Covers JSON",EURO+"antcov_new.json"),("Covers legacy",EURO+"antcov.json")]
  for sid in [5,6,7]:
   targets += [("RMF API "+str(sid),"https://api.rmfon.pl/stations/"+str(sid)+"/playlist"),("RMF old "+str(sid),"https://api.rmfon.pl/stations/"+str(sid)+"/nowplaying"),("RMF website "+str(sid),"https://www.rmfon.pl/stations/"+str(sid)+"/playlist")]
  for base,mount in [("https://rs101-krk.rmfstream.pl","rmf_fm"),("https://rs6-krk2.rmfstream.pl","rmf_polski_rock")]:
   for path in ["/metadata?type=json&mount=/"+mount,"/"+mount+"/metadata?type=json","/status-json.xsl?mount=/"+mount,"/stats?sid=1&json=1","/"+mount+"/playlist.m3u8"]:
    targets.append(("RMF stream metadata",base+path))
  sem=asyncio.Semaphore(6)
  async def check(n,u):
   async with sem:
    result=await p.evaluate("""async u=>{let c=new AbortController(),timer=setTimeout(()=>c.abort(),6500);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});let rd=r.body.getReader(),out='',total=0;try{while(total<24000){const {value,done}=await rd.read();if(done)break;total+=value.length;out+=new TextDecoder().decode(value,{stream:true});}}finally{rd.cancel().catch(()=>{});}return {status:r.status,mime:r.headers.get('content-type'),sample:out.slice(0,3500)}}catch(e){return {error:e.name}}finally{clearTimeout(timer)}}""",u)
    emit(kind="browser",station=n,url=u,**result)
  await asyncio.gather(*(check(n,u) for n,u in targets),*(asyncio.to_thread(icy,n,u) for n,u in STREAMS))
  await req.dispose();await b.close()
asyncio.run(main())
