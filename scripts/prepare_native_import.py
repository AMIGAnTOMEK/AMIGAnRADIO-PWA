"""Use the native archive picons verbatim; source remaining covers from exact RMF catalog."""
import concurrent.futures, hashlib, io, json, pathlib, urllib.request, zipfile
from urllib.parse import urlparse
from PIL import Image, ImageOps

def git_sha(data):
    return hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()

def prepare_native_import(root, out, dist):
    folder=root/'assets/native-import'
    manifest=json.loads((folder/'manifest.json').read_text())
    wanted={r['picon'] for r in manifest['stations']}
    art=manifest['artwork']
    results={}
    def extract(data, expected_sha, names):
        assert git_sha(data)==expected_sha, 'Native artwork archive SHA mismatch'
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            assert len(z.namelist())==len(names)+1 and set(z.namelist())==set(names)|{'_RAPORT.json'}, 'Unexpected archive contents'
            assert z.testzip() is None, 'Corrupt artwork archive'
            for name in sorted(wanted.intersection(names)):
                assert pathlib.Path(name).name==name and name.endswith('.png')
                raw=z.read(name)
                with Image.open(io.BytesIO(raw)) as im:
                    assert im.format=='PNG' and im.size==(256,256), name
                    im.verify()
                (out/name).write_bytes(raw)
                results[name]={'status':'NATIVE_ARCHIVE','sha':git_sha(raw)}
    data=b''.join((folder/f'picons57.part{i}').read_bytes() for i in range(7))
    extract(data,'2229ab434b51002679f0e2823c2adf35cb1e169c',art['archive57'])
    extract((folder/'picons26.zip').read_bytes(),'9b8e4d51a076e2e1a13616f4fe769f5d0fdbccac',art['archive26'])
    for name,sha in art['direct'].items():
        if name not in wanted: continue
        data=(folder/'direct'/name).read_bytes()
        assert git_sha(data)==sha, name
        with Image.open(io.BytesIO(data)) as im:
            assert im.format=='PNG'
            im.verify()
        (out/name).write_bytes(data)
        results[name]={'status':'NATIVE_DIRECT','sha':sha}
    def rmf(row):
        name=row['file']; url=row['image']
        assert pathlib.Path(name).name==name and name.endswith('.png')
        assert urlparse(url).scheme=='https' and urlparse(url).hostname=='static.rmf.pl'
        for attempt in range(3):
            try:
                req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 AMIGAnRADIO'})
                with urllib.request.urlopen(req,timeout=12) as res:
                    assert urlparse(res.geturl()).hostname=='static.rmf.pl' and urlparse(res.geturl()).scheme=='https'
                    data=res.read(4000001)
                assert len(data)<=4000000
                with Image.open(io.BytesIO(data)) as im:
                    image=ImageOps.exif_transpose(im).convert('RGBA')
                    image.thumbnail((256,256),Image.Resampling.LANCZOS)
                    square=Image.new('RGBA',(256,256),(0,0,0,0))
                    square.alpha_composite(image,((256-image.width)//2,(256-image.height)//2))
                    square.save(out/name,format='PNG')
                return name,{'status':'OFFICIAL_RMF','url':url,'sha':git_sha((out/name).read_bytes())}
            except Exception as e:
                last=str(e)
        # Keep publication/test possible during CDN outage; explicitly flag fallback.
        (out/name).write_bytes((dist/'icon.png').read_bytes())
        return name,{'status':'PLACEHOLDER','url':url,'error':last}
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results.update(pool.map(rmf,art['rmf']))
    assert set(results)==wanted, 'Unaccounted imported artwork'
    (dist/'native-import-picons-report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print('Native import picons:', {s:sum(r['status']==s for r in results.values()) for s in sorted({r['status'] for r in results.values()})})
