"""Read-only public player/stream diagnostics for RMF and Eurozet."""
import asyncio,json,re
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
PAGES=[("ZET Same Hity","https://player.radiozet.pl/Kanaly-muzyczne/Radio-ZET-Same-Hity"),("Antyradio Classic Rock","https://player.antyradio.pl/Kanaly-muzyczne/Antyradio-Classic-Rock"),("Antyradio Ballads","https://player.antyradio.pl/Kanaly-muzyczne/Antyradio-Ballads"),("RMF FM","https://www.rmfon.pl/")]
seen=set()
async def scan(b,n,u):
 p=await b.new_page();tasks=set();sources=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|onetrust|facebook|hotjar|adswizz|playerad",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  url=r.url
  if r.request.method!="GET" or re.search(r"token|auth|secret|session|password|uid=|login",url,re.I):return
  if r.request.resource_type in ("xhr","fetch") and re.search(r"player|stream|metadata|rds|nowplay|playlist|station",url,re.I):
   try:
    t=await asyncio.wait_for(r.text(),4)
    if len(t)<300000:
     emit(kind="response",station=n,url=url,status=r.status,sample=t[:5000])
     if re.search(r"\.m3u8",t,re.I):
      for x in re.findall(r'https?[^" <>,]+\.m3u8[^" <>,]*',t.replace("\\/","/"))[:20]:
       if not re.search(r"token|auth|secret|session",x,re.I):sources.add(x)
   except:pass
  if r.request.resource_type=="script" and re.search(r"eurozet|radiozet|antyradio|rmfon",urlsplit(url).hostname or "",re.I) and url not in seen:
   seen.add(url)
   try:
    t=await asyncio.wait_for(r.text(),5)
    pat=r"rds\.eurozet|nowPlayingInStation|nowPlayingUrl|metadataUrl|StreamTitle|icy-metaint|music_channel|/metadata\?|\.m3u8|/api/[^\"'\s]*(?:stream|player|rds|channel)|getRds|setRds|rds_artist"
    for m in list(re.finditer(pat,t,re.I))[:20]:
     emit(kind="script",station=n,url=url,context=t[max(0,m.start()-180):m.end()+350])
   except:pass
 def on(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on)
 try:
  await p.goto(u,wait_until="domcontentloaded",timeout=17000);await p.wait_for_timeout(3500)
  if n!="RMF FM":
   config=await p.locator("#player").evaluate("(el)=>({attrs:[...el.attributes].map(a=>[a.name,a.value]),desc:[...el.querySelectorAll('[data-stream],[data-url],[data-id],[data-rds],[data-src],audio,source')].slice(0,30).map(e=>({tag:e.tagName,attrs:[...e.attributes].filter(a=>!['class','style'].includes(a.name)).map(a=>[a.name,a.value])}))})")
   emit(kind="player_config",station=n,config=config)
   # Initiate the official channel player; audio bodies remain blocked.
   for selector in ["#player button[aria-label*='Odtwórz']","#player .icon-play","#player .player-control__play","#player .player__play"]:
    loc=p.locator(selector).first
    if await loc.count():
     try:await loc.click(timeout=1500,force=True);await p.wait_for_timeout(4500);break
     except:pass
 except Exception as e:emit(kind="page_error",station=n,error=str(e)[:180])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await p.close();return list(sources)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();sources=await asyncio.gather(*(scan(b,n,u) for n,u in PAGES))
  req=await pw.request.new_context()
  # Inspect official RMF station stream catalog, excluding tokenized URLs.
  for sid in [5,6,7]:
   u=f"https://api.rmfon.pl/stations/{sid}/streams"
   try:
    r=await req.get(u,timeout=7000);t=await r.text();emit(kind="rmf_stream_catalog",id=sid,status=r.status,sample=t[:9000])
   except Exception as e:emit(kind="error",id=sid,error=str(e)[:160])
  await req.dispose()
  p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  targets=list(dict.fromkeys([x for a in sources for x in a]))
  for url in targets[:15]:
   result=await p.evaluate("""async u=>{let c=new AbortController(),timer=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});return {status:r.status,url:r.url,body:(await r.text()).slice(0,6000)}}catch(e){return {error:e.name}}finally{clearTimeout(timer)}}""",url)
   emit(kind="hls_cors",url=url,**{k:v for k,v in result.items() if k!="url"})
  await b.close()
asyncio.run(main())
