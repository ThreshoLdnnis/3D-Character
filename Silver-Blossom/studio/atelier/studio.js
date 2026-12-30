const jawRing=new Set(__SEAM_IDS__);
// Average incident normals before distributing them to vertices split by UV islands.
function normalsForExpression(head){
 const {g,p,pupil,initial,changed}=head;
 const pos=p.array,idx=g.index.array,normal=g.getAttribute('normal').data;
 changed.fill(0);
 for(let i=0;i<idx.length;i+=3){
  let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
  const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2];
  const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],w=pos[c+2]-pos[a+2];
  const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;
  for(let j=i;j<i+3;j++){
   const k=pupil[idx[j]]*3;
   changed[k]+=X;changed[k+1]+=Y;changed[k+2]+=Z;
  }
 }
 for(let i=0;i<pupil.length;i++){
  if(jawRing.has(pupil[i]))continue;
  let j=pupil[i]*3,k=10*i+3;
  let x=changed[j],y=changed[j+1],z=changed[j+2];
  const len=Math.hypot(x,y,z);
  if(len<1.e-12)continue;
  const a=initial[k],b=initial[k+1],c=initial[k+2];
  const f=(x*a+y*b+z*c)/len>.49?.61:.17;
  normal.array[k]=a*(1-f)+x/len*f;
  normal.array[k+1]=b*(1-f)+y/len*f;
  normal.array[k+2]=c*(1-f)+z/len*f;
 }
 normal.needsUpdate=true;
}
