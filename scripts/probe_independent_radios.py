"""Discover public music metadata for independent and regional broadcasters."""
import asyncio,json,re
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
PAGES=[("357","https://radio357.pl/twoje-357/playlista/"),("357 live","https://radio357.pl/"),("Nowy Swiat","https://nowyswiat.online/playlista"),("Weekend","https://weekendfm.pl/"),("Radio 90","https://www.radio90.pl/"),("Radio Jura","https://www.radiojura.pl/"),("Radio Gra","https://radiogra.pl/"),("Radio Afera","https://www.afera.com.pl/"),("Radio Leliwa","https://leliwa.pl/"),("Radio Rekord","https://radiorecord.pl/")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def scan(b,n,u):
 p=await b.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|onetrust|facebook|hotjar|google-analytics",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  url=r.url
  if r.request.method!="GET" or re.search(r"token|auth|secret|session|password|uid=|login",url,re.I):return
  if r.request.resource_type in ("xhr","fetch") and re.search(r"track|song|play|music|rds|metadata|audyc|ramow|current|teraz|api/",url,re.I):
   try:
    t=await asyncio.wait_for(r.text(),4)
    if len(t)<250000 and re.search(r"artist|title|song|utwor|utwór|wykonaw|track",t,re.I):
     found.add(url);emit(kind="source",station=n,url=url,status=r.status,sample=t[:1600])
   except:pass
  if r.request.resource_type=="script" and not re.search(r"jquery|bootstrap|wordpress|wp-includes|react|vue|gtm|gtag",url,re.I):
   try:
    t=await asyncio.wait_for(r.text(),4)
    for m in list(re.finditer(r"https?://[^\"'\s<>\\]+(?:nowplaying|now_playing|playing\.json|playlist|metadata|status-json|/rds)[^\"'\s<>\\]*",t,re.I))[:8]:
     candidate=m.group(0)
     if not re.search(r"token|auth|secret|session|password|login",candidate,re.I):emit(kind="script",station=n,url=url,candidate=candidate[:300])
   except:pass
 def on(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on)
 try:await p.goto(u,wait_until="domcontentloaded",timeout=17000);await p.wait_for_timeout(4500)
 except Exception as e:emit(kind="error",station=n,error=str(e)[:160])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await p.close();return [(n,u) for u in found]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();sources=await asyncio.gather(*(scan(b,n,u) for n,u in PAGES));p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  targets=list(dict.fromkeys([("357 candidate","https://stream.radio357.pl/now/playing.json"),("357 playlist","https://playlista.radio357.pl/"),("Krakow","https://radiokrakow.pl/api/player/now-playing?s=www")]+[x for a in sources for x in a]))
  sem=asyncio.Semaphore(5)
  async def check(n,u):
   async with sem:
    r=await p.evaluate("""async u=>{try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});let t=await r.text();return {status:r.status,mime:r.headers.get('content-type'),sample:t.slice(0,2000)}}catch(e){return {error:e.name}}}""",u)
    emit(kind="cors",station=n,url=u,**r)
  await asyncio.gather(*(check(n,u) for n,u in targets[:30]));await b.close()
asyncio.run(main())
