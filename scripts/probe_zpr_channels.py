"""Verify official ZPR music metadata with exact stream mapping and browser CORS."""
import asyncio,json,re,subprocess,tempfile
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
BASE="https://front-api.grupazprmedia.pl"
PAGES=[("Plus","https://player.radioplus.pl/"),("Eska","https://www.eska.pl/"),("Eska Rock","https://www.eskarock.pl/"),("VOX FM","https://www.voxfm.pl/"),("SuperNova","https://www.radiosupernova.pl/"),("ZET Same Hity","https://player.radiozet.pl/Kanaly-muzyczne/Radio-ZET-Same-Hity"),("Antyradio Classic Rock","https://player.antyradio.pl/Kanaly-muzyczne/Antyradio-Classic-Rock"),("Antyradio Ballads","https://player.antyradio.pl/Kanaly-muzyczne/Antyradio-Ballads")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def simplify(v):
 if isinstance(v,list):return [simplify(x) for x in v[:100]]
 if not isinstance(v,dict):return v
 return {k:v[k] for k in ("name","dedicated_name","station_id","now_playing_url","stream_ic","stream_url","uid","artists","media_id","is_published") if k in v}
async def inspect(b,name,url):
 p=await b.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|gemius|googletag|onetrust|facebook",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  u=r.url
  if r.request.method!="GET" or re.search(r"token|auth|secret|session|password|uid=",u,re.I):return
  if u.startswith(BASE+"/") and re.search(r"radio_stations/|radio_station_details/|now_playing/",u):found.add(u)
  if re.search(r"rds|now.?play|metadata|playlist",u,re.I) and re.search(r"eurozet|radiozet|antyradio",urlsplit(u).hostname or "",re.I) and r.request.resource_type in ("fetch","xhr","script"):
   if r.request.resource_type=="script" and not re.search(r"history\.php|rds\.eurozet",u):return
   try:emit(kind="eurozet_request",station=name,url=u,status=r.status,sample=(await asyncio.wait_for(r.text(),4))[:1200])
   except:pass
 def on(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on)
 try:
  await p.goto(url,wait_until="domcontentloaded",timeout=17000);await p.wait_for_timeout(5000)
  if "Antyradio" in name or "ZET" in name:
   html=await p.content()
   for m in list(re.finditer(r"data-station|ZETHIT|ANTBAL|ANTCLA|nowPlaying|rds\.eurozet|streamUrl",html,re.I))[:12]:emit(kind="channel_html",station=name,context=html[max(0,m.start()-120):m.end()+180])
 except Exception as e:emit(kind="page_error",station=name,error=str(e)[:160])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await p.close();return [(name,u) for u in found]
async def browser_fetch(p,u):
 return await p.evaluate("""async u=>{let c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});return {status:r.status,text:(await r.text()).slice(0,2000000)}}catch(e){return {error:e.name}}finally{clearTimeout(t)}}""",u)
def icy(url):
 with tempfile.TemporaryDirectory() as d:
  h=Path(d)/"h";b=Path(d)/"b"
  try:
   subprocess.run(["curl","-sS","-L","--max-time","8","--max-filesize","350000","-H","Icy-MetaData: 1","-D",str(h),"-o",str(b),url],capture_output=True,timeout=10)
   iv=int(re.findall(r"^icy-metaint:\s*(\d+)",h.read_text(errors="replace"),re.I|re.M)[-1]);data=b.read_bytes();p=0
   for _ in range(12):
    p+=iv
    if p>=len(data):break
    n=data[p]*16;p+=1;m=re.search(rb"StreamTitle='(.*?)';",data[p:p+n],re.S)
    if m and m.group(1).strip():return m.group(1).decode("utf-8","replace")
    p+=n
  except Exception:pass
 return None
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();results=await asyncio.gather(*(inspect(b,n,u) for n,u in PAGES));p=await b.new_page();url="https://amigantomek.github.io/__rds_probe_only__";await p.route(url,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(url)
  sources=dict((u,n) for n,u in [("Plus",BASE+"/music/v2/now_playing/4990/"),("Plus catalog",BASE+"/radios/v1/radio_stations/sc-aCKr-evLx-Muad/")]+[x for a in results for x in a])
  for u,n in list(sources.items())[:35]:
   r=await browser_fetch(p,u);txt=r.pop("text","")
   try:
    data=json.loads(txt)
    sample=simplify(data.get("current",{})) if isinstance(data,dict) and "current" in data else simplify(data)
   except Exception:sample=None
   emit(kind="cors",station=n,url=u,**r,sample=sample)
  for i in range(2):
   r=await browser_fetch(p,BASE+"/music/v2/now_playing/4990/")
   try:cur=simplify(json.loads(r.get("text","{}")).get("current",{}))
   except Exception:cur=None
   titles=await asyncio.gather(*(asyncio.to_thread(icy,u) for u in ["https://waw.ic.smcdn.pl/4070-1.mp3","https://pl.cdn.eurozet.pl/plu-waw.mp3"]))
   emit(kind="plus_match",round=i,api=cur,original_icy=titles[0],official_icy=titles[1])
   if i==0:await asyncio.sleep(15)
  await b.close()
asyncio.run(main())
