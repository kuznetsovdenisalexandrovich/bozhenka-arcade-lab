'use strict';
const $=q=>document.querySelector(q),field=$('canvas'),deck=$('#deck'),pads=[...document.querySelectorAll('.pad')];
const read=k=>{try{return localStorage.getItem('wolf1.'+k)}catch{return null}};
function save(k,v){try{localStorage.setItem('wolf1.'+k,v)}catch{}}
let state='menu',ac,silent=read('silent')==='true',turned=false;
function theme(t){
 const dark=t==='dark';
 document.documentElement.classList.toggle('dark',dark);
 $('#theme').setAttribute('aria-pressed',String(dark));
 $('meta[name=theme-color]').content=dark?'#1c1e20':'#b1b8b8';
}
theme(read('theme')||'light');
$('#theme').onclick=()=>{
 const next=document.documentElement.classList.contains('dark')?'light':'dark';
 save('theme',next);theme(next)
};
function fit(){
 const tg=window.Telegram?.WebApp;
 for(const side of ['top','right','bottom','left']){
  const n=(tg?.safeAreaInset?.[side]||0)+(tg?.contentSafeAreaInset?.[side]||0);
  document.documentElement.style.setProperty('--safe'+side[0].toUpperCase(),n+'px');
 }
 const {clientWidth:w,clientHeight:h}=$('#space');
 turned=h>w;
 const k=Math.min(Math.max(w,h)/1054,Math.min(w,h)/548,1.38);
 deck.style.setProperty('--angle',turned?'90deg':'0deg');
 deck.style.setProperty('--scale',k);
}
fit();
window.addEventListener('resize',fit);
window.visualViewport?.addEventListener('resize',fit);
window.addEventListener('pageshow',fit);
try{for(const e of ['safeAreaChanged','contentSafeAreaChanged','viewportChanged'])window.Telegram?.WebApp?.onEvent(e,fit)}catch{}
