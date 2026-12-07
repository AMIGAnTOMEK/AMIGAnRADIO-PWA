"""One-off public metadata discovery, using actual browser CORS; no production changes."""
import asyncio,json,re
from urllib.parse import urlsplit,urljoin,parse_qsl
from playwright.async_api import async_playwright

ORIGIN="https://amigantomek.github.io"
PAGES=[
 ("Radio ZET","https://player.radiozet.pl/"),
 ("Radio ZET history","https://player.radiozet.pl/Sprawdz-co-gralismy"),
 ("Antyradio","https://player.antyradio.pl/"),
 ("RMF FM","https://live.rmf.fm/"),
 ("RMF ON","https://www.rmfon.pl/"),
 ("Radio Kraków","https://radiokrakow.pl/player"),
 ("Radio Yanosik","https://radioyanosik.pl/"),
 ("Polskie Radio Jedynka","https://jedynka.polskieradio.pl/"),
 ("TOK FM","https://audycje.tokfm.pl/player/v2/-1"),
 ("Radio Złote Przeboje","https://zloteprzeboje.pl/"),
]
SEEDS=[
 ("TOK FM candidate","https://api.podcast.radioagora.pl/api/nowPlayingForMobile"),
 ("Polskie Radio stations","https://apipr.polskieradio.pl/api/stacje"),
]
SIGNAL=re.compile(r"now.?play|currently.?play|current.?song|current.?track|last.?play|playlist|playing|metadata|song|utwor|utwór|gralismy|graliśmy|track|audycj|schedule|ramowk|ramówk|onair|on-air",re.I)
TRASH=re.compile(r"analytics|googletag|doubleclick|facebook|yieldbird|onetrust|gemius|adservice|pushpushgo|tracking|consent|sentry|hotjar|clarity|advert|cookie|metrics",re.I)
KEYS=re.compile(r"^(title|artist|song|track|performer|author|station|channel|name|start|end|date|time|timestamp|duration|current|nowplaying|played_at|artistname|songtitle|tracktitle|wykonawca|tytul|tytuł|id|type|starttime|endtime)$",re.I)
def emit(**d): print(json.dumps(d,ensure_ascii=False),flush=True)
def public_url(url):
 p=urlsplit(url)
 if p.scheme!="https" or p.username or p.password or TRASH.search(p.netloc): return False
 if any(re.search(r"token|secret|auth|session|user|email|key|password|signature|uid",k,re.I) for k,v in parse_qsl(p.query)): return False
 return True
def shape(data,depth=0):
 if depth>3:return None
 if isinstance(data,list):return [shape(x,depth+1) for x in data[:2]]
 if isinstance(data,dict):
  out={}
  for k,v in list(data.items())[:50]:
   if KEYS.match(k) and isinstance(v,(str,int,float)) and not isinstance(v,bool):
    out[k]=str(v)[:140]
   elif isinstance(v,(dict,list)):
    child=shape(v,depth+1)
    if child:out[k]=child
  return out
 return None
def scan_scripts(text):
 # Only actual string literals from the fetched JavaScript, not invented API URLs.
 found=set()
 for m in re.finditer(r'''["']((?:https?://|/)[^"'\\\s<>]{3,250})["']''',text):
  value=m.group(1)
  if SIGNAL.search(value) and not TRASH.search(value) and not re.search(r"\.(?:jpg|jpeg|png|svg|mp3|aac|woff2?)(?:\?|$)",value,re.I):found.add(value)
 return sorted(found)[:30]
async def inspect(browser,name,url):
 ctx=await browser.new_context(ignore_https_errors=False,accept_downloads=False)
 page=await ctx.new_page()
 network=[];js=[];tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or TRASH.search(r.request.url):
   await r.abort()
  else:await r.continue_()
 await page.route("**/*",route)
 async def response(r):
  u=r.url
  if not public_url(u) or TRASH.search(u) or r.request.method!="GET":return
  t=r.request.resource_type
  ct=(await r.all_headers()).get("content-type","")
  if t in ("fetch","xhr") and ("json" in ct or "xml" in ct or SIGNAL.search(u)):
   try:
    data=await asyncio.wait_for(r.body(),5)
    if len(data)>1000000:return
    try:sample=shape(json.loads(data))
    except Exception:sample={"text_prefix":data[:300].decode("utf-8","replace")} if "xml" in ct else {}
    network.append((u,r.status,sample))
   except Exception:pass
  if t=="script" and len(js)<30 and not TRASH.search(u):
   try:
    body=await asyncio.wait_for(r.text(),5)
    if len(body)<3500000:
     hits=scan_scripts(body)
     if hits:js.append((u,hits))
   except Exception:pass
 def on_response(r):
  task=asyncio.create_task(response(r));tasks.add(task);task.add_done_callback(tasks.discard)
 page.on("response",on_response)
 try:
  await page.goto(url,wait_until="domcontentloaded",timeout=18000)
  await page.wait_for_timeout(6500)
 except Exception as e:emit(kind="page_error",station=name,error=str(e)[:200])
 if tasks:await asyncio.wait(list(tasks),timeout=5)
 for u,status,sample in network[:25]:emit(kind="official_response",station=name,url=u,status=status,sample=sample)
 for u,hits in js:emit(kind="script_candidates",station=name,script=u,paths=hits)
 await ctx.close()
 # Browser test from the exact production origin, using a local blank document at that origin.
 corsctx=await browser.new_context()
 p=await corsctx.new_page()
 probe=ORIGIN+"/__rds_probe_only__"
 await p.route(probe,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"))
 await p.goto(probe)
 candidates={u for u,_,_ in network if public_url(u)}
 for jsurl,hits in js:
  for hit in hits:
   if "{" in hit or "}" in hit or "%" in hit or "$" in hit or "<" in hit:continue
   candidate=urljoin(url,hit)
   if public_url(candidate) and (SIGNAL.search(candidate)) and not re.search(r"\.(?:js|css|m3u8)(?:\?|$)",candidate):candidates.add(candidate)
 for seed_name,seed in SEEDS:
  if seed_name.startswith(name.split()[0]):candidates.add(seed)
 for u in sorted(candidates)[:18]:
  try:
   result=await p.evaluate("""async u=>{const c=new AbortController();const t=setTimeout(()=>c.abort(),4500);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});const reader=r.body?.getReader();let total=0,parts=[];if(reader){while(total<500000){const {done,value}=await reader.read();if(done)break;total+=value.length;parts.push(value);}await reader.cancel();}const d=new TextDecoder();let text=parts.map(v=>d.decode(v,{stream:true})).join('')+d.decode();return {status:r.status,mime:r.headers.get('content-type'),text:text.slice(0,500000)}}catch(e){return {error:e.name}}finally{clearTimeout(t)}}""",u)
   body=result.pop("text","")
   try:result["sample"]=shape(json.loads(body))
   except Exception:result["has_metadata_terms"]=bool(SIGNAL.search(body[:50000]))
   emit(kind="browser_cors",station=name,url=u,**result)
  except Exception as e:emit(kind="browser_cors_error",station=name,url=u,error=str(e)[:120])
 await corsctx.close()
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True)
  sem=asyncio.Semaphore(4)
  async def run(name,url):
   async with sem:
    try:await inspect(browser,name,url)
    except Exception as e:emit(kind="error",station=name,error=str(e)[:200])
  await asyncio.gather(*(run(n,u) for n,u in PAGES))
  await browser.close()
if __name__=="__main__":asyncio.run(main())
