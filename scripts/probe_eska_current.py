import asyncio,json
from playwright.async_api import async_playwright
BASE="https://front-api.grupazprmedia.pl/music/v2/now_playing/"
IDS=[2070,2980,2380,3990,5380,1070,6040]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u="https://amigantomek.github.io/__rds_probe_only__"
  await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u)
  async def check(i,round):
   r=await p.evaluate("""async u=>{try{const r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(7000)});let j=await r.json();return {status:r.status,age:r.headers.get('age'),date:r.headers.get('date'),keys:Object.keys(j||{}),current:j?.current??null,past:j?.pasts?.[0]??null,future:j?.futures?.[0]??null}}catch(e){return {error:e.name}}}""",BASE+str(i)+"/")
   print(json.dumps({"id":i,"round":round,**r},ensure_ascii=False),flush=True)
  for n in range(3):
   await asyncio.gather(*(check(i,n) for i in IDS))
   if n<2:await asyncio.sleep(30)
  await b.close()
asyncio.run(main())
