"""Discover ORB aliases for unconfirmed stations and compare live metadata.
Read-only diagnostic; no production changes and bounded requests."""
import asyncio,json,re,time,unicodedata,urllib.request
from urllib.parse import quote,urlsplit
from pathlib import Path
from playwright.async_api import async_playwright
ORIGIN="https://amigantomek.github.io"
ORB="https://onlineradiobox.com"
SCR="https://scraper.onlineradiobox.com/pl."
STATIONS=json.loads(Path("scripts/rds-pending.json").read_text())
def emit(**d):print(json.dumps(d,ensure_ascii=False),flush=True)
def norm(s):return "".join(c for c in unicodedata.normalize("NFKD",str(s).casefold()) if c.isalnum())
def streamkey(u):
 p=urlsplit(u);return ((p.hostname or "").lower(),p.port,p.path.rstrip("/"))
def icy(u):
 try:
  with urllib.request.urlopen(urllib.request.Request(u,headers={"Icy-MetaData":"1","User-Agent":"Mozilla/5.0"}),timeout=7) as r:
   n=int(r.headers.get("icy-metaint","0"))
   if not 0<n<65536:return ""
   for _ in range(8):
    r.read(n);l=r.read(1)
    if not l:break
    raw=r.read(l[0]*16)
    m=re.search(rb"StreamTitle='(.*?)';",raw)
    if m and m[1]:return m[1].decode("utf-8","replace")
 except:pass
 return ""
ALIASES={
"Radio Kraków":["krakow","radiokrakow"],"Radio Wnet":["wnet","radiownet"],
"RMF - Maxxx":["rmfmaxxxx951","rmfmaxx","rmfmaxxx"],"RMF - 80s Disco":["rmf80disco"],"RMF - Chillout":["rmfchillout"],"RMF - Party":["rmfparty"],"RMF - Vibe":["rmfvibe","rmffunk"],"RMF - Game Music":["rmfgamemusic"],
"Radio dla Ciebie - RDC":["rdc","radiodlaciebie"],"Muzyczne Radio":["muzyczne","muzyczneradio"],"Polskie Radio PiK":["pik","radiopik"],"Radio Rodzina":["rodzina","radiorodzina","rodzinawroclaw"],"Bezpieczna Podróż":["bezpiecznapodroz"],"Wasze Radio FM":["wasze","waszeradiofm"],"Radio Rekord Kielce":["rekordkielce","rekord"],"Radio Jard":["jard","radiojard"],"Radio Centrum":["centrum","centrumlublin","centrumlub","centrumrzeszow"],"Radio Parada":["parada","radioparada"],"Radio 7":["radio7","7"],"Radio Park FM":["park","parkfm"],"Radio Vanessa":["vanessa","radiovanessa"],"Radio Imperium":["imperium","radioimperium"],"Nasze Radio":["nasze","naszeradio"],"Radio Warta":["warta","radiowarta"],"Radio Ram":["ram","radioram"],"Radio Kolor FM":["kolor","radiokolor"],"Folk Radio":["folk","folkradio"],"Super FM":["superfm"],"Pop Radio":["popradio","pop"],"Radio Alex":["alex","radioalex"],"Radio Jura":["jura","radiojura"],"Radio Strefa FM":["strefafm","strefa"],"Radio Hit":["hit","radiohit"],"Radio Oko":["oko","radiooko"],"Radio Bayer FM":["bayerfm","bayer"],"Radio Italo4You":["italo4you"],"Radio Afera":["afera","radioafera"],"Radio Gniezno":["gniezno","radiogniezno"]}
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch();p=await b.new_page();u=ORIGIN+"/__rds_probe_only__";await p.route(u,lambda r:r.fulfill(status=200,content_type="text/html",body="<html></html>"));await p.goto(u);await p.unroute(u)
  req=await pw.request.new_context();sem=asyncio.Semaphore(5)
  async def browser(u):
   async with sem:
    return await p.evaluate("""async u=>{try{let r=await fetch(u,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});if(!r.ok)return {status:r.status};return {status:r.status,data:await r.json()}}catch(e){return {error:e.name}}}""",u)
  async def discover(name):
   aliases=set(ALIASES.get(name,[]))
   for q in [name,name.replace("RMF - ","RMF ")] if name.startswith("RMF - ") else [name]:
    try:
     async with sem:
      r=await req.get(ORB+"/search?q="+quote(q),timeout=8000);h=await r.text()
     aliases.update(a.lower() for a in re.findall(r'href=["\x27](?:https://onlineradiobox\.com)?/pl/([a-z0-9_-]+)/?(?:[?"\x27])',h,re.I) if a not in ["search","news","top","genres","favorites"])
    except:pass
   return sorted(aliases)[:22]
  async def verify(s):
   name=s["name"];url=s["url"];aliases=await discover(name)
   async with sem:raw=await asyncio.to_thread(icy,url)
   emit(kind="target",name=name,url=url,icy=raw,aliases=aliases)
   for alias in aliases:
    info=await browser(ORB+"/json/pl/"+alias);d=info.get("data",{}).get("station",{})
    if not d.get("id"):continue
    widget,now=await asyncio.gather(browser(ORB+"/json/pl/"+alias+"/widget/"),browser(SCR+alias))
    w=widget.get("data",{});n=now.get("data",{});stream=w.get("streamURL","");title=n.get("title","");age=int(time.time())-int(n.get("updated") or 0)
    exact=bool(stream and streamkey(url)==streamkey(stream))
    same_mount=bool(stream and urlsplit(url).path.lower()==urlsplit(stream).path.lower() and (urlsplit(url).hostname or "").endswith(".rmfstream.pl") and (urlsplit(stream).hostname or "").endswith(".rmfstream.pl"))
    match=bool(raw and title and norm(raw)==norm(title))
    identity=bool(n.get("alias")=="pl."+alias and n.get("stationId")==d.get("id"))
    fresh=bool(-10<=age<=600 and " - " in title and not re.search(r"(?i)ad[ _-]+break|jingle|reklama",title))
    emit(kind="candidate",name=name,alias=alias,orb_id=d.get("id"),orb_name=d.get("title"),widget=stream,exact_stream=exact,same_rmf_mount=same_mount,icy=raw,title=title,age=age,cors=now.get("status"),match=match,identity=identity,fresh=fresh,passed=bool(identity and fresh and match and (exact or same_mount)))
  for i in range(0,len(STATIONS),4):await asyncio.gather(*(verify(s) for s in STATIONS[i:i+4]))
  await req.dispose();await b.close()
asyncio.run(main())
