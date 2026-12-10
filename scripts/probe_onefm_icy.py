import concurrent.futures as cf, json, urllib.request, urllib.error, re, time
origin='https://amigantomek.github.io'
targets=['http://strm112.1.fm/trance_mobile_mp3','https://strm112.1.fm/trance_mobile_mp3','https://rs103-krk.rmfstream.pl/rmf_top17']
def probe(task):
    url,kind=task
    row={'url':url,'kind':kind}
    headers={'Origin':origin,'User-Agent':'Mozilla/5.0'}
    if kind=='icy':headers['Icy-MetaData']='1'
    if kind=='options':headers.update({'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'icy-metadata'})
    try:
        req=urllib.request.Request(url,method='OPTIONS' if kind=='options' else 'GET',headers=headers)
        with urllib.request.urlopen(req,timeout=8) as r:
            row.update(status=r.status,effective=r.geturl(),headers={k:r.headers.get(k) for k in ['Content-Type','icy-name','icy-br','icy-metaint','Access-Control-Allow-Origin','Access-Control-Allow-Headers','Access-Control-Expose-Headers','Access-Control-Allow-Methods']})
            if kind!='options':
                n=int(r.headers.get('icy-metaint') or 0)
                if 0<n<=65536:
                    for _ in range(3):
                        audio=r.read(n);length=r.read(1)
                        if not length:break
                        metadata=r.read(length[0]*16).rstrip(b'\0').decode('utf-8','replace')
                        if metadata:row['metadata']=metadata;break
                else:
                    raw=r.read(16384);row['embeddedTitle']=bool(re.search(rb'StreamTitle=',raw))
    except Exception as e:row['error']=str(e)
    return row
with cf.ThreadPoolExecutor(max_workers=4) as pool:
    for row in pool.map(probe,[(u,k) for u in targets for k in ['plain','icy','options']]):print(json.dumps(row,ensure_ascii=False),flush=True)
for path in ['trance','atr']:
    u='https://www.1.fm/stplaylist/'+path
    row={'url':u,'kind':'official-api'}
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={'Origin':origin,'User-Agent':'Mozilla/5.0'}),timeout=8) as r:
            row.update(status=r.status,acao=r.headers.get('Access-Control-Allow-Origin'),contentType=r.headers.get('Content-Type'),sample=r.read(2048).decode('utf-8','replace'))
    except Exception as e:row['error']=str(e)
    print(json.dumps(row,ensure_ascii=False),flush=True)
