"""Verify exact MRO and odSluchane live/history responses. No cloud or audio."""
import json,re,time,datetime,concurrent.futures as cf,urllib.request,urllib.error,urllib.parse,html
from zoneinfo import ZoneInfo
ORIGIN='https://amigantomek.github.io'
today=datetime.datetime.now(ZoneInfo('Europe/Warsaw'))
mro=[('rmf-on',186,838,5),('rmf-fm',148,733,5),('rmf-maxxx',153,746,6),('rmf-w-pracy',231,1579,115),('rmf-disco-polo',187,1585,110),('rmf-classic',154,748,7),('rmf-24',217,1612,190)]
ods=[('RMF FM',2,5),('RMF Classic',6,7),('RMF Dance',11,3),('RMF MAXX',4,6),('GRA Toruń',20,152)]
def get(url,extra=None):
    row={'url':url,'checkedAt':int(time.time())}
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Origin':ORIGIN,'Accept':'*/*',**(extra or {})})
        with urllib.request.urlopen(req,timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),effective=r.geturl())
            text=r.read(524289)
            if len(text)>524288:raise ValueError('too large')
            text=text.decode('utf-8-sig','replace')
            try:row['json']=json.loads(text)
            except:row['textSample']=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',text)))[:500]
            return row,text
    except Exception as e:row['error']=str(e);return row,''
def official(id):
    row,_=get('https://api.rmfon.pl/stations/'+str(id)+'/playlist')
    return [{k:x.get(k) for k in ['author','title','timestamp','lenght']} for x in row.get('json',[]) if isinstance(x,dict) and x.get('order') in (0,'0')]
def mprobe(entry):
    slug,rid,rsu,id=entry;ref='https://myradioonline.pl/'+slug
    headers={'Referer':ref,'X-Requested-With':'XMLHttpRequest'}
    base='https://radioplayer.myradioonline.pl/'
    q=urllib.parse.urlencode({'t':int(time.time()*1000),'rid':rid,'rs_id':0,'date':today.date().isoformat(),'hash':''})
    results=[]
    for label,url in [('live',base+'radio/aktualis-statusz/'+slug),('live-with-id',base+'radio/aktualis-statusz/'+slug+'?'+urllib.parse.urlencode({'rid':rid,'rs_id':rsu})),('history',base+'get-song/'+slug+'?'+q)]:
        row,_=get(url,headers)
        j=row.pop('json',None);row['shape']=type(j).__name__
        if isinstance(j,dict):row['keys']=list(j);row['sample']=str(j)[:1400]
        elif isinstance(j,list):row['sample']=j[:2]
        results.append({'provider':'mro','slug':slug,'rmfId':id,'kind':label,**row})
    return {'provider':'mro','slug':slug,'official':official(id),'requests':results}
def oprobe(entry):
    name,rid,id=entry
    url='https://www.odsluchane.eu/szukaj.php?'+urllib.parse.urlencode({'r':rid,'date':today.strftime('%d-%m-%Y'),'time_from':today.hour,'time_to':(today.hour+2)%24})
    row,raw=get(url)
    tr=[]
    for v in re.findall(r'<tr\b[^>]*>([\s\S]*?)</tr>',raw,re.I):
        cells=[re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',c))).strip() for c in re.findall(r'<td\b[^>]*>([\s\S]*?)</td>',v,re.I)]
        if len(cells)>=2 and re.fullmatch(r'\d{1,2}:\d{2}',cells[0]):tr.append(cells[:2])
    return {'provider':'odsluchane','name':name,'id':id,'history':tr[-4:],'official':official(id),**row}
with cf.ThreadPoolExecutor(max_workers=4) as pool:
    for row in pool.map(mprobe,mro):print(json.dumps(row,ensure_ascii=False),flush=True)
    for row in pool.map(oprobe,ods):print(json.dumps(row,ensure_ascii=False),flush=True)
