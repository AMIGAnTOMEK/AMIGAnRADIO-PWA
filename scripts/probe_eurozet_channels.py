"""Read-only public channel metadata discovery; no application changes."""
import asyncio,json,re,time
from urllib.parse import urlencode,urlsplit
from playwright.async_api import async_playwright
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
PAGES=[("ZET","https://player.radiozet.pl/"),("Antyradio","https://player.antyradio.pl/"),("Plus","https://www.radioplus.pl/"),("Plus player","https://player.radioplus.pl/"),("Rock","https://rockradio.pl/")]
async def inspect(b,name,url):
 p=await b.new_page();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|onetrust|facebook",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  u=r.url
  if r.request.method!="GET" or re.search(r"token|auth|secret|session|password|uid",u,re.I):return
  if r.request.resource_type in ("fetch","xhr") and re.search(r"station|playlist|playing|rds|channel|history|song|track",u,re.I):
   try:
    t=await asyncio.wait_for(r.text(),4)
    if len(t)<300000:emit(kind="response",station=name,url=u,status=r.status,sample=t[:2500])
   except:pass
  if r.request.resource_type=="script" and re.search(r"radiozet|antyradio|radioplus|eurozet|rockradio|smcdn",urlsplit(u).hostname or "",re.I):
   try:
    t=await asyncio.wait_for(r.text(),4)
    for m in list(re.finditer(r"ZETHIT|ANTCOV|ANTGRE|ANTPOL|ANTMAK|ANTUNP|ANTBAL|ANTHAR|history\.php|emitter=|nowPlayingUrl|now_playing|onStation|4070-1|tuba9000",t,re.I))[:12]:
     emit(kind="script",station=name,url=u,context=t[max(0,m.start()-160):m.end()+200])
   except:pass
 def on(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on)
 try:
  await p.goto(url,wait_until="domcontentloaded",timeout=17000);await p.wait_for_timeout(5000)
  html=await p.content()
  for m in list(re.finditer(r"ZETHIT|ANTCOV|ANTGRE|ANTPOL|ANTMAK|ANTUNP|ANTBAL|ANTHAR|data-station|4070-1|tuba9000|onStation",html,re.I))[:20]:emit(kind="html",station=name,context=html[max(0,m.start()-140):m.end()+200])
  links=await p.locator("a[href]").evaluate_all("(a)=>a.map(x=>({text:x.innerText,href:x.href})).filter(x=>/same hity|covers|greatest|made in poland|makak|unplugged|ballads|classic rock|hard|co grali|playlista/i.test(x.text)).slice(0,30)")
  emit(kind="links",station=name,links=links)
 except Exception as e:emit(kind="error",station=name,error=str(e)[:160])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await p.close()
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();await asyncio.gather(*(inspect(b,n,u) for n,u in PAGES));await b.close()
  req=await pw.request.new_context()
  hour=int(time.time())//3600*3600
  # Candidate emitter spellings are not considered confirmed station mappings.
  candidates=["zethit","zet-hity","zetsamehity","antcov","antgre","antpol","antmak","antunp","antbal","anthar","antyradio-covers","antyradio-greatest","antyradio-made-in-poland","antyradio-makak","antyradio-unplugged","antyradio-ballads","antyradio-hard","rockradio","radioplus","plus"]
  sem=asyncio.Semaphore(5)
  async def probe(emitter):
   async with sem:
    url="https://rds.eurozet.pl/reader/history.php?"+urlencode({"true":"jsonData","startDate":hour,"emitter":emitter,"trackCount":20})
    try:
     r=await req.get(url,timeout=6000);t=await r.text();m=re.fullmatch(r"\s*jsonData\((.*)\);?\s*",t,re.S);d=json.loads(m.group(1)) if m else {};rows=d.get("messages",[[]])[0]
     emit(kind="candidate",emitter=emitter,status=r.status,count=len(rows),recent=[{k:x.get(k) for k in ("rds_artist","rds_title","rds_start")} for x in rows[-3:]])
    except Exception as e:emit(kind="candidate_error",emitter=emitter,error=str(e)[:150])
  await asyncio.gather(*(probe(e) for e in candidates));await req.dispose()
asyncio.run(main())
