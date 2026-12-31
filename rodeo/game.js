'use strict';
let g,oldState,raf,stamp=0,painted=-500,flash=0,backApi;
let dialPress=null,steering=null,repeatIn=0,keys=new Set(),record=Number(read('record'))||0;
const moods=['Спокойный','Скептик','Торопыга','Секретарь','Закупщик','Директор','Невозмутимый','Собственник','Финансист','Самый занятой'];
const results=['Занято','Не отвечает','Вне доступа','Перезвоните','Сброс','Автоответчик','Длинные гудки','Номер изменён','Нет сигнала','Абонент спит'];
const strikes=['«Мне некогда!»','«Где взяли номер?»','«Дорого!»','«На почту!»','«Я на встрече!»','«У нас уже есть!»','«Я подумаю!»','«После праздников!»'];
const deal=n=>n%10===1&&n!==11?'встреча':n%10>=2&&n%10<=4&&!(n>=12&&n<=14)?'встречи':'встреч';
const pauseable=()=>['dial','hello','ride','mount','win','fall','miss'].includes(state);
const modal=()=>state==='end'||state==='pause';
function saveRun(){
 try{
  if(!g||state==='menu')sessionStorage.removeItem('rodeo-v1');
  else sessionStorage.setItem('rodeo-v1',JSON.stringify({g,mode:state==='pause'?oldState:state,date:Date.now()}))
 }catch{}
}
function restore(){
 try{
  const v=JSON.parse(sessionStorage.getItem('rodeo-v1'));
  if(v?.g?.schedule?.length===10&&Date.now()-v.date<86400000&&v.g.tried<=300)return v
 }catch{}
}
function startDay(day=1){
 const schedule=Array.from({length:10},(_,i)=>i===0?6+Math.floor(Math.random()*4):i===9?300:30*i+5+Math.floor(Math.random()*18));
 g={day,schedule,tried:0,answers:0,wins:0,misses:0,elapsed:0,fx:0,pos:.5,target:.5,life:1,span:.38,secs:8};
 wake();mode('dial');pulse('select')
}
function unset(){
 keys.clear();dialPress=null;steering=null;repeatIn=0;
}
function score(){
 $('#dialed').textContent=g.tried+'/300';
 $('#picked').textContent=g.answers;
 $('#deals').textContent=g.wins
}
function size(){
 const tg=window.Telegram?.WebApp;
 for(let side of ['top','bottom','left','right']){
  const pad=(tg?.safeAreaInset?.[side]||0)+(tg?.contentSafeAreaInset?.[side]||0);
  main.style.setProperty('--'+side[0].toUpperCase(),pad+'px')
 }
 stage();paint(performance.now())
}
function navigation(){
 const tg=window.Telegram?.WebApp,bb=tg?.BackButton;
 try{
  if(bb&&bb!==backApi&&tg.isVersionAtLeast?.('6.1')){
   bb.onClick(back);backApi=bb;
   for(const e of ['safeAreaChanged','contentSafeAreaChanged','viewportChanged'])tg.onEvent?.(e,size)
  }
  if(backApi){if(state==='menu')backApi.hide();else backApi.show()}
 }catch{backApi=null}
}
function headline(upper,title){
 $('#sign').textContent=upper;$('#line').textContent=title
}
function mode(next){
 state=next;
 if(next!=='hello')unset();
 if(next!=='ride')window.ArcadeHaptics?.danger(0);
 stamp=0;main.dataset.mode=next;
 const menu=state==='menu',ice=['dial','hello','miss'].includes(next);
 const ride=['ride','mount'].includes(next);
 if(!modal()){
  main.classList.toggle('frost',ice);
  main.classList.toggle('saddle',ride);
  $('#poster').hidden=$('#home').hidden=!menu;
  $('#readout').hidden=$('#score').hidden=menu;
  $('#calls').hidden=!ice;$('#ride').hidden=!ride;
  $('#pause').hidden=menu;
  if(!menu)score()
 }
 $('#shade').hidden=!modal();
 for(const el of main.children)if(el.id!=='shade')el.inert=modal();
 if(menu){
  $('#best').textContent=record?'Рекорд за смену — '+record+' '+deal(record):'300 номеров за смену'
 }else if(ice){
  const alert=next==='hello',miss=next==='miss';
  headline(alert?'Клиент на линии':miss?'Связь прервана':'Смена '+g.day+'  /  Холодная база',
    alert?'Алло!':miss?'Ты сбросил звонок':g.tried?'Следующий номер':'300 попыток');
  $('#hint').textContent=alert?'Клиент ответил!':miss?'Дай клиенту договорить.':'Жми или держи для набора.\nНа «Алло!» отпусти палец.';
  $('#dial span').textContent=alert?(dialPress!==null?'Отпусти!':'Не нажимай!'):miss?'Звонок сброшен':'Звонить'
 }else if(ride){
  headline('Клиент '+g.answers+'  /  '+moods[g.answers-1],next==='mount'?(g.elapsed?'Вернись в седло':'Удержись '+g.secs+' сек.'):'Держись!');
  $('#guide').textContent=next==='mount'?'Веди за зелёной зоной':'Держись в зелёной зоне';
  gauge()
 }else if(next==='win'||next==='fall'){
  headline(next==='win'?'«Хорошо, до встречи!»':'«Я вам перезвоню…»',next==='win'?'Встреча назначена!':'Клиент сорвался')
 }else if(modal()){
  const end=state==='end';
  $('#heading').textContent=end?'База обзвонена':'На удержании';
  $('#label').textContent='СМЕНА '+g.day;
  $('#summary').textContent='Звонки '+g.tried+' из 300 · Ответы '+g.answers+'\nВстречи '+g.wins+' · Сбросы '+g.misses+(end?'\nРекорд за смену — '+record:'');
  $('#next').textContent=end?'Новая смена':'Продолжить';
  $('#share').hidden=!end;
  $('#share').textContent='Поделиться';
  $('#homeBtn').hidden=end;
  $('#next').focus({preventScroll:true})
 }
 navigation();size();syncMusic();saveRun();schedule()
}
function pause(){
 if(!pauseable())return;
 oldState=state;mode('pause');window.ArcadeHaptics?.stop()
}
function resume(){
 if(state!=='pause')return;
 wake();mode(oldState==='ride'?'mount':oldState)
}
function back(){
 if(state==='pause')resume();
 else if(state==='end')mode('menu');
 else pause()
}
function call(){
 if(state!=='dial'||g.tried>=300)return;
 g.tried++;score();
 if(g.tried===g.schedule[g.answers]){
  g.answers++;g.fx=0;mode('hello');
  pulse('alarm');
  for(const d of [0,.19])for(const f of [440,480])fx(f,f,.14,.08,'sine',d);
  return
 }
 $('#line').textContent=results[(g.tried*7+Math.floor(g.tried/3))%results.length];
 fx(460+g.tried%6*62,400,.07,.032,'sine');
 if(g.tried%3===1)pulse('hit');
 if(g.tried%10===0)saveRun()
}
function dial(id){
 if(dialPress!==null)return;
 if(state==='hello'){
  if(g.fx>.17)loseCall();
  return
 }
 if(state!=='dial')return;
 dialPress=id;repeatIn=.26;call();
 if(state==='dial')$('#dial span').textContent='Набор…'
}
function release(id){
 if(dialPress===id){
  dialPress=null;
  if(state==='hello')$('#dial span').textContent='Не нажимай!';
  if(state==='dial'){$('#dial span').textContent='Звонить';saveRun()}
 }
 if(steering===id)steering=null
}
function loseCall(){
 if(state!=='hello')return;
 g.misses++;g.fx=0;mode('miss');pulse('hurt');fx(260,90,.46,.085,'triangle')
}
function enterArena(){
 g.elapsed=0;g.pos=g.target=.5;g.life=1;g.fx=0;
 const n=g.answers-1+Math.min(3,g.day-1)*.55;
 g.secs=8+Math.min(5,Math.floor(n/2));
 g.span=.348-Math.min(.126,n*.014);
 g.rate=.6+Math.min(.62,n*.065);
 g.from=.5;g.to=Math.random()<.5?.24:.76;g.beat=0;g.duration=1/g.rate;g.wave=0;
 g.anger=0;flash=.72;
 mode('mount');pulse('boss');fx(220,990,.26,.04,'triangle')
}
function grab(id,x){
 if(steering!==null||!['mount','ride'].includes(state))return;
 if(state==='mount'){wake();mode('ride');pulse('select')}
 steering=id;
 if(x!==undefined)steer(x)
}
function steer(x){
 const r=$('#rail').getBoundingClientRect();
 g.pos=clamp((x-r.left)/r.width,0,1)
}
function gauge(){
 $('#pin').style.left=g.pos*100+'%';
 $('#zone').style.left=g.target*100+'%';
 $('#zone').style.width=g.span*100+'%';
 $('#pad').setAttribute('aria-valuenow',String(round(g.pos*100)));
 $('#grip').value=g.life;
 $('#grip').style.setProperty('--fill',g.life<.35?'#ff5368':g.life<.65?'#ffcf33':'#46ffcf');
 $('#time').textContent=Math.max(0,g.secs-g.elapsed).toFixed(1).replace('.',',')+' с'
}
function play(dt){
 if(state==='dial'){
  if(dialPress!==null&&(repeatIn-=dt)<=0){repeatIn+=.118;call()}
 }else if(state==='hello'){
  g.fx+=dt;
  const windowSec=Math.max(.56,1.05-.05*(g.answers-1));
  if(g.fx>=windowSec){
   if(dialPress!==null)loseCall();
   else enterArena()
  }
 }else if(state==='ride'){
  g.elapsed+=dt;g.beat+=dt;
  if(g.beat>=g.duration){
   g.wave++;g.beat-=g.duration;g.from=g.to;
   const hit=g.wave%3===2;
   const edge=g.span*.5+.017;
   const range=hit?.5-edge:Math.min(.5-edge,.244+Math.random()*.09);
   g.to=.5+(g.from>.5?-range:range);
   g.duration=(hit?.77:1+Math.random()*.25)/g.rate;
   if(hit){
    $('#line').textContent=strikes[(g.answers+g.wave)%strikes.length];
    g.anger=.8;pulse('break');fx(160,70,.15,.058,'triangle')
   }else if(g.anger<=0)$('#line').textContent=g.life<.45?'Не отпускай!':'Держись!'
  }
  g.anger=Math.max(0,g.anger-dt);
  const a=g.beat/g.duration;
  g.target=g.from+(g.to-g.from)*(.5-.5*cos(PI*a));
  if(keys.size)g.pos=clamp(g.pos+dt*1.04*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))),0,1);
  const outside=abs(g.pos-g.target)>g.span*.5;
  g.life=clamp(g.life+dt*(outside?-.57:.22),0,1);
  window.ArcadeHaptics?.danger(outside?1-g.life:.0);
  gauge();
  if(g.life<=0||g.elapsed>=g.secs){
   const ok=g.life>0;
   if(ok){g.wins++;record=Math.max(g.wins,record);save('record',record)}
   g.fx=0;mode(ok?'win':'fall');pulse(ok?'win':'loss');
   if(ok){flash=.32;fx(540,720,.16,.08,'triangle');fx(980,1320,.31,.06,'triangle',.13)}
   else fx(450,48,.48,.06,'triangle')
  }
 }else if(['win','fall','miss'].includes(state)){
  g.fx+=dt;
  if(g.fx>=1.92)mode(g.tried>=300?'end':'dial')
 }
}
$('#start').onclick=()=>startDay();
$('#next').onclick=()=>state==='end'?startDay(g.day+1):resume();
$('#pause').onclick=pause;$('#close').onclick=back;
$('#homeBtn').onclick=()=>mode('menu');
document.body.onclick=e=>{if(modal()&&(e.target===document.body||e.target===$('#shade')))back()};
$('#share').onclick=async()=>{
 const url=new URL('./',location.href).href,text='«Холодное родео» — '+g.wins+' '+deal(g.wins)+' за 300 звонков. Удержишься дольше?';
 try{
  if(navigator.share)await navigator.share({text,url});
  else{await navigator.clipboard.writeText(text+' '+url);$('#share').textContent='Скопировано'}
 }catch(e){if(e.name!=='AbortError')window.prompt('Скопируй результат',text+' '+url)}
};
main.oncontextmenu=e=>e.preventDefault();
main.addEventListener('pointerdown',e=>{
 if(e.button!==0||modal())return;
 const d=e.target.closest('#dial');
 if(!d&&!e.target.closest('#ride')&&!(state==='ride'&&!e.target.closest('button')))return;
 if(d)dial(e.pointerId);else grab(e.pointerId,e.clientX);
 try{e.target.setPointerCapture(e.pointerId)}catch{}
});
main.addEventListener('pointermove',e=>{if(steering===e.pointerId)steer(e.clientX)});
for(const e of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(e,ev=>release(ev.pointerId));
$('#dial').onclick=e=>{if(e.detail===0&&state==='dial'&&dialPress===null)call()};
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat)back();
 if(e.code==='Space'&&['dial','hello'].includes(state)&&!e.target.matches('header button')){
  e.preventDefault();if(!e.repeat)dial('key')
 }
 if(['ArrowRight','ArrowLeft'].includes(e.code)&&['mount','ride'].includes(state)){
  e.preventDefault();if(state==='mount')grab('keyboard');keys.add(e.code)
 }
});
window.addEventListener('keyup',e=>{
 if(e.code==='Space')release('key');
 keys.delete(e.code);if(!keys.size)release('keyboard')
});
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;if(document.hidden)return;
 const dt=stamp?clamp((now-stamp)*.001,0,.06):0;stamp=now;
 if(!modal()){
  play(dt);flash=Math.max(0,flash-dt*3.4);
  if(now-painted>(state==='ride'?12:30)){paint(now);painted=now}
  schedule()
 }
}
function sleep(){pause();saveRun();cancelAnimationFrame(raf);raf=0;syncMusic()}
window.addEventListener('blur',pause);window.addEventListener('pagehide',sleep);
window.addEventListener('pageshow',()=>{navigation();size();schedule()});
document.addEventListener('visibilitychange',()=>document.hidden?sleep():schedule());
window.addEventListener('resize',size);window.visualViewport?.addEventListener('resize',size);
const restored=restore();
if(restored){
 g=restored.g;
 mode(restored.mode);
 if(state!=='end')pause()
}else mode('menu');
document.fonts.ready.then(size);
for(const delay of [500,2200])setTimeout(()=>{navigation();size()},delay);
