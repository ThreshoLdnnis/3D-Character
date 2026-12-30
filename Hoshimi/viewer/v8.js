import track from './lift8.json';
import {athletic} from './motion7.js';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRMLoaderPlugin } from '@pixiv/three-vrm';
const el=id=>document.getElementById(id), stage=el('stage');
let r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
stage.prepend(r.domElement);r.setPixelRatio(Math.max(1.5,Math.min(2,window.devicePixelRatio)));
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30);
const controls=new OrbitControls(cam,r.domElement);controls.enableDamping=true;controls.enablePan=true;controls.minZoom=.47;controls.maxZoom=5;
const sun=new T.DirectionalLight(0xfffaf4,1.92);sun.position.set(-1,2,3);scene.add(sun,new T.HemisphereLight(0xfffaff,0xffeefb,1.45));
let props=[];
const _q=new T.Quaternion(),_b=new T.Quaternion();
function greet(time) {
 const frame=((time%4.8)+4.8)%4.8*30,i=Math.min(143,Math.floor(frame));
 for(const [key,curve] of Object.entries(track)){
  let n=v.humanoid.getNormalizedBoneNode(key);
  if(n)n.quaternion.copy(_q.fromArray(curve,i*4).slerp(_b.fromArray(curve,(i+1)*4),frame-i))
 }
}
function propVis(){
 props.forEach(o=>o.visible=pose===14&&zoom!==16&&zoom!==17);
 const party=pose===14;
 document.body.classList.toggle('lucky',party);
 el('newyear').setAttribute('aria-pressed',String(party));
 el('newyear').classList.toggle('on',party);
 el('closeup').hidden=!party;el('progress8').hidden=!party;
}
function present(toggle=true){
 if(matched)compare(false);
 const active=toggle&&pose===14;
 pose=active?0:14;select('poses',active?0:-1);
 t=0;pause=false;el('pause').innerText='暂停';turning=false;el('turning').classList.remove('on');
 spin=false;controls.autoRotate=false;el('rotate').classList.remove('on');
 gaze=0;select('gaze',0);emo='';select('mood',0);
 home(1);select('view',1);propVis();
 if(v){draw(.01,true);v.springBoneManager?.reset()}
}
el('newyear').onclick=()=>present();
el('closeup').onclick=()=>{if(pose!==14)return;home(zoom===18?1:18);select('view',zoom===1?1:-1)};
el('seek').oninput=()=>{
 if(pose!==14||!v)return;
 t=Number(el('seek').value)/30; pause=true;el('pause').innerText='继续';controls.autoRotate=false;
 draw(.01,true); v.springBoneManager?.reset();draw(.01)
};
el('play8').onclick=()=>el('pause').click();
el('snap').onclick=()=>{
 if(!v)return;
 r.render(scene,cam);
 r.domElement.toBlob(b=>{if(!b)return;let a=document.createElement('a'),url=URL.createObjectURL(b);
 a.href=url;a.download='Hoshimi-'+(pose===14?'2027-':'')+Math.round((t%4.8)*30)+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)},'image/png')
};
let gaze=0;let turning=false, embroidery=true;let matched=false,division=50;let pose=0,zoom=0,emo='',spin=false,pause=false,v,angle=0;
function visibility(z){
 if(!v)return;
 v.scene.traverse(o=>{
   if(!o.isMesh)return;
   const label=o.material?.name||'';
   if(z===16)o.visible=/^Eye/.test(label);
   else if(z===17)o.visible=/teeth|Tongue/.test(label);
   else o.visible=embroidery||!(o.material?.alphaTest===0&&o.material?.transparent&&o.material?.map&&!label.includes('Pleated'));
 });
 el('compare').disabled=z>=16;el('emb').disabled=z>=16
}
function home(z=zoom,a=0){
 visibility(z);

 zoom=z;angle=a;el('closeup').textContent=z===18?'返回半身':'手牌特写';let cy=[.78,1.1,1.345,1.296,.765,1.088,1.19,1.05,.789,1.259,1.232,.904,1.395,.112,.918,1.269,1.308,1.263][z],cx=z===12?.118:z===4?(pose===2?.534:.317):0,cz=z===15?.091:z===16?.056:z===17?.078:z===4?.071:z===6?.052:z===7?.098:z===8?.10:z===9?.012:z===10?.056:z===11?.045:z===12?.096:0;if(pose===14){
  if(z===18){cx=-.383+T.MathUtils.smoothstep(stage.clientWidth/stage.clientHeight,.83,1.18)*.171;cy=1.217;cz=.234}
  else if(z===1){cx=-.072;cy=1.16-.13*(1-T.MathUtils.smoothstep(stage.clientWidth/stage.clientHeight,.69,1.04));cz=.103}
  else if(z===0){cx=-.074;cz=.068}
  else if(z===4){cx=-.344;cy=1.025;cz=.22}
 }
 controls.target.set(cx,cy,cz);cam.position.set(cx+4*Math.sin(a),cy,cz+4*Math.cos(a));cam.zoom=1;resize();controls.update();
}
function resize(){
 let w=stage.clientWidth,h=stage.clientHeight,k=w/h,t=Math.max([.85,.523,.254,.121,.157,.223,.108,.198,.218,.145,.099,.328,.121,.218,.147,.054,.079,.027][zoom],[pose===2?.69:.48,.42,.25,.126,.148,.216,.117,.21,.258,.14,.097,.304,.119,.234,.229,.061,.094,.032][zoom]/k);
 if(pose===14){
  if(zoom===1)t=Math.max(.470,.552/k);
  if(zoom===0)t=Math.max(.862,.575/k);
  if(zoom===18)t=Math.max(.368,.277/k);
  if(zoom===4)t=Math.max(.186,.174/k)
 }
 r.setSize(w,h);Object.assign(cam,{left:-t*k,right:t*k,top:t,bottom:-t});cam.updateProjectionMatrix();if(matched)syncOverlay()
}
window.onresize=()=>{if(pose===14&&(zoom===18||zoom===1))home(zoom,angle);else resize()};home();
function select(id,idx){[...el(id).children].forEach((b,i)=>b.classList.toggle('on',i===idx))}
function buttons(id,labels,fn){
 labels.split(' ').forEach((txt,i)=>{let b=document.createElement('button');b.innerText=txt;b.onclick=()=>{select(id,i);fn(i)};el(id).append(b)});select(id,0)
}
buttons('view','全身 半身 特写 眼睛 手部 胸针 颈部 上衣 裙摆 鬓发 下颌 衣褶 发饰 鞋袜 腰带 唇形 独立眼球 牙齿与舌',i=>{
 if(i>=16 && matched)compare(false);
 if(i>=15){if(pose===14){pause=false;el('pause').innerText='暂停'}pose=0;propVis();select('poses',0);turning=false;el('turning').classList.remove('on')}
 if(i===16){gaze=6;select('gaze',6)}
 if(i===17||i===15){emo='aa';select('mood',8)}
 home(i,matched?0:i===16?.18:i===17?-.34:i===13?.22:i===14?-.08:i===4&&pose===5?1.07:i===9?-1.14:i===10?.83:i===11?-.45:0);if(i===13&&!matched){cam.position.y+=1.19;controls.update()}});
buttons('poses','待机 招手 T姿 走路 轻握 握拳 跨步 抬膝 高抬膝 左高踢 右高踢 大跨步 展臂 侧抬腿',i=>{const had=pose===14;pose=i;propVis();if(had){pause=false;el('pause').innerText='暂停';if(zoom===18){home(1);select('view',1)}else home(zoom);return}if(zoom===4)home(4,i===5?1.07:0);else resize()});
const exp=['','happy','blinkLeft','relaxed','sad','angry','surprised','talk','aa','ih','ou','ee','oh'];
buttons('gaze','自然视线 正视 向左 向右 上看 下看 环视',i=>gaze=i);
buttons('mood','自然 开心 眨单眼 微笑 难过 生气 惊讶 说话 A I U E O',i=>emo=exp[i]);
el('rotate').onclick=()=>{spin=!spin;el('rotate').classList.toggle('on',spin)};
el('pause').onclick=()=>{pause=!pause;el('pause').innerText=pause?'继续':'暂停'};
el('reset').onclick=()=>{home(0);select('view',0);if(spin)el('rotate').click()};
el('bg').onclick=()=>{document.body.classList.toggle('flat');el('bg').classList.toggle('on');};
function set(b,x=0,y=0,z=0){let n=v.humanoid.getNormalizedBoneNode(b);if(n)n.rotation.set(x,y,z,'XYZ')}
const fist={"Thumb":[[0.195412,-0.569065,-0.414633],[0.207049,0.600052,-0.210082],[0.358011,0.736314,-0.346525]],"Index":[[0.061869,-0.022279,-1.410145],[0.091916,0.209468,-1.283891],[0.089177,0.282397,-1.016705]],"Middle":[[0.063976,-0.025348,-1.278599],[0.040696,0.0298,-1.191452],[0.071411,0.090027,-0.664675]],"Ring":[[-0.08462,-0.019169,-1.10662],[-0.032854,-0.125587,-1.09452],[-0.149466,-0.085013,-0.723918]],"Little":[[-0.160215,-0.016449,-0.843762],[-0.096478,-0.247798,-1.180411],[-0.368365,-0.189875,-0.781587]]};
// Local stylised lighting. All poses share the same light in camera space.
const modeLight={value:1.0};
buttons('lights','柔光 暖阳 月色 原色',i=>{
  modeLight.value=[1,2,3,0][i];
  document.body.dataset.light=String(modeLight.value)
});
window.light6=i=>el('lights').children[i].click();
function characterLight(m){
 if(!m || !m.isMeshBasicMaterial || /ink|Sepia/.test(m.name))return;
 const role=m.name;
 let spec=.017, rim=.06, contrast=.16;
 if(/Eye|teeth/.test(role)){spec=.045;rim=.088;contrast=.17}
 if(/Skin|Rose porcelain/.test(role)){spec=.011;rim=.05;contrast=.084}
 if(/crystal/.test(role)){spec=.46;rim=.22;contrast=.21}
 if(/gold/.test(role)){spec=.29;rim=.093;contrast=.224}
 if(/curls|fringe|Hair|Temple/.test(role)){spec=.069;rim=.099;contrast=.159}
 if(/Janes/.test(role)){spec=.121;rim=.029;contrast=.168}
 if(/bow|Pleated silk/.test(role)){spec=.033;rim=.047;contrast=.19}
 m.onBeforeCompile=prog=>{
   const param='varying vec3 nLocal; varying vec3 rest;\n';
   prog.uniforms.kind=modeLight;
   prog.uniforms.finish={value:new T.Vector3(spec,rim,contrast)};
   prog.vertexShader=param+prog.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     nLocal = normalize(transformedNormal);
     rest=position.xyz;
   `);
   prog.fragmentShader=param+'uniform float kind; uniform vec3 finish;\n'+prog.fragmentShader.replace('#include <opaque_fragment>',`
    if(kind>.5){
     vec3 nn=normalize(nLocal);
     if(nn.z<0.) nn*=-1.;
     vec3 radiance=vec3(1.035,1.014,1.024);
     vec3 shadow=vec3(.90,.865,.97);
     vec3 edge=vec3(.82,.87,1.);
     vec3 ld=normalize(vec3(-.51,.54,.74));
     if(kind>2.5){
       radiance=vec3(.805,.90,1.09);
       shadow=vec3(.41,.445,.706);
       edge=vec3(.59,.79,1.4);
       ld=normalize(vec3(.89,.55,.075));
     }else if(kind>1.5){
       radiance=vec3(1.10,1.00,.88);
       shadow=vec3(.841,.695,.78);
       edge=vec3(1.24,.81,.53);
       ld=normalize(vec3(-.84,.27,.25));
     }
     // Keep the stocking finish continuous from the knee around the instep.
     if(rest.y<.17 && outgoingLight.r>.45)nn=normalize(mix(nn,vec3(0.,0.,1.),.92*(1.-smoothstep(.113,.17,rest.y))));
     float facing=dot(nn,ld);
     float illum=.29*smoothstep(-.66,.87,facing)+.71*smoothstep(-.18,.44,facing);
     vec3 surface=finish;
     if(rest.y>1.23 && surface.x<.025 && surface.x>.012)surface=vec3(.042,.092,.16);
     // Portrait fill under hard side lighting keeps the penumbra soft at the nose.
     if(surface.x<.012)illum=.31+.68*smoothstep(-.72,.93,facing);
     vec3 tone=mix(shadow,radiance,illum);
     vec3 ca=outgoingLight;
     vec3 key=normalize(ld+vec3(0.,0.,1.));
     float highlight=pow(clamp(dot(key,nn),0.,1.),surface.x>.074?78.:27.);
     float rim=pow(clamp(1.-abs(nn.z),0.,1.),2.4)*smoothstep(-.42,.7,facing+.17);
     float value=dot(ca,vec3(.29,.58,.13));
     float sat=clamp(value*3.4,.24,1.);
     if(rest.y<.17 && ca.r>.45)surface.x*=smoothstep(.12,.17,rest.y);
     float refl=kind>2.5?1.55:1.;
     outgoingLight=ca*tone*(1.+surface.z*(illum-.79));
     outgoingLight+=refl*(edge*surface.y*rim*(.52+.48*sat)+radiance*surface.x*highlight*sat);
    }
    #include <opaque_fragment>
   `);
 };
 m.customProgramCacheKey=()=>('starlight6');
}

let t=0;
function syncOverlay(){
 const unit=stage.clientHeight/(cam.top-cam.bottom), width=unit*(1.55/1521)*1024;
 Object.assign(el('source').style,{width:width+'px',left:(stage.clientWidth*.5-controls.target.x*unit-width*514/1024)+'px',top:(stage.clientHeight*.5-(1.553-controls.target.y)*unit)+'px'})
}
function divide(n){
 division=Math.max(0,Math.min(100,n));el('curtain').style.setProperty('--cut',division+'%');el('curtain').setAttribute('aria-valuenow',Math.round(division))
}
function compare(on){
 if(!v)return;
 matched=on;document.body.classList.toggle('matched',on);controls.enabled=!on;
 el('compare').classList.toggle('on',on);el('compare').setAttribute('aria-pressed',on);el('compare').textContent=on?'退出对照　↔':'原画对照　↔';
 if(on){
  turning=false;el('turning').classList.remove('on');spin=false;controls.autoRotate=false;el('rotate').classList.remove('on');document.body.classList.remove('flat');el('bg').classList.remove('on');
  gaze=1;select('gaze',1);pause=true;pose=0;propVis();if(zoom===18){zoom=1;select('view',1)}t=0;emo='';select('poses',0);select('mood',0);divide(50);
  controls.enableDamping=false;controls.update();home(zoom);controls.enableDamping=true;
  draw(.016);v.springBoneManager?.reset();draw(.016);syncOverlay()
 }else{pause=false}
 el('pause').innerText=pause?'继续':'暂停'
}
el('compare').onclick=()=>compare(!matched);
const curtain=el('curtain'),slide=e=>divide(100*(e.clientX-curtain.getBoundingClientRect().left)/curtain.clientWidth);
curtain.onpointerdown=e=>{curtain.setPointerCapture(e.pointerId);slide(e)};
curtain.onpointermove=e=>{if(curtain.hasPointerCapture(e.pointerId))slide(e)};
curtain.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();divide(division+(e.key==='ArrowLeft'?-2:2))}};
document.addEventListener('keydown',e=>{if(matched&&e.key==='Escape')compare(false)});
document.querySelector('aside').addEventListener('click',e=>{
 if(!matched||e.target.id==='compare'||!e.target.closest('button')||e.target.closest('#view'))return;
 compare(false)
},true);
el('turning').onclick=()=>{turning=!turning;el('turning').classList.toggle('on',turning)};
el('emb').onclick=()=>{if(!v)return;embroidery=!embroidery;el('emb').classList.toggle('on',embroidery);el('emb').setAttribute('aria-pressed',embroidery);
 visibility(zoom)
};
function draw(dt,skip=false){
 let wave=pose===1,walk=pose===3||pose===6,rest=pose===2,stride=pose===6,lift=pose===7||pose===8;
 let phase=t*(stride?3.5:4.4),p=Math.sin(phase),m=Math.sin(t*1.63),sw=rest?0:Math.sin(t*1.04);
 const turn=turning?Math.sin(t*1.4):0,nod=turning?Math.sin(t*1.98)*.11:0;
 set('neck',nod*.41,turn*.158,0);
 set('head',.035*sw+nod*.59,rest?turn*.341:.085*m+turn*.341,wave?-.115:.052*sw);set('chest',rest?0:-.013*m,walk?.075*p:sw*.022,sw*.013);
 for(let s of [-1,1]){
  let b=s===1?'left':'right';let hi=wave&&s===-1;
  set(b+'UpperArm',0,walk?.32*p:rest?0:-s*.026,s*(rest?0:hi?-.19:-1.045+.016*m+(pose===8&&s===1?.052*(.5-.5*Math.cos(t*2.05)):0)));
  set(b+'LowerArm',0,rest?0:-s*(hi?.08:.17),s*(hi?1.46+.25*Math.sin(t*5):0));
  set(b+'Hand',hi?-1.53:rest?0:-.065,0,hi?.18*Math.cos(t*5):0);
  let amount=lift&&s===1?.5-.5*Math.cos(t*2.05):0;
  set(b+'UpperLeg',stride?s*.48*p-.10:walk?s*.22*p-.055:-amount*(pose===8?1.4:.85),0,rest?0:s*.012);
  set(b+'LowerLeg',walk?(stride?.55:.27)*Math.max(0,Math.cos(phase)*s):amount*(pose===8?1.50:1.05));
  const curl=pose===4?.455+.083*Math.sin(t*2.05):0;
  let squeeze=pose===5?Math.max(0,Math.min(1,.5-.72*Math.cos(2.3*t))):0;
  for(const [digit,angles] of Object.entries(fist)){
   const labels=digit==='Thumb'?['Metacarpal','Proximal','Distal']:['Proximal','Intermediate','Distal'];
   for(let j=0;j<3;j++){
    let m=digit==='Thumb'&&j>0?squeeze**3:squeeze, [x,y,z]=angles[j];
    set(b+digit+labels[j],x*m,s*y*m,s*z*m)
   }
  }
  if(pose===5)continue;
  for(const f of ['Index','Middle','Ring','Little']){
   set(b+f+'Proximal',0,0,hi||rest?0:-s*(curl||.16));
   set(b+f+'Intermediate',0,0,-s*curl);set(b+f+'Distal',0,0,-s*curl*.55)
  }
 }
 if(pose>=9&&pose<14)athletic(set,pose,t);
 if(pose===14)greet(t);
 if (zoom>=15&&zoom<=17){set('chest');set('neck');set('head')}
 let em=v.expressionManager;em.resetValues();
 if(emo==='talk'){
  const vowels=['aa','ih','ou','ee','oh','aa','ee','ih','ou','oh'], f=t*3.36, n=Math.floor(f)%10, blend=.5-.5*Math.cos((f%1)*Math.PI), gain=.68+.30*Math.sin(t*9);
  em.setValue(vowels[n],(1-blend)*gain);em.setValue(vowels[(n+1)%10],blend*gain)
 }
 else if(emo)em.setValue(emo,1);
 if(!rest&&!["blinkLeft","angry","sad","surprised","relaxed"].includes(emo))em.setValue('blink',Math.max(0,1-Math.abs((t%3.87)-3.59)*8));
 const [yaw,pitch]=[[rest?0:pose===14?-Math.sin(t*Math.PI/2.4)*4:-sw*7,rest?0:pose===14?Math.sin(t*Math.PI/1.2)*1.7:Math.sin(.83*t)*2.2],[0,0],[30,0],[-30,0],[0,-30],[0,30],[30*Math.sin(1.91*t),-27*Math.cos(1.91*t)]][gaze];
 v.lookAt.autoUpdate=false;v.lookAt.yaw=yaw;v.lookAt.pitch=pitch;
 if(pose===14){
  for(const o of props)o.visible=true;
  const tau=t%4.8;
  if(!emo){
   const wink=T.MathUtils.clamp(1.68-Math.abs(tau-3.385)*7.6,0,1);
   em.setValue('blink',0);
   em.setValue('blinkLeft',wink);
   em.setValue('relaxed',.49*Math.sin(tau*Math.PI/4.8)**2*(1-wink))
  }
  if(turning)set('neck',nod*.41,turn*.15,.018);
 }else{for(const o of props)o.visible=false}
 v.update(dt);if(skip){v.scene.updateMatrixWorld(true);return}controls.update();r.render(scene,cam);
}
let prev=0;
function loop(ms){
 const old=prev,dt=Math.min(.033,(ms-prev)*.001);prev=ms;
 if(!pause)t+=pose===14?Math.min(.095,Math.max(0,(ms-old)*.001)):dt;
 if(pose===14){
  el('seek').value=Math.min(144,Math.round((t%4.8)*30));
  const label=pause?'播放':'暂停';if(el('play8').textContent!==label)el('play8').textContent=label;
 }
 controls.autoRotate=spin&&!pause;controls.autoRotateSpeed=3;
 draw(pause?0:dt);requestAnimationFrame(loop)
}
const l=new GLTFLoader();l.register(p=>new VRMLoaderPlugin(p));
window.stage7={r,scene,cam};window.luckyProps=props;let raw=Uint8Array.from(atob(el('data').textContent.trim()),x=>x.charCodeAt(0)).buffer;
l.parse(raw,'',g=>{
 v=g.userData.vrm;scene.add(v.scene);v.scene.traverse(o=>{o.frustumCulled=false;if(/^Festival/.test(o.material?.name||'')){props.push(o)}else if(o.isSkinnedMesh)characterLight(o.material);if(o.material?.map)o.material.map.anisotropy=8});
 home(1);select('view',1);el('wait').remove();
 if(location.hash!=='#classic')present(false); else propVis();draw(.016);window.avatar=v;window.festivalFrame=(time,dt,skip)=>{pause=true;t=time;draw(dt,skip)};window.sample3=(i,num,period)=>{
   pose=i;emo='';pause=true;
   let sk;v.scene.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});
   let frames=[],sub=6,step=period/(num*sub); t=0;
   draw(.01,true);v.springBoneManager?.reset();
   for(let j=-num*sub;j<num*sub;j++){
    t=((j+num*sub)%(num*sub))*step;draw(step,true);
    if(j>=0&&j%sub===0){sk.update();frames.push([...sk.boneMatrices])}
   }
   return frames;
 };window.show=(z,a,i,e,time=0,crop=1,dx=0,dy=0,tilt=0,eye=0)=>{gaze=eye;pause=true;pose=i;emo=e;t=time;propVis();home(z,a);cam.zoom=crop;cam.updateProjectionMatrix();let move=new T.Vector3(dx*Math.cos(a),dy,-dx*Math.sin(a));cam.position.add(move);cam.position.y+=tilt*4;controls.target.add(move);draw(.01);v.springBoneManager?.reset();draw(.01)};
 requestAnimationFrame(loop)
},e=>{el('wait').innerText=String(e);console.error(e)});



