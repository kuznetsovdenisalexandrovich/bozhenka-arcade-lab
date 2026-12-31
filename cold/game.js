'use strict';
let last=0,snowAt=-1e4,finger=null,backApi,previous,raf,record=Number(read('best'))||0;
let saved=restore();
function restore(){
 try{
  const o=JSON.parse(sessionStorage.getItem('cold-shift'));
  if(o&&Date.now()-o.when<86400000&&o.g.life>0&&o.g.gates.length&&o.g.level>0)return o
 }catch{}
}
function checkpoint(){
 const keep=['run','pause','ready','win'].includes(state)&&g?.life>0;
 try{
  if(!keep)sessionStorage.removeItem('cold-shift');
  else sessionStorage.setItem('cold-shift',JSON.stringify({when:Date.now(),state,g}));
 }catch{}
}
function updateBest(){
 if(g.total>record){record=g.total;save('best',record)}
}
function size(){
 const tg=window.Telegram?.WebApp;
 for(let side of ['top','bottom']){
  const pad=(tg?.safeAreaInset?.[side]||0)+(tg?.contentSafeAreaInset?.[side]||0);
  main.style.setProperty('--'+side[0].toUpperCase(),pad+'px')
 }
 paintCity();winter(performance.now());
 if(g&&state!=='menu'){sizeLane();drawLane()}
}
function back(){
 if(state==='run')pause();
 else if(state==='pause')resume();
 else if(state!=='menu')mode('menu')
}
function navigation(){
 const tg=window.Telegram?.WebApp,bb=tg?.BackButton;
 try{
  if(bb&&bb!==backApi&&tg.isVersionAtLeast?.('6.1')){
   bb.onClick(back);backApi=bb;
   for(const e of ['safeAreaChanged','contentSafeAreaChanged','viewportChanged'])tg.onEvent?.(e,size);
   size()
  }
  if(backApi){if(state==='menu')backApi.hide();else backApi.show()}
 }catch{backApi=null}
 $('#back').hidden=!!backApi||state!=='ready'
}
const deals=['«Ладно, присылайте счёт».','«Беру два. Один коту».','«Наш директор согласен. Я и есть директор».','«Счёт оплатил. Теперь вы мне перезвоните?»','«Убедили. Заверните весь склад».','«Беру! А на Северный полюс доставите?»'];
const modal=()=>['pause','win','over'].includes(state);
function mode(next){
 const was=state;
 state=next;main.dataset.mode=state;held=false;finger=null;last=0;
 const menu=state==='menu';
 $('#poster').hidden=$('#home').hidden=!menu;
 $('#touch').hidden=menu;
 $('#training').hidden=state!=='ready';
 $('#pause').hidden=state!=='run';
 $('#shade').hidden=!modal();
 $('header').inert=modal();
 if(menu){
  $('#best').textContent=record?'Рекорд по ответам  /  '+record:'Проведи сигнал через город';
  saved=null
 }
 if(state==='ready'){
  hud();report(district(g.level)+'   /   '+g.goal+' ответов',0);
  $('#training b').textContent=g.level===1?'Лови трубки между льдинами':g.level===2?'Теперь пролёты двигаются':g.level===3?'Крест вернёт одну жизнь':'Смена '+g.level+'  /  '+district(g.level)
 }
 if(modal()){
  const p=state==='pause',w=state==='win';
  $('#label').textContent='СМЕНА '+g.level+'  /  '+district(g.level).toUpperCase();
  $('#heading').textContent=p?'На удержании':w?'План выполнен':'Обрыв связи';
  $('#summary').textContent=p?'Ответили '+g.hits+' из '+g.goal+'.\nТри подряд дают защиту от льда.':w?deals[(g.level-1)%deals.length]+'\nВсего ответов за игру — '+g.total+'.':'Ответов за игру — '+g.total+'. Рекорд — '+record+'.\n'+(g.total?'«Давайте после праздников».':'Зажимай ненадолго и отпускай, чтобы пройти между льдинами.');
  $('#next').textContent=p?'Продолжить':w?'Смена '+(g.level+1):'Ещё раз';
  $('#close').hidden=!p;$('#share').hidden=p||!g.total;
  $('#share').textContent='Поделиться';
  $('#next').focus({preventScroll:true})
 }
 navigation();
 if(menuArt!==menu||was==='menu'||!cw||next==='ready')size();
 else if(!menu){sizeLane();drawLane()}
 if(next!=='run')window.ArcadeHaptics?.stop();
 syncTrack();checkpoint();schedule()
}
function run(){
 wake();mode('run');pulse('select')
}
function start(){
 newShift();trackOffset=0;mode('ready');pulse('select')
}
function finish(){
 updateBest();const win=g.life>0;
 mode(win?'win':'over');pulse(win?'win':'loss');
 if(win){fx(680,900,.16,.07,'sine');fx(1200,1480,.21,.05,'sine',.13)}
 else for(let j=0;j<3;j++)fx(410,410,.18,.05,'triangle',j*.32)
}
function pause(){
 if(state!=='run')return;
 updateBest();mode('pause')
}
function resume(){
 if(state!=='pause')return;
 run()
}
function engage(id){
 if(finger!==null||!['ready','run'].includes(state))return;
 if(state==='ready')run();
 finger=id;held=true
}
function release(id){if(finger===id){held=false;finger=null}}
$('#start').onclick=start;
main.addEventListener('pointerdown',e=>{
 if(e.target.closest('button')||e.button!==0||!['ready','run'].includes(state))return;
 engage(e.pointerId);
 try{main.setPointerCapture(e.pointerId)}catch{}
});
for(const e of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(e,ev=>release(ev.pointerId));
main.oncontextmenu=e=>e.preventDefault();
$('#pause').onclick=pause;$('#close').onclick=resume;$('#back').onclick=back;
$('#shade').onclick=e=>{if(e.target===$('#shade'))resume()};
document.body.onclick=e=>{if(e.target===document.body)resume()};
$('#homeBtn').onclick=()=>mode('menu');
$('#next').onclick=()=>{
 if(state==='pause')resume();
 else if(state==='win'){newShift(g.level+1);mode('ready')}
 else if(state==='over')start()
};
$('#share').onclick=async()=>{
 const url=new URL('./',location.href).href;
 const text='«Холодные звонки» — смена '+g.level+', ответов '+g.total+'. А сколько возьмут трубку у тебя?';
 try{
  if(navigator.share)await navigator.share({text,url});
  else{await navigator.clipboard.writeText(text+' '+url);$('#share').textContent='Ссылка скопирована'}
 }catch(e){if(e.name!=='AbortError')window.prompt('Скопируй результат',text+' '+url)}
};
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat)back();
 if(['Space','ArrowUp'].includes(e.code)&&['ready','run'].includes(state)){
  if(e.code==='Space'&&document.activeElement?.matches('button:focus-visible')&&document.activeElement.offsetWidth)return;
  e.preventDefault();if(!e.repeat)engage('key')
 }
 if(e.code==='KeyP'&&!e.repeat&&['pause','run'].includes(state))back()
});
window.addEventListener('keyup',e=>{if(['Space','ArrowUp'].includes(e.code))release('key')});
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(document.hidden)return;
 if(now-snowAt>=48&&(!reduced||snowAt<0)){winter(now);snowAt=now}
 if(state==='run'){
  let dt=last?Math.min(.075,(now-last)/1000):0;last=now;
  let points=g.total,life=g.life;
  while(dt>0&&state==='run'){let d=Math.min(dt,1/120);step(d);dt-=d}
  if(points!==g.total||life!==g.life){updateBest();checkpoint()}
  drawLane()
 }
 if(state==='run'||(!reduced&&!modal()))schedule()
}
function sleep(){
 pause();checkpoint();cancelAnimationFrame(raf);raf=0;syncTrack()
}
window.addEventListener('blur',pause);window.addEventListener('pagehide',sleep);
window.addEventListener('pageshow',()=>{navigation();size();schedule()});
document.addEventListener('visibilitychange',()=>document.hidden?sleep():schedule());
window.addEventListener('resize',size);
window.visualViewport?.addEventListener('resize',size);
if(saved){g=saved.g;hud();report('Возвращаемся на линию',1);mode(saved.state==='win'?'win':saved.state==='ready'?'ready':'pause')}
else mode('menu');
for(let t of [450,2000])setTimeout(navigation,t);
