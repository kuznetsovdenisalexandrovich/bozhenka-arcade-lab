function resize(){
 if(!field.clientWidth)return;
 const old=H;
 H=round(W*field.clientHeight/field.clientWidth);
 field.width=W*2;field.height=H*2;c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;
 if(old!==H&&typeof resizeMatch==='function')resizeMatch(old);
 buildSky()
}
async function load(){
 await Promise.all(['buddy','sky-dark','sky-light','coin'].map(async name=>{
  const img=new Image();img.src=name+'.png';await img.decode();images[name]=img;
 }));
 await document.fonts.load('20px Tiny');
 resize();new ResizeObserver(resize).observe(field);
 action.disabled=false;
 let last=performance.now();
 function frame(now){
  const dt=clamp((now-last)/1000,0,.05); last=now;
  if(state!=='pause')t+=dt;
  sky();
  if(state==='menu')cover();else match(dt);
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
load().catch(()=>{hint.textContent='Не удалось загрузить игру';action.textContent='Повторить';action.disabled=false;action.onclick=()=>location.reload()});
