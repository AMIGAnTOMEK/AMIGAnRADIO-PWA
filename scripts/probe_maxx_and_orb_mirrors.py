"""Verify alternate streams for ORB and inspect RMF MAXX public current metadata.
Only bounded reads from public endpoints. No changes to the production application."""
import asyncio,json,re,time,unicodedata,urllib.request
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
ORB="https://onlineradiobox.com"
SCR="https://scraper.onlineradiobox.com/pl."
CASES=[
("RMF - 80s Disco","rmf80disco",1507,"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco",109),
("RMF - Chillout","rfmchillout",1513,"https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout",11),
("RMF - Party","rfmparty",1495,"https://rs201-krk.rmfstream.pl/rmf_party",23),
("Polskie Radio PiK","radiopik1001",1458,"http://stream1.radiopik.pl:9004/;",None),
("Radio Vanessa","radiovanessa1003",1425,"https://s1.slotex.pl:7358/;",None),
("Super FM","super",96510,"http://stream.super.fm:8000/superfm.mp3",None),
("Radio Ram","radioram",1298,"https://stream2.prw.pl:8001/radioram",None),
("Radio Jura","radiojura938",1423,"http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3",None),
("Radio Strefa FM","strefa982",1452,"https://play.strefa.fm:8443/strefa.mp3",None)]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def norm(s):return "".join(c for c in unicodedata.normalize("NFKD",str(s).casefold()) if c.isalnum())
def mount(u):return urlsplit(u).path.strip("/").lower()
def raw_icy(u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"Icy-MetaData":"1","User-Agent":"Mozilla/5.0"}),timeout=7) as r:
   n=int(r.headers.get("icy-metaint","0"))
   out={"url":r.geturl(),"station":r.headers.get("icy-name"),"interval":n}
   if not 0<n<65536:return out
   for _ in range(10):
    r.read(n);l=r.read(1)
    if not l:break
    raw=r.read(l[0]*16)
    m=re.search(rb"StreamTitle='(.*?)';",raw)
    if m and m[1]:return dict(out,title=m[1].decode("utf-8","replace"))
   return out
 except Exception as e:return {"error":str(e)[:120]}
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  req=await pw.request.new_context();sem=asyncio.Semaphore(4)
  async def get(u):
   async with sem:
    try:
     r=await req.get(u,timeout=8000);return await r.json() if r.ok else {}
    except:return {}
  async def browser(u):
   async with sem:
    return await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});if(!r.ok)return {status:r.status};return {status:r.status,data:await r.json()}}catch(e){return {error:e.name}}}""",u)
  async def live(u):
   async with sem:return await asyncio.to_thread(raw_icy,u)
  async def verify(c):
   name,alias,oid,url,sid=c
   w=await browser(ORB+"/json/pl/"+alias+"/widget/");alt=w.get("data",{}).get("streamURL","")
   if not alt:return emit(kind="mirror_error",name=name,widget=w)
   a,z,n=await asyncio.gather(live(url),live(alt),browser(SCR+alias))
   d=n.get("data",{});title=d.get("title","");age=int(time.time())-int(d.get("updated") or 0)
   official=False
   if sid:
    st=await get("https://api.rmfon.pl/stations/"+str(sid));ms={str(st.get(k,"")).lower() for k in ["mountpoint_mp3","mountpoint_aac"]}
    official=mount(url) in ms and mount(alt) in ms and all((urlsplit(x).hostname or "").endswith(".rmfstream.pl") for x in [url,alt])
   match=bool(title and norm(title)==norm(a.get("title",""))==norm(z.get("title","")) and " - " in title)
   identity=d.get("alias")=="pl."+alias and d.get("stationId")==oid
   emit(kind="mirror",name=name,alias=alias,id=oid,primary=a,alternate=z,widget=alt,orb=title,age=age,cors=n.get("status"),official_mounts=official,match=match,identity=identity,passed=bool(identity and -10<=age<=600 and match))
  await asyncio.gather(*(verify(c) for c in CASES))
  aliases=["rmfmaxxxx951","rmfmaxx"]
  for alias in aliases:
   n,w,h=await asyncio.gather(browser(SCR+alias),browser(ORB+"/json/pl/"+alias+"/widget/"),browser(ORB+"/json/pl/"+alias+"/playlist/0"))
   emit(kind="maxx_orb",alias=alias,now=n,widget=w,history=h.get("data",{}).get("playlist",[])[:5])
  for url in ["https://rs101-krk.rmfstream.pl/rmf_maxxx","https://rs101-krk.rmfstream.pl/RMFMAXXX48","https://rs101-krk.rmfstream.pl/rmf_maxxx_poz","https://rs101-krk.rmfstream.pl/rmf_maxxx_kra","https://rs101-krk.rmfstream.pl/rmf_maxxx_byd"]:
   emit(kind="maxx_icy",stream=url,**await live(url))
  q=await b.new_page();tasks=set()
  async def route(r):
   if r.request.resource_type in ("image","font","media") or re.search(r"analytics|doubleclick|gemius|googletag|facebook|hotjar|adswizz",r.request.url,re.I):await r.abort()
   else:await r.continue_()
  await q.route("**/*",route)
  async def inspect(r):
   if r.request.method!="GET":return
   if r.request.resource_type in ("xhr","fetch") and re.search(r"rmf|maxx|playlist|nowplaying",r.url,re.I):
    try:
     t=await asyncio.wait_for(r.text(),4)
     if len(t)<150000:emit(kind="maxx_page_api",url=r.url,status=r.status,sample=t[:2000])
    except:pass
  def on(r):
   t=asyncio.create_task(inspect(r));tasks.add(t);t.add_done_callback(tasks.discard)
  q.on("response",on)
  try:
   await q.goto("https://www.rmfmaxx.pl/muzyka/playlista",wait_until="domcontentloaded",timeout=17000);await q.wait_for_timeout(4000)
   emit(kind="maxx_official_page",url=q.url,body=(await q.locator("body").inner_text())[:3000])
  except Exception as e:emit(kind="maxx_page_error",error=str(e)[:150])
  if tasks:await asyncio.wait(list(tasks),timeout=5)
  await req.dispose();await b.close()
asyncio.run(main())
