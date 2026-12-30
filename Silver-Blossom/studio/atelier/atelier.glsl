varying vec3 nWorld,pWorld,nV,landmark,enamel,shine;
varying vec4 ambientField;
varying vec4 textile;
varying vec2 coord,iris;
varying float ao,k;
varying vec3 groomed;
uniform bool monochrome,body;
uniform vec3 lamp;
uniform float timeOfDay;
uniform sampler2D atlas,bags,skirt;
uniform int family;
vec3 tint(vec3 s){return pow(max(s,vec3(0.)),vec3(2.2));}
float dotS(vec2 center,vec2 size,float sharp){return 1.-smoothstep(sharp,1.,length((iris-center)/size));}
vec3 stroke(vec3 color,float nd){
 float edge=.34*(1.-smoothstep(.00,.065,nd))+.228*(1.-smoothstep(.04,.163,nd))+.056*(1.-smoothstep(.16,.24,nd));
 return mix(color,min(color,vec3(.202,.090,.127)),edge);
}
// PORTRAIT
// COSTUME
// SCALP
float silk(float x,float f){return pow(clamp(x,0.,1.),f);}
vec3 silver(vec3 base,vec3 n,vec3 V,vec3 L,float facing,float occlusion){
 vec3 root=vec3(-.065,1.751,.016);
 vec3 toRoot=root-pWorld;
 toRoot.x-=.144*toRoot.y;
 float sun=dot(n,L);
 float lit=.51*smoothstep(-.28,.092,sun)+.43*smoothstep(.12,.41,sun)+.06*smoothstep(.5,.93,sun);
 vec3 H=normalize(V+L);
 vec3 strand=mix(vec3(-.03,1.,.13),normalize(toRoot+vec3(.001)),.84*smoothstep(1.26,1.60,pWorld.y));
 vec3 dir=normalize(strand-n*dot(strand,n)+vec3(.0001));
 #ifdef LOCK
  if(dot(groomed,groomed)>.04)dir=normalize(groomed-n*dot(groomed,n)+vec3(.00001));
 #endif
 float flow=dot(H,dir);
 float edge=silk(1.-facing,3.2);
 float broad=exp(-13.*flow*flow)*(.6+.4*lit);
 float pale=1.-smoothstep(.073,.30,abs(base.g-base.r));
 float pearl=smoothstep(.24,.85,base.r)*pale;
 if(family==5){
  float turn=coord.y*6.2831853;
  float line=turn*24.+1.12*sin(turn*4.+coord.x*5.)+.4*cos(coord.x*15.+turn*7.);
  float live=1.-smoothstep(.92,3.1,fwidth(line));
  float sheen=.04*sin(line)+.017*sin(line*2.)+.034*cos(line*.5);
  base*=vec3(.943,.936,.965)+vec3(.061,.055,.037)*cos(turn*3.+coord.x*5.)+sheen*live;
  base*=.85+.15*smoothstep(.02,.254,coord.x);
 }
 vec3 tone=mix(vec3(.766,.731,.883),vec3(1.021,.988,.938),lit);
 vec3 C=base*tone*mix(vec3(.76,.59,.67),vec3(1.),smoothstep(.04,.86,occlusion));
 C=mix(C,vec3(1.0,.96,.88),pearl*(.042+.158*broad));
 C+=vec3(.108,.077,.09)*(.92*edge+.55*broad)*pearl;
 float x=pWorld.x+.069;float z=pWorld.z-.045;
 float a=atan(x,z+.00002);
 float strandLine=a*86.+sin(a*6.)*1.3+toRoot.y*7.;
 float freq=fwidth(strandLine);
 float brush=(.38*sin(strandLine)+.16*sin(strandLine*2.23)+.38*sin(strandLine*.494))*(1.-smoothstep(.45,2.4,freq));
 float band=pWorld.y-.159*x+.89*x*x+.34*z*z-1.648+.008*brush;
 float crown=exp(-band*band*1050.)*silk(max(dot(n,normalize(L+V)),0.),2.);
 float fine=silk(1.-abs(flow-.085+brush*.11),19.);
 C+=pearl*(vec3(.071,.073,.091)*fine+vec3(.125,.107,.094)*crown)*(.79+.74*brush);
 C=mix(C,vec3(1.,.963,.935),.053*pearl*(1.-lit));
 C+=vec3(.011,.010,.017)*brush*smoothstep(1.42,1.59,pWorld.y)*pearl;
 float rose=smoothstep(.068,.26,base.r-base.g);
 C+=vec3(.19,.142,.122)*rose*silk(dot(n,H),60.);
 float shift=-.116+.032*brush;
 float lobe=exp(-74.*(flow-shift)*(flow-shift));
 float glint=exp(-96.*(flow-.207)*(flow-.207));
 float aoLight=smoothstep(.06,.92,occlusion);
 float dirLight=.22+.78*smoothstep(-.31,.8,sun);
 vec3 velvet=vec3(.969,.91,.866)*lobe*.212+vec3(.861,.918,1.)*.124*glint;
 C*=mix(vec3(.695,.615,.807),vec3(1.),.26+.74*aoLight);
 C+=illumination*pearl*velvet*dirLight*aoLight*(1.-.76*keyShade);
 C+=vec3(.126,.15,.211)*edge*pearl*smoothstep(.05,.8,-sun)*illumination;
 #ifdef LOCK
  // The comb controls the longitudinal spread, independent of the UV atlas seams.
  // Exposed fine ends transmit the backlight. Deep partings pick up cool skylight.
  vec3 opening=ambientField.xyz;
  float sky=opening.x,ground=opening.y,back=opening.z;
  float width=max(.011,.62*fwidth(flow));
  float forward=smoothstep(-.65,.70,-dot(L,V));
  float transverse=clamp(abs(dot(n,H)),0.,1.);
  float cuticle=flow+.146+.015*brush;
  float sig=.0044+width*width;
  float primary=exp(-cuticle*cuticle/sig)*sqrt(.0044/sig);
  float sheen=exp(-19.*(flow-.156)*(flow-.156));
  float fill=smoothstep(-.56,.68,dot(n,normalize(vec3(.68,.72,-.41))));
  float transmit=ambientField.w*(.1+.9*back)*(.24+.76*edge)*(.44+.56*forward);
  vec3 diffuse=C*mix(vec3(.787,.753,.873),vec3(1.042,1.032,1.046),opening.x*.64+ground*.36);
  vec3 bokeh=vec3(.191,.174,.157)*primary*(.46+.54*transverse);
  bokeh+=vec3(.053,.054,.071)*sheen*fill;
  diffuse+=bokeh*(.14+.86*sky)*(.99-.85*keyShade);
  diffuse+=vec3(.187,.127,.103)*transmit+vec3(.045,.058,.114)*back*fill*edge;
  diffuse+=vec3(.055,.025,.022)*ground*(1.-sky)*.74;
  C=mix(C,diffuse,illumination*pearl);
 #endif
 return mix(stroke(C,facing),C,.26*pearl);
}
vec3 look(vec3 C,vec3 n,vec3 V,vec3 L,float fr){
 float dawn=max(0.,1.-abs(timeOfDay-1.)),dusk=max(0.,timeOfDay-1.);
 float lit=smoothstep(-.37,.63,dot(n,L));
 float rim=silk(1.-fr,2.25)*smoothstep(-.04,.70,dot(n,normalize(vec3(-L.x,.47,-.41))));
 vec3 highlight=vec3(1.,.82,.64);
 vec3 shade=mix(vec3(.945,.957,1.),vec3(1.022,1.005,1.),lit);
 shade=mix(shade,mix(vec3(.974,.696,.72),vec3(1.21,.929,.713),lit),dawn);
 shade=mix(shade,mix(vec3(.469,.489,.795),vec3(.847,.913,1.18),lit),dusk);
 highlight=mix(highlight,vec3(1.,.576,.251),dawn);
 highlight=mix(highlight,vec3(.49,.738,1.),dusk);
 float t=family==0?.65:(family==6?mix(1.,.65,coord.x):1.);
 return C*mix(vec3(1.),shade,t)+highlight*rim*(.117+.26*dusk+.19*dawn)*t;
}
void main(){
 vec3 n=normalize(nWorld),V=normalize(cameraPosition-pWorld),L=normalize(lamp);
 float fr=clamp(abs(dot(n,V)),0.,1.);
 vec3 col=vec3(1.);
 float sun=dot(n,L);
 vec3 H=normalize(V+L);
 float spec=max(0.,dot(n,H));
 float edge=silk(1.-fr,3.);
 if(!monochrome&&illumination>.01)visibilityAt(n,L);
 if(monochrome){
  vec3 clay=mix(vec3(.43,.343,.392),vec3(1.,.947,.901),smoothstep(-.65,1.,sun));
  col=clay*(.41+.59*ao)+.08*silk(spec,25.);
  col*=.83+.17*smoothstep(.015,.365,fr);
 }else{
  if(family<=2){
   vec3 base=texture2D(atlas,coord).rgb;
   if(body && k>.5)base=k>1.5?texture2D(skirt,coord).rgb:texture2D(bags,coord).rgb;
   #ifdef FACE_LAYER
    col=portrait(base,n,V,L,ao,k,iris,landmark);
    col=posteriorUndercoat(col,vec3(pWorld.x,-pWorld.z,pWorld.y));
   #elif defined(HAIR_LAYER)
    col=silver(base,n,V,L,fr,ao);
   #elif defined(CLOTH_LAYER)
    col=wardrobe(base,n,V,L,ao,textile);
   #endif
  }else if(family==3){
   col=enamel*(.777+.34*max(0.,sun))+.088*enamel*edge+vec3(.32,.295,.26)*silk(spec,107.);
  }else if(family==4){
   col=mix(tint(vec3(.64,.397,.49)),enamel,smoothstep(-.44,.11,sun));
   col=mix(col,shine,.78*smoothstep(.156,.76,sun));
   col+=vec3(.56,.57,.65)*silk(spec,52.)+vec3(.3,.216,.286)*edge;
   col=mix(tint(vec3(.44,.28,.34)),col,smoothstep(.14,.435,fr));
  }else if(family==5){
   col=silver(enamel*vec3(.94,.88,.839),n,V,L,fr,.9);
  }else if(family==6){
   vec3 jaw=mix(vec3(.973445,.814847,.752942),vec3(.959,.789,.732),coord.y);
   vec3 matchColor=portrait(jaw,n,V,L,ao,0.,vec2(0.),vec3(597.,550.,420.));
   float wrap=smoothstep(-.76,.80,sun);
   vec3 neck=jaw*mix(vec3(.848,.655,.668),vec3(1.,.985,.977),wrap);
   neck*=mix(vec3(.79,.614,.657),vec3(1.),smoothstep(.1,.84,ao));
   neck=complexion(neck,n,V,L,pWorld,.64,.32);
   col=mix(neck,matchColor,clamp(coord.x,0.,1.));
  }
  else if(family==7)col=mix(tint(vec3(.42,.159,.245)),tint(vec3(.945,.631,.704)),fr)*(.72+.35*smoothstep(-.26,.59,sun))+.09*silk(spec,24.);
  else if(family==8)col=tint(vec3(.40,.235,.29));
  else{
   vec3 R=reflect(-V,n);float horizon=smoothstep(-.058,.16,R.y);
   vec3 metal=mix(vec3(.255,.132,.165),vec3(.782,.714,.723),horizon);
   metal+=.24*silk(1.-abs(dot(R,vec3(.39,.88,.267))-.61),12.)+.45*silk(spec,81.);
   col=mix(vec3(.15,.067,.09),metal,smoothstep(.12,.47,fr));
  }
  if(family!=6&&family!=0){
   float gain=(family==1||family==5)?.82:(family==2&&(textile.x==13.||textile.x==14.))?.21:.75;
   col*=1.-gain*keyShade*vec3(.18,.235,.212);
  }
  col=look(col,n,V,L,fr);
  vec3 roll=max(col-vec3(.82),vec3(0.));
  col=mix(col,min(col,vec3(.82))+.18*(1.-exp(-roll/.21)),illumination*.77);
 }
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
 #include <colorspace_fragment>
}
