"""Read-only, bounded diagnostics for the 23 stations still requiring metadata.
Probe only documented stream status endpoints at existing public stream hosts,
plus public directory page requests. No production changes."""
import asyncio,json,re,urllib.request,time
from pathlib import Path
from urllib.parse import urlsplit,urljoin,quote
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
STATIONS=json.loads(Path("scripts/rds-pending-23.json").read_text())
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def icy(url):
 try:
  with urllib.request.urlopen(urllib.request.Request(url,headers={"Icy-MetaData":"1","User-Agent":"Mozilla/5.0"}),timeout=7) as r:
   n=int(r.headers.get("icy-metaint","0"));d={"url":url,"name":r.headers.get("icy-name"),"interval":n}
   if not 0<n<65536:return d
   for _ in range(8):
    r.read(n);l=r.read(1)
    if not l:break
    raw=r.read(l[0]*16);m=re.search(rb"StreamTitle='(.*?)';",raw)
    if m and m[1]:d["title"]=m[1].decode("utf-8","replace");return d
   return d
 except Exception as e:return {"url":url,"error":str(e)[:140]}
def endpoints(url):
 p=urlsplit(url)
 if p.scheme!="https":return []
 base=p.scheme+"://"+p.netloc
 return [base+"/status-json.xsl",base+"/stats?sid=1&json=1",base+"/7.html",base+"/currentsong?sid=1"]
PAGES={
 "Radio Gniezno":["https://radiotrucker.com/pl/stations/radio-gniezno","https://radiospis.pl/stacja/gniezno/playlista","https://tuneyou.com/intl/pl/radio/pl/radio-gniezno-1043-fm"],
 "Bezpieczna Podróż":["https://uradio.pl/playlist/1600-radio-bezpieczna-podro.html","https://www.radioguide.fm/internet-radio-polska/radio-bezpieczna-podroz/playlist","https://www.odsluchane.eu/szukaj.php?r=424"],
 "Radio Kraków":["https://radiokrakow.pl/"],
 "Radio dla Ciebie - RDC":["https://www.rdc.pl/player"],
 "Muzyczne Radio":["https://muzyczneradio.pl/"],
 "Radio Kolor FM":["https://radiokolor.pl/"],
 "Folk Radio":["https://folkradio.pl/"],
 "Radio Ram":["https://radioram.pl/"]
}
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  sem=asyncio.Semaphore(6)
  async def check(name,url):
   async with sem:
    r=await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});if(!r.ok)return {status:r.status};let rd=r.body.getReader(),d=new TextDecoder(),s='';try{while(s.length<65536){let a=await rd.read();if(a.done)break;s+=d.decode(a.value,{stream:true})}}finally{rd.cancel().catch(()=>{})}return {status:r.status,mime:r.headers.get('content-type'),sample:s.slice(0,3500)}}catch(e){return {error:e.name,message:e.message}}}""",url)
   emit(kind="status",station=name,url=url,**r)
  async def station(s):
   urls=list(dict.fromkeys([s["url"]]+s["alternatives"]))[:2]
   async with sem:r=await asyncio.to_thread(icy,urls[0])
   emit(kind="icy",station=s["name"],**r)
   await asyncio.gather(*(check(s["name"],u) for u in set(e for x in urls for e in endpoints(x))))
  for i in range(0,len(STATIONS),4):await asyncio.gather(*(station(s) for s in STATIONS[i:i+4]))
  async def page_probe(name,url):
   async with sem:
    q=await b.new_page();requests=[];responses=[]
    def record(r):
     if r.request.resource_type in ["xhr","fetch"] and len(responses)<25:responses.append((r.url,r.status))
    q.on("response",record)
    try:
     await q.goto(url,wait_until="domcontentloaded",timeout=12000);await q.wait_for_timeout(4500)
     scripts=await q.locator("script[src]").evaluate_all("(a)=>a.map(x=>x.src).filter(s=>!/(google|facebook|analytics|adsystem|doubleclick|consent)/i.test(s)).slice(0,30)")
     emit(kind="directory_page",name=name,url=url,requests=responses,scripts=scripts,body=(await q.locator("body").inner_text())[:2200])
    except Exception as e:emit(kind="page_error",name=name,url=url,error=str(e)[:160])
    finally:await q.close()
  await asyncio.gather(*(page_probe(n,u) for n,urls in PAGES.items() for u in urls))
  req=await pw.request.new_context()
  for sid in [156,234]:
   try:
    r=await req.get("https://api.rmfon.pl/stations/"+str(sid),timeout=10000);j=await r.json();emit(kind="rmf_identity",id=sid,name=j.get("name"),mp3=j.get("mountpoint_mp3"),aac=j.get("mountpoint_aac"),image=j.get("img"))
   except Exception as e:emit(kind="rmf_error",id=sid,error=str(e)[:120])
  for url in ["https://rs101-krk.rmfstream.pl/rmf_funk","https://rs101-krk.rmfstream.pl/rmf_vibe","https://rs203-krk.rmfstream.pl/rmf_gamemusic"]:
   emit(kind="rmf_mount",**await asyncio.to_thread(icy,url))
  await req.dispose();await b.close()
asyncio.run(main())
