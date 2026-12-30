// World-space light; all landmarks are in the face's authored rest space.
// The skin, tooth and iris coordinates deform with the same vertices as the expression.
float sakuraFalloff(vec2 q){
 return exp2(-1.46*dot(q,q));
}
float sakuraDisk(vec2 q,vec2 centre,vec2 radii,float px){
 float edge=clamp(px/max(radii.y,.03),.10,.84);
 return 1.-smoothstep(1.-edge,1.+edge,length((q-centre)/radii));
}
vec3 violetLens(vec3 texel,vec2 q,vec3 V,vec3 L,float pixel){
 float r=length(q);
 float radius=max(r,.0001);
 float a=atan(q.y,q.x+.00001);
 float low=1.-smoothstep(-.91,.29,q.y);
 float underLash=smoothstep(.12,.77,q.y);
 float inner=smoothstep(.29,.49,r)*(1.-smoothstep(.70,.91,r));
 float fibers=sin(a*31.+sin(13.*a)*1.8+1.9*r)*.45+sin(61.*a-2.*r)*.24+sin(17.*a+2.4*r)*.31;
 fibers*=inner*(1.-smoothstep(.017,.085,pixel/radius));
 vec3 irisTone=mix(vec3(.294,.206,.351),vec3(.115,.068,.162),underLash);
 irisTone=mix(irisTone,vec3(.775,.600,.818),.88*low);
 irisTone+=vec3(.074,.056,.098)*fibers;
 vec3 col=mix(texel,irisTone,.61);
 col*=mix(vec3(.934,.917,.94),vec3(1.),underLash);
 // Rosy arc refracted through the lower part of the iris.
 float caustic=sakuraFalloff(vec2((r-.754)/.131,(q.y+.705)/.365));
 col+=vec3(.25,.17,.17)*caustic;
 float ring=smoothstep(.78,.99,r)*(.72-.29*low);
 col=mix(col,vec3(.095,.047,.126),ring);
 float pupil=length((q+vec2(0.,.023))/vec2(.223,.289));
 col=mix(col,mix(vec3(.081,.044,.117),vec3(.232,.138,.301),low),.77*(1.-smoothstep(.76,1.08,pupil)));
 col+=vec3(.092,.052,.12)*sakuraFalloff(vec2((pupil-1.28)/.29,(q.y+.25)/.31));
 // The main point stays over the painted catchlight. The fill reflection travels independently.
 float glint=sakuraDisk(q,vec2(.111,.385),vec2(.133,.140),pixel);
 vec2 bounce=vec2(-.553,-.368)+clamp((V.xy-vec2(0.,.08))*.083+L.xy*.022,vec2(-.08),vec2(.08));
 float fill=sakuraDisk(q,bounce,vec2(.073,.063),pixel);
 float pin=sakuraDisk(q,bounce+vec2(.114,-.117),vec2(.029),pixel);
 float point=sakuraDisk(q,vec2(.408,.29),vec2(.037),pixel);
 // A softbox reflection moves across the cornea under the painted glint.
 vec2 cornea=q-clamp(.20*L.xy+.12*V.xy,vec2(-.25),vec2(.25));
 float ribbon=sakuraFalloff(vec2((cornea.x-.144)/.58,(cornea.y-.44+.19*cornea.x*cornea.x)/.091));
 float wet=sakuraFalloff(vec2((r-.84)/.047,(q.y+.74)/.184));
 col+=illumination*(vec3(.091,.097,.140)*ribbon+vec3(.159,.108,.102)*wet);
 col*=1.-illumination*vec3(.071,.106,.055)*smoothstep(.08,.8,q.y);
 col+=vec3(.118,.112,.159)*sakuraFalloff((q-vec2(.11,.39))/vec2(.22,.24));
 col=mix(col,vec3(1.,.976,.955),max(.965*glint,.915*fill));
 return mix(col,vec3(.97,.936,1.),max(pin,.88*point));
}
vec3 portrait(vec3 base,vec3 n,vec3 V,vec3 L,float visibility,float kind,vec2 eye,vec3 rest){
 float pixel=max(length(dFdx(eye)),length(dFdy(eye)));
 vec3 paint=base;
 bool fixedPaint=false;
 vec2 p=vec2(rest.x-597.05,rest.y);
 vec2 h=vec2(abs(p.x),p.y);
 float front=1.-smoothstep(319.,373.,rest.z);
 float facing=clamp(abs(dot(n,V)),0.,1.);
 float ndl=dot(n,L);
 float peak=max(max(base.r,base.g),base.b);
 float skin=smoothstep(.36,.85,peak)*smoothstep(-.018,.105,base.r-base.g);
 // Teeth and lips use colour-swatch UVs from the original mouth layout.
 vec2 swatch=coord*vec2(4096.,-4096.)+vec2(0.,4096.);
 if(h.x<38. && h.y>481. && h.y<531. && rest.z<286.){
  vec2 enamelUV=swatch-vec2(3102.,682.);
  if(abs(enamelUV.x)<5.1 && abs(enamelUV.y)<13.){
   float corner=smoothstep(1.3,4.7,abs(enamelUV.x));
   vec3 tooth=base*mix(vec3(1.009,.994,.993),vec3(.862,.753,.791),corner);
   float contact=(1.-smoothstep(-10.,4.,enamelUV.y));
   paint=mix(tooth,vec3(.64,.47,.52),.134*contact);
   paint*=1.-illumination*(vec3(.026,.042,.047)*corner+.082*keyShade);
   fixedPaint=true;
  }
  if(distance(swatch,vec2(1734.,282.))<.8){paint=mix(base,vec3(.39,.133,.137),.32);fixedPaint=true;}
  if(distance(swatch,vec2(3766.,810.))<.8){paint=mix(base,vec3(.207,.060,.084),.29);fixedPaint=true;}
 }
 float cheek=sakuraFalloff((h-vec2(104.,450.))/vec2(52.,24.))*front;
 float flush=sakuraFalloff((h-vec2(114.,452.))/vec2(38.,16.))*front;
 float socket=sakuraFalloff((h-vec2(94.,368.))/vec2(66.,33.))*front;
 float nose=sakuraFalloff((h-vec2(0.,449.))/vec2(15.,12.))*front;
 float jaw=sakuraFalloff((h-vec2(57.,539.))/vec2(77.,42.))*front;
 float lip=sakuraFalloff((h-vec2(0.,508.))/vec2(25.,7.7))*front;
 float edge=1.-smoothstep(.045,.835,facing);
 float occlusion=1.-smoothstep(.07,.95,visibility);
 // The original AO is baked while winking. Keep the eyelid's painted fold,
 // but remove the fixed shadow below it when the eye opens again.
 float lidArc=sakuraFalloff((h-vec2(96.,424.))/vec2(67.,37.))*front;
 occlusion*=1.-.8*lidArc;
 // A wrap term lifts the light-facing transition. A small warm reflection keeps shadowed skin translucent.
 float wrap=smoothstep(-.46,.84,ndl);
 float fall=(1.-wrap)*.73+(1.-smoothstep(-.22,.27,ndl))*.27;
 vec3 color=max(vec3(0.),mix(vec3(peak),base,1.065));
 vec3 light=mix(vec3(1.032,1.019,1.039),vec3(.868,.774,.846),fall);
 light*=mix(vec3(1.),vec3(.853,.716,.735),occlusion*.74);
 color*=mix(vec3(.985),light,.54+.46*skin);
 color+=skin*(edge*.044+occlusion*.021)*vec3(1.,.29,.21);
 color*=1.-skin*(cheek*vec3(.002,.103,.076)+flush*vec3(.003,.084,.060)
                   +nose*vec3(.006,.112,.085)+socket*vec3(.02,.103,.088)
                   +jaw*vec3(.008,.027,.011)+lip*vec3(.014,.216,.138));
 float lipShine=sakuraFalloff((p-vec2(-2.9,514.))/vec2(7.6,1.85))*front;
 float noseShine=sakuraFalloff((p-vec2(-1.2,442.))/vec2(3.7,2.25))*front;
 float gloss=pow(max(dot(n,normalize(V+L+vec3(.00001))),0.),26.);
 color+=skin*(.073*gloss*(.22+.60*cheek+nose)+.125*lipShine+.116*noseShine)*vec3(1.,.884,.778);
 color+=skin*vec3(.019,.014,.016)*sakuraFalloff((h-vec2(60.,448.))/vec2(38.,20.))*front;
 // Preserve the hand-drawn lower lash and the little catchlight geometry.
 float onEye=(1.-smoothstep(25.,35.,abs(h.y-377.)))*(1.-smoothstep(14.,32.,abs(h.x-93.)))*front;
 color=mix(color,base,onEye*(1.-skin)*.86);
 float chin=smoothstep(416.,507.,h.y)*front;
 color+=vec3(.022,.005,.001)*front*skin;
 vec3 epidermis=complexion(color,n,V,L,rest*.00060,1.,.34+.30*cheek+.64*nose+.32*lip);
 float translucency=skin*front;
 color=mix(color,epidermis,skin);
 float warmGlow=sakuraFalloff((h-vec2(68.,427.))/vec2(103.,19.))*front;
 color+=vec3(.019,.005,.002)*translucency*warmGlow*illumination;
 color*=1.-illumination*skin*vec3(.015,.038,.041)*sakuraFalloff((h-vec2(95.,469.))/vec2(50.,24.))*front;
 float lipBloom=sakuraFalloff((p-vec2(0.,514.))/vec2(24.,5.9))*front;
 color*=1.-illumination*skin*(vec3(.024,.171,.116)*lipBloom+vec3(.007,.045,.037)*nose);
 color+=illumination*vec3(.083,.064,.05)*(lipShine+.51*noseShine)*translucency;
 vec3 painted=mix(stroke(color,facing),color,.23*skin*(1.-chin));
 if(fixedPaint)painted=paint;
 if(kind>.5)painted=violetLens(base,eye,V,L,pixel);
 return painted;
}
