'use strict';
let last=0,snowAt=-1e4,finger=null,backApi,previous,raf,record=Number(read('best'))||0,topMeetings=Number(read('meetings'))||0;
let saved=restore();
function restore(){
 try{
  const o=JSON.parse(sessionStorage.getItem('cold-shift'));
  if(o&&o.g?.pool&&Date.now()-o.when<86400000&&o.g.life>0&&o.g.gates.length&&o.g.level>0)return o
 }catch{}
}
function checkpoint(){
 const keep=['run','pause','ready','win','call'].includes(state)&&g?.life>0;
 try{
  if(!keep)sessionStorage.removeItem('cold-shift');
  else sessionStorage.setItem('cold-shift',JSON.stringify({when:Date.now(),state,g}));
 }catch{}
}
function updateBest(){
 if(g.booked>topMeetings){topMeetings=g.booked;save('meetings',topMeetings)}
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
 if(state==='call')mode('pause');
 else if(state==='run')pause();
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
const modal=()=>['pause','win','over','call'].includes(state);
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
  $('#best').textContent=topMeetings?'Рекорд по встречам  /  '+topMeetings:'Продай уборку снега';
  saved=null
 }
 if(state==='ready'){
  hud();report('Смена '+g.level+'   /   Обзвони '+g.goal+' '+([2,3,4].includes(g.goal%10)?'номера':'номеров'),0);
  $('#training b').textContent='Лови трубки и назначай встречи';
  $('#training span').innerHTML='Предложи уборку снега.<br>Зажми — вверх, отпусти — вниз.'
 }
 $('#answerA').hidden=$('#answerB').hidden=true;
 $('#next').hidden=$('#homeBtn').hidden=false;
 if(state==='call')callScreen();
 else if(modal()){
  $('#close').setAttribute('aria-label','Закрыть');
  const p=state==='pause',w=state==='win';
  $('#label').textContent='СМЕНА '+g.level+'  /  '+district(g.level).toUpperCase();
  $('#heading').textContent=p?'На удержании':w?'Смена окончена':'Связь оборвалась';
  const tally='Звонки '+g.dialed+' из '+g.goal+' · Ответили '+g.hits+'\nВстречи за смену — '+g.meetings;
  const left=g.goal-g.dialed;
  const status=p?(g.call?'Разговор на паузе.':'До конца смены '+left+' '+(left%10===1&&left!==11?'звонок':[2,3,4].includes(left%10)&&!(left>=12&&left<=14)?'звонка':'звонков')+'.'):w?'База обзвонена полностью.':'Удар об лёд. Жизни кончились.';
  $('#summary').textContent=status+'\n'+tally+(p||g.level===1?'':'\nВсего встреч за игру — '+g.booked);
  $('#next').textContent=p?'Продолжить':w?'Новая база · Смена '+(g.level+1):'Ещё раз';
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
 if(g.call){mode('call');return}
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
$('#pause').onclick=pause;$('#close').onclick=back;$('#back').onclick=back;
$('#shade').onclick=e=>{if(e.target===$('#shade')&&['call','pause'].includes(state))back()};
document.body.onclick=e=>{if(e.target===document.body&&['call','pause'].includes(state))back()};
$('#homeBtn').onclick=()=>mode('menu');
$('#next').onclick=()=>{
 if(state==='call')continueCall();
 else if(state==='pause')resume();
 else if(state==='win'){newShift(g.level+1);mode('ready')}
 else if(state==='over')start()
};
$('#share').onclick=async()=>{
 const url=new URL('./',location.href).href;
 const text='«Холодные звонки» — смена '+g.level+', ответов '+g.total+', встреч '+g.booked+'. Сколько встреч назначишь ты?';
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
  let points=g.dialed,life=g.life;
  while(dt>0&&state==='run'){let d=Math.min(dt,1/120);step(d);dt-=d}
  if(points!==g.dialed||life!==g.life){updateBest();checkpoint()}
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
if(saved){g=saved.g;hud();report('Возвращаемся на линию',1);mode(saved.state==='call'?'call':saved.state==='win'?'win':saved.state==='ready'?'ready':'pause')}
else mode('menu');
for(let t of [450,2000])setTimeout(navigation,t);
