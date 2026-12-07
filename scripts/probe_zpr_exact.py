import asyncio,json,re
from playwright.async_api import async_playwright
BASE="https://front-api.grupazprmedia.pl"
IDS=[2070,2380,3990,3980,1070,4070,4990,6140,6030,6190,6040,5380,6070,6010,6090,2980]
PAGES=[("ESKA","https://player.eska.pl/"),("VOX","https://player.voxfm.pl/"),("ESKA2","https://player.eska2.pl/"),("ESKA Rock","https://player.eskarock.pl/"),("Plus","https://player.radioplus.pl/")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def catalog(b,n,u):
 p=await b.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search("analytics|doubleclick|gemius|googletag|onetrust",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 def on(r):
  if r.url.startswith(BASE+"/radios/v1/radio_stations/"):found.add(r.url)
 p.on("response",on)
 try:await p.goto(u,wait_until="domcontentloaded",timeout=14000);await p.wait_for_timeout(3500)
 except Exception as e:emit(kind="page_error",station=n,error=str(e)[:160])
 await p.close();return [(n,u) for u in found]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();urls=await asyncio.gather(*(catalog(b,n,u) for n,u in PAGES));req=await pw.request.new_context()
  for n,u in [("Plus",BASE+"/radios/v1/radio_stations/sc-aCKr-evLx-Muad/")]+[x for a in urls for x in a]:
   try:
    r=await req.get(u,timeout=6000);d=await r.json()
    if isinstance(d,list):
     for x in d:
      emit(kind="catalog",station=n,name=x.get("name"),dedicated_name=x.get("dedicated_name"),id=x.get("now_playing_url"),stream=x.get("stream_url"),ic=x.get("stream_ic"))
   except Exception as e:emit(kind="catalog_error",station=n,error=str(e)[:140])
  p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  sem=asyncio.Semaphore(5)
  async def check(i):
   async with sem:
    r=await p.evaluate("""async u=>{try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});let j=await r.json();return {status:r.status,current:j?.current??null}}catch(e){return {error:e.name}}}""",BASE+"/music/v2/now_playing/"+str(i)+"/")
    emit(kind="music",id=i,**r)
  await asyncio.gather(*(check(i) for i in IDS));await req.dispose();await b.close()
asyncio.run(main())
