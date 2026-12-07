"""Focused metadata tests; only public read-only endpoints."""
import asyncio,json,re
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
URLS=[
 ("Tuba Złote Przeboje","https://fm.tuba.pl/api3/onStation?limit=5&format=json&resize=200&id=9"),
 ("Tuba station index candidate","https://fm.tuba.pl/api3/stations?format=json"),
 ("Yanosik station index candidate","https://radioyanosikcms.neptis.pl/api/radios?populate=*"),
 ("Yanosik main","https://radioyanosikcms.neptis.pl/api/radios/b0h2hv2qjac0i1tk1b16ohgv?populate=*"),
 ("TOK FM","https://api.podcast.radioagora.pl/api/nowPlayingForMobile"),
]
PAGES=[
 ("Radio Pogoda","https://radiopogoda.pl/"),
 ("Rock Radio","https://rockradio.pl/"),
 ("Yanosik 80","https://radioyanosik.pl/zagralismy/radio-yanosik-80"),
 ("Yanosik playlist","https://radioyanosik.pl/zagralismy/radio-yanosik"),
]
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def safe(url):
 p=urlsplit(url)
 return p.scheme=="https" and p.hostname in ("fm.tuba.pl","radioyanosikcms.neptis.pl","api.podcast.radioagora.pl") and not re.search(r"token|auth|secret|password|session",p.query,re.I)
def compact(v,depth=0):
 if depth>6:return None
 if isinstance(v,list):return [compact(x,depth+1) for x in v[:12]]
 if isinstance(v,dict):
  out={}
  for k,x in list(v.items())[:65]:
   if re.search(r"token|secret|password|email|phone|cookie|tracking",k,re.I):continue
   if re.search(r"image|photo|logo|cover|artwork|thumbnail",k,re.I):continue
   out[k]=compact(x,depth+1)
  return out
 if isinstance(v,str):return v[:250]
 return v
async def inspect(browser,name,url):
 ctx=await browser.new_context();p=await ctx.new_page();found=set();tasks=set()
 async def route(r):
  if r.request.resource_type in ("media","image","font") or re.search(r"analytics|doubleclick|squid.gazeta|gemius|googletag|onetrust",r.request.url,re.I):await r.abort()
  else:await r.continue_()
 await p.route("**/*",route)
 def response(r):
  if safe(r.url) and r.request.method=="GET" and r.request.resource_type in ("fetch","xhr"):found.add(r.url)
 p.on("response",response)
 try:
  await p.goto(url,wait_until="domcontentloaded",timeout=18000)
  await p.wait_for_timeout(6000)
  if "Yanosik" in name:
   links=await p.locator("a[href]").evaluate_all("(els)=>els.map(e=>({text:e.innerText,href:e.href})).filter(x=>/80|zagralismy/i.test(x.text+' '+x.href)).slice(0,20)")
   emit(kind="links",station=name,links=links)
 except Exception as e:emit(kind="page_error",station=name,error=str(e)[:150])
 await ctx.close()
 emit(kind="discovered",station=name,urls=sorted(found))
 return [(name,u) for u in found]
async def probe(p,name,u):
 try:
  result=await p.evaluate("""async u=>{let c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:c.signal});return {status:r.status,mime:r.headers.get('content-type'),body:(await r.text()).slice(0,1500000)}}catch(e){return {error:e.name}}finally{clearTimeout(t)}}""",u)
  body=result.pop("body","")
  try:result["data"]=compact(json.loads(body))
  except Exception:result["body_prefix"]=body[:200]
  emit(kind="exact_cors",station=name,url=u,**result)
 except Exception as e:emit(kind="error",station=name,error=str(e)[:150])
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True)
  lists=await asyncio.gather(*(inspect(browser,n,u) for n,u in PAGES))
  urls=dict((u,n) for n,u in URLS+[x for a in lists for x in a])
  ctx=await browser.new_context();p=await ctx.new_page()
  probeurl=ORIGIN+"/__rds_probe_only__"
  await p.route(probeurl,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"))
  await p.goto(probeurl)
  for u,n in list(urls.items())[:30]:await probe(p,n,u)
  await browser.close()
if __name__=="__main__":asyncio.run(main())
