'use strict';
const rivals=[
 ['Налоговая','У нас к вам пара вопросов','Если полоса покраснеет, смени её'],
 ['Клиент с правками','Тут совсем чуть-чуть','Осторожно, правки едут парами'],
 ['Кассовый разрыв','До зарплаты три дня','Ищи просвет между фурами'],
 ['Конкурент','А мы делаем дешевле','Осторожно, резко тормозит'],
 ['Выездная проверка','Откройте, мы уже в пути','Маневрируй между засадами']
];
// Sandbox shortcut for testing a later ride on a phone.
const requestedRide=Number(new URLSearchParams(location.search).get('ride'));
const firstRide=Number.isInteger(requestedRide)&&requestedRide>=3&&requestedRide<=12?requestedRide:1;
const startRoute=routeIndex(new URLSearchParams(location.search).get('route'));
const menuRide={part:0,x:0,target:0,dist:0,turbo:0,objects:[],age:0,
 route:startRoute>=0?startRoute:max(0,routeIndex(read('route')))};
function selectRoute(index,persist=true){
 const route=mod(index,routes.length);
 menuRide.route=route;
 const {name,id}=routes[route];
 $('#routeName').textContent=name;
 $('#start').firstChild.textContent=firstRide>1?'Заезд '+firstRide:route===0?'Уйти в закат':'Начать заезд';
 if(persist)save('route',id);
 prepareRoad(route);
 if(W&&mode==='menu'){menuTop=$('#title').getBoundingClientRect().top*S;paint()}
}
$('#nextRoute').onclick=()=>selectRoute(menuRide.route+1);
$('#prevRoute').onclick=()=>selectRoute(menuRide.route-1);
const finishTime=50.4; // Two chase phrases after the sunset intro.
const notice=$('#notice'),turbo=$('#turbo'),bestKey='high';
let best=+read(bestKey)||0,backBtn,deadline=0,frame=0,last=0;
function track(kind,extra={}){
 // Local sandbox events, with no identity, messages or URL.
 const detail={kind,route:routes[g?.route??menuRide.route].id,level:g?.level,part:g?.part,score:floor(g?.score||0),hp:g?.hp,t:floor(g?.age||0),...extra};
 window.dispatchEvent(new CustomEvent('arcade:drive',{detail}));
}
function say(s,time=2){
 notice.textContent=s;notice.hidden=false;deadline=clock+time
}
function configure(){
 const run=mode==='run',menu=mode==='menu',pause=mode==='pause';
 main.dataset.mode=mode;main.dataset.part=String(g?.part||0);
 $('#stats').hidden=$('#pause').hidden=$('#drive').hidden=!run;
 $('#brand').hidden=$('#title').hidden=!menu;
 $('header').hidden=!(menu||pause);$('#dialog').hidden=menu||run;
 $('#record').textContent=best?'РЕКОРД · '+best:'ПЯТНИЦА · 19:42';
 notice.hidden=true;
 if(backBtn)try{menu?backBtn.hide():backBtn.show()}catch{}
 if(run)hud();else window.ArcadeHaptics?.stop();
 if(menu&&W)menuTop=$('#title').getBoundingClientRect().top*S;
}
function hud(){
 const n=g;
 const text=n.free?(n.km/1000).toFixed(1).replace('.',',')+' км':String(floor(n.score)).padStart(5,'0');
 if($('#counter').textContent!==text)$('#counter').textContent=text;
 $('#stats').classList.toggle('guard',n.guard);
 if(n.hp!==n.lastHP){
  n.lastHP=n.hp;
  $('#hp').hidden=n.free;
  $('#hp').innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(n.hp>i?'live':'')+'"></i>').join('');
  $('#hp').setAttribute('aria-label','Жизни '+n.hp)
 }
 if(n.charge!==n.shownCharge||n.shownTurbo!==(n.turbo>0)){
  n.shownCharge=n.charge;n.shownTurbo=n.turbo>0;
  turbo.style.setProperty('--charge',n.charge+'%');turbo.classList.toggle('full',n.charge>=100||n.turbo>0);
  turbo.querySelector('span').textContent=n.charge>=100?'Форсаж':n.turbo>0?'Газ!':n.charge+'%'
 }
 if(clock>deadline)notice.hidden=true;

}
function begin(free=false,next=false){
 const level=free?1:next?g.level+1:firstRide;
 const route=next?following(g):mode==='lost'?g.route:menuRide.route;
 prepareRoad(route);
 g={level,route,free,age:0,part:0,hp:3,rival:(level-1)%5,dist:(level-1)*113,x:0,target:0,speed:30,
  objects:[],spawn:.5,rows:0,charge:next?max(25,g.charge):25,guard:false,turbo:0,immune:0,
  score:next?g.score:0,km:next?g.km:0,combo:0,flash:0,warn:null,alertUntil:0,trap:4.1,wind:0,overtakes:0};
 if(level>=3)g.queue=planTraffic(g);
 mode='run';configure();main.classList.remove('warning');
 playRadio(true);cue('select');
 say(free?routes[route].name+' · Без погонь':level===1?'Меняй полосу и собирай молнии':routes[g.route].name+' · Заезд '+level,3.2);
 track(next?'next':'start',{free});last=0;paint()
}
function steer(dir){
 if(mode!=='run')return;
 const l=clamp(g.target+dir,-1,1);
 if(l!==g.target){g.target=l;cue('select')}
}
function boost(){
 if(mode!=='run'||g.turbo>0)return;
 if(g.charge<100){if(clock>=g.alertUntil)say('Молнии заряжают форсаж',1.22);return}
 g.turbo=2.8;g.charge=0;g.wind=.22;cue('boost');
 if(clock>=g.alertUntil)say('Форсаж · Ты неуязвим',1.36);
 track('boost')
}
function reward(value,label,charge){
 const n=g,full=n.charge===100;
 n.combo=min(6,n.combo+1);
 const earn=Math.round(value*(1+(n.combo-1)*.2));n.score+=earn;
 n.charge=min(100,n.charge+charge);
 if(clock<n.alertUntil)return;
 if(!full&&n.charge===100)say('Форсаж готов',1.25);
 else say(label+(n.free?'':'  +'+earn),1.03)
}
function hurt(why,pattern){
 const n=g;
 if(n.immune>0)return;
 if(n.turbo>0||n.guard){
  if(n.turbo<=0)n.guard=false;
  n.immune=.72;cue('shield');say(n.turbo>0?'Форсаж спас':'Бухгалтер прикрыл',.94);return
 }
 n.flash=.35;n.immune=1.35;n.combo=0;cue('hurt');
 if(!n.free)n.hp--;
 track('damage',{reason:why,pattern,lane:n.target,charge:n.charge});if(n.hp<=0){finish(false,why);return}
 say(n.free?'Полегче на поворотах':why,1.05)
}
// From ride three the gaps are authored in seconds, then projected into
// metres. A whole formation moves together, even during boost.
function planTraffic(n){
 const heat=clamp((n.level-3)/8);
 const step=1.18-.36*heat;
 const side=()=>Math.random()<.5?-1:1;
 const pick=a=>a[floor(Math.random()*a.length)];
 const queue=[];
 function pack(at,kind){
  const cab=at>21.6;
  const lead=cab?1.64-.32*heat:2.08-.42*heat;
  const dir=side();
  const lanes=dir===1?[-1,0,1]:[1,0,-1];
  const count=n.level===3&&cab?2:n.level>=7?4:3;
  function row(offset,run){
   const hit=at+offset;
   queue.push({start:hit-lead,kind,run})
  }
  function wall(gap,type,prize){
   for(const l of lanes)if(l!==gap)add(l,'car',type,{gap});
   if(prize)add(gap,prize)
  }
  function add(l,k,type=0,more={}){
   n.objects.push({l,k,type,z:n.cruise*lead,kind,...more})
  }
  switch(kind){
   case 'start':
    row(0,()=>{add(dir,'car',2);add(0,'energy')});
    break;
   case 'bonus':
    // A detour for the shield or a spare life, once per half.
    row(0,()=>{
     const outside=n.target===0?dir:-n.target;
     add(n.target,'car',1);
     add(outside,!cab?'pass':n.hp<3?'life':'energy')
    });
    break;
   case 'merge':
    row(0,()=>{
     const to=n.target,from=to===0?dir:0;
     add(from,'car',5,{from,to,lead});
     if(n.level>=4)add(-from-to,'car',2);
     const escape=['Просвет слева','В центр','Просвет справа'][from+1];
     warnDriver('Подрезают · '+escape,lead*.84)
    });
    if(cab||n.level>=5)row(step+.21,()=>wall(dir,1,'energy'));
    break;
   case 'works':
   case 'convoy':{
    const gaps=[dir,0,side(),0];
    if(Math.random()<.5)gaps.reverse();
    for(let i=0;i<count;i++){
     row(step*i,()=>{
      wall(gaps[i],kind==='works'?6:3,i===count-1?'energy':null);
      if(!i)warnDriver(kind==='works'?'Ремонт · Держись просвета':'Фуры · Иди змейкой',1.25)
     })
    }
    break
   }
   case 'brakes':
    row(0,()=>{
     add(n.target,'car',1,{brake:true});
     add(n.target===0?dir:0,'energy');
     warnDriver('Резко тормозит!',.95)
    });
    row(step,()=>wall(dir,2));
    if(n.level>=5)row(step*2,()=>wall(0,5,'energy'));
    break;
   case 'cross':
    // Crossing two lanes needs more time than a single steering tap.
    row(0,()=>{wall(dir,5);warnDriver('Двойное перестроение',1.32)});
    row(step+.44,()=>wall(-dir,2,'energy'));
    if(n.level>=6)row(2*step+.44,()=>wall(0,5));
    break;
   case 'radar':{
    // One exclusive slot. No vehicle or pickup reaches the player during it.
    const gaps=[dir,0,side()];
    if(n.level>=9)gaps.push(0);
    let start=at-1.42;
    for(const [i,lane] of gaps.entries()){
     const hit=i===0?at:start+step+.08;
     queue.push({start,kind,run:()=>{
      n.check={lane,hit};
      warnDriver(radarText(lane),hit-n.age);
      if(i===0)cue('alarm');else cue('select')
     }});
     start=hit
    }
    break
   }
  }
 }
 pack(2.6,'start');
 const swap=n.level>=7&&Math.random()<.5;
 pack(5.35,swap?'brakes':'merge');
 pack(8.6,swap?'convoy':'works');
 pack(13,'bonus');
 pack(15.85,n.level===3?'brakes':pick(swap?['merge','works','cross']:['brakes','cross','convoy']));
 // Signature encounters for the pursuer, with a different middle
 // section on each drive. Keep some clear road between bursts.
 const signature=['radar','cross','convoy','brakes','radar'][n.rival];
 const pool=['works','merge','convoy','brakes'];
 if(n.level>=4)pool.push('cross');
 if(n.level>=5)pool.push('radar');
 const choices=pool.filter(k=>k!==signature);
 const take=()=>choices.splice(floor(Math.random()*choices.length),1)[0];
 pack(23.95,signature);
 pack(29.35,take());
 pack(34.55,take());
 pack(39.15,'bonus');
 pack(41.45,take());
 pack(46.75,n.rival===4?'works':signature);
 return queue.sort((a,b)=>a.start-b.start)
}
function radarText(lane){
 return ['Проверка · Езжай слева','Проверка · По центру','Проверка · Езжай справа'][lane+1]
}
function warnDriver(text,time){
 say(text,time);
 g.alertUntil=deadline;g.alertText=text
}
function runTraffic(n){
 if(n.check&&n.age>=n.check.hit){
  const lane=n.check.lane;n.check=null;
  if(abs(n.x-lane)>.44)hurt('Попался в засаду','radar');
  else reward(155,'Ушёл от проверки',6);
  track('checkpoint',{lane,cleared:abs(n.x-lane)<=.44});
  if(mode!=='run')return
 }
 while(n.queue.length&&n.age>=n.queue[0].start){
  const task=n.queue.shift();
  n.rows++;task.run();
  track('traffic',{rows:n.rows,pattern:task.kind})
 }
}
function mergeCar(o,cruise){
 // Signal first, then settle at least 0.6 s before contact at cruising speed.
 const t=clamp((1-o.z/(cruise*o.lead)-.24)/.30);
 o.l=mix(o.from,o.to,t*t*(3-2*t))
}
// Relaxed opening rides and free driving.
function spawn(){
 const n=g,i=++n.rows,night=n.part===1,diff=min(12,n.level-1);
 const r=Math.random(),lane=()=>floor(Math.random()*3)-1;
 const l=i===1?1:lane();
 const add=(l,k,type=0,z=night?75:66)=>n.objects.push({l,k,type,z});
 const busy=night&&r<.28+diff*.032;
 let gap=lane();
 if(i===1){add(0,'energy');add(l,'car',2)}
 else if(!night&&i%3===0){add(l,i%6===0?'pass':'energy');add(l===1?-1:1,'car',i%3)}
 else if(busy){
  if(n.lastGap!==undefined&&abs(gap-n.lastGap)>1)gap=0;
  for(let j=-1;j<=1;j++)if(j!==gap)add(j,'car',floor(Math.random()*3));
  if(i%2===0)add(gap,n.hp<3?'life':'energy')
 }else{
  add(l,'car',floor(Math.random()*(night?4:3)));
  const a=mod(l+2+floor(Math.random()*2),3)-1;
  if(i%2===0||night||n.free)add(a,n.hp<3&&i%4===0?'life':'energy');
  if(night&&n.rival===1)add(a,'car',5,108);
 }
 n.lastGap=busy?gap:undefined;
 n.spawn=(night?1.98:2.55)-diff*(night?.061:.073)+(Math.random()-.5)*.24;
 if(night&&n.rival===1)n.spawn+=.44;
 track('traffic',{rows:i})
}
function pass(o){
 const close=abs(o.l-g.x);
 if(o.k==='car'){
  if(close<.55){
   if(g.turbo>0)reward(105,'Прорыв',0);
   else{
    const why=o.type===6?'Задел ограждение':o.to!=null?'Подрезали':
     g.free?'Зацепил машину':g.part?'Погоня догоняет':'Задел машину';
    hurt(why,o.kind)
   }
  }else if(close<1.17){
   if(o.type!==6)g.overtakes++;
   const tight=close<.88;g.score+=tight?90:36;g.charge=min(100,g.charge+(tight?14:g.queue?3:7));
   if(tight&&clock>=g.alertUntil)say('На волоске  +90',.78);
   cue('hit')
  }
 }else{
  track('pickup',{item:o.k,caught:close<.56});
  if(close>=.56)return;
  if(o.k==='life'){g.hp=min(3,g.hp+1);reward(100,'Запасная жизнь',10)}
  else if(o.k==='pass'){g.guard=true;reward(90,'Щит бухгалтера',15)}
  else reward(75,'Предоплата',g.queue?20:28);
  cue('bonus')
 }
}
function tick(dt){
 const n=g;
 n.age+=dt;
 n.turbo=max(0,n.turbo-dt);n.immune=max(0,n.immune-dt);n.flash=max(0,n.flash-dt);n.wind=max(0,n.wind-dt);
 const cab=n.part===1,diff=min(12,n.level-1);
 n.cruise=cab?42+diff*1.35:30+diff*.78;
 n.speed=n.cruise*(n.turbo>0?1.38:1);
 n.dist+=dt*n.speed;n.km+=dt*n.speed;n.score+=dt*n.speed*(n.turbo>0?1.6:.82);
 n.x+=clamp(n.target-n.x,-dt*4.9,dt*4.9);
 if(n.queue){
  runTraffic(n);
  if(mode!=='run')return
 }else{
  n.spawn-=dt;
  // Leave the road clear when a tax checkpoint reserves a lane.
  const holding=cab&&n.rival===0&&n.age<finishTime-1.7&&(n.warn!=null||n.trap<.46);
  if(!holding&&n.spawn<=0&&(n.free||n.age<16||cab&&n.age<finishTime-2.85))spawn();
 }
 for(const o of n.objects){
  o.z-=dt*n.speed*(o.brake&&o.z<39?1.48:1);
  if(o.to!=null)mergeCar(o,n.cruise);
  if(!o.passed&&o.z<=0){
   o.passed=true;pass(o);
   if(mode!=='run')return
  }
 }
 n.objects=n.objects.filter(o=>o.z>-4&&(o.k==='car'||!o.passed));
 if(!n.free){
  if(!n.warned&&n.age>=19.2){
   n.warned=true;main.classList.add('warning');cue('alarm');say(rivals[n.rival][0]+' · «'+rivals[n.rival][1]+'»',2.4)
  }
  if(!cab&&n.age>=21.6){
   n.part=1;n.wind=.36;n.spawn=.45;n.warn=null;configure();
   if(!n.queue)say(rivals[n.rival][2],2.65);
   track('cockpit')
  }
  if(!n.queue&&cab&&n.rival===0){
   n.trap-=dt;
   if(n.trap<=0&&(n.age<finishTime-1.7||n.warn!=null)){
    if(n.warn==null){
     const threats=n.objects.filter(o=>o.k==='car'&&o.z>0);
     if(threats.length===0&&n.age<finishTime-1.7){
      n.warn=n.target;n.trap=max(1.05,1.68-diff*.05);n.spawn=.1;say('Уходи с красной полосы',1.26);cue('alarm')
     }else n.trap=.19
    }else{
     if(abs(n.x-n.warn)<.56)hurt('Попался в засаду');
     else reward(155,'Ушёл от проверки',14);
     n.warn=null;n.trap=2.9
    }
   }
  }
  if(n.age>=finishTime&&mode==='run')finish(true)
 }
}
function finish(win,reason){
 const n=g;
 mode=win?'won':'lost';n.flash=n.wind=0;endRadio(win);cue(win?'win':'loss');
 if(win){n.score+=n.hp*300+500;prepareRoad(following(n))}
 const high=firstRide===1&&floor(n.score)>best;
 if(high){best=floor(n.score);save(bestKey,best)}
 track(mode,{reason,overtakes:n.overtakes});configure();
 $('#chapter').textContent=(high?'Рекорд':'Заезд '+n.level)+' · '+floor(n.score)+' очков';
 $('#heading').textContent=win?'Оторвались!':(n.part?'Вас догнали':'Приехали');
 $('#body').textContent=win?('Близких обгонов — '+n.overtakes+'. Впереди '+routes[following(n)].name+'.'):(n.part?rivals[n.rival][0]+' вернул'+['а','','','', 'а'][n.rival]+' тебя на работу.':'Работа подождёт. Попробуем ещё раз?');
 $('#resume').textContent=win?'Следующий заезд':'Открыть новое ИП';
 $('#home').hidden=$('#share').hidden=false;$('#share').textContent='Поделиться';$('#resume').focus({preventScroll:true})
}
function pause(){
 if(mode!=='run')return;
 mode='pause';hush();configure();track('pause');
 $('#chapter').textContent=g.free?routes[g.route].name:'Заезд '+g.level+' · '+routes[g.route].name;
 $('#heading').textContent='На паузе';
 $('#body').textContent=g.free?'Езжай сколько хочется. Жизни не тратятся.':'Меняй полосу. Молнии заряжают форсаж, щит спасает от удара.';
 $('#resume').textContent='Продолжить';$('#share').hidden=true;$('#home').hidden=false;
 $('#resume').focus({preventScroll:true})
}
function home(){
 track('menu');hush();selectRoute(g.route);g=null;mode='menu';main.classList.remove('warning');configure();paint()
}
function resume(){
 if(mode==='pause'){
  mode='run';configure();playRadio();track('resume');last=0;
  if(clock<g.alertUntil)say(g.alertText,g.alertUntil-clock);
  if(g.warn!=null)say('Уходи с красной полосы',g.trap);
 }else if(mode==='won'||mode==='lost')begin(false,mode==='won')
}
function goBack(){if(mode==='run')pause();else if(mode==='pause')resume();else if(mode!=='menu')home()}
$('#start').onclick=()=>begin();$('#free').onclick=()=>begin(true);$('#pause').onclick=pause;
$('#close').onclick=goBack;$('#home').onclick=home;$('#resume').onclick=resume;
$('#dialog').onclick=e=>{if(e.target===$('#dialog'))goBack()};
$('#share').onclick=async()=>{
 if(!g)return;
 const url=location.origin+location.pathname+'?route='+routes[g.route].id+(firstRide>1?'&ride='+firstRide:''),
  text=(firstRide>1?'Начал с заезда '+firstRide+' и набрал ':'Я сбежал с работы и набрал ')+floor(g.score)+' очков. Заезд '+g.level+'. Догонишь?';
 track('invite');
 try{
  if(navigator.share){await navigator.share({text,url});return}
  await navigator.clipboard.writeText(text+' '+url);$('#share').textContent='Скопировано'
 }catch(e){if(e.name!=='AbortError')window.prompt('Скопируй результат',text+' '+url)}
};
function theme(light){
 document.documentElement.classList.toggle('light',light);$('#theme').setAttribute('aria-pressed',String(light))
}
theme((read('theme')||window.Telegram?.WebApp?.colorScheme)==='light');
$('#theme').onclick=()=>{const l=!document.documentElement.classList.contains('light');theme(l);save('theme',l?'light':'dark')};
for(const [id,act] of [['left',()=>steer(-1)],['right',()=>steer(1)],['turbo',boost]]){
 const el=$('#'+id);el.onpointerdown=e=>{if(e.button===0){e.preventDefault();act()}};
 el.onclick=e=>{if(!e.detail)act()}
}
canvas.onpointerdown=e=>{if(mode==='run')steer(e.clientX<innerWidth/2?-1:1)};
window.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(mode==='menu'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){
  e.preventDefault();selectRoute(menuRide.route+(e.code==='ArrowLeft'?-1:1));return
 }
 if(e.key==='Escape'||e.code==='KeyP'){goBack();return}
 if(mode!=='run')return;
 if(e.code==='ArrowLeft'||e.code==='KeyA')steer(-1);
 if(e.code==='ArrowRight'||e.code==='KeyD')steer(1);
 if(e.code==='Space'){e.preventDefault();boost()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();hush()}else last=0});
window.addEventListener('pagehide',()=>{pause();hush()});
window.addEventListener('blur',yieldRadio);
function insets(){
 const tg=window.Telegram?.WebApp;
 for(let name of ['top','bottom','left','right']){
  const val=(tg?.safeAreaInset?.[name]||0)+(tg?.contentSafeAreaInset?.[name]||0);
  main.style.setProperty('--'+name[0].toUpperCase(),val+'px')
 }
 resize();paint()
}
function bind(){
 const tg=window.Telegram?.WebApp;
 if(!tg||backBtn===tg.BackButton&&backBtn)return;
 try{
  tg.onEvent?.('safeAreaChanged',insets);tg.onEvent?.('contentSafeAreaChanged',insets);
  if(tg.BackButton?.onClick){backBtn=tg.BackButton;backBtn.onClick(goBack);mode==='menu'?backBtn.hide():backBtn.show()}
  tg.ready?.();insets()
 }catch{}
}
function paint(){
 if(!W)return;
 const n=g||menuRide;
 ctx.save();
 if(n.flash>0)ctx.translate(sin(clock*109)*V*n.flash*.032,cos(clock*134)*V*n.flash*.022);
 drawRoad(n,!g);
 ctx.restore();
 if(n.flash>0||n.wind>0){
  ctx.globalAlpha=n.flash>0?n.flash*.9:n.wind*1.45;rect(0,0,W,H,n.flash>0?'#ff205a':'#ffe6d8');ctx.globalAlpha=1
 }
}
function loop(t){
 frame=requestAnimationFrame(loop);
 if(document.hidden||mode!=='run'&&mode!=='menu'){last=0;return}
 if(last&&t-last<(mode==='run'?14:39))return;
 let delta=last?min(.12,(t-last)/1000):0;last=t;clock+=delta;
 if(mode==='menu'){menuRide.dist+=delta*12;menuRide.age+=delta}
 else {while(delta>0&&mode==='run'){const step=min(delta,1/60);tick(step);delta-=step}if(mode==='run'){radioTick();hud()}}
 paint()
}
window.addEventListener('resize',insets);
selectRoute(menuRide.route,false);configure();insets();document.fonts.ready.then(insets);bind();setTimeout(bind,900);setTimeout(bind,2800);
frame=requestAnimationFrame(loop);
