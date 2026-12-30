import * as THREE from 'three';
import {OrbitControls} from 'orbit';
import {unzlibSync} from 'fflate';
// __GARDEN__
// __GESTURE__
// __ATELIER__
const $=sel=>document.querySelector(sel);
const $$=sel=>Array.from(document.querySelectorAll(sel));
const take=id=>{
 const el=$('#'+id),b=atob(el.textContent.trim());el.remove();
 const a=new Uint8Array(b.length);
 for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
 return a
};
function unpack(id){
 const array=unzlibSync(take(id));
 return array.buffer.slice(array.byteOffset,array.byteOffset+array.byteLength);
}
function stream(id){
 const buffer=unpack(id),n=new DataView(buffer).getUint32(0,true);
 const header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));
 let offset=n+4;
 return [header,(size,T=Float32Array)=>{const a=new T(buffer,offset,size);offset+=a.byteLength;return a}];
}
const status=$('#loadmsg');
let ready=false;
function progress(n,str){
 $('#meter').style.width=n+'%';status.textContent=str;
}
function error(err){
 console.error(err);
 $('#loader').hidden=false;
 progress(0,'载入失败，请用支持 WebGL 2 的浏览器打开');
 $('#why').textContent=String(err.message || err).slice(0,150);
}
const linear=h=>new THREE.Color('#'+h).toArray();
const AB=THREE.BufferAttribute;
// CINEMA
const air={value:0};
const bendLocks=`
uniform float air;
// Pendulum displacement along each hanging lock. Keep the roots and all hairpins fixed.
mat3 windFrame(vec3 v) {
 float l=max(0.,1.431-v.z);
 float freeEnd=smoothstep(.012,.148,v.y)+.71*smoothstep(.142,.284,abs(v.x+.053));
 float flex=.005+.022*min(1.,freeEnd);
 float t=air-1.15*l+.31*v.x;
 float a=flex*smoothstep(.006,.315,l)*(.67*sin(1.68*t)+.27*sin(2.57*t+.02)+.14*sin(3.7*t));
 // Let the outer tip brush the sleeve without crossing it when the elbow rises.
 float contact=1.-smoothstep(.36,1.,length((v-vec3(.297,-.147,1.158))/vec3(.064,.069,.091)));
 a*=1.-.81*contact*smoothstep(0.,.004,a);
 float c=cos(a),s=sin(a);
 return mat3(c,0.,-s,0.,1.,0.,s,0.,c);
}
vec3 sway(vec3 v,mat3 bend) {
 vec3 axis=vec3(v.x,v.y,1.431);
 return axis+bend*(v-axis);
}
`;
const vertexShader=`
${bendLocks}
attribute vec3 comb;
attribute vec4 horizon;
varying vec4 ambientField;
varying vec3 groomed;
varying vec3 nWorld,pWorld,nV;
varying vec2 coord,iris;
varying vec3 enamel,shine;
varying vec4 textile;
varying vec3 landmark;
attribute vec4 cloth;
attribute vec3 rest;
varying float ao,k;
attribute vec2 surface;
attribute vec2 pupil;
attribute vec3 pigment;
attribute vec3 lustre;
void main(){
 vec3 pos=position,nor=normal;
 #ifdef BREEZE
  mat3 bend=windFrame(pos);
  pos=sway(pos,bend);nor=bend*nor;
 #endif
 vec4 p=modelMatrix*vec4(pos,1.);
 #ifdef LOCK
  groomed=mat3(modelMatrix)*bend*comb;
 #else
  groomed=vec3(0.);
 #endif
 pWorld=p.xyz;nWorld=mat3(modelMatrix)*nor;nV=normalMatrix*nor;
 ao=surface.x;k=surface.y;coord=uv;iris=pupil;enamel=pigment;shine=lustre;
 textile=cloth;landmark=rest;
 ambientField=horizon;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fragmentShader=`__INK__`;
const edgeFrag=`
uniform vec3 lineColor;
void main(){
 gl_FragColor=vec4(lineColor,1.);
 #include <colorspace_fragment>
}`;
const edgeVert=`
${bendLocks}
uniform float width;
uniform float push;
void main(){
 vec3 pos=position,nor=normal;
 #ifdef BREEZE
  mat3 bend=windFrame(pos);
  pos=sway(pos,bend);nor=bend*nor;
 #endif
 vec4 p=modelViewMatrix*vec4(pos,1.);
 vec3 vN=normalize(normalMatrix*nor);
 p.xy+=vN.xy*width;
 p.z-=width*(push+.35*abs(vN.z));
 gl_Position=projectionMatrix*p;
}`;
const cuts={
 neck:[-.057,-.066,1.413,.205,-.77,2.55,4],
 jaw:[-.057,-.058,1.415,.245,-.81,2.55,-61],
 temple:[.036,-.050,1.515,.332,-.064,2.88,87],
 opposite:[-.174,-.055,1.488,.337,-.058,2.88,-98],
 crown:[-.068,-.019,1.64,.439,1.269,2.63,-20],
 grasp:[-.338,-.295,1.178,.336,.028,2.42,-21],
 plaque:[-.37,-.283,1.374,.556,.007,2.45,-6],
 reverse:[-.386,-.276,1.385,.54,.05,1.97,-155],
 nape:[-.036,.102,1.41,.788,.22,3.65,143],
 elbow:[-.087,-.062,1.096,.898,.045,3.75,-43],
 full:[-.034,-.06,.879,1.885,.080,5.80,0],
 bust:[-.039,-.095,1.238,1.119,.055,3.80,0],
 hands:[-.022,-.132,1.045,.675,.13,3.45,0],
 face:[-.069,-.105,1.501,.531,.017,3.80,0],
 bag:[.137,-.16,.947,.492,.085,3.75,5],
 side:[-.060,-.076,1.45,.651,.038,3.80,42],
 shoes:[-.044,-.044,.395,.882,.057,3.8,13],
 back:[-.012,0,.882,1.92,.08,5.80,180]
};
const palettes={Lilac:['ac91ba','f4ebff'],Shell:['e5b4d4','ffedf5'],Sakura:['da779c','ffcada'],Salt:['bdb3c9','fffef9'],Blue:['70afc6','e5fcfa'],Honey:['c49150','ffefaa']};
const mono={value:false};
const lamp={value:new THREE.Vector3(-.41,.64,.67).normalize()},timeOfDay={value:0};
const faceKeys={art:{blink_smile_R:1,brow_happy:.55,happy_mouth:1},neutral:{},grin:{blink_smile:1,brow_happy:.55,happy_mouth:1},wink:{blink_smile_L:1,brow_happy:.55,happy_mouth:1}};
for(const k of ['happy','angry','sad','relaxed','surprised'])faceKeys[k]={[k+'_eye']:1,[k+'_mouth']:1,['brow_'+k]:1};
function setupMesh(data,model,tex,lines){
 const [entries,get]=stream('studio');
 const [fieldHeader,readField]=stream('bounce'),fields={};
 for(const [key,count] of Object.entries(fieldHeader))fields[key]=new AB(readField(count*4,Uint8Array),4,true);
 const irradiance=new Uint8Array(unpack('diffuse'));
 let scatterIndex=0;
 const [parts,clothData]=stream('costume');
 let head;
 for(const e of entries){
  const g=new THREE.BufferGeometry(),a=get(10*e.v),idx=get(e.n,Uint32Array);
  if(fields[e.name]&&fields[e.name].count!==e.v)throw Error('光照与造型不匹配 '+e.name);
  g.setAttribute('horizon',fields[e.name]||new AB(new Uint8Array(e.v*4).fill(195),4,true));
  const raw=new THREE.InterleavedBuffer(a,10);
  const part=(attr,len,offset)=>g.setAttribute(attr,new THREE.InterleavedBufferAttribute(raw,len,offset));
  part('position',3,0);part('normal',3,3);part('uv',2,6);part('surface',2,8);
  const pupil=e.name==='Head'?get(e.v,Uint32Array):null;
  const eyes=pupil?get(e.v*2):new Float32Array(e.v*2);
  if(parts[e.name]&&parts[e.name]!==e.v)throw Error('衣料索引不一致');
  const tags=parts[e.name]?clothData(e.v*4):new Float32Array(e.v*4);
  const rest=new Float32Array(e.v*3);
  if(pupil)for(let i=0;i<e.v;i++){
   for(let j=0;j<3;j++)rest[i*3+j]=data.rest[pupil[i]*3+j];
  }
  g.setAttribute('rest',new AB(rest,3));
  g.setAttribute('cloth',new AB(tags,4));
  g.setAttribute('pupil',new AB(eyes,2));
  g.setIndex(new AB(idx,1));
  const main=e.material[0],hanami=main.startsWith('Hanami'),key=main.split('• ')[1]||'';
  let family=hanami?(key==='head'?0:key==='hair'?1:2):main.startsWith('Enamel')?3:main.startsWith('Lustre')?4:main.startsWith('Jewel')?({Satin:7,'Reflected blush':6,Rosewood:8}[key]||9):5;
  const ink=new Float32Array(e.v*3),sky=new Float32Array(e.v*3);
  const colors=e.material.map(m=>family===3?[linear(m.substring(7)),[1,1,1]]:family===4?palettes[m.split('• ')[1]].map(linear):family===5?[[1,1,1].map(()=>m.includes('浅藤')?.876:.996),[1,1,1]]:[[1,1,1],[1,1,1]]);
  for(let i=0;i<e.v;i++){
   const duo=colors[a[10*i+9]];ink.set(duo[0],i*3);sky.set(duo[1],i*3)
  }
  if(family===0||family===6){
   for(let i=0;i<e.v;i++){
    for(let j=0;j<3;j++){
     ink[3*i+j]=irradiance[scatterIndex+j]/255;
     sky[3*i+j]=irradiance[scatterIndex+3+j]/255;
     tags[4*i+j]=irradiance[scatterIndex+6+j]/255;
    }
    scatterIndex+=9;
   }
  }
  g.setAttribute('pigment',new AB(ink,3));g.setAttribute('lustre',new AB(sky,3));
  const mat=new THREE.ShaderMaterial({vertexShader,fragmentShader,side:THREE.DoubleSide,uniforms:{lamp,timeOfDay,family:{value:family},atlas:{value:tex[key]||tex.head},bags:{value:tex.accessories},skirt:{value:tex.lower_body},body:{value:e.name==='Body'},monochrome:mono}});
  if(family<3)mat.defines={[['FACE_LAYER','HAIR_LAYER','CLOTH_LAYER'][family]]:1};
  Object.assign(mat.uniforms,{lightMatrix,blockers,illumination});
  const flowing=family===1||family===5;
  if(flowing){mat.defines.BREEZE=1;mat.uniforms.air=air}
  const mesh=new THREE.Mesh(g,mat);mesh.name=e.name;mesh.frustumCulled=false;model.add(mesh);
  if(pupil){
   const p=new AB(new Float32Array(e.v*3),3);
   g.setAttribute('position',p);
   head={p,pupil,g,initial:a.slice(),changed:new Float32Array(data.neutral.length),points:new Float32Array(data.neutral.length)};
  }
  if(e.outline){
   const width=e.name==='Head'?.00081:e.name==='Hair'?.00068:/earring|charm/.test(e.name)?.00053:/hair|front|side/.test(e.name)?.00087:.00101;
   const hair=family===1;
   const outline=new THREE.Mesh(g,new THREE.ShaderMaterial({vertexShader:edgeVert,fragmentShader:edgeFrag,side:THREE.BackSide,uniforms:{width:{value:width*(hair?1.21:1.08)},push:{value:hair?1.9:.7},lineColor:{value:new THREE.Color(hair?0x806274:family===0?0x643747:0x754552)}}}));
   if(flowing){outline.material.defines.BREEZE=1;outline.material.uniforms.air=air}
   outline.name='Ink '+e.name;outline.frustumCulled=false;lines.add(outline)
  }
 }
 if(scatterIndex!==irradiance.length)throw Error('头颈光照采样与几何数据不一致');
 return (map)=>{
  const target=head.p.array;
  const weights=Object.entries(map).filter(([k,v])=>v>0 && data[k]);
  for(let i=0;i<head.pupil.length;i++){
   let j=head.pupil[i]*3;
   for(let b=0;b<3;b++){
    let v=data.neutral[j+b];
    for(const [key,w] of weights)v+=w*data[key][j+b];
    target[i*3+b]=v
   }
  }
  head.p.needsUpdate=true;
  normalsForExpression(head);
 }
}
const texture=async(id,renderer)=>{
 const blob=new Blob([take('image-'+id)],{type:'image/png'});
 const url=URL.createObjectURL(blob);
 try{
  const tex=await new THREE.TextureLoader().loadAsync(url);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;
  return tex;
 }finally{URL.revokeObjectURL(url)}
};
async function main(){
 const view=$('#stage'),canvas=$('canvas');
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{throw new Error(gl.getProgramInfoLog(program)+' '+gl.getShaderInfoLog(fs)+' '+gl.getShaderInfoLog(vs))};
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.autoClear=false;
 const cam=new THREE.PerspectiveCamera(18,1,.035,79),scene=new THREE.Scene(),model=new THREE.Group(),lines=new THREE.Group();
 const gardenScene=new THREE.Scene(),gc=new THREE.PerspectiveCamera(18,1,.055,85);
 const axes=new THREE.Group();
 axes.rotation.x=-Math.PI/2;
 axes.add(model,lines);scene.add(axes);
 let dirty=true,envDirty=true;
 const orbit=new OrbitControls(cam,canvas);orbit.enableDamping=true;orbit.dampingFactor=.12;
 orbit.rotateSpeed=.65;orbit.zoomSpeed=1.03;orbit.minDistance=.55;orbit.maxDistance=10;
 orbit.minPolarAngle=Math.PI*.19;orbit.maxPolarAngle=Math.PI*.83;orbit.autoRotateSpeed=1.62;
 const shadow=new THREE.Group();
 scene.add(shadow);
 function softShadow(x,z,sx,sz,opacity,angle=0){
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:opacity}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float opacity; void main(){vec2 d=q-.5;gl_FragColor=vec4(.24,.12,.19,opacity*exp(-dot(d,d)*18.));}'});
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(sx,sz),mat);
  ground.position.set(x,.0047,z);ground.rotation.set(-Math.PI/2,angle,0,'YXZ');
  shadow.add(ground);
  return ground;
 }
 const cast=softShadow(-.04,-.06,1.94,1.33,.21);
 for(const [x,z,angle] of [[-.224,.0375,.21],[.0897,.0876,-.333]]){
  softShadow(x,z,.365,.56,.34,angle);
  softShadow(x,z,.186,.412,.64,angle);
 }
 let tex={},n=0;
 progress(7,'读取模型贴图');
 const names=['head','hair','upper_body','lower_body','accessories'];
 await Promise.all(names.map(async k=>{tex[k]=await texture(k,renderer);progress(8+(++n)*11,'载入材质  '+n+' / 5')}));
 const [info,next]=stream('keys'),data={};
 for(let name of info.names)data[name]=next(3*info.count);
 data.rest=next(3*info.count);
 progress(68,'组合银发和饰品');
 const morph=setupMesh(data,model,tex,lines);
 addLace(model,lines);
 const filaments=groom(model);
 const pixelScale=filaments.material.uniforms.pixelSpan;
 anchorJewels(model,lines);
 const plaque=await greeting(model,renderer);
 const refreshLight=cinemaLight(renderer,scene,model,lines,shadow);
 let lastLift=-1,lastSwing=-1,stancePhase=0,stanceLift=0;
 const gesture=gestures(model,(phase,lift)=>{
  if(Math.abs(lastLift-lift)>.035||Math.abs(lastSwing-phase)>.42||lift!==lastLift&&(lift===0||lift===1)){
   castingVersion.value++;lastLift=lift;lastSwing=phase;
  }
  stancePhase=phase;stanceLift=lift;dirty=true;
 },plaque);
 gesture.update(performance.now());
 function placeStance(){
  // A small transfer of weight through the ankles accompanies the reach.
  const live=mode==='live',rise=Math.sin(stancePhase*1.47-.62),lean=Math.sin(stanceLift*Math.PI);
  air.value=live?stancePhase:0;
  axes.rotation.order='ZXY';
  axes.rotation.z=live?.0015*Math.sin(1.12*stancePhase)+.0021*lean:0;
  axes.rotation.x=-Math.PI/2+(live?.00164*rise+.0038*lean:0);
 }
 morph(faceKeys.art);
 let value=1,expr='art',action=null,expression=faceKeys.art;
 let environment='garden',preset='bust',mobile=false;
 const garden=buildGarden(unpack('garden'));garden.rotation.x=-Math.PI/2;gardenScene.add(garden);
 // BRANCHES
 const rt=new THREE.WebGLRenderTarget(960,720,{depthBuffer:true});
 const screenScene=new THREE.Scene(),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const blur=new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{timeOfDay,img:{value:rt.texture},pixel:{value:new THREE.Vector2()},veil:{value:.018}},
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 q;
 uniform sampler2D img;
 uniform vec2 pixel;
 uniform float veil;
 uniform float timeOfDay;
 void main(){
  vec3 c=texture2D(img,q).rgb*.18;
  for(int j=0;j<12;j++){
   float a=float(j)*2.399963;
   c+=texture2D(img,q+vec2(cos(a),sin(a))*pixel*sqrt(float(j+1)/12.)).rgb*(.82/12.);
  }
  c=mix(c,vec3(1.,.84,.87),veil);
  float beam=exp(-5.*dot(q-vec2(.15,.92),q-vec2(.15,.92)));
  float gate=smoothstep(.30,.79,length((q-vec2(.5,.56))*vec2(.92,1.06)));
  c*=mix(vec3(1.),vec3(.79,.752,.83),gate);
  c+=vec3(.165,.113,.079)*beam;
  if(timeOfDay==1.){
   c=c*vec3(1.055,.674,.563)+vec3(.085,.034,.042);
   c+=vec3(.37,.142,.057)*exp(-7.*dot(q-vec2(.79,.7),q-vec2(.79,.7)));
  }
  if(timeOfDay==2.){
   c=c*vec3(.152,.217,.391)+vec3(.038,.045,.113);
   c+=vec3(.031,.052,.17)*beam;
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`});
 screenScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),blur));
 const active=(attr,selected)=>$$('button['+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attr)===selected)));
 // PANELS
 const baseTarget=new THREE.Vector3();
 const pose=(keepView=false)=>{
  let [x,y,z,h,tilt,d,angle]=cuts[preset];
  let a=angle*Math.PI/180,aspect=cam.aspect;
  const sign=gesture.active===3;
  if(sign&&['bust','full','back'].includes(preset))x=preset==='back'?-.079:-.108;
  const minWidth={full:sign?1.25:1.08,bust:sign?1.19:.98,face:.51,bag:.52,hands:.925,back:sign?1.22:1.08,side:.59,shoes:.68,neck:.235,jaw:.255,temple:.329,opposite:.329,crown:.452,nape:.732,elbow:.89,grasp:.445,plaque:.456,reverse:.456}[preset];
  const whole=preset==='full'||preset==='back'||preset==='shoes';
  const blocked=whole ? Math.min(.36,1-$('.dock').getBoundingClientRect().top/view.clientHeight) : 0;
  const span=whole ? Math.max(h*1.022/(1-blocked),minWidth*1.035/aspect) : Math.max(h,minWidth/aspect)*(mobile?1.04:1.09);
  const target=new THREE.Vector3(x,z,-y);
  cam.fov=THREE.MathUtils.radToDeg(2*Math.atan2(span/2,d));
  cam.updateProjectionMatrix();
  const offset=whole ? span*(blocked*.5+(preset==='full'? .009:0)) : (mobile?0:span*.024);
  target.y-=offset;
  if(keepView===true){
   const shift=target.clone().sub(baseTarget);
   cam.position.add(shift);orbit.target.add(shift);
  }else{
   orbit.autoRotate=false;updateSpin();
   orbit.enableDamping=false;orbit.update();orbit.enableDamping=true;
   orbit.target.copy(target);
   cam.position.set(x+d*Math.sin(a),z-offset+tilt*d,-y+d*Math.cos(a));
   orbit.minDistance=d*.22;orbit.maxDistance=d*2.55;cam.zoom=1;orbit.update();
  }
  baseTarget.copy(target);
  cam.lookAt(orbit.target);cam.updateProjectionMatrix();
  active('data-cam',preset);
  envDirty=dirty=true;
 };
 let lastSize='';
 function resize(){
  const w=view.clientWidth,h=view.clientHeight;
  const size=[w,h,devicePixelRatio,window.innerWidth].join('/');
  if(!w||!h||size===lastSize)return;
  lastSize=size;
  mobile=window.matchMedia('(max-width: 740px)').matches;
  renderer.setPixelRatio(Math.min(1.9,Math.max(devicePixelRatio||1,Math.min(1.45,1500/w))));renderer.setSize(w,h,false);
  rt.setSize(Math.min(1600,Math.round(w*1.08)),Math.min(1400,Math.round(h*1.08)));
  blur.uniforms.pixel.value.set(3.85/w,3.85/h);
  cam.aspect=w/h;
  view.classList.toggle('slim',w/h<1.12);
  layoutViews();
  pose(ready)
 }
 function updateSpin(){
  $('#spin').setAttribute('aria-pressed',String(orbit.autoRotate));
  $('#spin').title=orbit.autoRotate?'停止旋转':'自动旋转';
 }
 function select(key){
  expr=key;active('data-expression',expr);
  if($('#more').querySelector('option[value="'+key+'"]'))$('#more').value=key;
  else $('#more').value='';
  const target=faceKeys[expr]||{[expr]:1};
  action={old:expression,target,start:performance.now()};dirty=true;
 }
 function bg(key){
  environment=key;mono.value=key==='clay';active('data-bg',key);
  shadow.visible=true;view.dataset.background=key;
  envDirty=dirty=true;
 }
 function faceStep(t){
  if(!action)return;
  const progress=THREE.MathUtils.clamp((t-action.start)/287,0,1);
  const part=progress<.462?1-progress/.462:(progress-.462)/.538;
  const eased=part*part*(3-2*part);
  const keys=progress<.462?action.old:action.target;
  expression=Object.fromEntries(Object.entries(keys).map(([k,v])=>[k,v*eased]));
  setFace();if(progress===1)action=null;
 }
 function setFace(){morph(Object.fromEntries(Object.entries(expression).map(([k,v])=>[k,v*value])));dirty=true}
 function updateGarden(){
  // Match the selected camera. Restrict the backdrop's orbit to the built part of the avenue.
  const [x,y,z,h,tilt,d]=cuts[preset];
  const yaw=orbit.getAzimuthalAngle();
  const elev=THREE.MathUtils.clamp((Math.PI/2-orbit.getPolarAngle())*.20+tilt*.8,-.02,.155);
  const a=Math.sin(yaw)*.48;
  const focus=orbit.target,distance=THREE.MathUtils.clamp(cam.position.distanceTo(focus),.66*d,1.55*d);
  gc.position.set(focus.x+distance*Math.sin(a),focus.y+distance*elev,focus.z+distance*Math.cos(a));
  gc.lookAt(focus);
  gc.fov=cam.fov;gc.aspect=cam.aspect;gc.updateProjectionMatrix();
  renderer.setRenderTarget(rt);renderer.setClearColor(0xf9e8ee,1);renderer.clear();renderer.render(gardenScene,gc);
  renderer.setRenderTarget(null);
  envDirty=false;
 }
 function draw(){
  placeStance();
  filaments.visible=false;
  refreshLight();
  filaments.visible=!mono.value;
  pixelScale.value=view.clientHeight*renderer.getPixelRatio();
  if(mode!=='live'){renderViews();dirty=envDirty=false;return}
  if(environment==='garden' && envDirty)updateGarden();
  renderer.setClearColor(0xffffff,0);renderer.clear();
  if(environment==='garden')renderer.render(screenScene,flat);
  renderer.render(scene,cam);dirty=false
 }
 let prev=performance.now(),nextBlink=0,blinking=false,blinkSerial=0;
 const ambient=$('#idle');
 function naturalBlink(t){
  // Keep held expressions and the two inspection boards exact.
  if(expr!=='neutral'||action||mode!=='live'||!ambient.checked||value<.01){
   if(blinking&&!action)setFace();
   blinking=false;nextBlink=0;return;
  }
  if(!nextBlink)nextBlink=t+2540;
  const dt=t-nextBlink;
  if(dt<0)return;
  if(dt>=235){
   nextBlink=t+[3920,4860,2950,5300][blinkSerial++%4];
   blinking=false;setFace();return;
  }
  const w=dt<87?dt/87:Math.min(1,(235-dt)/124);
  morph({blink:w*w*(3-2*w)*value});blinking=true;dirty=true;
 }
 function tick(t){
  requestAnimationFrame(tick);
  if(document.hidden)return;
  orbit.update(Math.min(.075,(t-prev)/1000));prev=t;faceStep(t);gesture.update(t);naturalBlink(t);
  if(!dirty&&!envDirty)return;
  if(environment!=='garden')envDirty=false;
  draw()
 }
 orbit.addEventListener('change',()=>{dirty=envDirty=true});
 orbit.addEventListener('start',()=>{orbit.autoRotate=false;updateSpin()});
 const toggleLoupe=open=>{$('#details').hidden=!open;$('#showLoupe').setAttribute('aria-expanded',String(open))};
 $('#showLoupe').onclick=()=>toggleLoupe($('#details').hidden);
 document.addEventListener('pointerdown',e=>{if(!$('#loupe').contains(e.target))toggleLoupe(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleLoupe(false)});
 $$('[data-cam]').forEach(b=>b.onclick=()=>{
  preset=b.dataset.cam;
  if(['grasp','plaque','reverse'].includes(preset))gesture.choose(3);
  toggleLoupe(false);pose()
 });
 $$('[data-arm]').forEach(b=>b.onclick=()=>{
  const action=+b.dataset.arm,prev=gesture.active;
  gesture.choose(action);
  if(mode!=='live'){layoutViews();dirty=true}
  else if(action===3||prev===3||['face','neck','jaw','temple','opposite','crown','nape','shoes','side'].includes(preset)){
   if(!['full','bust','back'].includes(preset))preset='bust';
   pose();
  }
  if(mobile&&!document.body.classList.contains('folded'))$('#collapse').click();
 });
 $$('[data-expression]').forEach(b=>b.onclick=()=>select(b.dataset.expression));
 $$('[data-bg]').forEach(b=>b.onclick=()=>bg(b.dataset.bg));
 $('#more').onchange=e=>{if(e.target.value)select(e.target.value)};
 $('#amount').oninput=e=>{value=+e.target.value/100;$('#amountText').textContent=e.target.value+'%';setFace()};
 $('#spin').onclick=()=>{orbit.autoRotate=!orbit.autoRotate;updateSpin();dirty=true};
 const zoom=f=>{const v=cam.position.clone().sub(orbit.target);v.setLength(THREE.MathUtils.clamp(v.length()*f,orbit.minDistance,orbit.maxDistance));cam.position.copy(orbit.target).add(v);orbit.update();dirty=true};
 $('#closer').onclick=()=>zoom(.815);
 $('#farther').onclick=()=>zoom(1.227);
 $('#reset').onclick=()=>{
  changeMode('live');setLight(0);gesture.choose(2);preset='bust';value=1;
  $('#amount').value=100;$('#amountText').textContent='100%';select('art');bg('garden');
  lines.visible=$('#ink').checked=true;
  illumination.value=1;$('#lighting').checked=true;pose();
 };
 $('#ink').onchange=e=>{lines.visible=e.target.checked;dirty=true};
 $('#lighting').onchange=e=>{illumination.value=e.target.checked?1:0;dirty=true};
 canvas.ondblclick=()=>{if(mode==='live')pose()};
 $('#collapse').onclick=()=>{
  document.body.classList.toggle('folded');
  const folded=document.body.classList.contains('folded');
  $('#collapse').setAttribute('aria-expanded',String(!folded));
  $('#collapse').title=folded?'展开控制面板':'收起控制面板';
  resize()
 };
 if(mobile||window.innerWidth<741)document.body.classList.add('folded');
 $('#collapse').setAttribute('aria-expanded',String(!document.body.classList.contains('folded')));
 $('#collapse').title=document.body.classList.contains('folded')?'展开控制面板':'收起控制面板';
 window.addEventListener('resize',resize);
 progress(97,'布置樱花步道');
 const linkedPose=()=>{
  const requested=location.hash==='#greeting'?3:location.hash==='#relax'?0:2;
  gesture.choose(requested);
  if(ready){changeMode('live');preset='bust';pose()}
 };
 linkedPose();
 window.addEventListener('hashchange',linkedPose);
 bg('garden');resize();draw();
 $('#loader').hidden=true;ready=true;
 requestAnimationFrame(tick);
}
main().catch(error);
