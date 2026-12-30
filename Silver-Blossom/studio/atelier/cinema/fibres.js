function groom(model){
 const [h,next]=stream('filigree');
 for(const [name,n] of Object.entries(h)){
  if(name==='points')break;
  const obj=model.getObjectByName(name);
  if(obj.geometry.attributes.position.count!==n)throw Error('发丝方向与网格不对应');
  obj.geometry.setAttribute('comb',new AB(next(3*n),3));
  obj.material.defines.LOCK=1;
 }
 const p=next(10*h.points);
 const buffer=new Float32Array(h.points*2*13),quads=[];
 const path=new THREE.Vector3();
 for(let i=0;i<h.points;i++){
  const j=i*10,a=p[j+7]===0?j:j-10,b=p[j+7]===1?j:j+10;
  path.set(p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]).normalize();
  for(let side=0;side<2;side++){
   const k=(2*i+side)*13;
   buffer.set(p.subarray(j,j+10),k);
   if(!side)buffer[k+9]*=-1;
   path.toArray(buffer,k+10);
  }
  if(a!==j){const k=2*i;quads.push(k-2,k-1,k,k,k-1,k+1)}
 }
 const geo=new THREE.BufferGeometry();
 const inter=new THREE.InterleavedBuffer(buffer,13);
 const attr=(name,len,offset)=>geo.setAttribute(name,new THREE.InterleavedBufferAttribute(inter,len,offset));
 attr('position',3,0);attr('normal',3,3);attr('filament',4,6);attr('tangentLine',3,10);
 geo.setIndex(quads);
 const material=new THREE.ShaderMaterial({
  uniforms:{air,lamp,timeOfDay,monochrome:mono,illumination,pixelSpan:{value:1200}},
  side:THREE.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
  ${bendLocks}
  uniform float pixelSpan;
  attribute vec3 tangentLine;
  attribute vec4 filament;
  varying vec3 tangentWs,N,P;
  varying vec4 state;
  void main(){
   mat3 bend=windFrame(position);
   vec3 t=normalize(bend*tangentLine);
   vec3 v=sway(position,bend);
   vec4 pixel=projectionMatrix*modelViewMatrix*vec4(v,1.);
   vec2 edge=normalize(vec2(1.e-7)+(normalMatrix*t).xy);
   edge=vec2(-edge.y,edge.x);
   float envelope=pow(max(0.,sin(3.14159265*filament.y)),.58);
   float halfWidth=abs(filament.w)*.00073*projectionMatrix[1][1]*pixelSpan*envelope/(2.*pixel.w);
   float span=max(1.05,halfWidth+.385);
   pixel.xy+=edge*sign(filament.w)*span*(2.*pixel.w/pixelSpan)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);
   state=vec4(filament.x,sign(filament.w),filament.z,min(.90,halfWidth/span));
   N=mat3(modelMatrix)*bend*normal;P=(modelMatrix*vec4(v,1.)).xyz;
   tangentWs=mat3(modelMatrix)*t;
   gl_Position=pixel;
  }`,
  fragmentShader:`
  uniform vec3 lamp;
  uniform bool monochrome;
  uniform float timeOfDay,illumination;
  varying vec3 tangentWs,N,P;
  varying vec4 state;
  void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P),t=normalize(tangentWs);
   float f=clamp(dot(v,n),0.,1.);
   float shade=smoothstep(-.38,.91,dot(n,lamp));
   float l=dot(t,normalize(v+lamp));
   float lobe=.093+state.z*.054;
   float reflection=exp(-62.*(l-lobe)*(l-lobe));
   float cool=exp(-132.*(l+.113)*(l+.113));
   float lit=mix(.64,1.,shade)*mix(.55,1.,state.x);
   vec3 dye=mix(vec3(.241,.172,.273),vec3(.506,.382,.392),shade);
   vec3 highlight=mix(vec3(.828,.802,.979),vec3(1.,.96,.856),shade);
   float high=smoothstep(.37,.67,state.z);
   vec3 line=mix(dye,highlight,high)*lit+reflection*vec3(.328,.255,.23);
   line+=illumination*(vec3(.129,.164,.242)*cool+.18*highlight*pow(1.-f,1.84));
   if(timeOfDay==1.)line*=vec3(1.14,.84,.716);
   if(timeOfDay==2.)line*=vec3(.558,.641,.964);
   float alpha=state.w*(1.-smoothstep(.15,1.,abs(state.y)))*smoothstep(-.01,.46,f);
   if(monochrome)discard;
   gl_FragColor=vec4(line,alpha*mix(.84,1.22,high)*mix(.67,1.,illumination));
   #include <colorspace_fragment>
  }`});
 material.forceSinglePass=true;
 const mesh=new THREE.Mesh(geo,material);mesh.name='Silver • gossamer';mesh.frustumCulled=false;
 mesh.renderOrder=2;model.add(mesh);
 return mesh;
}
