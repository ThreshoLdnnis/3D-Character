let mode='live',panes=[];
const srcImg=$('#source img');
let inspectFace=false;
const pairZoom=$('#pairZoom');
pairZoom.onclick=()=>{
 inspectFace=!inspectFace;
 pairZoom.textContent=inspectFace?'对照全身':'对照脸部';
 layoutViews();dirty=true;
};
const palette=[[ -.41,.64,.67],[ .78,.24,.43],[-.54,.38,.54]];
function setLight(id){
 lamp.value.set(...palette[id]).normalize();
 cast.position.x=-.061-.235*lamp.value.x;
 cast.position.z=.067-.197*lamp.value.z;
 cast.material.uniforms.opacity.value=[.21,.31,.18][id];
 cast.scale.x=id===1?1.35:1;
 timeOfDay.value=id;view.dataset.light=id;
 active('data-lamp',String(id));dirty=envDirty=true
}
$$('[data-lamp]').forEach(button=>button.onclick=()=>setLight(+button.dataset.lamp));
setLight(0);
function layoutViews(){
 panes=[];
 if(mode==='live')return;
 const w=view.clientWidth,h=view.clientHeight;
 const configure=(box,center,size,yaw,portrait=false)=>{
  const aspect=box.width/box.height;
  const ortho=new THREE.OrthographicCamera(-size*aspect*.5,size*aspect*.5,size*.5,-size*.5,.05,40);
  ortho.position.set(center[0]+Math.sin(yaw)*15,center[1],center[2]+Math.cos(yaw)*15);
  ortho.lookAt(...center);
  panes.push({cam:ortho,x:box.left,y:h-box.top-box.height,w:box.width,h:box.height,portrait})
 };
 if(mode==='pair'){
  const height=h-106;
  const rect={left:w*.5,top:54,width:w*.5,height};
  // Match the original figure's crown-to-sole coverage, even on a portrait screen.
  const crop=$('#source .crop');
  crop.style.height=height+'px';crop.style.top='54px';
  if(inspectFace){
   const span=Math.min(height,rect.width*1.045);
   const scale=span/656;
   crop.style.height=span+'px';crop.style.top=(rect.top+(height-span)*.5)+'px';
   srcImg.style.cssText='height:'+2336*scale+'px;width:'+1752*scale+'px;left:calc(50% - '+833*scale+'px);top:'+(-24*scale)+'px';
   rect.top+=(height-span)*.5;rect.height=span;
   configure(rect,[-.068,1.534,.049],.506,0,true);
  }else{
   srcImg.style.cssText='';
   const span=Math.min(height,rect.width/.75);
   configure(rect,[gesture.active===3?-.106:-.048,.876+.013*1.834*span/height,0],1.834*height/span,0);
  }
  return;
 }
 const close=$('.headFrame').getBoundingClientRect();
 if(close.height>1)configure(close,[-.071,1.492,.039],Math.max(.562,.396*close.height/close.width),0,true);
 const boxes=$$('.elevation').map(e=>e.getBoundingClientRect()),b=boxes[0];
 const signed=gesture.active===3;
 const size=Math.max(1.837,(signed?1.082:.957)*b.height/b.width);
 boxes.forEach((box,i)=>configure(box,[(i===1?0:signed?-.095:-.049),.878,i===1?.053:0],size,i*Math.PI/2));
 const levels=[1.7453,1.4021,1.045,.579,.00586];
 $$('.proofLabels span').forEach((el,i)=>{el.style.top=(50-100*(levels[i]-.878)/size)+'%'});
 $('.views').style.setProperty('--label-y',Math.min(0,8-b.height*(.5-.872/size))+'px');
}
function changeMode(key){
  castingVersion.value++;
 mode=key;view.dataset.mode=key;
 if(ready)toggleLoupe(false);
 orbit.enabled=key==='live';orbit.autoRotate=false;updateSpin();
 $('#paper').hidden=key!=='sheet';
 $('#source').hidden=$('#renderLabel').hidden=pairZoom.hidden=key!=='pair';
 if(key==='pair'&&!srcImg.hasAttribute('src')){
  srcImg.src=URL.createObjectURL(new Blob([take('illustration')],{type:'image/png'}));
 }
 for(const b of $$('[data-bg]'))b.disabled=key!=='live'&&b.dataset.bg==='garden';
 if(key!=='live'&&environment==='garden')bg('studio');
 active('data-mode',mode);layoutViews();dirty=envDirty=true
}
let returnScene='garden';
$$('button[data-mode]').forEach(b=>b.onclick=()=>{
 if(mode==='live')returnScene=environment;
 if(b.dataset.mode===mode)return;
 changeMode(b.dataset.mode);
 if(mode==='live')bg(returnScene);
});
function renderViews(){
 const w=view.clientWidth,h=view.clientHeight;
 renderer.setClearColor(0,0);renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.clear();
 renderer.setScissorTest(true);
 for(const pane of panes){
  const {cam,x,y,w,h,portrait}=pane;
  renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);
  pixelScale.value=h*renderer.getPixelRatio();
  shadow.visible=!portrait;
  renderer.render(scene,cam);
 }
 renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);
 shadow.visible=true;
}
