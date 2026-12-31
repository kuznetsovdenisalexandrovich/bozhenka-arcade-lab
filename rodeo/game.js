'use strict';
let g,oldState,raf,stamp=0,painted=-500,flash=0,backApi;
let swipe=null,steering=null,keys=new Set(),record=Number(read('record'))||0;
const moods=['Спокойный','Скептик','Торопыга','Секретарь','Закупщик','Директор','Невозмутимый','Собственник','Финансист','Самый занятой'];
const strikes=['«Мне некогда!»','«Где взяли номер?»','«Дорого!»','«На почту!»','«Я на встрече!»','«У нас уже есть!»','«Я подумаю!»','«После праздников!»'];
const deal=n=>n%10===1&&n!==11?'встреча':n%10>=2&&n%10<=4&&!(n>=12&&n<=14)?'встречи':'встреч';
const pauseable=()=>['dial','hello','ride','mount','win','fall','miss'].includes(state);
const modal=()=>state==='end'||state==='pause';
function saveRun(){
 try{
  if(!g||state==='menu')sessionStorage.removeItem('rodeo-v2');
  else sessionStorage.setItem('rodeo-v2',JSON.stringify({g,mode:state==='pause'?oldState:state,date:Date.now()}))
 }catch{}
}
function restore(){
 try{
  const v=JSON.parse(sessionStorage.getItem('rodeo-v2'));
  if(v?.g?.schedule?.length===10&&Date.now()-v.date<86400000&&v.g.tried<=300)return v
 }catch{}
}
function startDay(day=1){
 const schedule=Array.from({length:10},(_,i)=>3*(i===0?3+Math.floor(Math.random()*2):i===9?100:i*10+2+Math.floor(Math.random()*7)));
 g={day,schedule,combo:0,shield:false,tried:0,answers:0,wins:0,misses:0,elapsed:0,fx:0,pos:.5,target:.5,life:1,span:.38,secs:8};
 wake();nextSet();pulse('select')
}
function unset(){
 keys.clear();cancelSwipe();steering=null;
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
 unset();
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
  drawPorts()
 }else if(ride){
  headline('Клиент '+g.answers+'  /  '+moods[g.answers-1],next==='mount'?(g.elapsed?'Вернись в седло':'Удержись '+g.secs+' сек.'):'Держись!');
  $('#guide').textContent=g.shield?'Веди за зелёным · Страховка':next==='mount'?'Веди за зелёной зоной':'Держись в зелёной зоне';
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
const ports=[...document.querySelectorAll('.port')];
const voices=['«Алло!»','«Слушаю»','«Да?»','«Кто?»','«Да-да?»','«Это я»','«Привет!»'];
const tones=['Занято','Гудки','Сброс','Нет сети','Факс','Отбой','Нет связи','Вне сети'];
const sample=arr=>arr[Math.floor(Math.random()*arr.length)];
function nextSet(){
 if(g.tried>=300){mode('end');return}
 g.tried+=3;g.fx=0;
 const talk=g.tried===g.schedule[g.answers];
 g.port=talk?Math.floor(Math.random()*3):-1;
 if(talk)g.answers++;
 let pool=tones.slice();
 g.cues=ports.map((p,i)=>i===g.port?sample(voices):pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 g.limit=talk?Math.max(1.48,2.52-.122*g.answers):1.66;
 g.hold=g.tried===3;
 g.caption='';
 if(state==='dial'&&!talk){
  unset();score();drawPorts();saveRun()
 }else mode(talk?'hello':'dial');
 if(talk){
  pulse('alarm');
  for(const d of [0,.19])for(const f of [440,480])fx(f,f,.14,.064,'sine',d)
 }else fx(385,319,.12,.028,'triangle')
}
function drawPorts(){
 const fail=state==='miss',first=g.hold;
 headline('Смена '+g.day+'  /  Автодозвон',fail?g.caption:first?'Все молчат':g.port>=0?'Кто ответил?':g.shield?'Есть страховка':g.combo?'Серия '+g.combo+' из 3':'Лови голос');
 $('#hint').textContent=fail?'Следом ещё три номера':first?'Смахни любую линию вниз':g.port>=0?'Смахни голос вверх':'Голос — вверх, тишина — вниз';
 $('#subhint').textContent=first?'Так пропускают пустые звонки':fail?g.port<0?'Здесь никто не ответил':'Ответили на линии '+(g.port+1):g.shield?'Один рывок простится':'Три верных сброса дают страховку';
 ports.forEach((p,i)=>{
  p.querySelector('b').textContent=g.cues[i];
  p.classList.toggle('picked',fail&&i===g.port);
  p.style.removeProperty('transform');
  p.setAttribute('aria-label','Линия '+(i+1)+'. '+g.cues[i])
 });
 updateClock()
}
function updateClock(){
 $('#fuse').style.transform='scaleX('+(g.hold?1:clamp(1-g.fx/g.limit,0,1))+')'
}
function reject(reason){
 if(g.port>=0)g.misses++;
 g.combo=0;g.fx=0;g.caption=reason;
 mode('miss');pulse('hurt');fx(260,90,.33,.06,'triangle')
}
function pick(index,up){
 if(!['dial','hello'].includes(state))return;
 if(up&&index===g.port&&g.port>=0){enterArena();return}
 if(g.port>=0){reject(up?'Не та линия':'Клиент сброшен');return}
 if(up){reject('Никто не ответил');return}
 if(!g.shield&&++g.combo===3){g.shield=true;g.combo=0;pulse('bonus');fx(680,1220,.18,.06,'sine')}
 else pulse('select');
 nextSet()
}
function cancelSwipe(){
 if(swipe)ports[swipe.index].style.removeProperty('transform');
 swipe=null
}
function release(id){
 if(swipe?.id===id)cancelSwipe();
 if(steering===id)steering=null
}
function swipeMove(e){
 if(!swipe||swipe.id!==e.pointerId)return;
 const dy=e.clientY-swipe.y,dx=e.clientX-swipe.x;
 const p=ports[swipe.index];
 p.style.transform='translateY('+clamp(dy*.38,-24,14)+'px)';
 if(abs(dy)>=24&&abs(dy)>abs(dx)*.8){
  const n=swipe.index;
  cancelSwipe();pick(n,dy<0)
 }
}
for(const [i,p] of ports.entries()){
 p.addEventListener('pointerdown',e=>{
  if(e.button!==0||swipe||!['dial','hello'].includes(state))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,index:i};
  p.setPointerCapture(e.pointerId)
 });
 p.addEventListener('pointermove',swipeMove);
 p.addEventListener('pointerup',e=>{
  if(swipe?.id!==e.pointerId)return;
  swipeMove(e);
  if(swipe)$('#hint').textContent=g.port>=0?'Проведи вверх по ответу':'Проведи по линии вниз';
 });
 p.addEventListener('keydown',e=>{
  if(e.repeat){e.preventDefault();return}
  if(!['ArrowUp','ArrowDown'].includes(e.code))return;
  e.preventDefault();e.stopPropagation();pick(i,e.code==='ArrowUp')
 });
 p.onclick=e=>{if(e.detail===0&&e.isTrusted)pick(i,true)}
}
// Each move begins exactly where the previous one ended. Short feints can
// reverse mid-stride; full traversals get more time than a small sidestep.
function move(){
 g.wave++;
 const first=g.wave===1;
 const r=Math.random();
 const hard=!first&&g.pattern!=='rush'&&r<.28;
 const trick=!first&&!hard&&r<.58;
 const side=g.target<.49?1:g.target>.51?-1:Math.random()<.5?1:-1;
 const max=.49-g.span*.5;
 g.from=g.target;
 const goal=.5+side*(max-.07*Math.random());
 g.pattern=first?'leap':hard?'rush':trick?'fake':r<.77?'stutter':'leap';
 g.to=goal;
 if(trick&&abs(g.from-.5)>.15){
  g.to=clamp(g.from+side*(.015+.05*Math.random()),.5-max,.5+max);
 }
 g.bend=side*(.21+.135*Math.random());
 g.delay=first?.18:.04+Math.random()*(hard?.18:.32);
 g.duration=g.delay+(hard?.62+Math.random()*.17:trick?.72+Math.random()*.29:.90+Math.random()*.55)/g.rate;
 g.kick=hard?1:trick?.74:.43;
 if(hard||trick){
  $('#line').textContent=sample(strikes);
  pulse(hard?'break':'land');fx(hard?185:135,65,.14,.05,'triangle')
 }else $('#line').textContent=g.life<.45?'Держись!':'Не слетай!'
}
function buck(dt){
 g.beat+=dt;
 if(g.beat>=g.duration){g.beat-=g.duration;move()}
 const t=clamp((g.beat-g.delay)/(g.duration-g.delay),0,1);
 let u=t;
 if(g.pattern==='stutter')u=t+sin(2*PI*t)*.137;
 if(g.pattern==='rush')u=t*t*(2-t);
 let pos=g.from+(g.to-g.from)*(.5-.5*cos(PI*u));
 if(g.pattern==='fake')pos+=g.bend*sin(t*PI)**2;
 if(g.pattern==='leap')pos+=.025*sin(4*PI*t)*sin(PI*t);
 g.target=clamp(pos,g.span*.5+.005,.995-g.span*.5);
 g.thrust=sin(PI*t)*g.kick;
 g.windup=t===0?g.beat/g.delay:Math.max(0,1-7*t);
}
function enterArena(){
 g.elapsed=0;g.pos=g.target=.5;g.life=1;g.fx=0;
 const n=g.answers-1+Math.min(3,g.day-1)*.55;
 g.secs=8+Math.min(5,Math.floor(n/2));
 g.span=.338-Math.min(.132,n*.015);
 g.rate=.78+Math.min(.50,n*.058);
 g.beat=0;g.duration=0;g.wave=0;g.thrust=0;g.windup=0;g.grace=0;g.center=.5;g.staticFor=0;
 g.combo=0;flash=.72;move();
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
 if(state==='dial'||state==='hello'){
  if(g.hold)return;
  g.fx+=dt;updateClock();
  if(g.fx>=g.limit){
   if(g.port>=0)reject('Не успел ответить');
   else nextSet()
  }
 }else if(state==='ride'){
  g.elapsed+=dt; buck(dt);
  if(keys.size)g.pos=clamp(g.pos+dt*1.04*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))),0,1);
  if(abs(g.pos-g.center)>.045){g.staticFor=0;g.center=g.pos}
  else g.staticFor+=dt;
  const outside=abs(g.pos-g.target)>g.span*.5||g.staticFor>1.55;
  if(g.staticFor>1.55)$('#line').textContent='Двигайся!';
  g.grace=Math.max(0,g.grace-dt);
  if(outside&&g.shield&&g.life<.52){
   g.grace=.75;g.shield=false;g.life=.82;
   $('#guide').textContent='Страховка сработала!';pulse('shield')
  }
  g.life=clamp(g.life+dt*(outside?(g.grace?0:-.61):.23),0,1);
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
  if(g.fx>=(state==='miss'?1.16:1.75)){if(state!=='miss')g.shield=false;nextSet()}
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
 if(!e.target.closest('#ride')&&!(state==='ride'&&!e.target.closest('button')))return;
 grab(e.pointerId,e.clientX);
 try{e.target.setPointerCapture(e.pointerId)}catch{}
});
main.addEventListener('pointermove',e=>{if(steering===e.pointerId)steer(e.clientX)});
for(const e of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(e,ev=>release(ev.pointerId));
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat)back();
 if(['dial','hello'].includes(state)&&!e.repeat){
  if(/^Digit[123]$/.test(e.code))pick(+e.code.slice(-1)-1,true);
  else if(e.code==='ArrowDown'){e.preventDefault();pick(0,false)}
 }
 if(['ArrowRight','ArrowLeft'].includes(e.code)&&['mount','ride'].includes(state)){
  e.preventDefault();if(state==='mount')grab('keyboard');keys.add(e.code)
 }
});
window.addEventListener('keyup',e=>{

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
