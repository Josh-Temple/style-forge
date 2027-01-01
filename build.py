"""Assemble the self-contained app. Python 3.9+ standard library only."""
import json, base64
from pathlib import Path
def read(name):
    return Path(name).read_text(encoding='utf-8')
styles=json.loads(read('catalog.json'))
ids={s['id'] for s in styles}
assert len(ids)==len(styles)
profiles={name:json.loads(read('skills/'+name.lower()+'/prompts.json')) for name in ('ChatGPT','Muse','Gemini')}
for profile in profiles.values():
    assert set(profile)<=ids and all(isinstance(v,str) and v.strip() for v in profile.values())
def embed(s):
    if 'image' in s:
        p=Path(s['image'])
        assert p.parent==Path('gallery/provisional' if s.get('trial') else 'gallery/approved') and p.suffix=='.webp'
        s['image']='data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode()
for s in styles:
    assert len(s['ideas'])>=2
    embed(s)
    for example in s.get('examples', []):
        assert example['subject'] in s['ideas']
        embed(example)
data=json.dumps(dict(styles=styles,profiles=profiles),ensure_ascii=False).replace('<',r'\u003c')
html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>')
html=html.replace('<script src="data.js?v=toon29approved"></script>','<script>const DATA='+data+';</script>').replace('</html>','<script>'+read('app.js')+'</script></html>')
Path('Style-Forge.html').write_text(html,encoding='utf-8')
