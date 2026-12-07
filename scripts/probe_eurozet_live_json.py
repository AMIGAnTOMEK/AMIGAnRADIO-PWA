"""Verify official channel config and current Eurozet JSON endpoints from PWA origin."""
import asyncio,json,re
from urllib.parse import urljoin,urlsplit
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
PAGES=[("ZET Same Hity","https://player.radiozet.pl/Kanaly-muzyczne/Radio-ZET-Same-Hity")]+[(x,"https://player.antyradio.pl/Kanaly-muzyczne/Antyradio-"+x.replace(" ","-")) for x in ["Classic Rock","Ballads","Greatest","Hard","Made In Poland","Makak","Unplugged","Covers"]]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();req=await pw.request.new_context()
  async def config(n,u):
   try:
    r=await req.get(u,timeout=9000);t=await r.text()
    m=re.search(r'<div\b[^>]*\bid="player"[^>]*>',t)
    if not m:emit(kind="no_player",station=n,status=r.status);return
    m=re.search(r'data-id="(\d+)"',m.group(0))
    if not m:return
    sid=m.group(1);c=await req.get(urljoin(u,"/api/channels/(channel)/"+sid),timeout=7000);d=await c.json()
    x=next((x for x in d if str(x.get("node_id"))==sid),{})
    rds=x.get("rds");stream=x.get("player",{}).get("stream");emit(kind="config",station=n,title=x.get("title"),rds=rds,stream=stream)
    if rds and urlsplit(rds).hostname=="rds.eurozet.pl":return n,rds.replace("http://","https://",1)
   except Exception as e:emit(kind="error",station=n,error=str(e)[:180])
  results=await asyncio.gather(*(config(n,u) for n,u in PAGES))
  p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  async def probe(n,u):
   try:
    r=await req.get(u,timeout=7000);t=await r.text();emit(kind="http",station=n,url=u,status=r.status,cors=r.headers.get("access-control-allow-origin"),mime=r.headers.get("content-type"),sample=t[:2300])
   except Exception as e:emit(kind="http_error",station=n,error=str(e)[:160])
   result=await p.evaluate("""async u=>{try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});return {status:r.status,body:(await r.text()).slice(0,2300)}}catch(e){return {error:e.name}}}""",u)
   emit(kind="browser",station=n,url=u,**result)
  targets=list(dict.fromkeys([x for x in results if x]+[("ZET known","https://rds.eurozet.pl/reader/var/zethit_new.json"),("Classic Rock known","https://rds.eurozet.pl/reader/var/antcla_new.json"),("Ballads known","https://rds.eurozet.pl/reader/var/antbal_new.json")]))
  await asyncio.gather(*(probe(n,u) for n,u in targets))
  await req.dispose();await b.close()
asyncio.run(main())
