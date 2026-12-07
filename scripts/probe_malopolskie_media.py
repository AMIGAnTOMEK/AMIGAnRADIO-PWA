import asyncio,json,re
from urllib.parse import urljoin,urlsplit
from playwright.async_api import async_playwright
URL="https://malopolskie-media.info/playlista/teraz.html"
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();sources=set();tasks=set()
  async def route(r):
   if r.request.resource_type in ("image","font","media") or re.search(r"analytics|doubleclick|facebook|googletag|youtube|gemius",r.request.url,re.I):await r.abort()
   else:await r.continue_()
  await p.route("**/*",route)
  async def inspect(r):
   if r.request.method!="GET" or not (urlsplit(r.url).hostname or "").endswith("malopolskie-media.info"):return
   if re.search(r"token|auth|secret|session|password|login",r.url,re.I):return
   try:
    if r.request.resource_type in ("xhr","fetch"):
     s=await asyncio.wait_for(r.text(),5);emit(kind="xhr",url=r.url,status=r.status,sample=s[:4500]);sources.add(r.url)
    elif r.request.resource_type=="script":
     s=await asyncio.wait_for(r.text(),5)
     for m in list(re.finditer(r"ajax|fetch\(|playlista|teraz|nowplaying|\.php",s,re.I))[:30]:
      emit(kind="js",url=r.url,context=s[max(0,m.start()-110):m.end()+180])
   except:pass
  def on(r):
   t=asyncio.create_task(inspect(r));tasks.add(t);t.add_done_callback(tasks.discard)
  p.on("response",on)
  try:
   r=await p.goto(URL,wait_until="domcontentloaded",timeout=18000);await p.wait_for_timeout(6500)
   emit(kind="page",status=r.status,url=p.url,title=await p.title(),body=(await p.locator("body").inner_text())[:9500])
   html=await p.content()
   for m in list(re.finditer(r"ajax|fetch\(|setInterval|nowplaying|playlista/teraz|\.php",html,re.I))[:40]:
    emit(kind="html",context=html[max(0,m.start()-100):m.end()+200])
   emit(kind="rows",rows=await p.locator("table tr").evaluate_all("(els)=>els.slice(0,70).map(e=>({text:e.innerText,html:e.outerHTML.slice(0,1200)}))"))
  except Exception as e:emit(kind="page_error",error=str(e)[:250])
  if tasks:await asyncio.wait(list(tasks),timeout=4)
  q=await b.new_page();origin="https://amigantomek.github.io/__rds_probe_only__";await q.route(origin,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await q.goto(origin)
  for u in list(dict.fromkeys([URL,"https://www.malopolskie-media.info/playlista/teraz.html"]+list(sources)))[:12]:
   r=await q.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});let t=await r.text();return {status:r.status,mime:r.headers.get('content-type'),length:t.length,sample:t.slice(0,1600)}}catch(e){return {error:e.name}}}""",u)
   emit(kind="cors",url=u,**r)
  await b.close()
asyncio.run(main())
