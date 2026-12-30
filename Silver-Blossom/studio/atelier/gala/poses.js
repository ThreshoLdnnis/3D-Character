// Every sequence starts at the same relaxed stance. Interruption and reversal
// retrace the baked reach, avoiding straight-line hand paths through the bag.
function gestures(model,redraw,plaque){
 const body=model.getObjectByName('Body').geometry.getAttribute('position').data;
 body.setUsage(THREE.DynamicDrawUsage);
 const src=body.array.slice(),dst=body.array;
 function unpackMotion(id){
  const [cfg,pull]=stream(id);
  const {count,steps,scale,normals,shading}=cfg;
  if(body.count!==shading)throw Error('动作与预览网格不匹配');
  const ids=pull(count,Uint32Array),side=pull(count,Uint8Array);
  if(count%4)pull(4-count%4,Uint8Array);
  const keys=Array.from({length:steps*2},()=>({
   data:pull(count*6,Int16Array),beads:cfg.accessories.map(()=>pull(16))
  }));
  return {count,steps,scale,normals,shading,ids,side,keys,
   shadows:pull(3*shading,Uint8Array),beads:cfg.accessories.map(n=>model.getObjectByName(n))};
 }
 const clips=[null,...['gesture','akimbo','celebrate'].map(unpackMotion)];
 let clip=1,wanted=0;
 let liftL=0,liftR=0,fromL=0,fromR=0,to=0;
 let tick=0,start=0,duration=0,phase=0,past=-1;
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const idle=$('#idle');
 idle.checked=!calm;
 function route(t){
  fromL=liftL;fromR=liftR;
  if(Math.max(fromL,fromR)<.00001&&wanted){
   if(clip!==wanted){clip=wanted;past=-1;dst.set(src)}
  }
  to=+(wanted===clip);
  const distance=Math.max(Math.abs(to-fromL),Math.abs(to-fromR));
  start=t;
  duration=distance===0||calm?0:Math.max(180,Math.sqrt(distance)*(to?[0,950,1080,1240][clip]:wanted?686:1020));
 }
 function choose(action){
  if(action===wanted)return;
  wanted=action;route(performance.now());past=-1;
  for(const b of $$('[data-arm]'))b.setAttribute('aria-pressed',String(+b.dataset.arm===action));
 }
 const ease=(v,delay,rate,t)=>{
  const s=THREE.MathUtils.clamp((t-delay)*rate,0,1);
  return s===1||t>=1?to:v+(to-v)*s*s*s*(10+s*(-15+6*s));
 };
 function update(now){
  const atRest=past===to&&(!wanted||wanted===clip);
  if(atRest&&(!idle.checked||now-tick<($('#stage').dataset.mode==='live'?33:114)))return;
  if(idle.checked)phase+=Math.max(0,Math.min(.13,(now-tick)*.001));
  tick=now;
  const t=duration?THREE.MathUtils.clamp((now-start)/duration,0,1):1;
  liftL=ease(fromL,to?.087:0,to?1.096:1.183,t);
  liftR=ease(fromR,to?0:.074,to?1.059:1.081,t);
  if(!to&&wanted&&t===1){
   route(now);if(calm)liftL=liftR=to;
  }
  const current=(liftL+liftR)*.5;
  const {count,steps,scale,normals,shading,ids,side,keys,shadows,beads}=clips[clip];
  const weights=(w,v)=>{
   const sample=v*(steps-1),j=Math.min(steps-2,Math.floor(sample)),f=sample-j;
   return [(1-f)*(1-w),(1-f)*w,f*(1-w),f*w,keys[2*j],keys[2*j+1],keys[2*j+2],keys[2*j+3],j];
  };
  const L=weights(.5-.38*Math.cos(phase*1.26+.76)-.12*Math.cos(phase*2.15+.58),liftL);
  const R=weights(.5-.36*Math.cos(phase*1.43)-.14*Math.cos(phase*2.61),liftR);
  for(let i=0;i<count;i++){
   const o=ids[i]*10,base=i*6,w=side[i]?L:R;
   const a=w[4].data,b=w[5].data,c=w[6].data,d=w[7].data;
   for(let q=0;q<6;q++){
    const ind=base+q;
    const packed=a[ind]*w[0]+b[ind]*w[1]+c[ind]*w[2]+d[ind]*w[3];
    dst[o+q]=q<3?src[o+q]+packed/scale:packed/normals;
   }
  }
  if(past!==current){
   const j=current<.5?0:1,frac=current*2-j;
   for(let i=0;i<shading;i++)dst[10*i+8]=((1-frac)*shadows[j*shading+i]+frac*shadows[(j+1)*shading+i])/255;
  }
  body.needsUpdate=true;
  for(let i=0;i<2;i++){
   const mesh=beads[i],w=i===0?L:R,el=mesh.matrix.elements;
   const a=w[4],b=w[5],c=w[6],d=w[7];
   for(let k=0;k<16;k++)el[k]=a.beads[i][k]*w[0]+b.beads[i][k]*w[1]+c.beads[i][k]*w[2]+d.beads[i][k]*w[3];
   mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);
   mesh.quaternion.normalize();mesh.scale.setScalar(1);
  }
  plaque(clip===3?liftR:0,R[8],R);
  past=current;redraw(phase,current);
 }
 return {update,choose,get active(){return wanted},reset:()=>choose(0)};
}
