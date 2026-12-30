'use strict';
const frames=[['face','星瞳特写'],['angle','侧颜'],['front','全身正面'],['side','全身侧面'],['back','全身背面'],['wink','眨眼'],['smile','笑脸'],['greeting','举牌拜年']];
const el=id=>document.getElementById(id);
const main=el('art'),large=el('large'),film=el('film'),photo=el('photo');
let current=0,timer,ignore=0;
const url=i=>'img/'+frames[i][0]+'.webp';
frames.forEach(([name,label],i)=>{
 const b=document.createElement('button'),img=new Image();
 b.dataset.i=i;b.setAttribute('aria-label',label);
 if(i>=2&&i<=4)b.className='tall';
 img.alt='';img.src=url(i);img.draggable=false;
 b.append(img);b.onclick=()=>view(i);film.append(b);
});
function view(i){
 current=(i+frames.length)%frames.length;
 const [id,label]=frames[current];
 main.src=url(current);main.alt='星见 · '+label;
 el('zoom').src=main.src;el('zoom').alt=main.alt;
 el('label').textContent=label;el('n').textContent=String(current+1).padStart(2,'0');
 Array.from(film.children).forEach((b,j)=>b.setAttribute('aria-current',String(current===j)));
 const hash=current?'#'+id:'';
 if(location.hash!==hash)history.replaceState(null,'',location.pathname+hash);
}
function fromLink(){view(Math.max(0,frames.findIndex(([name])=>location.hash==='#'+name)))}
fromLink();window.addEventListener('hashchange',fromLink);
for(const id of ['next','right'])el(id).onclick=()=>view(current+1);
for(const id of ['prev','left'])el(id).onclick=()=>view(current-1);
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();view(current+(e.key==='ArrowRight'?1:-1))}
});
function openLarge(){
 if(performance.now()<ignore)return;
 if(large.showModal)large.showModal();
 else window.open(main.src,'_blank','noopener');
}
photo.onclick=openLarge;
el('close').onclick=()=>large.close();
for(const zone of [photo,el('zoom')]){
 let x,y;
 zone.addEventListener('touchstart',e=>{if(e.touches.length===1){x=e.touches[0].clientX;y=e.touches[0].clientY}else x=null},{passive:true});
 zone.addEventListener('touchend',e=>{
  if(x===null||e.touches.length||window.visualViewport?.scale>1.01)return;
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;
  if(Math.abs(dx)>36&&Math.abs(dx)>1.4*Math.abs(dy)){ignore=performance.now()+400;view(current+(dx<0?1:-1))}
 },{passive:true});
}
function toast(text){clearTimeout(timer);el('notice').textContent=text;el('notice').hidden=false;timer=setTimeout(()=>el('notice').hidden=true,2500)}
el('share').onclick=async()=>{
 const url=location.href;
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){
  try{await navigator.share({title:'星见 Hoshimi',url});return}catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);toast('分享链接已复制')}
 catch{window.prompt('复制链接分享给朋友',url)}
};
