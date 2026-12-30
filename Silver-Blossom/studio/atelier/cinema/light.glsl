uniform sampler2D blockers;
uniform mat4 lightMatrix;
uniform float illumination;
float keyShade=0.;
vec3 scatterShade=vec3(0.);
float radianceNoise(vec2 p) {
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float pores(vec3 p){
 vec3 cell=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 q=cell.xy+cell.z*vec2(21.,43.);
 vec2 o=vec2(21.,43.);
 vec4 l=vec4(radianceNoise(q),radianceNoise(q+vec2(1,0)),radianceNoise(q+vec2(0,1)),radianceNoise(q+vec2(1)));
 q+=o;
 vec4 h=vec4(radianceNoise(q),radianceNoise(q+vec2(1,0)),radianceNoise(q+vec2(0,1)),radianceNoise(q+vec2(1)));
 vec4 n=mix(l,h,f.z);
 return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y)-.5;
}
// Three radii approximate diffusion under soft light. A wider red kernel softens the terminator.
void visibilityAt(vec3 N,vec3 L){
 vec3 normal=dot(N,L)<0.?-N:N;
 float cosine=abs(dot(N,L));
 vec3 uv=(lightMatrix*vec4(pWorld+normal*.00062,1.)).xyz*.5+.5;
 vec3 nl=mat3(lightMatrix)*normal;
 vec2 slope=-nl.xy*vec2(.388)/max(abs(nl.z)/.388,.33);
 float bias=.00082+.00115*(1.-cosine);
 float inner=0.,middle=0.,outer=0.;
 mat2 golden=mat2(-.737369,.67549,-.67549,-.737369);
 vec2 v=vec2(.765,.644);
 for(int i=0;i<18;i++){
  float r=sqrt((float(i)+.41)/18.);
  vec2 delta=v*r*(.00152+.00422*r*r);
  float expected=5.*uv.z+clamp(dot(slope,delta)*1.94,-.002,.002);
  float gap=expected-5.*texture2D(blockers,uv.xy+delta).x;
  float occ=smoothstep(bias,bias+.0021+(.0028*r*r),gap);
  inner+=i<6?occ:0.;
  middle+=i<12?occ:0.;
  outer+=occ;
  v=golden*v;
 }
 float margin=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
 float power=illumination*smoothstep(.006,.035,margin);
 vec3 band=vec3(outer/18.,middle/12.,inner/6.);
 scatterShade=(band*.78+.22*band.xxx)*power;
 keyShade=dot(band,vec3(.42,.39,.19))*power;
}
// Pore scattering follows the mesh's undeformed coordinates, with distance filtering.
vec3 complexion(vec3 C,vec3 N,vec3 V,vec3 L,vec3 p,float exposed,float glossiness){
 float ndl=dot(N,L), facing=clamp(dot(N,V),0.,1.);
 vec3 H=normalize(L+V+vec3(.0001));
 float nh=max(0.,dot(N,H));
 float fade=1.-smoothstep(.00038,.00162,max(length(dFdx(p)),length(dFdy(p))));
 float grain=pores(p*685.)*fade;
 float warmth=pores(p*126.)*(.38+.62*fade);
 vec3 rgb=mix(vec3(.30,.41,.49),vec3(.96,1.,1.02),smoothstep(-.67,.74,ndl));
 float core=(1.-smoothstep(-.084,.7,ndl));
 float fresnel=pow(1.-facing,3.45);
 vec3 side=vec3(1.,.59,.55);
 float rim=pow(max(0.,dot(N,normalize(vec3(-.62,.24,-.70)))),2.2);
 vec3 light=vec3(.836,.758,.802)+rgb*vec3(.198,.261,.233);
 vec3 c=C*light;
 c*=1.-vec3(.132,.228,.211)*scatterShade;
 c+=side*vec3(.021,.014,.015)*core*exposed;
 c+=(vec3(.006,.020,.026)*warmth+vec3(.016,.015,.014)*grain)*exposed;
 float diffuseGloss=pow(nh,23.)*(.066+.027*warmth);
 float micro=pow(nh,130.)*(.052+.035*grain);
 c+=vec3(1.,.914,.852)*(diffuseGloss+micro)*glossiness*(1.-keyShade*.87);
 c+=vec3(1.,.68,.62)*(fresnel*.064+.079*rim)*exposed;
 if(family==0||family==6){
  vec3 softbox=timeOfDay==0.?enamel:(timeOfDay==1.?shine:textile.rgb);
  vec3 bounce=vec3(.902,.847,.854)+softbox*vec3(.28,.332,.286);
  float turn=1.-smoothstep(-.49,.51,dot(N,L));
  bounce+=turn*vec3(.018,.021,.044);
  c*=bounce;
  float sky=ambientField.x, ground=ambientField.y, back=ambientField.z;
  float thin=ambientField.w;
  float openness=.48*sky+.38*ground+.14*back;
  // Vary the shadow hue by local exposure to the sky and reflected light from the dress.
  float silkBounce=ground*(1.-smoothstep(-.68,.55,N.y));
  float forward=smoothstep(-.67,.28,-ndl);
  float terminate=4.*turn*(1.-turn);
  c*=mix(vec3(.912,.839,.867),vec3(1.015,1.022,1.032),openness);
  c+=vec3(.038,.013,.009)*silkBounce;
  c+=vec3(.037,.037,.051)*sky*turn;
  c+=vec3(.108,.031,.015)*thin*(.17+.83*back)*(.32+.68*fresnel)*(.32+forward);
  c+=vec3(.033,.011,.006)*terminate*(.23+.77*openness);
  // Restrained peach fuzz and a moving soft-box reflection from the upper cheek.
  vec3 specDir=reflect(-V,N);
  float panel=exp(-5.*dot(specDir.xy-vec2(-.27,.71),specDir.xy-vec2(-.27,.71)));
  float fuzz=pow(1.-facing,2.74)*(.33+.67*sky);
  c+=vec3(.058,.045,.040)*panel*glossiness*(1.-.84*keyShade)*(.5+.5*sky);
  c+=vec3(.044,.026,.021)*fuzz*exposed;
  c+=vec3(.064,.052,.048)*pow(nh,55.)*exposed*glossiness*(.20+.8*softbox.g);
 }
 return mix(C,c,illumination);
}
