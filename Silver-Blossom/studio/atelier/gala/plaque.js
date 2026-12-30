function anchorJewels(model,lines){
 const items=JSON.parse(new TextDecoder().decode(take('earpins')));
 const silver=new THREE.ShaderMaterial({
  uniforms:{lamp,timeOfDay,mono},
  vertexShader:`varying vec3 P,N;
    void main(){N=mat3(modelMatrix)*normal;P=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
  fragmentShader:`varying vec3 P,N;
    uniform vec3 lamp;uniform float timeOfDay;uniform bool mono;
    void main(){
     vec3 v=normalize(cameraPosition-P),n=normalize(N);
     vec3 r=reflect(-v,n);
     vec3 c=mix(vec3(.142,.069,.102),vec3(.809,.698,.803),smoothstep(-.2,.21,r.y));
     float sun=clamp(dot(lamp,r),0.,1.);
     c+=vec3(.64,.51,.48)*(pow(sun,16.)+.5*pow(max(0.,-r.x),10.));
     c*=.36+.64*smoothstep(.07,.36,dot(n,v));
     if(timeOfDay==1.)c*=vec3(1.16,.78,.57);
     if(timeOfDay==2.)c*=vec3(.57,.67,1.);
     if(mono)c=vec3(.94,.84,.84)*(.58+.4*dot(n,lamp));
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`});
 for(const a of items){
  const jewel=model.getObjectByName(a.name),outline=lines.getObjectByName('Ink '+a.name);
  jewel.position.fromArray(a.offset);if(outline)outline.position.copy(jewel.position);
  const hook=new THREE.CatmullRomCurve3(a.path.map(v=>new THREE.Vector3(...v)));
  const pin=new THREE.Mesh(new THREE.TubeGeometry(hook,24,a.radius,10,false),silver);
  const stud=new THREE.Mesh(new THREE.SphereGeometry(a.studRadius,18,12),silver);
  const cap=new THREE.Mesh(new THREE.SphereGeometry(a.radius*1.12,12,9),silver);
  cap.position.fromArray(a.path[a.path.length-1]);
  stud.position.fromArray(a.stud);model.add(pin,stud,cap);
 }
}

// Die line from the user's print. Only the geometry consumes the border samples.
// The graphic itself is the original PNG in sRGB, sampled in the face material.
function dieShape(img){
 const W=img.width,H=img.height;
 const plane=document.createElement('canvas');plane.width=W;plane.height=H;
 const c=plane.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);
 const px=c.getImageData(0,0,W,H).data;
 const solid=new Uint8Array(W*H);
 for(let i=0;i<solid.length;i++){
  const j=i*4;
  solid[i]=px[j+3]>140 && (px[j+1]>73 || px[j+2]>81 || px[j]>166);
 }
 // Follow the exterior only. Ink and the black face remain inside the die.
 const edges=new Map(),stride=W+1;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  let i=y*W+x;if(!solid[i])continue;
  let k=i+y;
  if(!solid[i-W])edges.set(k,k+1);
  if(!solid[i+1])edges.set(k+1,k+1+stride);
  if(!solid[i+W])edges.set(k+1+stride,k+stride);
  if(!solid[i-1])edges.set(k+stride,k);
 }
 let line=[];
 while(edges.size){
  let a=edges.keys().next().value,ring=[];
  while(edges.has(a)){
   ring.push(new THREE.Vector2(a%stride,-Math.floor(a/stride)));
   const b=edges.get(a);edges.delete(a);a=b;
  }
  if(ring.length>line.length)line=ring;
 }
 if(line.length<400)throw Error('手牌轮廓未闭合');
 const box=new THREE.Box2().setFromPoints(line);
 const center=box.getCenter(new THREE.Vector2()),scale=.326/box.getSize(new THREE.Vector2()).x;
 for(let i=0;i<6;i++)line=line.map((v,k)=>v.clone().multiplyScalar(.36)
  .addScaledVector(line[(k+line.length-1)%line.length],.32).addScaledVector(line[(k+1)%line.length],.32));
 const path=line.filter((v,k)=>!(k%4)).map(v=>v.sub(center).multiplyScalar(scale));
 return {shape:new THREE.Shape(path),cx:center.x/W,cy:1+center.y/H,dx:1/(scale*W),dy:1/(scale*H)};
}

async function greeting(model,renderer){
 const [print,sticker]=await Promise.all(['print','sticker'].map(key=>texture(key,renderer)));
 const die=dieShape(print.image);
 const grip=JSON.parse(new TextDecoder().decode(take('gripPoints')));
 const group=new THREE.Group();group.name='羊年大吉 2027';model.add(group);group.visible=false;
 const panel=new THREE.Group();group.add(panel);
 // The board lies in XY. Positive Z is the face of the printed card.
 const finish=(hex,gloss=0,front=false)=>new THREE.ShaderMaterial({
  uniforms:{paper:{value:new THREE.Color(hex)},printMap:{value:print},decal:{value:sticker},gloss:{value:gloss},
   stamp:{value:new THREE.Vector4(die.cx,die.cy,die.dx,die.dy)},lamp,timeOfDay,mono,illumination},
  defines:front?{PRINT:1}:{},
  vertexShader:`
   varying vec3 objectP,worldP,worldN;
   void main(){
    objectP=position;
    worldP=(modelMatrix*vec4(position,1.)).xyz;
    worldN=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
   }`,
  fragmentShader:`
   varying vec3 objectP,worldP,worldN;
   uniform vec3 paper,lamp;
   uniform float gloss,timeOfDay,illumination;
   uniform vec4 stamp;
   uniform bool mono;
   uniform sampler2D printMap,decal;
   void main(){
    vec3 v=normalize(cameraPosition-worldP),n=normalize(worldN),L=normalize(lamp);
    float lit=smoothstep(-.69,1.,dot(n,L)),f=clamp(dot(n,v),0.,1.);
    vec3 color=paper;
    #ifdef PRINT
     if(objectP.z>0.){
      vec3 t=texture2D(printMap,stamp.xy+objectP.xy*stamp.zw).rgb;
      // Mask burgundy bleed in the antialiased white margin only.
      float fringe=(1.-smoothstep(.005,.075,t.g))*(1.-smoothstep(.001,.038,t.b))*smoothstep(.013,.048,t.r);
      color=mix(t,vec3(.99,.97,.91),fringe);
     }else{
      vec2 p=objectP.xy;
      vec2 uv=vec2(.5,.493)+vec2(-p.x,p.y+.007)/vec2(.247,.199);
      vec2 lattice=fract(mat2(.87,-.5,.5,.87)*p*48.)-.5;
      color=mix(vec3(.948,.778,.771),vec3(1.,.96,.882),smoothstep(-.141,.13,p.y));
      color+=.085*(1.-smoothstep(.04,.085,length(lattice)));
      vec4 mark=texture2D(decal,uv);
      if(max(abs(uv.x-.5),abs(uv.y-.5))<.5)color=mix(color,mark.rgb,mark.a);
     }
    #endif
    vec3 t=mix(vec3(.70,.608,.691),vec3(1.058,1.03,.998),lit);
    float spec=pow(max(0.,dot(normalize(v+L),n)),62.);
    vec3 refl=reflect(-v,n);
    float soft=pow(clamp(1.-abs(dot(refl,vec3(.55,.62,.28))-.50),0.,1.),16.);
    if(mono){color=vec3(.98,.91,.86)*(.56+.43*lit);}
    else{
     color=color*t+vec3(.99,.91,.78)*gloss*(spec*.57+soft*.49+pow(1.-f,3.)*.31)*(.6+.4*illumination);
     if(timeOfDay==1.)color*=vec3(1.073,.82,.704);
     if(timeOfDay==2.)color*=vec3(.562,.627,.906);
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`});
 const card=finish(0xffedee,.117,true),edge=finish(0xfff4e7,.34),gold=finish(0xe3a550,.91);
 const enamel=finish(0xffc3d2,.52),velvet=finish(0xc55073,.29),mint=finish(0x57baac,.38);
 function part(parent,geo,mat,x=0,y=0,z=0){
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 const slab=new THREE.ExtrudeGeometry(die.shape,{depth:.007,steps:1,bevelSegments:3,bevelThickness:.00165,bevelSize:.00142,bevelEnabled:true});
 slab.translate(0,0,-.0035);
 part(panel,slab,[card,edge]);
 const r=grip.radius;
 const spindle=(a,b,ra,rb,mat)=>{
  const m=part(group,new THREE.CylinderGeometry(rb,ra,b-a,36),mat,0,(a+b)/2,0);return m;
 };
 spindle(-.065,.108,r*.998,r,enamel);
 spindle(-.061,-.055,r*1.07,r*1.07,gold);
 spindle(.069,.075,r*1.08,r*1.08,gold);
 spindle(.075,.097,r*1.04,r*1.26,velvet);
 spindle(.095,.11,r*1.27,r*1.36,mint);
 part(group,new THREE.SphereGeometry(r*.94,20,14),gold,0,-.066,0);
 for(const [y,rad] of [[.079,1.12],[.094,1.29],[.101,1.31]]){
  part(group,new THREE.TorusGeometry(r*rad,.0014,8,34),gold,0,y).rotation.x=Math.PI/2;
 }
 // Gold scalloped socket joins the staff to the cut edge.
 const socket=part(group,new THREE.SphereGeometry(.014,28,14),gold,0,.107,-.002);socket.scale.set(1.26,.94,.89);
 // Narrow tenon, inset between the two printed faces. Its tip is embedded inside
 // the slab so it cannot mask the numbers or leave a gap at a grazing angle.
 const tongue=part(group,new THREE.BoxGeometry(.018,.034,.0054),gold,0,.12,0);
 const center=new THREE.Vector3(),up=new THREE.Vector3(),axis=new THREE.Vector3(),normal=new THREE.Vector3();
 const toward=new THREE.Vector3(.065,-1,.014).normalize(),basis=new THREE.Matrix4();
 const smooth=(v,a,b)=>THREE.MathUtils.smoothstep(v,a,b);
 return (progress,frame,weights)=>{
  group.visible=progress>.58;
  if(!group.visible)return;
  center.set(0,0,0);up.set(0,0,0);
  for(let i=0;i<4;i++){
   const f=grip.frames[frame*2+i];
   axis.fromArray(f.center);center.addScaledVector(axis,weights[i]);
   axis.fromArray(f.axis);up.addScaledVector(axis,weights[i]);
  }
  up.normalize();
  axis.crossVectors(up,toward).normalize();normal.crossVectors(axis,up).normalize();
  group.quaternion.setFromRotationMatrix(basis.makeBasis(axis,up,normal));
  group.position.copy(center);
  const show=smooth(progress,.58,.76);
  group.scale.setScalar(Math.max(.001,show));
  const size=smooth(progress,.62,.92);
  panel.visible=size>.002;
  tongue.visible=panel.visible;
  tongue.scale.set(Math.min(1.,size*4.),size,1.);
  tongue.position.y=.107+.012*size;
  panel.position.y=.107+.147*size;
  panel.scale.setScalar(Math.max(.0001,size));
 };
}
