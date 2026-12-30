// A separate light-space depth pass follows the posed model, independently of every viewer.
const illumination={value:1};
const lightMatrix={value:new THREE.Matrix4()};
const blockers={value:null};
const castingVersion={value:0};
function cinemaLight(renderer,scene,model,lines,shadow){
 const extent=1.94, res=Math.min(2048,renderer.capabilities.maxTextureSize);
 const tex=new THREE.DepthTexture(res,res,THREE.UnsignedIntType);
 tex.minFilter=tex.magFilter=THREE.NearestFilter;
 const rt=new THREE.WebGLRenderTarget(res,res,{depthTexture:tex,depthBuffer:true,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
 const mid=new THREE.Vector3(-.045,1.0,0);
 const cam=new THREE.OrthographicCamera(-.5*extent,.5*extent,.5*extent,-.5*extent,.3,5.30);
 const depth=new THREE.MeshDepthMaterial({side:THREE.DoubleSide,blending:THREE.NoBlending,colorWrite:false});
 const swayingDepth=new THREE.ShaderMaterial({
  side:THREE.DoubleSide,blending:THREE.NoBlending,colorWrite:false,uniforms:{air},
  vertexShader:bendLocks+'\nvoid main(){vec3 p=sway(position,windFrame(position));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
 });
 const casters=[];
 model.traverse(m=>{
  if(m.isMesh)casters.push([m,m.material,m.material.defines?.BREEZE?swayingDepth:depth]);
 });
 blockers.value=tex;
 let lighting=-1,pose=-1;
 function refresh(){
  if(!illumination.value||mono.value)return;
  if(lighting===timeOfDay.value&&pose===castingVersion.value)return;
  lighting=timeOfDay.value;pose=castingVersion.value;
  cam.position.copy(lamp.value).multiplyScalar(2.78).add(mid);cam.lookAt(mid);
  cam.updateMatrixWorld();lightMatrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const outlines=lines.visible,feet=shadow.visible;
  lines.visible=shadow.visible=false;
  try{
   for(const [m,,shadowPass] of casters)m.material=shadowPass;
   renderer.setRenderTarget(rt);renderer.setClearColor(0xffffff,1);renderer.clear();
   renderer.render(scene,cam);
  }finally{
   for(const [m,original] of casters)m.material=original;
   renderer.setRenderTarget(null);
   lines.visible=outlines;shadow.visible=feet;
  }
 }
 return refresh;
}
