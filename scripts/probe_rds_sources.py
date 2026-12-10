"""Read-only, bounded RDS diagnostics: no proxy, no persistent title collection."""
import json,re,subprocess,tempfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit
from diagnose_rds import blocks, ORIGIN

PAGES=[
 ("RMF FM","https://www.rmfon.pl/play,5"),
 ("RMF FM","https://live.rmf.fm/"),
 ("Radio ZET","https://player.radiozet.pl/"),
 ("Polskie Radio Jedynka","https://jedynka.polskieradio.pl/"),
 ("Polskie Radio API","https://apipr.polskieradio.pl/api/stacje"),
 ("Yanosik 80","https://radioyanosik.pl/"),
 ("Radio Kraków","https://radiokrakow.pl/player"),
 ("Radio dla Ciebie - RDC","https://www.rdc.pl/player"),
 ("Radio 7","https://radio7.pl/player/"),
 ("Pop Radio","https://popradio.pl/sluchaj-online/"),
]
PAGES += [["Radio Kraków","https://radiokrakow.pl/api/player/now-playing?s=www"],["Radio Wnet","https://wnet.fm/ramowka"],["RDC","https://www.rdc.pl/radioscheduling/player_info"],["Muzyczne Radio","https://www.muzyczneradio.pl/current_playing.txt"],["Wasze Radio FM","https://sluchaj.online/player/audycje-proxy.php"],["Radio Jard","https://radioplayer.myradioonline.pl/radio/aktualis-statusz/radio-jard"],["Radio Centrum","https://www.rc.fm/onair/onair.txt"],["Radio Parada","https://parada.nazwa.pl/www/playlista/onair.php"],["Radio 7","https://radio7.pl/player/schedule.php"],["Radio Park FM","https://radiopark.fm/radio"],["Nasze Radio","https://www.nasze.fm/nowplaying.php"],["Radio Warta","https://www.radiowarta.pl/s/5/nasz-program"],["Folk Radio","https://folkradio.pl/ramowka/terazgramy.json"],["Radio Hit","https://scraper2.onlineradiobox.com/pl.radiohit1076?l=0"],["Radio Oko","https://radiooko.pl/ramowka/"],["Radio Bayer FM","https://bayerfm.eu/audycje/"],["Radio Wnet","https://a.tunzilla.com/http://audio.radiownet.pl:8000/status-json.xsl"],["RDC","https://a.tunzilla.com/http://stream2.nadaje.com:11140/status-json.xsl"],["Radio Centrum","https://a.tunzilla.com/http://shot4.inten.pl:8888/status-json.xsl"],["Radio Gniezno","https://a.tunzilla.com/http://stream3.nadaje.com:8012/stats?sid=1&json=1"]]
STREAMS=[
 ("Yanosik 80","https://stream.rcs.revma.com/uwey4ye0gfcwv"),
 ("RMF FM","https://rs101-krk.rmfstream.pl/rmf_fm"),
 ("RMF - Polski Rock","https://rs6-krk2.rmfstream.pl/rmf_polski_rock"),
 ("Radio ZET","https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/audio.livx?audio=5"),
 ("Antyradio","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5"),
]
STREAMS += [["RMF - Vibe","https://rs6-krk2.rmfstream.pl/rmf_funk"],["Muzyczne Radio","https://stream.rcs.revma.com/umvz3dg5072vv"],["Radio Jard","https://stream4.nadaje.com:8745/jard1"],["Radio Hit","https://mpc.my-control-panel.eu/stream/radiohit"],["Pop Radio","https://sluchaj.link:5443/popradio"]]
PAGES += [("Radio Kolor FM","https://radiokolor.pl/wp-json/radiokolor/v1/now-playing"),("Radio Kolor FM","https://www.revma.com/api/stations/zbq79057xd3vv/now_playing/?callback=amiganRds"),("Radio Kolor FM","https://malopolskie-media.info/playlista/teraz.html")]
STREAMS += [("Radio Kolor FM","https://stream.rcs.revma.com/zbq79057xd3vv")]
PAGES += [("Muzyczne Radio","https://scraper2.onlineradiobox.com/pl.muzycznerad?l=0")]
# New candidates are diagnostics only: no unverified metadata displayed.
PAGES += [("Radio Hit official","https://www.radiohit.net.pl/"),("Radio Hit RadioTrucker","https://radiotrucker.com/pl/stations/radio-hit-wloclawek"),("Radio Hit GetMeRadio","https://svc.cluster.getmeradio.com/stations/radiohit-12609/"),("Radio Hit MyRadioOnline","https://myradioonline.pl/radio-hit"),("Radio Hit MyRadioOnline live","https://radioplayer.myradioonline.pl/radio/aktualis-statusz/radio-hit")]
STREAMS += [("Radio Oko","https://stream3.nadaje.com:8029/radiooko"),("Radio Hit legacy via Tunzilla","https://a.tunzilla.com/http://oxr85.internetdsl.tpnet.pl:8000/;")]
def probe(task):
 kind,name,url=task
 with tempfile.TemporaryDirectory() as d:
  h=Path(d)/"headers";b=Path(d)/"body"
  try:
   subprocess.run(["curl","-sS","-L","--max-redirs","4","--proto","=https","--proto-redir","=https","--connect-timeout","4","--max-time","8","--max-filesize","1500000","-H","Origin: "+ORIGIN,"-D",str(h),"-o",str(b),url],capture_output=True,timeout=10)
   hops=blocks(h);last=hops[-1] if hops else {};data=b.read_bytes() if b.exists() else b""
   cors=bool(hops) and all(x.get("access-control-allow-origin") in ("*",ORIGIN) for x in hops)
   out={"kind":kind,"station":name,"url":url,"cors":cors,"status":last.get("status"),"mime":last.get("content-type"),"bytes":len(data)}
   if kind=="plain-stream":
    out.update(icy_interval=last.get("icy-metaint"),metadata_marker=bool(re.search(rb"StreamTitle='[^']*';",data)))
   else:
    html=data.decode("utf-8",errors="replace")
    scripts=re.findall(r'<script[^>]+src=["\']([^"\']+)["\']',html,re.I)
    from urllib.parse import urljoin
    out["scripts"]=[urljoin(url,s) for s in scripts if not re.search(r'analytics|googletag|cookie|facebook|adsystem',s,re.I)][:15]
    # Log candidate API URL/path names, not page content or track titles.
    out["metadata_paths"]=sorted(set(re.findall(r'["\']((?:https?://[^"\'\s<>]+|/[^"\'\s<>]+)(?:nowplaying|now-playing|playlist|currentlyplaying|current-song|metadata|ostatnio-grane)[^"\'\s<>]*)["\']',html,re.I)))[:25]
   print(json.dumps(out,ensure_ascii=False),flush=True)
  except Exception as e:
   print(json.dumps({"kind":kind,"station":name,"url":url,"error":type(e).__name__}),flush=True)
if __name__=="__main__":
 with ThreadPoolExecutor(max_workers=5) as pool:
  list(pool.map(probe,[("official-page",n,u) for n,u in PAGES]+[("plain-stream",n,u) for n,u in STREAMS]))
