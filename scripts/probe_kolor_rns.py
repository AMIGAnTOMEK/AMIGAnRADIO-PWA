import asyncio,json,re
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
SITES=[("Kolor","https://radiokolor.pl/player/"),("Kolor home","https://radiokolor.pl/"),("Nowy Swiat","https://nowyswiat.online/playlista")]
DIRECT=[("Nowy Swiat Icecast","https://stream.nowyswiat.online/status-json.xsl"),("Mega API","https://www.revma.com/api/stations/q18ty3qhwzzuv/now_playing/")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def browse(b,n,u):
 p=await b.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|facebook|consent",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  url=r.url
  if r.request.method!="GET":return
  if not re.search(r"radiokolor\.pl|nowyswiat\.online|revma\.com",urlsplit(url).hostname or "") or re.search(r"token|auth|secret|session|password|uid",url,re.I):return
  if r.request.resource_type in ("fetch","xhr"):found.add(url)
  if r.request.resource_type=="script":
   try:
    t=await asyncio.wait_for(r.text(),5)
    for m in list(re.finditer(r"now.?play|currently.?play|current.?track|playlist|wp-json|ajaxurl|admin-ajax",t,re.I))[:8]:
     s=t[max(0,m.start()-110):m.end()+180]
     if re.search(r"url|fetch|ajax|api|http",s,re.I):emit(station=n,script=url,context=s)
   except:pass
 def on(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on)
 try:
  await p.goto(u,wait_until="domcontentloaded",timeout=17000);await p.wait_for_timeout(6500)
  html=await p.content()
  for m in list(re.finditer(r"Teraz gramy|nowplaying|now_playing|wp-json|admin-ajax|api/playlist",html,re.I))[:12]:emit(station=n,context=html[max(0,m.start()-100):m.end()+250])
 except Exception as e:emit(station=n,error=str(e)[:150])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await p.close();return [(n,v) for v in found]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();results=await asyncio.gather(*(browse(b,n,u) for n,u in SITES));p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  for n,u in list(dict.fromkeys(DIRECT+[x for a in results for x in a]))[:20]:
   if re.search(r"token|auth|secret|session|password",u,re.I):continue
   r=await p.evaluate("""async u=>{try{const r=await fetch(u,{mode:'cors',credentials:'omit',signal:AbortSignal.timeout(6000)});return {status:r.status,sample:(await r.text()).slice(0,2000)}}catch(e){return {error:e.name}}}""",u)
   emit(station=n,url=u,**r)
  await b.close()
asyncio.run(main())
