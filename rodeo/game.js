'use strict';
let g,oldState,raf,stamp=0,painted=-500,flash=0,backApi;
let steering=null,keys=new Set(),record=Number(read('record'))||0;
const moods=['Спокойный','Скептик','Торопыга','Секретарь','Закупщик','Директор','Невозмутимый','Собственник','Финансист','Самый занятой'];
const strikes=['«Мне некогда!»','«Где взяли номер?»','«Дорого!»','«На почту!»','«Я на встрече!»','«У нас уже есть!»','«Я подумаю!»','«После праздников!»'];
const deal=n=>n%10===1&&n!==11?'встреча':n%10>=2&&n%10<=4&&!(n>=12&&n<=14)?'встречи':'встреч';
const pauseable=()=>['dial','hello','ride','mount','win','fall','miss'].includes(state);
const modal=()=>state==='end'||state==='pause';
function saveRun(){
 try{
  if(!g||state==='menu')sessionStorage.removeItem('rodeo-v4');
  else sessionStorage.setItem('rodeo-v4',JSON.stringify({g,mode:state==='pause'?oldState:state,date:Date.now()}))
 }catch{}
}
function restore(){
 try{
  const v=JSON.parse(sessionStorage.getItem('rodeo-v4'));
  if(v?.g?.round>=1&&v.g.round<=10&&Date.now()-v.date<86400000&&v.g.tried<=300)return v
 }catch{}
}
function startDay(day=1){
 g={day,energy:80,bonuses:0,round:0,shield:false,tried:0,answers:0,wins:0,misses:0,elapsed:0,fx:0,pos:.5,target:.5,life:1,span:.38,secs:8};
 wake();nextSet();pulse('select')
}
function unset(){
 keys.clear();steering=null;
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
  $('#best').textContent=record?'Рекорд за смену — '+record+' '+deal(record):'Назначь как можно больше встреч'
 }else if(ice){
  if(!g.energy&&next==='dial'){restBreak();return}
  drawCall()
 }else if(ride){
  headline(next==='mount'&&!g.elapsed?'Удержи клиента '+g.secs+' сек.':'Клиент '+g.answers+'  /  '+moods[g.answers-1],next==='mount'?(g.elapsed?'Вернись в седло':g.shield?'Есть страховка!':'Назначь встречу!'):'Держись!');
  $('#guide').textContent=next==='mount'?'Веди бегунок пальцем':g.shield?'В зелёной зоне · Страховка':'Держись в зелёной зоне';
  gauge()
 }else if(next==='win'||next==='fall'){
  headline(next==='win'?'«Хорошо, до встречи!»':'«Я вам перезвоню…»',next==='win'?'Встреча назначена!':'Клиент сорвался')
 }else if(modal()){
  const end=state==='end';
  $('#heading').textContent=end?'База обзвонена':'На удержании';
  $('#label').textContent='СМЕНА '+g.day;
  $('#summary').textContent='Звонки '+g.tried+' из 300 · Ответы '+g.answers+'\nВстречи '+g.wins+' · Промахи '+g.misses+'\nБонусы '+g.bonuses+(end?' · Рекорд '+record:'');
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
 if(oldState==='dial'&&!g.hold&&g.queue[0].at-g.clock<.45){
  for(const note of g.queue)note.at+=.75
 }
 wake();mode(oldState==='ride'?'mount':oldState)
}
function back(){
 if(state==='pause')resume();
 else if(state==='end')mode('menu');
 else pause()
}
const sample=arr=>arr[Math.floor(Math.random()*arr.length)];
const rewards={
 coffee:['Кофе',18],reel:['Рилсики',15],boss:['Шеф похвалил',21],pay:['Аванс',26]
};
const bonusOrder=Object.keys(rewards);
// The office track repeats every two seconds. Notes are spaced by multiples
// of one eighth note, with one full beat as the shortest possible interval.
function nextSet(){
 if(g.round===10){mode('end');return}
 g.round++;g.fx=0;g.shield=false;g.combo=0;g.index=0;
 g.queue=[];g.clock=0;g.last=-1;g.hold=true;g.bonusWait=false;
 g.firstCoffee=g.round===1&&g.day===1;
 g.action='idle';g.effect=0;g.caption=g.round===1?'Начни обзвон':'Ещё 30 звонков';
 g.speed=136+Math.min(50,(g.round-1)*5+(g.day-1)*3);
 g.window=32/g.speed;
 g.queue.push({at:0,kind:'call'});
 fillQueue();
 mode('dial')
}
function fillQueue(){
 while(g.queue.length<6){
  const n=++g.index,first=g.round===1&&n<=3;
  const gaps=g.round<=2?[1,1,.75]:g.round<=5?[1,.75,.75,.5]:[.5,.5,.75,1];
  const delay=first?1:sample(gaps);
  const bonus=n%4===2;
  const kind=bonus?bonusOrder[(2*(g.round-1)+Math.floor(n/4))%4]:'call';
  g.queue.push({kind,at:g.queue.at(-1).at+delay})
 }
}
function drawCall(){
 const ok=state==='hello',rest=state==='miss';
 const label=rest?'Сил нет':ok?'Дозвонился!':g.bonusWait?'Лови бонус':g.combo>1?'Серия '+g.combo:'Холодные звонки';
 headline(label,g.caption);
 $('#hint').textContent=rest?'Тапни, чтобы выпить кофе':ok?'Готовься к родео':g.bonusWait?'Тапни, чтобы выпить кофе':g.hold?'Тапни по экрану':'Жми, когда значок в круге';
 $('#talk').setAttribute('aria-label',$('#hint').textContent);
 $('#energy').value=g.energy;
 $('#energy').style.setProperty('--fill',g.energy<=25?'#ff5368':g.energy<=50?'#ffcf33':'#46ffcf');
 $('#pct').textContent=g.energy+'%';
 main.dataset.feedback=rest?'bad':ok?'good':g.action;
 score()
}
function restBreak(){
 g.fx=0;g.action='idle';g.effect=0;g.hold=true;g.bonusWait=false;g.combo=0;
 g.caption='Перерыв';mode('miss');pulse('hurt')
}
function paceNotes(){
 // Rejoin the soundtrack on the next beat after an untimed teaching stop.
 const song=activeSong;
 if(!song||song!==songs[0])return;
 const t=song.player?song.player.currentTime:song.data?ac.currentTime-song.since+song.offset:0;
 const shift=round(t*2)*.5-t;
 for(const note of g.queue)note.at+=shift
}
function tapBeat(){
 if(state==='miss'){
  g.energy=55;g.caption='Кофе +55';g.action='coffee';g.effect=.85;
  const wait=g.clock+1-g.queue[0].at;
  for(const note of g.queue)note.at+=wait;
  g.last=g.clock;g.hold=false;paceNotes();mode('dial');pulse('bonus');fx(510,950,.15);return
 }
 if(state!=='dial')return;
 const gap=g.clock-g.last;
 g.last=g.clock;
 if(gap<.24)return;
 const note=g.queue[0],distance=abs(note.at-g.clock);
 if(distance>g.window){
  g.misses++;g.combo=0;g.energy=Math.max(0,g.energy-6);
  g.action='bad';g.caption='Мимо!';g.effect=.38;
  pulse('hurt');fx(220,120,.1,.036,'triangle');
  if(!g.energy)restBreak();else drawCall();
  return
 }
 if(note.kind==='coffee')g.firstCoffee=false;
 const held=g.hold;
 g.hold=false;g.bonusWait=false;
 g.queue.shift();fillQueue();
 if(held)paceNotes();
 g.action=note.kind;g.effect=.7;g.combo++;
 if(note.kind==='call'){
  g.tried+=5;
  g.energy=Math.max(0,g.energy-(g.round>=6?7:6));
  g.caption=distance<.085&&!held?'Точно! +5':'Звонки +5';
  pulse('hit');fx(520,780,.08,.04,'triangle');fx(940,810,.09,.032,'sine',.055);
  if(g.tried===g.round*30){
   g.answers++;g.shield=g.combo>=6;g.fx=0;g.caption='«Алло!»';
   mode('hello');pulse('alarm');fx(425,425,.32,.052,'sine');return
  }
 }else{
  const [name,value]=rewards[note.kind],gain=Math.min(100-g.energy,value);
  g.energy+=gain;g.bonuses++;g.caption=name+' +'+gain;
  pulse('bonus');fx(580,1260,.17,.052,'sine');fx(820,1400,.14,.03,'triangle',.1)
 }
 if(!g.energy)restBreak();else drawCall()
}
function advanceDial(dt){
 if(g.hold)return;
 g.clock+=dt;
 const note=g.queue[0],late=g.clock-note.at;
 if(g.firstCoffee&&note.kind==='coffee'&&late>=0){
  g.firstCoffee=false;g.bonusWait=true;g.hold=true;g.clock=note.at;
  g.caption='Кофе';g.action='idle';g.effect=0;g.last=-1;drawCall();return
 }
 if(late>g.window){
  g.queue.shift();fillQueue();g.combo=0;g.misses++;
  const phone=note.kind==='call';
  g.energy=Math.max(0,g.energy-(phone?10:0));
  g.action='bad';g.effect=.36;g.caption=phone?'Пропустил!':'Бонус уплыл';
  pulse('hurt');fx(180,94,.12,.028,'triangle');
  if(!g.energy)restBreak();else drawCall()
 }
}
function release(id){
 if(steering===id)steering=null
}
main.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||!['dial','miss'].includes(state)||e.target.closest('header,#shade'))return;
 tapBeat()
});
$('#talk').onclick=e=>{if(e.detail===0&&e.isTrusted)tapBeat()};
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
 flash=.72;move();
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
 if(!g)return;
 g.effect=Math.max(0,g.effect-dt);
 if(state==='dial'){
  advanceDial(dt)
 }else if(state==='hello'){
  g.fx+=dt;
  if(g.fx>=1.12)enterArena()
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
 }else if(['win','fall'].includes(state)){
  g.fx+=dt;
  if(g.fx>=1.75)nextSet()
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
 if(['dial','miss'].includes(state)&&['Space','Enter'].includes(e.code)&&!e.target.closest('header')){
  e.preventDefault();if(!e.repeat)tapBeat()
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
  if(now-painted>(state==='ride'||state==='dial'&&!g.hold?12:30)){paint(now);painted=now}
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
