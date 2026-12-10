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
def get(url,limit=2200000,extra=None,read_body=True):
    host=up.urlparse(url).hostname
    row={'url':url,'checkedAt':int(time.time())}
    if host in blocked:return {**row,'error':'provider access/rate limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,**(extra or {})}),timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            b=r.read(limit+1) if read_body else b'';row['truncated']=len(b)>limit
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

# RadioTrucker: use only the station slug and read-only route published by its own player.
u='https://radiotrucker.com/pl/stations/rmf-20s'
r,t=get(u);p=parse(t)
stream=next((x.get('data-stream') for x in p.attrs if x.get('data-station-id')=='4356' and x.get('data-stream')),None)
emit({'stage':'trucker-station',**r,'attrs':[x for x in p.attrs if x.get('data-station-id')=='4356' or x.get('data-station-song')=='rmf-20s'][:8]})
if stream:
    rr,_=get(up.urljoin(u,stream),read_body=False)
    m=mounts.get(up.urlparse(rr.get('effective','')).path.strip('/').lower()) if (up.urlparse(rr.get('effective','')).hostname or '').endswith('.rmfstream.pl') else None
    emit({'stage':'trucker-stream-identity',**rr,'officialId':m})
endpoint='https://radiotrucker.com/api/now-playing?station=rmf-20s'
def safe_json(t):
    try:return json.loads(t)
    except:return None
def api(extra,label):
    r,t=get(endpoint,100000,extra)
    d=safe_json(t)
    emit({'stage':'trucker-api',**r,'mode':label,'payload':{k:v for k,v in d.items() if not re.search(r'token|secret|password|session|authorization|cookie',k,re.I)} if isinstance(d,dict) else None,'preview':t[:200] if not isinstance(d,(dict,list)) else ''})
api(None,'simple-get')
if 'radiotrucker.com' not in blocked:api({'X-Requested-With':'RadioTrucker'},'published-header')
if 'radiotrucker.com' not in blocked:
    try:
        rq=req.Request(endpoint,method='OPTIONS',headers={'Origin':ORIGIN,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'x-requested-with'})
        with req.urlopen(rq,timeout=8) as r:
            emit({'stage':'trucker-preflight','status':r.status,'acao':r.headers.get('Access-Control-Allow-Origin'),'allowHeaders':r.headers.get('Access-Control-Allow-Headers')})
    except Exception as e:emit({'stage':'trucker-preflight','error':str(e)})
r,t=get('https://api.rmfon.pl/stations/236/playlist')
d=safe_json(t)
emit({'stage':'official-reference',**r,'id':'236','tracks':[x for x in d if isinstance(x,dict) and str(x.get('order')) in ('0','-1','-2','-3')] if isinstance(d,list) else []})
# Correct the previous relative JS resolution using the actual public player redirect.
u='https://www.phonostar.de/online_player/channel/282898'
r,t=get(u);p=parse(t);base=r.get('effective',u)
scripts=list(dict.fromkeys(up.urljoin(base,x) for x in p.scripts))
emit({'stage':'phonostar-player-shell',**r,'scripts':scripts})
for v in scripts:
    if up.urlparse(v).hostname!='player.phonostar.de' or not re.search(r'/main[.\-].+\.js(?:\?|$)',v):continue
    rr,js=get(v,5000000)
    hits=[]
    for pat in (r'now.?playing|now.?on.?air|current.?track|last.?played|trackinfo|streamtitle|song.?title',r"""https?://[^"'\s<>]{5,150}|/api/|/ajax/|jsonp|EventSource\("""):
        for m in list(re.finditer(pat,js,re.I))[:100]:
            x=js[max(0,m.start()-110):m.end()+140]
            if re.search(r'authorization|password|secret|access.token|sessionid|csrf',x,re.I):continue
            if re.search(r'phonostar|trackinfo|current.?track|now.?playing|streamtitle|song.?title|/api/',x,re.I) and x not in hits:hits.append(x)
            if len(hits)>=35:break
    emit({'stage':'phonostar-player-js',**rr,'bytes':len(js),'hits':hits[:35]})
emit({'stage':'summary','blocked':sorted(blocked),'note':'Public source discovery only; CORS, identity, freshness and usage terms must be verified before integration.'})
