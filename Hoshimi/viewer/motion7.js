// Athletic set: leg raises, long stride, arm sweep and side extension.
export function athletic(set,pose,t){
 const phase=t*(2*Math.PI/3), h=.5-.5*Math.cos(phase), c=Math.sin(phase), walk=pose===11;
 const side=pose===13, reach=pose===12, lead=pose===10?-1:1;
 set('chest',walk?-.05:(side?-.035:-.092)*h,walk?.123*c:reach?.085*c:-lead*.095*h,(side?.123:0)*h);
 for(const s of [-1,1]){
  const b=s>0?'left':'right', moving=s===lead;
  let up=0, knee=0, out=.012*s, arm=-1.045, front=-.03*s, elbow=-.17*s, fold=0;
  if(walk){
   up=s*.75*c-.145;knee=.83*Math.max(0,Math.cos(phase)*s);
   arm=-.91+.15*c*c;front=.49*c;elbow=-s*(.17+.21*Math.max(0,-c*s));
  }else if(reach){
   arm+=1.79*h;front=-s*(.04+.17*h);elbow=-s*(.16+.16*h);fold=.22*h;
  }else if(side){
   arm+=.84*h;front=-s*(.02+.12*h);elbow=-s*(.18+.23*h);
   if(moving){out+=s*1.01*h;up=-.14*h;knee=.34*h}
  }else{
   arm+=.53*h;front=s*(moving?.14:-.41)*h;elbow=-s*(.17+.23*h);
   if(moving){up=-1.73*h;knee=.28*h+.72*Math.sin(h*Math.PI);out+=.025*s*h}
  }
  set(b+'UpperArm',0,front,s*arm);set(b+'LowerArm',0,elbow,s*fold);
  set(b+'UpperLeg',up,0,out);set(b+'LowerLeg',knee);
 }
}
