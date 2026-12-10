"""Public catalogue/player discovery for unresolved RMF stations; no production traffic."""
import json,re,time,html,pathlib,urllib.request as req,urllib.error as err,urllib.parse as up,unicodedata
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
orb=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
ur=json.loads(re.search(r'const RMF_URADIO_HISTORY_097=(\{[^\n]+\});',app)[1])
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(s or '').casefold().replace('ł','l')) if c.isalnum() and not unicodedata.combining(c)).replace('rmfclassicclassic','rmfclassic')
targets={}
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF') or p[0] in orb or p[0] in ur or p[0] in ('RMF MAXX Poznań','RMF - RADIO RMF24','RMF24 WROCŁAW'):continue
    i=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if i:targets[norm(p[0])]={'name':p[0],'id':i,'url':p[1]}
blocked=set()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=2200000):
    host=up.urlparse(url).hostname
    row={'url':url,'checkedAt':int(time.time())}
    if host in blocked:return {**row,'error':'provider access/rate limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}),timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            b=r.read(limit+1);row['truncated']=len(b)>limit
            return row,b[:limit].decode('utf-8-sig','replace')
    except err.HTTPError as e:
        row.update(status=e.code,error=str(e))
        if e.code in (401,403,429):blocked.add(host)
    except Exception as e:row['error']=str(e)
    return row,''
class Page(HTMLParser):
    def __init__(self):super().__init__();self.links=[];self.scripts=[];self.options=[];self.a=None;self.o=None;self.attrs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and a.get('href'):self.a=[a['href'],'']
        if tag=='option':self.o=[a.get('value'),'']
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
        d={k:v for k,v in a.items() if k.startswith('data-') and re.search(r'station|channel|stream|song|track|metadata|url|endpoint',k,re.I)}
        if d:self.attrs.append(d)
    def handle_data(self,d):
        if self.a:self.a[1]+=d
        if self.o:self.o[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.a:self.links.append(self.a);self.a=None
        if tag=='option' and self.o:self.options.append(self.o);self.o=None
def parse(t):
    p=Page()
    try:p.feed(t)
    except Exception:pass
    return p
def selected_scripts(u,p):
    return list(dict.fromkeys(up.urljoin(u,x) for x in p.scripts if up.urlparse(up.urljoin(u,x)).hostname in (up.urlparse(u).hostname,'www.phonostar.de','phonostar.de','www.radiotrucker.com','radiotrucker.com','www.odsluchane.eu','odsluchane.eu') and not re.search(r'jquery|bootstrap|analytics|consent|cookie|captcha|gtag|advert|hls\.|chart\.|moment\.|vendor',x,re.I)))
def snippets(t):
    out=[]
    for pattern in (r'now.?playing|now.?on.?air|current.?track|last.?played|song.?title|metadata|streamtitle|icy-metaint',r'/api/|/ajax/|jsonp|EventSource\(|fetch\(|\.ajax\(|\.getJSON\('):
        for m in list(re.finditer(pattern,t,re.I))[:30]:
            x=t[max(0,m.start()-120):m.end()+160]
            if re.search(r'authorization|password|secret|access.token|sessionid|csrf',x,re.I):continue
            if x not in out:out.append(x)
    return out[:35]
inspected=set()
def inspect_scripts(u,p):
    for v in selected_scripts(u,p)[:6]:
        if v in inspected:continue
        inspected.add(v);r,t=get(v)
        emit({'stage':'script',**r,'bytes':len(t),'hits':snippets(t)})
def readpage(u,stage):
    r,t=get(u);p=parse(t)
    emit({'stage':stage,**r,'scripts':selected_scripts(u,p),'attrs':p.attrs[:15],'hits':snippets(t)[:12]})
    return r,t,p
catalogue='https://www.phonostar.de/radio/rmfclassic/webradio'
r,t,p=readpage(catalogue,'phonostar-catalogue')
ph={}
for href,label in p.links:
    n=norm(label)
    if n in targets:ph[n]=up.urljoin(catalogue,href)
emit({'stage':'phonostar-mappings','stations':[{'station':targets[k],'page':v} for k,v in ph.items()]})
# Only exact published player and playlist links; one player shell for discovery.
player_done=False
for k,u in list(ph.items())[:8]:
    r,t,p=readpage(u,'phonostar-station')
    children=[(up.urljoin(u,h),l.strip()) for h,l in p.links if '/online_player/channel/' in h or l.strip().casefold()=='zuletzt gespielte titel']
    hist=next((v for v,l in children if l.casefold()=='zuletzt gespielte titel'),None)
    player=next((v for v,l in children if '/online_player/channel/' in v),None)
    emit({'stage':'phonostar-identity','station':targets[k],'page':u,'history':hist,'player':player})
    if hist:
        r2,t2,p2=readpage(hist,'phonostar-history')
        titles=[re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',m.group(0)))).strip() for m in re.finditer(r'\d{1,2}:\d{2}\s*Uhr.{0,220}',t2,re.I)]
        emit({'stage':'phonostar-history-sample','station':targets[k],'titles':titles[:6]})
        inspect_scripts(hist,p2)
    if player and not player_done:
        player_done=True
        r3,t3,p3=readpage(player,'phonostar-player')
        inspect_scripts(player,p3)
# RadioTrucker advertises recently played metadata on the RMF 20s public station page.
u='https://radiotrucker.com/pl/stations/rmf-20s'
r,t,p=readpage(u,'radiotrucker-rmf20s')
inspect_scripts(u,p)
emit({'stage':'radiotrucker-candidates','links':[{'station':targets[norm(l)],'page':up.urljoin(u,h)} for h,l in p.links if norm(l) in targets]})
# odSluchane's home selector contains more channels than the separate station directory.
u='https://www.odsluchane.eu/'
r,t,p=readpage(u,'odsluchane-home')
emit({'stage':'odsluchane-mappings','options':[{'id':v,'station':targets[norm(l)]} for v,l in p.options if norm(l) in targets]})
inspect_scripts(u,p)
emit({'stage':'summary','remaining':len(targets),'phonostarPages':len(ph),'publicScriptsInspected':len(inspected),'blocked':sorted(blocked)})
