// World coordinates use metres. Forward travel follows negative Z.
async function createLandscape(view) {
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({canvas:view,antialias:true,alpha:true});
  renderer.setSize(window.innerWidth<700?896:1280, window.innerWidth<700?464:664, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const loader = new T.TextureLoader();
  const [atlas, tree, mountain] = await Promise.all(
    ['ground.webp','pine.webp','ridge.webp'].map(name=>loader.loadAsync(name))
  );
  mountain.colorSpace = tree.colorSpace = T.SRGBColorSpace;
  function surface(col,row) {
    const tile = document.createElement('canvas');
    tile.width=tile.height=512;
    const w=atlas.image.width/2,h=atlas.image.height/2;
    tile.getContext('2d').drawImage(atlas.image,w*col+4,h*row+4,w-8,h-8,0,0,512,512);
    const map=new T.CanvasTexture(tile);
    map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:0.09,roughness:0.94,side:T.DoubleSide});
  }
  const dirt=surface(0,0), grass=surface(1,0), stone=surface(0,1), wood=surface(1,1);
  const foliage=new T.MeshBasicMaterial({map:tree,alphaTest:0.45,side:T.DoubleSide});
  const gold=new T.MeshStandardMaterial({color:0xffad12,emissive:0x994100});
  const white=new T.MeshStandardMaterial({color:0xfff9e8});
  const black=new T.MeshStandardMaterial({color:0x192329});
  const orange=new T.MeshStandardMaterial({color:0xe6470c,roughness:0.38});
  const rubber=new T.MeshStandardMaterial({color:0x252d32,roughness:.84});
  const water=new T.ShaderMaterial({
    uniforms:{rapid:{value:0},clock:{value:0},sky:{value:mountain}},
    vertexShader:`
      uniform float rapid,clock;
      varying vec3 pos;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        pos.y+=rapid*(.16*sin(pos.z*1.4-clock*4.)+.08*cos(pos.x*2.+clock*3.));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec3 pos;
      uniform float clock,rapid;
      uniform sampler2D sky;
      float hash(vec2 p){return fract(sin(dot(p,vec2(37.1,91.7)))*4375.32);}
      float noise(vec2 p){
        vec2 i=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
      }
      float ripple(vec2 p){
        return noise(p*vec2(1.5,4.)+vec2(clock,-clock*2.))+
          .32*noise(p*vec2(7.,16.)-clock)+.12*noise(p*34.+clock*3.);
      }
      void main(){
        vec2 p=pos.xz;
        float a=ripple(p);
        vec3 n=normalize(vec3(a-ripple(p+vec2(.045,0)),1.,a-ripple(p+vec2(0,.045))));
        vec3 v=normalize(cameraPosition-pos);
        vec3 r=reflect(-v,n);
        vec3 reflection=texture2D(sky,clamp(vec2(.5+.48*r.x,.35+.7*r.y),.01,.99)).rgb;
        float gloss=pow(1.-max(0.,dot(n,v)),3.);
        float sun=pow(max(0.,dot(r,normalize(vec3(.47,.38,-1.)))),140.);
        vec3 color=mix(vec3(.012,.145,.143),vec3(.035,.39,.36),a*.65);
        color=mix(color,reflection,.18+.7*gloss)+sun*vec3(2.,1.7,.94);
        color=mix(color,vec3(.83,.96,1.),rapid*smoothstep(.75,1.3,a+pos.y*1.9));
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  const camera=new T.PerspectiveCamera(65,1280/664,0.045,430);
  let bars,risers;
  const snow=new T.MeshStandardMaterial({color:0xe1efff,bumpMap:stone.map,bumpScale:.035,roughness:.86,side:T.DoubleSide});
  let skis,scene,sun,boat,paddle,mode,rope,markers;
  const center=z=>mode===3?0:3*Math.sin(z/23);
  const floor=z=>mode===7?53-.16*z+1.2*Math.cos(z/15):mode===8?.46*Math.sin(z/10):mode===5?24-.065*z+1.33*Math.cos(z/14):mode===1?z*.075-1.1*Math.cos(z/13):mode===0?.46*Math.sin(z/10):0;
  function mesh(geometry,material,x,y,z,parent=scene){
    const object=new T.Mesh(geometry,material);
    object.position.set(x,y,z);
    object.castShadow=object.receiveShadow=true;
    parent.add(object);
    return object;
  }
  function build(i,s){
    if(scene){
      scene.traverse(o=>{
        if(o.isInstancedMesh)o.dispose();
        if(o.geometry)o.geometry.dispose();
      });
      sun.shadow.dispose();
    }
    mode=i;
    const jumping=i===3, river=i===2||i===4;
    water.uniforms.rapid.value=i===4?1:0;
    scene=new T.Scene();
    scene.background=mountain;
    scene.fog=new T.FogExp2(0xb9d1d3,jumping||i===6?.006:i===4?.018:.012);
    scene.add(new T.HemisphereLight(0xe5f3ff,0xb29b82,1.4));
    sun=new T.DirectionalLight(0xffdda1,2.45);
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:135});
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.normalBias=.035;
    scene.add(sun,sun.target);
    let seed=37+i;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const edge=(side,z)=>4.45+.27*Math.sin(z*.89+side)+.14*Math.sin(z*2);
    function ground(x,z){
      const outside=Math.max(0,Math.abs(x)-4.4);
      if(i===6)return -3+outside*(.78+.32*Math.sin(z/21+x*.07));
      if(jumping)return -66+Math.max(0,Math.abs(x)-6)*4.1;
      if(i===0&&x>4.4)return floor(z)-outside*.58;
      const rise=river?1.38:i===1?.64:.28;
      return floor(z)+(river?-.16:0)+outside*(rise+.16*Math.sin(z*.17+x))+
        Math.min(1,outside)*(.42*Math.sin(z*.62)+.23*Math.cos(x*2));
    }
    function terrain(side,material){
      const coords=[],uv=[],indices=[];
      const steps=side?38:14;
      for(let row=0;row<=400;row++){
        const z=row-45;
        for(let col=0;col<=steps;col++){
          const width=edge(side,z);
          const x=side?side*(width+col*1.45):(-edge(-1,z)+(edge(-1,z)+edge(1,z))*col/steps);
          const y=ground(x,z)+(col&&col<steps?(random()-.5)*(side?.58:.05):0);
          coords.push(center(z)+x,y,-z);
          uv.push(x/5,(z+Math.abs(y)*.23)/5);
          const a=row*(steps+1)+col,b=a+steps+1;
          if(row<400&&col<steps)indices.push(a,a+1,b,b,a+1,b+1);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const land=mesh(geo,material,0,0,0);
      land.castShadow=false;
    }
    if(!jumping&&!river&&i!==6)terrain(0,i===7?snow:dirt);
    for(const side of [-1,1])terrain(side,i===7?snow:river||jumping?stone:grass);
    if(i!==1&&i!==5){
      const stream=mesh(new T.PlaneGeometry(i===4?32:340,480,i===4?80:1,i===4?480:1),water,0,jumping?-63:river?0:-1.25,-145);
      stream.rotation.x=-Math.PI/2;
      stream.castShadow=false;
    }
    const pine=new T.InstancedMesh(new T.PlaneGeometry(1,1),foliage,650);
    const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),stone,1350);
    const dummy=new T.Object3D();
    function scatter(batch,x,y,z,w,h,d,angle){
      dummy.position.set(x,y,z);
      dummy.scale.set(w,h,d);
      dummy.rotation.set(0,angle,0);
      dummy.updateMatrix();
      batch.setMatrixAt(batch.count++,dummy.matrix);
    }
    pine.count=rocks.count=0;
    for(let n=0;n<620;n++){
      const z=random()*(jumping?100:340)-15;
      const side=random()>.5?1:-1;
      if(i===0&&side===1)continue;
      const x=side*(jumping?7+random()*16:6+random()*27);
      const h=3+random()*(i===1?6:13);
      scatter(pine,center(z)+x,ground(x,z)+h*.46-.15,-z,h*.62,h,1,random()-.5);
      pine.setColorAt(pine.count-1,new T.Color().setScalar(.54+random()*.55));
    }
    for(let n=0;n<1300;n++){
      const z=random()*(jumping?110:340)-20;
      const side=random()>.5?1:-1;
      const x=side*(jumping?8+random()*16:4.8+random()*12);
      const size=jumping?2+random()*3:Math.min(Math.abs(x)-4.25,.22+random()*(river?3:1.6));
      scatter(rocks,center(z)+x,ground(x,z)-size*.15,-z,size,size*(.6+random()),size*1.3,random()*6);
    }
    for(const r of s.rocks)scatter(rocks,center(r.z)+r.x,floor(r.z)-.1,-r.z,1,.95,1.1,1);
    for(const batch of [pine,rocks]){
      batch.castShadow=true;
      batch.receiveShadow=true;
      scene.add(batch);
    }
    markers=s.targets.map(g=>{
      const group=new T.Group();
      scene.add(group);
      if(i===6){
        group.position.set(center(g.z)+g.x,g.alt,-g.z);
        mesh(new T.TorusGeometry(2.1,.1,12,64),gold,0,0,0,group);
        for(const sign of [-1,1])mesh(new T.BoxGeometry(.22,.58,.2),white,sign*2.1,0,0,group);
      }else if(jumping){
        group.position.set(g.x,-g.z,0);
        mesh(new T.TorusGeometry(1.35,.075,10,60),gold,0,0,0,group).rotation.x=Math.PI/2;
      }else{
        group.position.set(center(g.z)+g.x,floor(g.z),-g.z);
        for(const side of [-1,1]){
          mesh(new T.CylinderGeometry(.045,.06,2.3),white,side*1.35,1.05,0,group);
          mesh(new T.BoxGeometry(.58,.44,.04),gold,side*1.64,1.95,0,group);
          mesh(new T.CylinderGeometry(.16,.22,.48),orange,side*1.35,.21,0,group);
        }
      }
      return group;
    });
    if(jumping){
      mesh(new T.BoxGeometry(7,.45,4),wood,0,0,3);
      rope=mesh(new T.CylinderGeometry(.032,.032,1),black,0,0,0);
    }
    if(i===7){
      skis=new T.Group();
      scene.add(skis);
      for(const side of [-1,1]){
        mesh(new T.BoxGeometry(.105,.046,1.85),orange,side*.18,0,0,skis);
        mesh(new T.BoxGeometry(.105,.045,.32),black,side*.18,.055,-1.06,skis).rotation.x=.35;
      }
    }
    if(i===5){
      bars=new T.Group();
      scene.add(bars);
      mesh(new T.TorusGeometry(.345,.046,12,48),rubber,0,.36,-.39,bars).rotation.y=Math.PI/2;
      mesh(new T.CylinderGeometry(.026,.033,.75),orange,0,.68,-.24,bars).rotation.x=.42;
      mesh(new T.CylinderGeometry(.019,.019,.8),black,0,1.03,0,bars).rotation.z=Math.PI/2;
      for(const side of [-1,1]){
        mesh(new T.CylinderGeometry(.028,.028,.16),rubber,.33*side,1.03,0,bars).rotation.z=Math.PI/2;
        mesh(new T.BoxGeometry(.14,.012,.019),white,.31*side,1,-.065,bars).rotation.y=side*.23;
      }
      mesh(new T.BoxGeometry(.086,.03,.128),black,0,1.06,-.04,bars).rotation.x=.5;
    }
    if(i===6){
      risers=new T.Group();
      scene.add(risers);
      for(const side of [-1,1]){
        mesh(new T.BoxGeometry(.042,1.6,.03),rubber,.51*side,-.4,-.62,risers).rotation.z=-.19*side;
        mesh(new T.TorusGeometry(.066,.012,8,24),orange,.48*side,-.16,-.63,risers);
        for(let j=0;j<4;j++)mesh(new T.CylinderGeometry(.004,.004,3),j%2?white:gold,side*(.6+j*.13),1.8,-.62,risers).rotation.z=-side*j*.09;
      }
    }
    if(river){
      boat=new T.Group();
      scene.add(boat);
      mesh(new T.SphereGeometry(1,32,16),orange,0,0,0,boat).scale.set(.43,.19,1.94);
      mesh(new T.SphereGeometry(1,32,12),black,0,.12,0,boat).scale.set(.35,.12,.78);
      if(i===4){
        for(const side of [-1,1]){
          mesh(new T.SphereGeometry(1,32,16),orange,side*.63,.07,0,boat).scale.set(.26,.27,1.72);
          mesh(new T.SphereGeometry(1,24,12),black,side*.63,.28,0,boat).scale.set(.12,.06,1.25);
        }
        mesh(new T.SphereGeometry(1,32,16),orange,0,.12,-1.29,boat).scale.set(.79,.25,.39);
      }
      paddle=new T.Group();
      boat.add(paddle);
      paddle.position.set(0,.55,-.72);
      mesh(new T.CylinderGeometry(.025,.025,2.4),black,0,0,0,paddle).rotation.z=Math.PI/2;
      for(const side of [-1,1])mesh(new T.SphereGeometry(1,16,8),gold,side*1.16,0,0,paddle).scale.set(.34,.11,.035);
    }
  }
  return function render(i,s){
    if(mode!==i)build(i,s);
    const {x,z,time}=s;
    const px=center(z)+x;
    water.uniforms.clock.value=time;
    markers.forEach((marker,n)=>marker.visible=s.targets[n].hit===undefined);
    const fov=65+Math.min(9,Math.abs(s.velocity)*.4);
    if(Math.abs(camera.fov-fov)>.05){
      camera.fov=fov;
      camera.updateProjectionMatrix();
    }
    if(i===3){
      camera.position.set(x,1.5-z,0.36);
      camera.lookAt(x,-z-8,-.12);
      rope.position.set(x/2,1-z/2,1);
      rope.scale.y=Math.hypot(z,x);
      rope.rotation.z=Math.atan2(x,z);
    }else{
      const rapid=i===4;
      const bob=rapid?.16*Math.sin(-z*1.4-time*4)+.08*Math.cos(px*2+time*3):i===5?.018*Math.sin(z*4):i===6?0:i===2?Math.sin(time*2.6)*.048:Math.sin(z*3.5)*.052;
      const height=i===6?s.alt:i===5?1.46:rapid?1.23:i===2?1.02:1.72;
      camera.position.set(px,floor(z)+height+bob,-z);
      camera.lookAt(center(z+10)+x*.81,floor(z+10)+height-1.65,-z-10);
      const lean=s.side||0;
      if(i===7){
        const pitch=Math.atan(.16+.08*Math.sin(z/15));
        skis.position.set(px,floor(z)+.08,-z-.42);
        skis.rotation.set(-pitch,camera.rotation.y-lean*.048,-lean*.05,'YXZ');
        camera.position.y-=.39;
        camera.rotateX(-.21);
        camera.rotateZ(-lean*.043);
      }
      if(i===8)camera.rotateZ(.017*Math.sin(z*2.2));
      if(i===6){
        camera.lookAt(center(z+10)+x,s.alt-.91,-z-10);
        camera.rotateZ(-lean*.043);
        risers.position.copy(camera.position);
        risers.quaternion.copy(camera.quaternion);
      }
      if(i===5){
        bars.position.set(px,floor(z)+bob,-z);
        bars.rotation.set(0,camera.rotation.y-lean*.042,-lean*.039,'YXZ');
        bars.translateZ(-.76);
        camera.rotateZ(-lean*.027);
      }
      if(i===2||rapid){
        const roll=(rapid?.065:.018)*Math.sin(time*3.4)-lean*.012;
        camera.rotateZ(roll*.55);
        boat.rotation.z=roll;
        boat.position.set(px,.115+bob,-z-.22);
        boat.rotation.y=camera.rotation.y;
        paddle.rotation.z=.54*Math.sin(s.stroke||0)*Math.abs(s.power||0);
        paddle.rotation.y=.4*Math.cos(s.stroke||0)*(s.power||0);
      }
    }
    sun.target.position.copy(camera.position);
    sun.position.copy(camera.position).add(new T.Vector3(38,33,-28));
    renderer.render(scene,camera);
  };
}
