"""One-off discovery of public metadata for existing stations. No persistent service."""
import asyncio,json,re
from urllib.parse import urljoin,urlsplit
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
REVMA=[("Radio Mega","q18ty3qhwzzuv"),("Radio Disco","cvswvmyewzzuv"),("Radio Nuta","0004tehdxzzuv"),("Radio Kolor FM","zbq79057xd3vv"),("Radio ONY","yxv344rra2zuv"),("Muzyczne Radio","umvz3dg5072vv"),("Radio Nowy Świat","ypqt40u0x1zuv")]
PAGES=[("Radio Mega","https://radiomega.pl/"),("Radio Disco","https://radiodisco.pl/"),("Radio Nuta","https://radionuta.pl/"),("Radio Kolor FM","https://radiokolor.pl/"),("Radio ONY","https://radioony.pl/"),("Muzyczne Radio","https://muzyczneradio.pl/"),("Radio Nowy Świat","https://nowyswiat.online/"),("Rock Radio","https://rockradio.pl/"),("Rock Radio player","https://player.rockradio.pl/"),("Tuba","https://fm.tuba.pl/"),("Radio ZET","https://www.radiozet.pl/"),("Antyradio","https://www.antyradio.pl/")]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def allowed(u):
 p=urlsplit(u)
 return p.scheme=="https" and not re.search(r"token|auth|secret|password|session|tracking|email|uid|signature",p.query,re.I) and not re.search(r"doubleclick|google|squid.gazeta|gemius|analytics|adsystem|cookie|facebook|consent|onetrust|yieldbird|hotjar",p.hostname or "",re.I)
SIGNAL=re.compile(r"playlist|\.m3u8|onStation|now.?play|current.?song|metadata|recent.?track|history\.php|rds|ostatnio|gralismy|graliśmy",re.I)
async def fetch(p,u):
 return await p.evaluate("""async u=>{let c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});if(!r.body)return {status:r.status};const reader=r.body.getReader(),d=new TextDecoder();let text='',bytes=0;try{for(;;){let x=await reader.read();if(x.done)break;bytes+=x.value.length;if(bytes>1500000)return {status:r.status,error:'too_large'};text+=d.decode(x.value,{stream:true});}return {status:r.status,url:r.url,mime:r.headers.get('content-type'),text:text+d.decode()}}finally{reader.cancel().catch(()=>{})}}catch(e){return {error:e.name}}finally{clearTimeout(t)}}""",u)
async def browse(browser,name,url):
 c=await browser.new_context();p=await c.new_page();found=set();paths=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or not allowed(r.request.url):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 async def response(r):
  u=r.url
  if not allowed(u) or r.request.method!="GET":return
  if r.request.resource_type in ("xhr","fetch") and SIGNAL.search(u):found.add(u)
  if r.request.resource_type=="script" and len(paths)<70:
   try:
    text=await asyncio.wait_for(r.text(),5)
    if len(text)>3500000:return
    for m in re.finditer(r'''["']((?:https?://|/)[^"'\\\s<>]{4,250})["']''',text):
     v=m.group(1)
     if SIGNAL.search(v) and not re.search(r"\.(?:jpg|png|svg|js|css)(?:\?|$)",v,re.I) and not re.search(r"token|auth|secret|password|session",v,re.I):paths.add(v)
   except:pass
 def on_response(r):
  t=asyncio.create_task(response(r));tasks.add(t);t.add_done_callback(tasks.discard)
 p.on("response",on_response)
 try:
  await p.goto(url,wait_until="domcontentloaded",timeout=17000)
  await p.wait_for_timeout(5000)
  html=await p.content()
  for m in re.finditer(r'https?://[^"\'<>\s]+\.m3u8[^"\'<>\s]*',html):
   v=m.group(0).replace("&amp;","&")
   if allowed(v):found.add(v)
  # Search for explicit tuba ID URLs in the published HTML, not invented mappings.
  for m in re.finditer(r'https?://fm\.tuba\.pl/[^"\'<>\s]+',html):
   v=m.group(0).replace("&amp;","&")
   if allowed(v) and SIGNAL.search(v):found.add(v)
 except Exception as e:emit(kind="page_error",station=name,error=str(e)[:150])
 if tasks:await asyncio.wait(list(tasks),timeout=4)
 await c.close()
 emit(kind="discovery",station=name,urls=sorted(found)[:25],script_paths=sorted(paths)[:35])
 return [(name,u) for u in found]
async def probe_hls(p,name,mount,u):
 for _ in range(3):
  r=await fetch(p,u);txt=r.get("text","")
  if not txt.startswith("#EXTM3U"):
   emit(kind="hls_failed",station=name,url=u,status=r.get("status"),error=r.get("error"));return False
  base=r.get("url",u)
  if mount not in urlsplit(base).path:emit(kind="wrong_mount",station=name,url=base);return False
  lines=txt.splitlines()
  if "#EXT-X-STREAM-INF" in txt:
   nexts=[x for x in lines if x and not x.startswith("#")]
   if not nexts:return False
   u=urljoin(base,nexts[0]);continue
  tags=[x for x in lines if x.startswith("#EXTINF:")][-4:]
  emit(kind="hls_verified",station=name,mount=mount,url=base,tags=tags,has_music=any('title="' in t and 'artist="' in t for t in tags))
  return any('title="' in t and 'artist="' in t for t in tags)
 return False
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True)
  sem=asyncio.Semaphore(5)
  async def run(n,u):
   async with sem:return await browse(browser,n,u)
  results=await asyncio.gather(*(run(n,u) for n,u in PAGES))
  candidates=[x for a in results for x in a]
  c=await browser.new_context();p=await c.new_page()
  u=ORIGIN+"/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  async def revma(name,mount):
   known=[v for _,v in candidates if mount in urlsplit(v).path and ".m3u8" in v and urlsplit(v).hostname.endswith(".rcs.revma.com")]
   # Standard Revma manifest path candidates, verified only if actual HLS response matches mount.
   for v in list(dict.fromkeys(known+["https://stream.rcs.revma.com/"+mount+"/playlist.m3u8","https://stream-eu-a.rcs.revma.com/"+mount+"/playlist.m3u8","https://stream.rcs.revma.com/"+mount+"/hls/playlist.m3u8"])):
    if await probe_hls(p,name,mount,v):break
  await asyncio.gather(*(revma(n,m) for n,m in REVMA))
  for name,u in list(dict.fromkeys(candidates))[:40]:
   if ".m3u8" in u or not allowed(u) or not re.search(r"tuba\.pl|eurozet\.pl|rmfon\.pl|radiozet\.pl|antyradio\.pl",urlsplit(u).hostname or ""):continue
   r=await fetch(p,u);txt=r.pop("text","");sample=None
   try:
    d=json.loads(txt)
    if isinstance(d,list):sample=[{k:v for k,v in x.items() if isinstance(v,(str,int,float)) and re.search(r"artist|song|title|name|station|id|time",k,re.I)} for x in d[:3] if isinstance(x,dict)]
    elif isinstance(d,dict):sample={"keys":list(d)[:25]}
   except:pass
   emit(kind="metadata_cors",station=name,url=u,**r,sample=sample)
  await browser.close()
if __name__=="__main__":asyncio.run(main())
