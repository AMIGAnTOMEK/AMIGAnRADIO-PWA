"""Discover the full public RMF catalogue, check actual station IDs, CORS and ICY.
Only read public endpoints and bounded audio samples; never use premium mounts."""
import asyncio,json,re,time,urllib.request,unicodedata
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
ORB="https://onlineradiobox.com"
SCR="https://scraper.onlineradiobox.com/pl."
API="https://api.rmfon.pl"
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def mount(u):return urlsplit(u).path.strip("/").lower()
def official(u):return urlsplit(u).scheme=="https" and (urlsplit(u).hostname or "").endswith(".rmfstream.pl") and not mount(u).startswith("p_")
def norm(s):return "".join(c for c in unicodedata.normalize("NFKD",str(s).casefold()) if c.isalnum())
def walk(x):
 if isinstance(x,dict):
  yield x
  for v in x.values():yield from walk(v)
 elif isinstance(x,list):
  for v in x:yield from walk(v)
def raw_icy(u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"Icy-MetaData":"1","User-Agent":"Mozilla/5.0"}),timeout=7) as r:
   n=int(r.headers.get("icy-metaint","0"))
   if not 0<n<65536:return {"error":"NO_INTERVAL"}
   for _ in range(10):
    r.read(n);l=r.read(1)
    if not l:break
    raw=r.read(l[0]*16)
    m=re.search(rb"StreamTitle='(.*?)';",raw)
    if m and m[1]:return {"title":m[1].decode("utf-8","replace"),"interval":n}
   return {"error":"NO_TITLE"}
 except Exception as e:return {"error":str(e)[:150]}
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  req=await pw.request.new_context();sem=asyncio.Semaphore(5)
  async def get(u):
   async with sem:
    try:
     r=await req.get(u,timeout=10000)
     return await r.json() if r.ok else None
    except:return None
  async def browser(u,audio=False):
   async with sem:
    return await p.evaluate("""async ({u,audio})=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});if(!r.ok)return {status:r.status};if(audio){let rd=r.body.getReader(),a=await rd.read();rd.cancel().catch(()=>{});return {status:r.status,mime:r.headers.get('content-type'),bytes:a.value?.length||0}}return {status:r.status,data:await r.json()}}catch(e){return {error:e.name}}}""",{"u":u,"audio":audio})
  catalogs=await asyncio.gather(*(get(API+x) for x in ["/stations","/stations/","/stations?limit=500","/categories","/stations/5"]))
  cat={}
  for i,obj in enumerate(catalogs):
   found=[d for d in walk(obj) if d.get("id") and d.get("name") and ("mountpoint_mp3" in d or "mountpoint_aac" in d)]
   emit(kind="catalog_probe",index=i,count=len(found),keys=list(obj)[:20] if isinstance(obj,dict) else None)
   for d in found:cat[int(d["id"])]=d
  # Enumerate official public station IDs already known in the production mount catalogue as a supplement.
  import pathlib
  app=pathlib.Path("scripts/rmf_known_mounts.txt").read_text()
  match=re.search(r"const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});",app)
  if match:
   ids=set(map(int,json.loads(match[1]).values()))
   for chunk in range(0,len(ids),10):
    vals=await asyncio.gather(*(get(API+"/stations/"+str(i)) for i in sorted(ids)[chunk:chunk+10] if i not in cat))
    for obj in vals:
     if isinstance(obj,dict) and obj.get("id") and obj.get("name"):cat[int(obj["id"])]=obj
  bymount={}
  for sid,d in cat.items():
   for k in ["mountpoint_mp3","mountpoint_aac"]:
    if d.get(k):bymount.setdefault(str(d[k]).lower(),[]).append(sid)
   emit(kind="official_catalog",id=sid,name=d.get("name"),slug=d.get("slug"),mp3=d.get("mountpoint_mp3"),aac=d.get("mountpoint_aac"),image=d.get("img"))
  # The root station lists the whole group. Only follow /pl/<alias>/ anchors on the public station page.
  aliases={"radiormf","rmfclassic","rmf80","rmfmaxx","rmfmaxxxx951"}
  for n in range(9):
   url=ORB+"/pl/radiormf/?lang=pl&p="+str(n)
   try:
    async with sem:
     rr=await req.get(url,timeout=10000);html=await rr.text()
    found=set(re.findall(r'href=["\x27](?:https://onlineradiobox\.com)?/pl/([a-z0-9_-]+)/?(?:[?"\x27])',html,re.I))
    aliases.update(a.lower() for a in found if a.lower().startswith("rmf") or a.lower()=="radiormf")
    emit(kind="group_page",page=n,status=rr.status,found=len(found))
   except Exception as e:emit(kind="group_page_error",page=n,error=str(e)[:100])
  emit(kind="alias_catalog",count=len(aliases),aliases=sorted(aliases))
  async def verify(alias):
   info,widget,now=await asyncio.gather(browser(ORB+"/json/pl/"+alias),browser(ORB+"/json/pl/"+alias+"/widget/"),browser(SCR+alias))
   d=info.get("data",{}).get("station",{});w=widget.get("data",{});n=now.get("data",{})
   u=w.get("streamURL","");sid=d.get("id");ids=bymount.get(mount(u),[])
   if not sid or not u or not official(u) or w.get("isRestricted") or w.get("isGeoBlocked"):
    emit(kind="unverified_alias",alias=alias,id=sid,name=d.get("title"),url=u,reason="NO_PUBLIC_RMF_STREAM");return
   if len(ids)!=1:
    emit(kind="unverified_alias",alias=alias,id=sid,name=d.get("title"),url=u,rmf_ids=ids,reason="AMBIGUOUS_OFFICIAL_MOUNT");return
   st=cat[ids[0]]
   # Resolve the official free MP3 stream separately; keep AAC as fallback.
   streams=await get(API+"/stations/"+str(ids[0])+"/streams") or {}
   us=streams.get("playlistMp3",{}).get("item_mp3",[]) or []
   if isinstance(us,str):us=[us]
   audio_url=next((x for x in us if official(x) and mount(x)==str(st.get("mountpoint_mp3","")).lower()),u)
   async with sem:
    live=await asyncio.to_thread(raw_icy,audio_url)
   audio=await browser(audio_url,True)
   age=int(time.time())-int(n.get("updated") or 0)
   title=n.get("title","");raw=live.get("title","")
   matched=bool(title and raw and norm(title)==norm(raw) and " - " in title and not re.search(r"(?i)ad break|^rmf(?: |$)",title))
   emit(kind="verification",alias=alias,orb_id=sid,rmf_id=ids[0],name=st.get("name"),stream=audio_url,widget=u,image=st.get("img"),orb_title=title,icy_title=raw,icy_error=live.get("error"),age=age,artist=n.get("iArtist"),track=n.get("iName"),metadata_status=now.get("status"),audio=audio,match=matched,passed=bool(matched and n.get("alias")=="pl."+alias and n.get("stationId")==sid and -10<=age<=600 and audio.get("status")==200 and audio.get("bytes",0)>0 and str(audio.get("mime","")).startswith("audio/")))
  for i in range(0,len(aliases),8):await asyncio.gather(*(verify(a) for a in sorted(aliases)[i:i+8]))
  await req.dispose();await b.close()
asyncio.run(main())
