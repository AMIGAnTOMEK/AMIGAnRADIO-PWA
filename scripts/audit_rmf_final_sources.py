"""Inspect published RMF and Radiospis metadata surfaces for the remaining exact stations."""
import json,re,time,pathlib,urllib.request as req,urllib.error as err,urllib.parse as up,html,unicodedata,concurrent.futures as cf,threading
from html.parser import HTMLParser
ORIGIN='https://amigantomek.github.io'
app=pathlib.Path('public/app.js').read_text()
mounts=json.loads(re.search(r'const BROADCASTER_RMF_MOUNTS=(\{[^\n]+\});',app)[1])
orb=json.loads(re.search(r'const RMF_ORB_VERIFIED = (\{[\s\S]*?\n\});',app)[1])
ur=json.loads(re.search(r'const RMF_URADIO_HISTORY_097=(\{[^\n]+\});',app)[1])
targets={}
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',html.unescape(s).casefold().replace('ł','l')) if c.isalnum() and not unicodedata.combining(c))
for line in pathlib.Path('public/default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines():
    p=line.split('\t')
    if len(p)<2 or not p[0].startswith('RMF') or p[0] in orb or p[0] in ur or p[0] in ('RMF MAXX Poznań','RMF - RADIO RMF24','RMF24 WROCŁAW'):continue
    i=mounts.get(up.urlparse(p[1]).path.strip('/').lower())
    if i:targets[norm(p[0])]={'name':p[0],'url':p[1],'id':i}
blocked=set();lock=threading.Lock()
def emit(x):print(json.dumps(x,ensure_ascii=False),flush=True)
def get(url,limit=2500000):
    host=up.urlparse(url).hostname
    row={'url':url,'checkedAt':int(time.time())}
    with lock:
        if host in blocked:return {**row,'error':'provider access/rate limit'},''
    try:
        with req.urlopen(req.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN}),timeout=10) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            b=r.read(limit+1);row['truncated']=len(b)>limit
            return row,b[:limit].decode('utf-8-sig','replace')
    except err.HTTPError as e:
        row.update(status=e.code,error=str(e))
        if e.code in (401,403,429):
            with lock:blocked.add(host)
    except Exception as e:row['error']=str(e)
    return row,''
class Page(HTMLParser):
    def __init__(self):super().__init__();self.scripts=[];self.links=[];self.active=None;self.attrs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
        if tag=='a' and a.get('href'):self.active=[a['href'],'',a.get('title','')]
        if a.get('data-script') or a.get('data-url') or a.get('data-endpoint'):self.attrs.append({k:v for k,v in a.items() if k.startswith('data-')})
    def handle_data(self,d):
        if self.active:self.active[1]+=d
    def handle_endtag(self,tag):
        if tag=='a' and self.active:self.links.append(self.active);self.active=None
def parse(t):
    p=Page()
    try:p.feed(t)
    except:pass
    return p
def scripts(u,p,host):
    return list(dict.fromkeys(up.urljoin(u,x) for x in p.scripts if up.urlparse(up.urljoin(u,x)).hostname==host and not re.search(r'jquery|bootstrap|analytics|cookie|owl.carousel|sticky|consent|zgody|tracking|tracker|topbar',x,re.I)))
def inspect_js(u):
    r,t=get(u)
    hits={}
    for pattern in (r'jsonp|callback\s*:',r'/js-data/|/api/|api\.rmfon\.pl',r'now.?playing|onair|playlist|playlista|xradiorow',r'fetch\(|\.ajax\(|\.getJSON\(|EventSource\('):
        hits[pattern]=[t[max(0,m.start()-120):m.end()+180] for m in list(re.finditer(pattern,t,re.I))[:14]]
    emit({'stage':'js',**r,'bytes':len(t),'hits':hits})

# Inspect inline script tags omitted in the first pass, without executing scripts.
for url in ('https://www.rmf.fm/radio-internetowe.html','https://app.rmfon.pl/classicplus-dist/v1.7/index.html','https://www.rmfon.pl/stacja/rmf_classicplus_zim','https://www.rmfon.pl/stacja/rmf-true-crime'):
    r,t=get(url)
    scripts_all=re.findall(r'<script\b([^>]*)>([\s\S]*?)</script\s*>',t,re.I)
    hits=[]
    for attrs,body in scripts_all:
        if re.search(r'\bsrc\s*=',attrs,re.I):continue
        for pattern in (r'api\.rmfon\.pl|/js-data/|/playlist|now.?playing|onair|jsonp|postMessage|fetch\(|\.ajax\(|\.getJSON\(|EventSource\(',r'iframe|playerConfig|stationId|stations\s*[:=]'):
            for m in list(re.finditer(pattern,body,re.I))[:12]:
                excerpt=body[max(0,m.start()-100):m.end()+140]
                # Never log access tokens or account-specific data.
                if re.search(r'token|authorization|password|secret|sessionid',excerpt,re.I):continue
                hits.append({'pattern':pattern,'context':excerpt})
    emit({'stage':'inline-script','url':url,'status':r.get('status'),'inlineCount':sum(not re.search(r'\bsrc\s*=',a,re.I) for a,b in scripts_all),'hits':hits[:45]})
