import * as T from './vendor/three.module.min.js';

const $ = id => document.getElementById(id);
const stops = [
  {name:'Çemberlitaş çevresi', note:'Demir parmaklıklı taş duvara bakın. Divanyolu çevresindeki II. Mahmud Türbesi, tarihî Bâbıâli semtinin güney ucunu tarif etmek için kullanılan yapılardan biridir.', angle:128},
  {name:'Cağaloğlu kavşağı', note:'Kavşağın iki yanındaki üst kat cephelerini karşılaştırın. Cağaloğlu, matbaaların, gazetelerin ve kitabevlerinin aynı çevrede toplandığı bir yayıncılık merkeziydi.', angle:-28},
  {name:'Bâbıâli çevresi', note:'Taş cephenin alt katındaki pencerelerle üst kattakileri karşılaştırın. Bu yürüyüş, Çemberlitaş yönünden Sirkeci yönüne uzanan tarihî yayıncılık bölgesini izler.', angle:120}
];
const rad = T.MathUtils.degToRad;
const canvas = $('view'), scene = new T.Scene(), camera = new T.PerspectiveCamera(72,1,.05,100);
const markers = new T.Group(), ray = new T.Raycaster();
scene.add(markers,camera);
let renderer, sphere, current = -1, revision = 0, yaw = 0, pitch = 0, dirty = true, motion = false, session;
const message = text => { $('status').textContent = text; };
const hint = 'Çevreye bakmak için sürükleyin veya yön tuşlarını kullanın. Altın işaret durak bilgisini açar.';
const buttons = stops.map((stop,i) => {
  const button = document.createElement('button');
  button.textContent = (i+1)+' · '+stop.name;
  button.onclick = () => visit(i);
  $('stops').append(button);
  return button;
});

function label(lines, angle, elevation, color, action, width = 2.1) {
  const sheet = document.createElement('canvas');
  sheet.width = 768; sheet.height = 64 + 56*lines.length;
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#0a202a'; ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.fillStyle = color; ctx.fillRect(0,0,12,sheet.height);
  ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
  lines.forEach((line,i) => ctx.fillText(line,384,76+56*i,720));
  const map = new T.CanvasTexture(sheet); map.colorSpace = T.SRGBColorSpace;
  const sprite = new T.Sprite(new T.SpriteMaterial({map,depthTest:false}));
  sprite.scale.set(width,width*sheet.height/768,1);
  sprite.position.set(4*Math.sin(rad(angle)),elevation,-4*Math.cos(rad(angle)));
  sprite.userData.action = action;
  markers.add(sprite);
}
function putMarkers() {
  for (const mark of [...markers.children]) {
    mark.material.map.dispose(); mark.material.dispose(); markers.remove(mark);
  }
  const stop = stops[current], a = stop.angle;
  label(['ⓘ  Durak bilgisi'],a,.42,'#ffda87',toggleInfo);
  if (current>0) label(['←  Önceki durak'],a-19,-.47,'#98e5cf',()=>visit(current-1));
  if (current<stops.length-1) label(['Sonraki durak  →'],a+19,-.47,'#98e5cf',()=>visit(current+1));
  if (!$('story').hidden) {
    const lines = [''];
    for (const word of stop.note.split(' ')) {
      if ((lines.at(-1)+' '+word).length>36) lines.push('');
      lines[lines.length-1] = (lines.at(-1)+' '+word).trim();
    }
    label(lines,a,1.65,'#ffe5b1',toggleInfo,3.6);
  }
  dirty = true;
}
function toggleInfo() {
  $('story').hidden = !$('story').hidden;
  $('info').setAttribute('aria-expanded',String(!$('story').hidden));
  if (renderer) putMarkers();
}
$('info').onclick = toggleInfo;

async function visit(i) {
  const ticket = ++revision;
  const img = new Image();
  img.src = 'durak-'+(i+1)+'.jpg';
  try { await img.decode(); } catch {
    if(ticket===revision) message('Panorama yüklenemedi. Yeniden denemek için durağı seçin.');
    return;
  }
  if (ticket!==revision) return;
  current=i;
  const stop=stops[i];
  $('flat').src=img.src; $('flat').alt=stop.name+' açık panoraması';
  $('stop').textContent=stop.name; $('count').textContent='DURAK '+(i+1)+' / '+stops.length;
  $('story').textContent=stop.note; $('story').hidden=true;
  $('info').setAttribute('aria-expanded','false');
  buttons.forEach((b,n)=>b.setAttribute('aria-current',String(i===n)));
  if (!renderer) { message('Grafik hızlandırması kullanılamıyor. Açık panoramayı, durakları ve bilgileri buradan inceleyebilirsiniz.'); return; }
  const texture=new T.Texture(img); texture.colorSpace=T.SRGBColorSpace; texture.needsUpdate=true;
  sphere.material.map?.dispose(); sphere.material.map=texture; sphere.material.needsUpdate=true;
  yaw=-rad(stop.angle); pitch=0;
  if (!motion && !session) camera.rotation.set(pitch,yaw,0,'YXZ');
  putMarkers(); message(hint);
}

function selectRay() {
  markers.updateMatrixWorld(true);
  const hit=ray.intersectObjects(markers.children,false)[0];
  hit?.object.userData.action();
}
let drag;
canvas.onpointerdown=e=>{
  if(drag) return;
  canvas.focus({preventScroll:true}); canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
};
canvas.onpointermove=e=>{
  if(!drag || drag.id!==e.pointerId) return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5) drag.moved=true;
  if(!motion && drag.moved) look(drag.yaw+dx*.005,drag.pitch+dy*.005);
};
canvas.onpointerup=e=>{
  if(!drag || drag.id!==e.pointerId) return;
  const click=!drag.moved; drag=null;
  if(click){
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    selectRay();
  }
};
canvas.onlostpointercapture=()=>{drag=null;};
function look(y,p) {
  yaw=y; pitch=T.MathUtils.clamp(p,-Math.PI/2,Math.PI/2);
  camera.rotation.set(pitch,yaw,0,'YXZ'); dirty=true;
}
canvas.onkeydown=e=>{
  const delta={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
  if(delta && !motion){e.preventDefault();look(yaw+delta[0],pitch+delta[1]);}
};
const phoneTilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
let sensorTimer;
function orient(e) {
  if(!motion || session || e.alpha==null || e.beta==null || e.gamma==null) return;
  clearTimeout(sensorTimer);
  camera.rotation.set(rad(e.beta),rad(e.alpha),-rad(e.gamma),'YXZ');
  camera.quaternion.multiply(phoneTilt);
  camera.rotateZ(-rad(screen.orientation?.angle ?? window.orientation ?? 0));
  dirty=true;
}
function stopMotion(){
  clearTimeout(sensorTimer); motion=false; window.removeEventListener('deviceorientation',orient);
  $('motion').setAttribute('aria-pressed','false'); look(yaw,pitch);
}
$('motion').onclick=async()=>{
  if(motion){stopMotion();message(hint);return;}
  try {
    if(window.DeviceOrientationEvent?.requestPermission && await DeviceOrientationEvent.requestPermission()!=='granted') throw Error();
    motion=true; $('motion').setAttribute('aria-pressed','true');
    window.addEventListener('deviceorientation',orient); message('Çevreye bakmak için telefonu çevirin.');
    sensorTimer=setTimeout(()=>{stopMotion();message('Sensör verisi alınamadı. Sürükleyerek bakabilirsiniz.');},3500);
  } catch {message('Hareket izni verilmedi. Sürükleyerek bakabilirsiniz.');}
};

async function setupXR(){
  try { if(!isSecureContext || !await navigator.xr?.isSessionSupported('immersive-vr')) return; } catch {return;}
  renderer.xr.enabled=true; renderer.xr.setReferenceSpaceType('local');
  for(let i=0;i<2;i++){
    const control=renderer.xr.getController(i);
    const beam=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-4)]),new T.LineBasicMaterial({color:0x98e5cf}));
    control.add(beam); scene.add(control);
    control.addEventListener('select',()=>{
      ray.camera=renderer.xr.getCamera().cameras[0] || camera;
      ray.ray.origin.setFromMatrixPosition(control.matrixWorld);
      ray.ray.direction.set(0,0,-1).transformDirection(control.matrixWorld);
      selectRay();
    });
  }
  $('vr').hidden=false;
  $('vr').onclick=async()=>{
    let pending;
    try {
      $('vr').disabled=true;
      pending=await navigator.xr.requestSession('immersive-vr');
      stopMotion(); camera.position.set(0,0,0); camera.rotation.set(0,0,0);
      session=pending;
      pending.addEventListener('end',()=>{
        session=null; camera.position.set(0,0,0); look(yaw,pitch); $('vr').disabled=false; resize();
      },{once:true});
      await renderer.xr.setSession(pending);
    } catch {if(pending) await pending.end().catch(()=>{}); $('vr').disabled=false;message('VR oturumu açılamadı. Gözlüğün bağlı olduğunu kontrol edin.');}
  };
}
function resize(){
  if(!renderer || session) return;
  const {width,height}=canvas.parentElement.getBoundingClientRect();
  renderer.setSize(width,height,false); camera.aspect=width/height;camera.updateProjectionMatrix();dirty=true;
}
try { renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'}); } catch {}
if(renderer){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
  const geo=new T.SphereGeometry(45,48,32); geo.scale(-1,1,1);geo.rotateY(-Math.PI/2);
  sphere=new T.Mesh(geo,new T.MeshBasicMaterial()); scene.add(sphere);
  canvas.hidden=false; $('flat').hidden=true;
  new ResizeObserver(resize).observe(canvas.parentElement);resize();
  renderer.setAnimationLoop(()=>{
    if(dirty || session){renderer.render(scene,camera);dirty=false;}
  });
  $('motion').hidden=!(isSecureContext && navigator.maxTouchPoints > 0 && window.DeviceOrientationEvent);
  setupXR();
}
visit(0);
fetch('panoramalar.json').then(r=>r.json()).then(records=>{
  records.forEach((record,i)=>{
    const li=document.createElement('li'), link=document.createElement('a');
    link.href=record.source;link.textContent=stops[i].name+' · çekim ve lisans kaydı';
    li.append(link);$('sources').append(li);
  });
}).catch(()=>{ $('sources').innerHTML='<li><a href="panoramalar.json">Çekim kayıtları</a></li>'; });
