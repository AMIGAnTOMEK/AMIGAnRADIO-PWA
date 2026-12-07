from pathlib import Path
import hashlib, json, shutil, zipfile, os
from PIL import Image
root=Path(__file__).resolve().parents[1]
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
    for size in (192,512):
        im.resize((size,size),Image.Resampling.LANCZOS).save(dist/f'icon-{size}.png')
extra=json.loads((root/'assets/picon-extra-sha.json').read_text())
for name, sha in extra.items():
    data=(root/'assets/picon-extra'/name).read_bytes()
    assert hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()==sha, 'Extra picon SHA mismatch'
    (out/name).write_bytes(data)
for name in ('Radio Gniezno.png','Radio Poznań.png'):
    shutil.copyfile(dist/'icon.png',out/name)
rows=[line.split('\t') for line in (dist/'default_playlist.csv').read_text().split('#FAVORITES')[0].splitlines() if line and not line.startswith('#')]
assert all(len(row)==4 and (out/row[3]).is_file() for row in rows),'Missing station artwork'
assert len({row[1] for row in rows})==len(rows), 'Duplicate station URL'
for filename in ('sw.js','app.js','index.html'):
    file=dist/filename
    file.write_text(file.read_text().replace('__BUILD_SHA__',os.environ.get('GITHUB_SHA','local')))
(dist/'version.json').write_text(json.dumps({'version':'0.1.58','commit':os.environ.get('GITHUB_SHA','local')}))
print(f'Validated {len(rows)} stations; {len(actual)} archive picons, {len(extra)} additional exact picons and 2 explicit generic local icons')
