#!/usr/bin/env python3
"""Generate crawlable Turkish route pages from the existing data.js. No network required."""
import html, json, os, re, unicodedata
from pathlib import Path
from urllib.parse import quote, urlsplit
from xml.sax.saxutils import escape as xml_escape
ROOT=Path(__file__).resolve().parent.parent
BASE=os.environ.get('ANADOLUYUM_CANONICAL','https://kayaabdulkadirofficial-pixel.github.io/Anadoluyum-VR/').rstrip('/')+'/'
assert urlsplit(BASE).scheme=='https' and urlsplit(BASE).netloc and not urlsplit(BASE).query and not urlsplit(BASE).fragment
rows=json.loads((ROOT/'data.js').read_text(encoding='utf-8').split('=',1)[1].strip().removesuffix(';'))
assert len({r['id'] for r in rows})==len(rows)
E=lambda v: html.escape(str(v or ''),quote=True)
def slug(text):
    text=unicodedata.normalize('NFKD',text.lower().replace('ı','i'))
    return re.sub(r'[^a-z0-9]+','-',text.encode('ascii','ignore').decode()).strip('-')[:100].rstrip('-')
def safe_url(s):
    p=urlsplit(s or '')
    return s if p.scheme=='https' and p.netloc else ''
def osm(r): return f'https://www.openstreetmap.org/?mlat={r["lat"]}&mlon={r["lng"]}#map=15/{r["lat"]}/{r["lng"]}'
# Reserve existing slugs first: title edits and insertion order must not break shared URLs.
used=set(); mapping={}
old_paths=ROOT/'route-paths.js'
previous=json.loads(old_paths.read_text(encoding='utf-8').split('=',1)[1].strip().removesuffix(';')) if old_paths.exists() else {}
for r in rows:
    name=previous.get(r['id'])
    if name:
        assert name not in used and re.fullmatch('[a-z0-9-]+',name)
        used.add(name);mapping[r['id']]=name
for r in rows:
    if r['id'] in mapping: continue
    name='nemrut-dagi' if r['id']=='nemrut' else slug(r.get('place') or r['title']) or r['id']
    if name in used: name=f'{name}-{r["id"]}'
    assert name not in used and re.fullmatch('[a-z0-9-]+',name)
    used.add(name); mapping[r['id']]=name
mapping={r['id']:mapping[r['id']] for r in rows}
out=ROOT/'rota';out.mkdir(exist_ok=True)
manifest=out/'generated-slugs.json'
if manifest.exists():
    for old in json.loads(manifest.read_text()):
        if old not in used and re.fullmatch('[a-z0-9-]+',old):
            f=out/old/'index.html'
            if f.exists() and '<!-- Anadoluyum generated route -->' in f.read_text():
                f.unlink()
                if not any(f.parent.iterdir()): f.parent.rmdir()
manifest.write_text(json.dumps(list(mapping.values()),ensure_ascii=False,indent=2)+'\n')
(ROOT/'route-paths.js').write_text('window.ANADOLUYUM_ROUTE_PATHS = '+json.dumps(mapping,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
def head(title,desc,canonical,rel,structured=None):
    ld='' if structured is None else '<script type="application/ld+json">'+json.dumps(structured,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>'
    return f'''<!doctype html>
<!-- Anadoluyum generated route -->
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)} | Anadoluyum VR</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{E(canonical)}">
<meta property="og:type" content="website"><meta property="og:title" content="{E(title)} | Anadoluyum VR"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{E(canonical)}">
<link rel="icon" href="{rel}anadoluyum-logo.png"><link rel="stylesheet" href="{rel}styles.css?v=fix-20261215-credits"><link rel="stylesheet" href="{rel}trip-planner.css?v=1">{ld}</head>'''
def top(rel): return f'''<header class="route-page-header"><a href="{rel}index.html" class="route-brand"><img src="{rel}anadoluyum-logo.png" width="48" height="48" alt="">Anadoluyum VR</a><nav aria-label="Ana menü"><a href="{rel}index.html#bugun-gez">Gezi önerileri</a><a href="{rel}index.html#gezi-plani">Gezi planım</a><a href="{rel}rota/index.html">Tüm rotalar</a><a href="{rel}oyunlar.html">Oyunlar</a></nav></header>'''
def desc(r): return (r['city']+' · '+r['tag']+' · '+r['body']).strip()[:160]
for r in rows:
    name=mapping[r['id']]; path=out/name;path.mkdir(exist_ok=True)
    canonical=BASE+'rota/'+name+'/'
    cities=', '.join(r.get('cities') or [r['city']])
    structured={'@context':'https://schema.org','@type':'WebPage','name':r['title'],'url':canonical,'description':desc(r),'inLanguage':'tr','about':{'@type':'Place','name':r.get('place') or r['title'],'address':{'@type':'PostalAddress','addressLocality':r['city'],'addressCountry':'TR'},'geo':{'@type':'GeoCoordinates','latitude':r['lat'],'longitude':r['lng']}}}
    source=safe_url(r.get('source'))
    image_source=safe_url(r.get('imageSource'))
    # New pages do not republish uncertain photos. Only 9 independently checked/replaced images are shown.
    img=''; credit=''
    if r.get('imageRightsStatus') in ('source-checked','hash-matched'):
        image=r['image']; src=safe_url(image) or ('../../'+image if image.startswith('images/') and (ROOT/image).is_file() else '')
        if src:
            lic=safe_url(r.get('imageLicenseUrl'))
            credit=f'<figcaption>{E(r.get("imageArtist"))} · <a href="{E(lic)}">{E(r.get("imageLicense"))}</a> · <a href="{E(image_source)}">Görsel kaynağı</a></figcaption>'
            img=f'<figure class="route-page-photo"><img src="{E(src)}" alt="{E(r.get("imageAlt") or r["title"])}" loading="lazy" width="960" height="640">{credit}</figure>'
    if not img and image_source: credit=f'<p class="trip-muted"><a href="{E(image_source)}">Mevcut görselin kaynak kaydı</a> · Görselin kimliği ve kullanım izni bu sayfada bağımsız doğrulanmış değildir.</p>'
    elif not img: credit='<p class="trip-muted">Bu sayfada bağımsız doğrulanmış bir fotoğraf yayımlanmıyor.</p>'
    rel='../../'; rid=E(r['id']); tour=rel+'index.html?rota='+quote(r['id'])+'#sanal-turlar'
    body=f'''<body class="route-page" data-route-page="{rid}">{top(rel)}<main class="route-page-main">
<nav class="route-crumb" aria-label="Konum"><a href="{rel}index.html">Ana sayfa</a> / <a href="../index.html">Rotalar</a> / {E(r['city'])}</nav>
<article class="trip-card route-article"><p class="eyebrow">{E(cities)} · {E(r['tag'])}</p><h1>{E(r['title'])}</h1><p class="route-lede">{E(r['body'])}</p>
<div class="trip-facts"><span>📍 {E(r.get('place') or r['city'])}</span><span>⏱ {E(r['duration'])}</span></div>
{img or credit}<h2>Ziyaret öncesi</h2><p>{E(r['tip'])}</p><p class="trip-muted">Giriş ücreti, açık olduğu saatler, ulaşım ve hava koşulları güncel olarak doğrulanmalıdır. Gezi süresi yolculuk süresini içermez.</p>
<div class="trip-actions"><a class="btn primary" href="{E(osm(r))}" target="_blank" rel="noopener noreferrer">OpenStreetMap</a><a class="btn ghost" href="{E(tour)}">Sanal keşif</a>{f'<a class="btn ghost" href="{E(source)}" target="_blank" rel="noopener noreferrer">{E(r.get("sourceLabel") or "Rota kaynağı")}</a>' if source else ''}</div>
<div class="trip-actions" data-trip-page-actions><button type="button" class="btn ghost" data-trip-fav="{rid}">☆ Favorilere ekle</button><button type="button" class="btn primary" data-trip-add="{rid}">+ 1. güne ekle</button><a class="btn ghost" href="{rel}index.html#gezi-plani">Planımı aç</a></div><p id="trip-page-status" role="status" aria-live="polite"></p><noscript>Favoriler ve plan için JavaScript gereklidir.</noscript>
</article><p><a href="../index.html">Tüm rota sayfalarına dön</a> · <a href="{rel}image-credits.html">Fotoğraf kaynakları</a></p></main>
<script src="{rel}data.js?v=fix-20261215-credits"></script><script src="{rel}route-paths.js?v=1"></script><script src="{rel}trip-planner.js?v=1"></script></body></html>'''
    (path/'index.html').write_text(head(r['title'],desc(r),canonical,rel,structured)+body,encoding='utf-8')
links=''.join(f'<li><a href="{mapping[r["id"]]}/index.html">{E(r["title"])}</a><span>{E(r["city"])} · {E(r["tag"])}</span></li>' for r in sorted(rows,key=lambda r:(r['city'],r['title'])))
(out/'index.html').write_text(head('Tüm gezi rotaları',f'Türkiye genelinde {len(rows)} ayrı gezi rehberi.',BASE+'rota/','../')+f'<body class="route-page">{top("../")}<main class="route-page-main"><h1>Tüm gezi rotaları</h1><p>{len(rows)} rota · {len(set(r["city"] for r in rows))} il</p><ul class="route-page-list">{links}</ul></main></body></html>',encoding='utf-8')
urls=[BASE,BASE+'rota/']+[BASE+'rota/'+name+'/' for name in mapping.values()]
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+xml_escape(url)+'</loc></url>\n' for url in urls)+'</urlset>\n',encoding='utf-8')
home=ROOT/'index.html'
home_text=home.read_text(encoding='utf-8')
if re.search(r'<link rel="canonical" href="[^"]+"\s*/?>',home_text):
    home.write_text(re.sub(r'<link rel="canonical" href="[^"]+"\s*/?>',lambda _:f'<link rel="canonical" href="{E(BASE)}" />',home_text,count=1),encoding='utf-8')
print(f'{len(rows)} static routes, {len(urls)} sitemap URLs')
