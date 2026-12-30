// The anchors are fixed to rest geometry, so even very fine yarn follows the arm.
float threadWave(float t){
 float band=1.-smoothstep(.19,.48,fwidth(t));
 return cos(t*6.2831853)*band;
}
float threadLine(float d,float radius){
 float aa=max(fwidth(d)*.55,.00004);
 return 1.-smoothstep(radius-aa,radius+aa,abs(d));
}
float threadPow(float q,float power){
 return pow(clamp(q,0.,1.),power);
}
vec3 wardrobe(vec3 base,vec3 n,vec3 V,vec3 L,float occ,vec4 garment){
 int part=int(garment.x+.5);
 vec3 p=garment.yzw;
 float facing=clamp(abs(dot(n,V)),0.,1.);
 vec3 N=dot(n,V)<0.?-n:n;
 vec3 h=normalize(V+L+vec3(.0001));
 float sun=dot(N,L),spec=max(dot(N,h),0.);
 float edge=threadPow(1.-facing,3.);
 float sky=clamp(.5+.5*N.y,0.,1.);
 float lift=.39*smoothstep(-.33,.23,sun)+.35*smoothstep(.06,.24,sun)+.26*smoothstep(.26,.92,sun);
 float lightAO=mix(.55,1.,smoothstep(.08,.90,occ));
 float dye=max(max(base.r,base.g),base.b);
 float detail=smoothstep(.046,.31,dye);
 float bright=dot(base,vec3(.28,.58,.14));
 vec3 shade=mix(vec3(.715,.624,.716),vec3(1.046,1.016,.996),lift);
 shade+=vec3(.024,.015,.022)*(1.-sky);
 vec3 occlusion=mix(vec3(.69,.49,.52),vec3(1.),smoothstep(.08,.88,occ));
 vec3 lit=base*shade*occlusion*1.065;
 vec3 glaze=vec3(0.);
 vec3 pearl=vec3(1.,.923,.862);
 vec3 blue=vec3(.831,.871,1.);
 float outerLight=edge*(.55+.45*sky);
 float bodyGloss=threadPow(spec,28.);
 float sparkle=threadPow(spec,145.);
 // Soft warm shading at thin skin, with a modest flush above joints.
 bool isSkin=part==13||part==14;
 vec3 skinResult=base;
 if(isSkin){
  float hand=1.-step(13.5,garment.x);
  float knee=exp(-pow(abs(p.z-.535)/.049,2.));
  float finger=smoothstep(.625,.735,abs(p.x));
  float blush=mix(knee,smoothstep(.61,.672,abs(p.x))*.4+finger*.52,hand);
  float wrap=smoothstep(-.68,.79,sun);
  float wrist=hand*(1.-smoothstep(.592,.627,abs(p.x)));
  vec3 corrected=mix(base,vec3(.982,.782,.69),.88*wrist*smoothstep(.33,.69,bright));
  // Keep the painted knuckle creases, but soften high-contrast compression marks.
  float pad=hand*illumination*smoothstep(.25,.75,bright);
  corrected=mix(corrected,vec3(.992,.789,.715),.31*pad);
  vec3 skin=corrected*1.035*mix(vec3(.93,.802,.825),vec3(1.02,1.006,.996),wrap);
  skin*=mix(vec3(.796,.583,.586),vec3(1.),smoothstep(.025,.79,occ));
  skin*=vec3(1.,1.-blush*.096,1.-blush*.077);
  skin+=detail*lightAO*(vec3(.116,.048,.044)*outerLight+.048*pearl*threadPow(spec,21.));
  skin=complexion(skin,N,V,L,p,.79,.46);
  vec3 knuckle=vec3(.023,.008,.003)*pad*(1.-smoothstep(-.48,.18,sun));
  skin+=knuckle+pad*vec3(.031,.022,.018)*threadPow(spec,47.)*(1.-keyShade);
  skinResult=mix(skin,stroke(skin,facing),.58-.19*pad);
 }
 if(part==2||part==3||part==6){
  // Make yarn run down the sock or around the sleeve in the rest pose.
  float sleeve=smoothstep(.178,.264,abs(p.x));
  float transverse=mix(p.x,p.z-1.312,sleeve);
  float lengthwise=mix(p.z,abs(p.x),sleeve);
  if(part==3){
   transverse=atan(p.z-1.312,p.y-.027)*.041;
   lengthwise=abs(p.x);
  }else if(part==6){
   transverse=atan(abs(p.x)-.091,-p.y+.037)*.052;
   lengthwise=p.z;
  }
  float course=lengthwise/.0043;
  float wale=transverse/.0048;
  float warp=threadWave(wale),weft=threadWave(course);
  float loops=warp*(.74+.26*weft);
  float grain=weft*(.8-.2*warp);
  float ribs=threadWave(transverse/(part==6?.01167:.010296));
  float cuff=part==3?1.:part==6?.68:1.-smoothstep(.989,1.031,p.z);
  lit*=1.+loops*.034+grain*.019+ribs*.049*cuff;
  glaze+=pearl*threadPow(spec,10.)*.021;
  glaze+=blue*outerLight*.089;
 }else if(part==1||part==5||part==15){
  // A loosely twilled skirt and tonal embroidery that follows its undulating hem.
  float slant=(p.x+p.y*.73+p.z*.91)/.0038;
  lit*=1.+threadWave(slant)*.023;
  if(part==5){
   float a=atan(p.x,-p.y);
   float cell=34.*a/6.2831853;
   float dx=fract(cell+.5)-.5;
   float shell=.5+.5*cos(6.2831853*dx);
   float scallop=.041-.012*shell;
   float drop=p.z-scallop;
   float aa=max(fwidth(cell),fwidth(p.z)*18.);
   float live=1.-smoothstep(.07,.27,aa);
   float mainLine=threadLine(drop,.00089);
   float piping=threadLine(drop-.0043,.00048);
   float seed=1.-smoothstep(.024,.064,length(vec2(dx,(drop-.011)*17.)));
   float stitches=live*(.48*mainLine+.26*piping+.52*seed)*smoothstep(.13,.4,bright);
   vec3 silk=vec3(1.,.89,.83)*shade*occlusion;
   lit=mix(lit,silk,stitches);
   float lace=smoothstep(.50,.82,bright)*(1.-smoothstep(.025,.092,p.z));
   glaze+=pearl*.080*lace;
  }
  glaze+=pearl*(.02+.028*bodyGloss)*threadPow(spec,11.);
  glaze+=blue*.047*outerLight;
 }else if(part==4){
  // The narrow ridge travels over the satin when the view changes.
  float ridge=threadPow(spec,49.);
  float sheen=smoothstep(.30,.90,spec)*.06+ridge*.123;
  lit*=vec3(1.028,.992,.998);
  glaze+=mix(base,pearl,.57)*(sheen+.088*outerLight);
 }else if(part==7||part==8){
  float sole=part==7?1.-smoothstep(.009,.026,p.z):0.;
  float gloss=part==7?.89:1.;
  float pebble=threadWave((p.x*.72+p.z+p.y*.47)*440.)*threadWave((p.x-p.z*.69+p.y)*411.);
  lit*=1.+pebble*.031;
  glaze+=(pearl*(.137*threadPow(spec,37.)+.081*sparkle)+blue*(.048*edge+.017*sky))*(1.-.86*sole)*gloss;
 }else if(part==9||part==10){
  // Reflections of a broad overhead card and a narrow warm strip.
  vec3 refl=reflect(-V,N);
  float horizon=smoothstep(-.11,.16,refl.y);
  float strip=threadPow(1.-abs(dot(refl,vec3(.36,.89,.28))-.23),11.);
  vec3 metal=part==10?vec3(1.,.739,.335):vec3(.873,.888,.922);
  lit=base*occlusion*(.728+.39*horizon+.12*lift);
  glaze+=metal*(.176*edge+.35*strip+.064*horizon);
  glaze+=pearl*(.32*bodyGloss+.55*sparkle);
 }else if(part==11){
  glaze+=pearl*(.078*bodyGloss+.24*sparkle+.061*edge);
 }else if(part==12){
  glaze+=pearl*(.096*outerLight+.029*sky);
 }
 lit+=glaze*detail*lightAO;
 return isSkin?skinResult:mix(lit,stroke(lit,facing),.81);
}
