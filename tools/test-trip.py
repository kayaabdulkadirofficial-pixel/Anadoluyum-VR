from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import quote,urlsplit,unquote,parse_qs
from bs4 import BeautifulSoup
import json,re,os,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent;results=[];errors=[];external=set()
def check(name,fn):
 try:
  v=fn();assert v is not False;results.append((name,'PASS',str(v)));print('PASS',name,str(v)[:180],flush=True)
 except Exception as e:results.append((name,'FAIL',str(e)));print('FAIL',name,e,flush=True)
def eq(a,b):assert a==b,(a,b)
rows=json.loads((root/'data.js').read_text().split('=',1)[1].strip().rstrip(';'))
paths=json.loads((root/'route-paths.js').read_text().split('=',1)[1].strip().rstrip(';'))
def static():
 eq(len(paths),453);eq(len(set(paths.values())),453);eq(paths['nemrut'],'nemrut-dagi');eq(len(list((root/'rota').glob('*/index.html'))),453)
 canons=set();
 for r in rows:
  f=root/'rota'/paths[r['id']]/'index.html';s=BeautifulSoup(f.read_text(),'html.parser');eq(s.h1.get_text(),r['title']);eq(s.select_one('.route-lede').get_text(),r['body']);eq(s.body['data-route-page'],r['id']);assert s.title and s.select_one('meta[name=description]')['content'];canonical=s.select_one('link[rel=canonical]')['href'];assert canonical.endswith('/rota/'+paths[r['id']]+'/');canons.add(canonical);ld=json.loads(s.select_one('script[type="application/ld+json"]').string);eq(ld['about']['geo']['latitude'],r['lat']);eq(ld['about']['geo']['longitude'],r['lng']);assert s.select_one('a[href^="https://www.openstreetmap.org/"]');assert s.select_one('[data-trip-fav]')['data-trip-fav']==r['id'];assert s.select_one('[data-trip-add]')['data-trip-add']==r['id'];
  for el in s.select('a[href],script[src],link[href],img[src]'):
   url=el.get('href') or el.get('src');u=urlsplit(url)
   if not u.scheme and not u.netloc and u.path:
    target=(f.parent/unquote(u.path)).resolve();assert target.is_relative_to(root.resolve()) and target.exists(),(r['id'],url)
  if r.get('imageRightsStatus')=='unverified':assert not s.select_one('.route-page-photo')
 eq(len(canons),453);s=BeautifulSoup((root/'rota/index.html').read_text(),'html.parser');eq(len(s.select('.route-page-list a')),453);assert all((root/'rota'/a['href']).is_file() for a in s.select('.route-page-list a'))
 urls={el.text for el in ET.parse(root/'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')};eq(len(urls),455);assert canons<=urls
 return '453 pages; 455 sitemap URLs; all local href/src valid'
check('SEO/static pages complete, unique, exact source text and coordinates',static)
def inline(name):
 f=root/name;text=f.read_text()
 def script(m):
  path=(f.parent/m[1].split('?')[0]).resolve();return '<script>'+path.read_text().replace('</script','<\\/script')+'</script>' if path.is_relative_to(root) and path.is_file() else ''
 def css(m):
  path=(f.parent/m[1].split('?')[0]).resolve();return '<style>'+path.read_text()+'</style>' if path.is_relative_to(root) and path.is_file() else ''
 text=re.sub(r'<script src="([^"]+)"[^>]*></script>',script,text)
 return re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',css,text)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 ctx=b.new_context(viewport={'width':1366,'height':900});ctx.route('**/*',lambda r:(external.add(urlsplit(r.request.url).netloc),r.abort()))
 def load(name='index.html',query='',stored=None,blocked=False):
  page=ctx.new_page();page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)));page.goto('about:blank'+query);page.evaluate('''({stored,blocked})=>{const m=new Map(Object.entries(stored||{}));Object.defineProperty(window,'localStorage',{value:{getItem:k=>{if(blocked)throw Error('storage denied');return m.get(k)??null},setItem:(k,v)=>{if(blocked)throw Error('storage denied');m.set(k,String(v))},removeItem:k=>m.delete(k)},configurable:true});window.testStored=()=>Object.fromEntries(m);}''',{'stored':stored,'blocked':blocked});page.set_content(inline(name),wait_until='domcontentloaded',timeout=20000);return page
 page=load();page.wait_for_timeout(400)
 def choose(**kwargs):
  for k,v in kwargs.items():
   if k=='unknown':page.locator('[name=unknown]').set_checked(v)
   else:page.select_option('#trip-'+k,v)
  page.locator('#trip-filter-form [type=submit]').click()
 def ids():return page.locator('[data-trip-result]').evaluate_all('(es)=>es.map(e=>e.dataset.tripResult)')
 def state():return page.evaluate("JSON.parse(localStorage.getItem('anadoluyum-trip-v1'))")
 check('initial 453 candidates and 24 paginated cards',lambda:[eq(page.locator('#trip-count').inner_text(),'453 / 453 · uygun aday'),eq(len(ids()),24)])
 check('load more',lambda:[page.click('[data-trip-more]'),eq(len(ids()),48)])
 def city():
  choose(city='Sinop');assert ids();assert all(next(r for r in rows if r['id']==i)['city']=='Sinop' or 'Sinop' in next(r for r in rows if r['id']==i).get('cities',[]) for i in ids());return ids()
 check('province filter',city)
 def interest():
  choose(interest='tabiat');assert len(ids())>0;assert all(next(r for r in rows if r['id']==i)['category']=='tabiat' for i in ids());return ids()
 check('interest filter',interest)
 def duration():
  page.click('[data-trip-reset]');choose(duration='120');assert len(ids())>0;assert all('Ziyaret planına göre'!=next(r for r in rows if r['id']==i)['duration'] for i in ids());c=page.locator('#trip-count').inner_text();choose(unknown=True);assert page.locator('#trip-count').inner_text()!=c;return c+' / '+page.locator('#trip-count').inner_text()
 check('duration filter, optional unknown duration',duration)
 def budget():
  page.click('[data-trip-reset]');choose(budget='low');assert page.locator('#trip-count').inner_text()!='453 / 453 · uygun aday';assert all(next(r for r in rows if r['id']==i)['category'] in ['doga','sehir','su','milli','tabiat','selale','fener','kopru','saat','carsi','edebiyat','inanc'] for i in ids())
 check('budget preference proxy filter',budget)
 def transport():
  page.click('[data-trip-reset]');choose(transport='foot');assert all(next(r for r in rows if r['id']==i)['category'] in ['sehir','kultur','muze','inanc','kopru','saat','carsi','edebiyat','demiryolu','aile'] for i in ids());choose(interest='tabiat');eq(len(ids()),0);assert 'eşleşen rota yok' in page.locator('#trip-results').inner_text();page.click('[data-trip-reset]')
 check('transport proxy and empty combined result',transport)
 chosen=ids()[:3]
 def fav():
  page.locator('#trip-results [data-trip-fav]').first.click();eq(state()['favorites'],[chosen[0]]);eq(page.locator('.trip-favs li').count(),1);eq(page.locator('#trip-results [data-trip-fav]').first.get_attribute('aria-pressed'),'true')
 check('favorite and persisted state',fav)
 def plan():
  page.select_option('#trip-days','3');page.select_option('#trip-target','0');page.locator(f'#trip-results [data-trip-add="{chosen[0]}"]').click();page.locator(f'#trip-results [data-trip-add="{chosen[1]}"]').click();page.select_option('#trip-target','1');page.locator(f'#trip-results [data-trip-add="{chosen[2]}"]').click();eq(state()['days'],[[chosen[0],chosen[1]],[chosen[2]],[]]);page.locator(f'#trip-results [data-trip-add="{chosen[2]}"]').click();eq(len(state()['days'][1]),1);return state()['days']
 check('multi-day plan and duplicate prevention',plan)
 def move():
  page.locator('[data-trip-shift="0,1,-1"]').click();eq(state()['days'][0],[chosen[1],chosen[0]]);page.select_option('[data-trip-move="1,0"]','2');eq(state()['days'],[[chosen[1],chosen[0]],[],[chosen[2]]]);page.select_option('#trip-days','2');eq(page.locator('#trip-days').input_value(),'3');eq(len(state()['days']),3);return state()['days']
 check('reorder, move across days, prevent deleting occupied day',move)
 share_url=''
 def share():
  global share_url
  page.click('[data-trip-share]');share_url=page.locator('#trip-share-url').input_value();u=urlsplit(share_url);eq(u.fragment,'gezi-plani');eq(parse_qs(u.query)['plan'][0],f'v1~{chosen[1]},{chosen[0]}~~{chosen[2]}');return share_url
 check('share encodes exact order and empty days',share)
 stored=page.evaluate('testStored()');original_state=state()
 def imported():
  other=load(query='?'+urlsplit(share_url).query,stored={'anadoluyum-trip-v1':json.dumps({'v':1,'favorites':['nemrut'],'days':[['nemrut']]})});assert other.locator('.trip-shared').is_visible();eq(other.evaluate("JSON.parse(localStorage.getItem('anadoluyum-trip-v1')).days"),[['nemrut']]);other.click('[data-trip-import]');eq(other.evaluate("JSON.parse(localStorage.getItem('anadoluyum-trip-v1')).days"),original_state['days']);eq(other.evaluate("JSON.parse(localStorage.getItem('anadoluyum-trip-v1')).favorites"),['nemrut']);other.close()
 check('shared link preview and explicit import preserves favorites',imported)
 def malformed():
  for value in ['v1~nonexistent','v1~nemrut,nemrut','v1~'+('~'*14)+'nemrut','v1~<script>alert(1)</script>']:
   other=load(query='?plan='+quote(value,safe=''));assert other.locator('#gezi-plani [role=alert]').inner_text().find('geçersiz')>=0;eq(other.locator('[data-trip-import]').count(),0);other.close()
 check('invalid share data rejected',malformed)
 def reload():
  other=load(stored=stored);eq(other.locator('.trip-favs li').count(),1);eq(other.locator('[data-trip-day]').count(),3);other.close()
 check('state restoration from simulated browser storage',reload)
 def modal():
  page.evaluate('openDetail("nemrut")');assert page.locator('#detail').is_visible();assert page.locator('#d-route-page').get_attribute('href').startswith('rota/nemrut-dagi/');page.click('#d-trip-fav');assert 'nemrut' in state()['favorites'];page.click('#d-trip-plan');assert not page.locator('#detail').is_visible()
 check('existing route modal integration',modal)
 def languages():
  for l,w in [('en','Where should I go today?'),('de','Wohin soll ich heute gehen?'),('tr','Bugün nereye gitmeliyim?')]:
   page.select_option('#site-language',l);eq(page.locator('#bugun-gez h2').inner_text(),w);assert page.locator('#trip-days').input_value()=='3';eq(page.locator('#route-directory .route-detail').count(),453)
 check('TR/EN/DE planner interface and retained plan',languages)
 def widths():
  for w in [320,390,430,768,1366]:
   page.set_viewport_size({'width':w,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate('({w:innerWidth,s:document.documentElement.scrollWidth})')
  return '320,390,430,768,1366'
 check('homepage mobile and desktop widths',widths)
 def detail():
  detail=load('rota/nemrut-dagi/index.html',stored=stored);eq(detail.locator('h1').inner_text(),'Nemrut Dağı gün doğumu rotası');detail.click('[data-trip-fav]');detail.click('[data-trip-add]');v=detail.evaluate("JSON.parse(localStorage.getItem('anadoluyum-trip-v1'))");assert 'nemrut' in v['favorites'] and 'nemrut' in v['days'][0];
  for w in [320,390,1366]:detail.set_viewport_size({'width':w,'height':844});assert detail.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  detail.close()
 check('standalone detail page controls and responsive layout',detail)
 def blocked():
  other=load(blocked=True);assert 'kalıcı depolamaya izin vermiyor' in other.locator('#gezi-plani [role=alert]').inner_text();other.locator('#trip-results [data-trip-fav]').first.click();eq(other.locator('.trip-favs li').count(),1);other.close()
 check('storage unavailable: honest notice and session-only operation',blocked)
 check('no JS execution errors',lambda:eq(errors,[]));page.close();b.close()
print('TOTAL',sum(x[1]=='PASS' for x in results),'/',len(results));Path(__file__).with_name('trip-test-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));
