import asyncio,json,re
from playwright.async_api import async_playwright
async def inspect(b,name,url):
 p=await b.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|squid.gazeta|onetrust",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  u=r.url
  if r.request.method!="GET":return
  if re.search(r"onStation|rds.eurozet.pl|nowplaying",u,re.I):found.add(u)
  if r.request.resource_type=="script" and re.search(r"tuba|eurozet|radiozet|rockradio",u,re.I):
   try:
    t=await asyncio.wait_for(r.text(),5)
    for m in list(re.finditer(r"onStation|history\.php|startDate=TIME|tuba9000|RADIO_ROCK",t,re.I))[:8]:
     print(json.dumps({"station":name,"script":u,"context":t[max(0,m.start()-200):m.end()+300]},ensure_ascii=False),flush=True)
   except:pass
 def on_response(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on_response)
 try:
  await p.goto(url,wait_until="domcontentloaded",timeout=18000);await p.wait_for_timeout(6500)
  html=await p.content()
  for m in list(re.finditer(r"onStation|tuba9000|RADIO_ROCK|stationId|station_id",html,re.I))[:16]:
   print(json.dumps({"station":name,"html":html[max(0,m.start()-100):m.end()+150]},ensure_ascii=False),flush=True)
 except Exception as e:print(json.dumps({"station":name,"error":str(e)[:150]}),flush=True)
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await p.close();return [(name,u) for u in found]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch()
  pages=[("Rock Radio","https://rockradio.tuba.pl/RockRadio/0,0.html"),("Radio ZET","https://www.radiozet.pl/"),("Antyradio","https://www.antyradio.pl/")]
  results=await asyncio.gather(*(inspect(b,n,u) for n,u in pages))
  p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  for n,u in [x for a in results for x in a]:
   if not re.search(r"onStation|history\.php",u) or re.search(r"token|auth|secret",u,re.I):continue
   r=await p.evaluate("""async u=>{try{const r=await fetch(u,{mode:'cors',credentials:'omit',signal:AbortSignal.timeout(8000)});return {status:r.status,sample:(await r.text()).slice(0,2000)}}catch(e){return {error:e.name}}}""",u)
   print(json.dumps({"station":n,"url":u,**r},ensure_ascii=False),flush=True)
  await b.close()
asyncio.run(main())
