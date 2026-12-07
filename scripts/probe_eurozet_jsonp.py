"""Inspect official players and public JSONP without executing remote code in the PWA origin."""
import asyncio,json,re
from urllib.parse import urlsplit,parse_qs,urlencode
from playwright.async_api import async_playwright
PAGES=[("ZET history","https://player.radiozet.pl/Sprawdz-co-gralismy"),("ZET player","https://player.radiozet.pl/"),("Antyradio player","https://player.antyradio.pl/"),("Rock Radio","https://rockradio.pl/"),("RMF","https://www.rmfon.pl/")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def scan(browser,name,url):
 c=await browser.new_context();p=await c.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|squid.gazeta|onetrust",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  u=r.url
  if r.request.method!="GET" or re.search(r"token|auth|secret|password|session",u,re.I):return
  if re.search(r"rds\.eurozet\.pl|api\.rmfon\.pl|/metadata\?|onStation",u,re.I):
   found.add(u)
   try:
    t=await asyncio.wait_for(r.text(),4)
    if len(t)<200000:emit(kind="response",station=name,url=u,status=r.status,sample=t[:2200])
   except:pass
  if r.request.resource_type=="script" and re.search(r"radiozet|eurozet|antyradio|rmfon|tuba|rockradio",urlsplit(u).hostname or "",re.I):
   try:
    t=await asyncio.wait_for(r.text(),4)
    matches=list(re.finditer(r"history\.php|\.replace\([\"']TIME|fetchJsonp|/metadata\?|onStation|tuba9000|nowPlaying",t,re.I))
    for m in matches[:12]:emit(kind="script",station=name,url=u,context=t[max(0,m.start()-120):m.end()+250])
   except:pass
 def on(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on)
 try:
  await p.goto(url,wait_until="domcontentloaded",timeout=17000)
  await p.wait_for_timeout(6500)
 except Exception as e:emit(kind="error",station=name,error=str(e)[:160])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await c.close()
 return [(name,u) for u in found]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch()
  results=await asyncio.gather(*(scan(b,n,u) for n,u in PAGES))
  # Reissue only observed official JSONP requests, with a known callback. Read as text,
  # validate wrapper and parse JSON; do not execute any downloaded script in this phase.
  req=await pw.request.new_context(extra_http_headers={"Origin":"https://amigantomek.github.io"})
  for n,u in list(dict.fromkeys(x for a in results for x in a)):
   if "history.php" not in u and "/metadata?" not in u:continue
   p=urlsplit(u);q=parse_qs(p.query);key=next((k for k in ("callback","cb","jsonp") if k in q),None)
   if not key:continue
   q[key]=["amiganProbe"];test=p._replace(query=urlencode(q,doseq=True)).geturl()
   try:
    r=await req.get(test,timeout=8000);t=await r.text()
    m=re.fullmatch(r"\s*amiganProbe\((.*)\);?\s*",t,re.S);d=json.loads(m.group(1)) if m else None
    emit(kind="jsonp_test",station=n,url=test,status=r.status,valid=m is not None,body=str(d)[:3000] if d is not None else t[:250],cors=r.headers.get("access-control-allow-origin"))
   except Exception as e:emit(kind="jsonp_error",station=n,error=str(e)[:200])
  await req.dispose();await b.close()
asyncio.run(main())
