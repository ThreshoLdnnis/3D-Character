// Closed contour obtained from weighted geodesics on the lower skirt.
// The binding follows the actual pleats, even where they turn back on themselves.
function addLace(model,lines){
 const S=model.getObjectByName('Spring_13_skirt').geometry.getAttribute('position');
 const rim=[872,852,921,928,3186,3196,3207,3216,3212,3228,3230,3242,3239,3252,3260,3258,3268,3270,3273,3388,3386,3398,3401,3408,3405,3410,3412,3433,3430,3435,3527,3525,3539,3542,3555,3552,3557,3549,3547,3631,3623,3646,3650,3653,6519,3690,6523,3695,3700,3697,3702,3704,3707,3714,3711,3716,3764,3762,3767,3769,3772,3775,3808,3805,3810,3814,3816,3818,3930,3927,3925,3918,3915,3920,3923,3859,3853,3856,3835,3832,3839,3842,3866,3892,3863,3868,3870,3984,3988,3997,3999,4011,4019,4022,3966,3968,3972,4033,4038,4044,4042,4046,4077,4074,4081,4085,4087,4089,4096,4099,4101,4104,4094,4126,4124,4118,4121,4129,4149,4154,5224,5227,5229,5193,5190,5187,5191,5183,5204,5202,5198,5207,5209,5211,5275,5270,5284,5291,5299,5306,5308,5311,5313,5463,5466,5468,5471,5425,5432,5427,5429,5439,5437,5435,5416,5414,5412,5410,5407,5386,5383,5381,5359,5356,5354,5351,5349,4906,4904,4902,4837,4841,4832,4829,4835,4785,4769,4765,4762,4782,4807,4819,4894,4891,4896,4879,5163,5165,5168,5170,5157,5161,5172,5140,5137,5135,5121,5111,5108,5105,5103,5099,5085,5082,5080,5077,5072,5070,5067,5037,5014,5010,5007,4987,4985,4954,4952,4950,4945,4927,4912,4915,2184,2182,2167,2163,2170,2180,2177,2444,2439,2418,2391,2387,2385,2413,2376,2373,2378,2355,2341,2339,2314,2297,2292,2289,2287,2283,2274,2272,2277,2270,2253,2250,2229,2226,2224,2222,2212,2210,2199,2208,2194,2191,2186,2128,2156,2154,2151,2096,2081,2089,2075,2072,2070,2033,2031,2028,2026,2021,2017,2013,1999,1986,1984,1980,1978,1973,1962,1958,1950,1927,1925,1921,1918,1915,1932,1910,1908,1906,1903,1900,1898,1871,1868,1866,1863,1855,1839,1836,1833,1819,1807,1801,1794,1777,1783,1771,1768,1766,1750,1763,1733,1724,1722,1708,1720,1700,1688,1686,1691,284,220,218,216,214,212,207,184,182,180,167,149,146,154,177,172,170,174,239,237,235,247,262,264,268,260,426,431,433,442,455,452,459,396,394,388,385,366,353,364,348,346,344,362,330,327,324,314,312,302,299,42,39,36,12,6,4,1,10,28,23,21,25,83,79,85,87,105,107,109,113,115,118,982,979,992,994,996,1009,999,1005,660,657,655,652,624,621,612,609,538,535,532,529,513,488,484,481,491,506,509,511,556,554,559,562,564,586,583,684,776,772,778,780,794,790,800,816,804,819,835,862,864,867,869].map(i=>new THREE.Vector3().fromBufferAttribute(S,i).multiplyScalar(1000));
 const m=rim.length,tau=2*Math.PI,positions=[],uv=[],faces=[];
 const arc=[0];
 for(let i=0;i<m;i++){
  const v=rim[i],w=rim[(i+1)%m];
  arc.push(arc[i]+Math.hypot(w.x-v.x,w.y-v.y,(w.z-v.z)*.37));
 }
 const length=arc[m];
 function sample(s){
  s=((s%length)+length)%length;
  let lo=0,hi=m;
  while(hi-lo>1){
   const mid=(lo+hi)>>1;
   if(arc[mid]<=s)lo=mid;else hi=mid;
  }
  return rim[lo].clone().lerp(rim[hi%m],(s-arc[lo])/(arc[hi]-arc[lo]));
 }
 const count=84,steps=22,columns=count*steps;
 const section=[[0,.12],[.10,.21],[.32,.32],[.62,.44],[.93,.49],[1,.37],[1.025,-.04],[1,-.37],[.93,-.49],[.62,-.44],[.32,-.32],[.10,-.21],[0,-.12]];
 const stride=section.length;
 for(let i=0;i<=columns;i++){
  const fraction=i/steps,s=i*length/columns,theta=tau*fraction;
  const raw=sample(s).multiplyScalar(.4).addScaledVector(sample(s-1.6),.23).addScaledVector(sample(s+1.6),.23).addScaledVector(sample(s-3.2),.07).addScaledVector(sample(s+3.2),.07);
  const smooth=new THREE.Vector3();
  let weight=0;
  for(let j=-5;j<=5;j++){
   const q=Math.exp(-j*j*.125);
   smooth.addScaledVector(sample(s+2.65*j),q);weight+=q;
  }
  smooth.divideScalar(weight);
  const tangent=sample(s+6).sub(sample(s-6));
  const free=THREE.MathUtils.smoothstep(Math.hypot(tangent.x,tangent.y)/12,.56,.93);
  const normal=new THREE.Vector3(tangent.y,-tangent.x,0).normalize();
  const radial=new THREE.Vector3(smooth.x,smooth.y,0).normalize();
  const petal=Math.sqrt(Math.max(0,.5-.5*Math.cos(theta)));
  const drop=12.8+8.8*petal+.29*Math.cos(theta*5);
  const breeze=1.53*Math.sin(theta-.18)+.54*Math.sin(theta*2+.32);
  for(let j=0;j<stride;j++){
   const [t,shell]=section[j];
   const v=raw.clone().lerp(smooth,Math.min(t*2.5,1));
   v.addScaledVector(radial, t*4.65-.76);
   v.addScaledVector(normal, shell*(.48+.52*free)+free*(-.34+t*breeze));
   v.z+=2.5*(1-t)-drop*t;
   positions.push(.001*v.x,.001*v.y,.001*v.z);
   uv.push(fraction,t*drop,(1-t)*drop,j>6?1:0);
   if(i&&j){
    const k=i*stride+j;
    faces.push(k-stride-1,k-stride,k,k-stride-1,k,k-1);
   }
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geo.setAttribute('stitch',new THREE.Float32BufferAttribute(uv,4));
 geo.setIndex(faces);geo.computeVertexNormals();
 const norms=geo.getAttribute('normal');
 for(let i=0;i<stride;i++){
  const j=columns*stride+i;
  const v=new THREE.Vector3().fromBufferAttribute(norms,i).add(new THREE.Vector3().fromBufferAttribute(norms,j)).normalize();
  norms.setXYZ(i,v.x,v.y,v.z);norms.setXYZ(j,v.x,v.y,v.z);
 }
 const mat=new THREE.ShaderMaterial({
  side:THREE.DoubleSide,
  uniforms:{monochrome:mono,timeOfDay,laceLamp:lamp},
  vertexShader:`
  attribute vec4 stitch;
  varying vec4 st;
  varying vec3 N,P;
  void main(){
   st=stitch;
   N=mat3(modelMatrix)*normal;
   vec4 p=modelMatrix*vec4(position,1.);
   P=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:`
  uniform bool monochrome;
  uniform vec3 laceLamp;
  uniform float timeOfDay;
  varying vec4 st;
  varying vec3 N,P;
  float coverage(float d,float w){return 1.-smoothstep(-w,w,d);}
  void main(){
   vec3 n=normalize(N);
   vec3 viewDir=normalize(cameraPosition-P);
   float a=st.x,b=st.y,h=st.z;
   vec2 q=vec2((fract(a)-.5)*30.,b-10.6);
   float px=clamp(.6*max(fwidth(a)*30.,fwidth(b)),.10,2.5);
   float detail=1.-smoothstep(.95,2.3,px);
   const float turn=1.25663706144;
   float angle=atan(q.y,q.x+.0001);
   float petalAngle=turn*floor((angle+1.57079633)/turn+.5)-1.57079633;
   vec2 axis=vec2(cos(petalAngle),sin(petalAngle));
   vec2 local=vec2(dot(axis,q)-3.78,dot(vec2(axis.y,-axis.x),q));
   float petal=length(local*vec2(.59,1.))-1.18;
   vec2 edge=vec2(abs(q.x)-9.22,q.y+.76);
   float eye=min(petal,length(edge)-1.32);
   float rim=length(q)-1.08;
   float hole=coverage(eye,px);
   if(eye<0.&&px<1.65)discard;
   float stitchThread=coverage(abs(eye-.52)-.39,px);
   float flower=coverage(abs(rim)-.36,px);
   float piping=coverage(abs(h-2.16)-.58,px);
   float tuft=coverage(length(vec2((fract(a*9.)-.5)*3.5,h-3.94))-.49,px);
   float satin=clamp(.70+.27*dot(n,normalize(laceLamp)),.42,1.);
   float edgeLight=pow(1.-clamp(abs(dot(n,viewDir)),0.,1.),2.);
   float depth=smoothstep(.1,10.,b);
   vec3 shade=monochrome?vec3(.79,.74,.73):vec3(.99,.942,.90);
   vec3 color=shade*(.85+.15*satin)*mix(vec3(.69,.53,.58),vec3(1.),depth);
   color*=1.-.18*st.w;
   color*=1.-.14*edgeLight;
   color=mix(color,vec3(.62,.43,.47),.66*piping+.32*detail*flower);
   color=mix(color,vec3(.50,.32,.33),.48*hole);
   color=mix(color,vec3(1.,.988,.982),(.69*stitchThread+.65*tuft)*detail);
   color=mix(color,vec3(.37,.21,.255),.70*coverage(h-.44,px));
   if(!monochrome){
    float lit=smoothstep(-.37,.63,dot(n,normalize(laceLamp)));
    if(timeOfDay==1.)color*=mix(vec3(.974,.696,.72),vec3(1.21,.929,.713),lit);
    if(timeOfDay==2.)color*=mix(vec3(.469,.489,.795),vec3(.847,.913,1.18),lit);
   }
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
  }`
 });
 const mesh=new THREE.Mesh(geo,mat);
 mesh.name='Sakura • Scalloped eyelet petticoat';model.add(mesh);
 return mesh;
}
