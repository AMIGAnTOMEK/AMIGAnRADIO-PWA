"""Verify Online Radio Box current tracks against RMF streams; no production changes."""
import asyncio,json,re,urllib.request
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
STATIONS={"radiormf":"https://rs101-krk.rmfstream.pl/rmf_fm","rmfclassic":"https://rs203-krk.rmfstream.pl/rmf_classic","rmfmaxxx":"https://rs103-krk.rmfstream.pl/rmf_maxxx","rmfprl":"https://rs6-krk2.rmfstream.pl/rmf_prl","rmfpolskaprywatka":"https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka","rmfpolskirock":"https://rs6-krk2.rmfstream.pl/rmf_polski_rock","rmf80s":"https://rs9-krk2-cyfronet.rmfstream.pl/80S"}
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def icy(name,url):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={"Icy-MetaData":"1","User-Agent":"Mozilla/5.0"}),timeout=7) as r:
   n=int(r.headers.get("icy-metaint","0"))
   if not n:return emit(kind="icy",name=name,interval=n)
   for i in range(10):
    r.read(n);l=r.read(1)
    if not l:break
    raw=r.read(l[0]*16)
    if b"StreamTitle='" in raw:
     title=raw.split(b"StreamTitle='",1)[1].split(b"';",1)[0].decode("utf-8","replace")
     if title:return emit(kind="icy",name=name,title=title,interval=n)
 except Exception as e:emit(kind="icy_error",name=name,error=str(e)[:150])
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  async def check(name,url):
   result=await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});let reader=r.body.getReader(),s='';try{while(s.length<50000){let a=await reader.read();if(a.done)break;s+=new TextDecoder().decode(a.value,{stream:true})}}finally{reader.cancel().catch(()=>{})}return {status:r.status,mime:r.headers.get('content-type'),sample:s.slice(0,2000)}}catch(e){return {error:e.name,message:e.message}}}""",url);emit(kind="browser",name=name,url=url,**result)
  await asyncio.gather(*(check(n,u) for n in STATIONS for u in [f"https://scraper.onlineradiobox.com/pl.{n}",f"https://onlineradiobox.com/json/pl/{n}",f"https://onlineradiobox.com/json/pl/{n}/playlist/0",f"https://onlineradiobox.com/json/{n}/playlist/0"]),*(asyncio.to_thread(icy,n,u) for n,u in STATIONS.items()))
  q=await b.new_page()
  req=[]
  q.on("request",lambda r:req.append(r.url) if any(x in r.url for x in ["json/","scraper.","playlist","widget"]) else None)
  try:
   await q.goto("https://onlineradiobox.com/pl/radiormf/playlist/",wait_until="domcontentloaded",timeout=15000)
   await q.wait_for_timeout(6000)
   emit(kind="official_page",requests=list(dict.fromkeys(req))[:40],scripts=await q.locator("script[src]").evaluate_all("(a)=>a.map(x=>x.src).slice(0,30)"))
  except Exception as e:emit(kind="page_error",error=str(e)[:200])
  await b.close()
asyncio.run(main())
