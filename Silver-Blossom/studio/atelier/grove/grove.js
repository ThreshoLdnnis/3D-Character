// One static, seeded composition in the same +Z up local space as the avenue.
function enrichGarden(garden) {
 const group=new THREE.Group();
 group.name='Grove • 春日花径';
 const wash=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false,fog:false});
 const {sin,cos,PI,sqrt}=Math,tau=2*PI;
 let seed=941712;
 function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 const r=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
 const palette=new Map();
 function rgb(c) {
  if(typeof c!=='number')return c;
  if(!palette.has(c))palette.set(c,new THREE.Color(c).toArray());
  return palette.get(c);
 }
 function tone(a,b,t) {
  a=rgb(a);b=rgb(b);
  return [0,1,2].map(i=>a[i]+(b[i]-a[i])*t);
 }
 let coords=[],colors=[],faces=[],total=0;
 function pt(x,y,z,col) {
  coords.push(x,y,z);colors.push(...rgb(col));return coords.length/3-1;
 }
 function save(name){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(faces);g.computeBoundingSphere();
  const layer=new THREE.Mesh(g,wash);
  layer.name=name;group.add(layer);total+=faces.length/3;
  coords=[];colors=[];faces=[];
 }
 // Brush dabs with a shaded base, irregular outline and a softly lit crown.
 function washDab(x,y,z,w,h,dark,light,angle=0,edges=8,rough=.21) {
  const c=cos(angle),s=sin(angle);
  const i=pt(x,y-.00075,z,tone(dark,light,.47));
  for(let j=0;j<edges;j++){
   const a=tau*j/edges,q=r(1-rough,1+rough),dx=cos(a)*w*q,dz=sin(a)*h*q;
   pt(x+c*dx-s*dz,y,z+s*dx+c*dz,tone(dark,light,.5+.5*sin(a)));
   faces.push(i,i+1+j,i+1+(j+1)%edges);
  }
 }
 function twig(x,y,z,xx,yy,zz,a,b,col){
  const dx=xx-x,dz=zz-z,d=Math.max(.00001,Math.hypot(dx,dz)),i=coords.length/3;
  pt(x-a*dz/d,y,z+a*dx/d,col);pt(x+a*dz/d,y,z-a*dx/d,col);
  pt(xx+b*dz/d,yy,zz-b*dx/d,col);pt(xx-b*dz/d,yy,zz+b*dx/d,col);
  faces.push(i,i+1,i+2,i,i+2,i+3);
 }
 // A folded leaf or, when tipped flat, a small petal resting on the ground.
 function leaf(x,y,z,w,h,angle,col,lit,tilt=0) {
  const c=cos(angle),s=sin(angle),i=coords.length/3;
  const dots=[[-1,0],[0,-1],[.98,0],[.22,.86],[-.52,.63]];
  for(let j=0;j<dots.length;j++){
   const u=w*dots[j][0],v=h*dots[j][1],p=u*s+v*c;
   pt(x+u*c-v*s,y+p*sin(tilt),z+p*cos(tilt),j<2?col:lit);
  }
  faces.push(i,i+1,i+2,i,i+2,i+3,i,i+3,i+4);
 }
 for(const side of [-1,1]){
  // A ground plane visible only beyond the curb. Its soft gradient hides the
  // uniform dark plane of the old set and merges into the trees in the distance.
  const nx=13,ny=39,start=coords.length/3;
  for(let j=0;j<=ny;j++){
   for(let i=0;i<=nx;i++){
    const x=.812+i*.56,y=-4.4+j*.472;
    const shade=.44+.17*sin(6*y+1.8*x)+.12*cos(8*x-y)+r(-.09,.09);
    const c=tone(0x809980,0xc1cf99,shade);
    pt(x*side,y,.010,tone(c,0xdde5d4,Math.min(1,Math.max(.04,(y+.7)*.067))));
    if(i<nx&&j<ny){
     const k=start+j*(nx+1)+i;
     faces.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);
    }
   }
  }
  // Vary height and overlap the shrubs to give the side paths depth.
  for(let j=0;j<27;j++){
   const x=side*r(1.34,1.91),y=j*.36+r(-.1,.1)-1.08;
   const h=r(.12,.29),fog=Math.max(0,y)*.052;
   const lo=tone(pick([0x638477,0x719180,0x70927e]),0xdce6d8,fog);
   const hi=tone(pick([0x9db57d,0x9ab58a,0xaebc8c]),0xe0ebd5,fog);
   washDab(x,y,h*.54,.56,h*.84,lo,hi,0,11,.11);
   for(let k=0;k<8;k++){
    const dx=r(-.47,.47),lift=Math.max(0,1.1-2*Math.abs(dx));
    washDab(x+dx,y-.067-.003*k,h*(.46+.58*lift),r(.089,.235),r(.048,.148),lo,hi,r(-.28,.28),8,.21);
   }
   for(let k=0;k<19;k++){
    const X=x+r(-.40,.4),z=r(.04,h+.079);
    const tint=pick([0x94aa7f,0x92b088,0x6b9185,0xcad99b,0xc9d08d]);
    leaf(X,y-.12-.002*k,z,r(.018,.059),r(.009,.028),r(-1,1),lo,tone(tint,0xe9eee4,fog));
   }
  }
  for(let k=0;k<122;k++){
   const x=side*r(.42,1.12),y=r(-1.76,4.35),length=r(.008,.022),a=r(-PI,PI);
   const z=Math.abs(x)>.81?.0119:.0055;
   leaf(x,y,z,length,length*r(.43,.66),a,pick([0xf6a9bf,0xeaa1b4,0xffd5d8]),0xfff1e9,PI*.5);
  }
 }
 save('Grove • 嫩叶与落英');
 // Soft rows of trees outside the cherry avenue and behind the grassy banks.
 for(const side of [-1,1]){
  for(let j=0;j<14;j++){
   const x=side*r(2.12,5.53),y=1.64+j*.79+r(-.16,.16);
   const far=Math.min(.90,.17+y*.044),h=r(.69,1.22),w=r(.29,.66);
   const bark=tone(0x866f6b,0xe2e5dc,far);
   const lo=tone(pick([0x789e8c,0x8fa98b,0xa4ad88]),0xe0ead7,far);
   const hi=tone(pick([0xb2c78e,0xb0c496,0xd7dba7]),0xffefdf,far);
   twig(x,y,.0,x+.045,y,h,.042,.014,bark);
   for(const s of [-1,1])twig(x+.026,y,h*.57,x+s*.29,y-.016,h,.026,.005,bark);
   for(let k=0;k<23;k++){
    const t=r(0,tau),rad=sqrt(rnd());
    washDab(x+w*cos(t)*rad,y-.04-k*.004,h+w*sin(t)*rad*.72,r(.11,.28),r(.104,.241),lo,hi,r(-.93,.93),8,.215);
   }
  }
 }
 save('Grove • 校园林荫');
 function blossom(x,y,z,size,angle,col){
  for(let j=0;j<5;j++){
   const a=angle+j*tau/5,c=cos(a),s=sin(a);
   const d=size*r(.82,1.15),i=coords.length/3;
   const shape=[[.02,0],[.42,-.34],[.95,-.26],[.85,.0],[1,.23],[.61,.35],[.28,.285]];
   for(const [u,v] of shape){
    pt(x+(c*u-s*v)*d,y-.00022*j,z+(s*u+c*v)*d,tone(0xec9db7,col,Math.min(1,u+.14)));
   }
   faces.push(i,i+1,i+3,i+1,i+2,i+3,i,i+3,i+5,i+3,i+4,i+5,i,i+5,i+6);
  }
  washDab(x,y-.0016,z,size*.145,size*.15,0xf9c27d,0xffecaa,0,5,.065);
 }
 for(const s of [-1,1]){
  const y=s===1?1.03:1.54;
  const bark=s===1?0x947079:0x99717d;
  // Continue the previously cut-off bough toward a trunk outside the frame.
  const base=s===1?1.404:1.526;
  twig(s*1.52,y+.13,.015,s*1.30,y+.091,1.11,.083,.061,bark);
  twig(s*1.30,y+.091,1.11,s*1.14,y+.051,base-.149,.061,.043,bark);
  twig(s*1.14,y+.051,base-.149,s*.968,y+.008,base+.009,.043,.028,bark);
  if(s<0){
   twig(-.977,y+.007,base,-.726,y+.003,1.719,.029,.016,bark);
   twig(-.726,y+.003,1.719,-.471,y-.022,1.873,.016,.004,bark);
  }
  for(let b=0;b<10;b++){
   const f=b/9;
   const x=s*(1.084-f*.579),z=base+.40*f-.044+.024*sin(f*7.1);
   const tx=x+s*r(-.089,.075),ty=y-r(.037,.151),tz=z+r(-.112,.095);
   twig(x,y,z,tx,ty,tz,.0078,.002,bark);
   const shade=pick([0xe9acbe,0xeab5c2,0xf0bdc8,0xe8a7bb]);
   const rad=r(.089,.149);
   for(let k=0;k<18;k++){
    const a=r(0,tau),d=rad*sqrt(rnd()),X=tx+d*cos(a),Z=tz+d*sin(a)*.74;
    const color=tone(shade,0xfff7ef,r(.25,.72)+.19*sin(a));
    washDab(X,ty-.004*k,Z,r(.026,.057),r(.024,.052),shade,color,r(-PI,PI),8,.22);
   }
   for(let k=0;k<12;k++){
    const dx=r(-rad,rad),dz=r(-rad,.91*rad),size=r(.016,.036);
    blossom(tx+dx,ty-.090-.0021*k,tz+dz,size,r(0,tau),pick([0xffdfdf,0xfff8f2,0xffedeb,0xffcbd4,0xfff0f3]));
   }
   for(let k=0;k<8;k++){
    const green=rnd()<.27;
    leaf(tx+r(-rad,rad),ty-.124-.002*k,tz+r(-rad*1.2,rad),r(.012,.028),r(.006,.013),r(-PI,PI),green?0x97a577:0xf8bac7,green?0xd2d79e:0xffebf0);
   }
  }
  for(let j=0;j<31;j++){
   const x=s*r(.291,1.08),z=r(.22,1.85),d=r(-.67,1.21);
   if(z>1.26&&Math.abs(x)<.41)continue;
   const rad=r(.007,.021);
   leaf(x,d,z,rad,rad*.61,r(-PI,PI),0xf4a7c2,0xffeee7,r(-.96,.96));
  }
 }
 save('Grove • 春樱枝梢');
 group.userData.triangles=total;
 garden.add(group);
 return group;
}
