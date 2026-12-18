from pathlib import Path
import hashlib, json, shutil, zipfile, os
from PIL import Image, ImageChops
root=Path(__file__).resolve().parents[1]
version=(root/'VERSION').read_text().strip()
import re
assert re.fullmatch(r'\d+\.\d+\.\d+',version), 'Invalid release version'
dist=root/'dist'
if dist.exists(): shutil.rmtree(dist)
shutil.copytree(root/'public',dist)
out=dist/'picons';out.mkdir(exist_ok=True)
expected=json.loads((root/'assets/picon-sha.json').read_text())
actual={}
for archive in sorted((root/'assets').glob('picons-*.zip')):
    with zipfile.ZipFile(archive, metadata_encoding='utf-8') as z:
        for entry in z.infolist():
            name=Path(entry.filename).name
            if name not in expected or name in actual:
                raise ValueError(f'Unexpected picon: {name}')
            data=z.read(entry)
            sha=hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
            if sha!=expected[name]: raise ValueError(f'Picon SHA mismatch: {name}')
            actual[name]=sha
            (out/name).write_bytes(data)
assert actual==expected, 'Missing picons'
icon_data=(dist/'icon.png').read_bytes()
assert hashlib.sha1(f'blob {len(icon_data)}\0'.encode()+icon_data).hexdigest()=='616632da6b54312d87f31672e1aeb5da1d64fe96','Icon SHA mismatch'
with Image.open(dist/'icon.png') as im:
    im=im.convert('RGBA')
    # Keep the original artwork; trim dark padding, not the radio graphic.
    from PIL import ImageOps
    rgb=Image.new('RGB', im.size, '#111920')
    rgb.paste(im, (0,0), im.getchannel('A'))
    lum=ImageOps.grayscale(rgb)
    mask=lum.point(lambda p: 255 if p>=46 else 0)
    w,h=rgb.size
    pix=mask.load()
    xs=[x for x in range(w) if sum(pix[x,y]>0 for y in range(h))>=max(2,h//100)]
    ys=[y for y in range(h) if sum(pix[x,y]>0 for x in range(w))>=max(2,w//100)]
    if xs and ys:
        left,top,right,bottom=min(xs),min(ys),max(xs)+1,max(ys)+1
        side=min(max(w,h),int(max(right-left,bottom-top)*1.04+2))
        side=max(side,int(min(w,h)*0.45))
        cx,cy=(left+right)//2,(top+bottom)//2
        left=max(0,min(w-side,cx-side//2));top=max(0,min(h-side,cy-side//2))
        art=rgb.crop((left,top,min(w,left+side),min(h,top+side)))
    else:
        art=rgb
    for size in (192,512):
        standard=ImageOps.fit(art,(size,size),Image.Resampling.LANCZOS)
        standard.save(dist/f'icon-{size}.png')
        standard.save(dist/f'launcher-{size}.png')
        # Opaque dark canvas; keep meaningful center content away from launcher mask.
        maskable=Image.new('RGB',(size,size),'#111920')
        inset=round(size*0.14); inner=size-2*inset
        maskable.paste(ImageOps.fit(art,(inner,inner),Image.Resampling.LANCZOS),(inset,inset))
        maskable.save(dist/f'icon-maskable-{size}.png')
        maskable.save(dist/f'launcher-maskable-{size}.png')
    ImageOps.fit(art,(512,512),Image.Resampling.LANCZOS).save(dist/'icon.png')
extra=json.loads((root/'assets/picon-extra-sha.json').read_text())
for name, sha in extra.items():
    data=(root/'assets/picon-extra'/name).read_bytes()
    assert hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()==sha, 'Extra picon SHA mismatch'
    (out/name).write_bytes(data)
from prepare_native_import import prepare_native_import
prepare_native_import(root,out,dist)
from prepare_chopin_picon import prepare_chopin_picon
prepare_chopin_picon(out)
rows=[line.split('\t') for line in (dist/'default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines() if line and not line.startswith('#')]
# Official Yanosik artwork, downloaded only from the fixed broadcaster bucket.
from urllib.request import urlopen
for row in rows:
    if row[3].startswith('RY') and row[0].startswith('Radio Yanosik'):
        with urlopen('https://neptis-public.s3.eu-west-1.amazonaws.com/radioyanosikcms/'+row[3], timeout=20) as response:
            data=response.read(2097153)
        assert len(data)<=2097152, 'Yanosik artwork too large'
        from io import BytesIO
        with Image.open(BytesIO(data)) as im:
            assert im.format=='PNG'
            im.verify()
        (out/row[3]).write_bytes(data)
assert all(len(row)==4 and (out/row[3]).is_file() for row in rows),'Missing station artwork'
assert len({row[1] for row in rows})==len(rows), 'Duplicate station URL'
for filename in ('sw.js','app.js','index.html'):
    file=dist/filename
    file.write_text(file.read_text().replace('__BUILD_SHA__',os.environ.get('GITHUB_SHA','local')).replace('__APP_VERSION__',version))
(dist/'version.json').write_text(json.dumps({'version':version,'commit':os.environ.get('GITHUB_SHA','local')}))
assert f'class="aboutVersion">Wersja {version}</p>' in (dist/'index.html').read_text(), 'About version mismatch'
assert f"version:'{version}'" in (dist/'app.js').read_text(), 'Log version mismatch'
# The in-app automatic test report was removed; playback logs retain the release version.
# Keep the log, About and unresolved-placeholder checks above/below.
assert all('__APP_VERSION__' not in (dist/name).read_text() for name in ('app.js','index.html')), 'Unresolved version'
print(f'Validated {len(rows)} stations; {len(actual)} archive picons, {len(extra)} additional exact picons ')
