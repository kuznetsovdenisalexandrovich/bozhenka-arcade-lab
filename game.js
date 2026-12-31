'use strict';
const $=q=>document.querySelector(q), field=$('canvas'), c=field.getContext('2d'),
      action=$('#action'), hint=$('#hint'), root=document.documentElement;
const W=360, round=Math.round, sin=Math.sin, cos=Math.cos, rand=Math.random,
 clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), pick=a=>a[Math.floor(rand()*a.length)];
let H=640, t=0, state='menu', images={}, bg=document.createElement('canvas');
function read(key){try{return localStorage.getItem('arcade1.'+key)}catch{}}
function save(key,v){try{localStorage.setItem('arcade1.'+key,v)}catch{}}
let record=+read('best')||0, day=read('theme')==='light', silent=read('silent')==='true', ac;
function setTheme(){
 root.dataset.theme=day?'light':'dark';
 $('meta[name=theme-color]').content=day?'#f4f3ff':'#0e0b35';
}
setTheme();
$('#theme').onclick=()=>{day=!day;save('theme',root.dataset.theme=day?'light':'dark');setTheme();if(images.buddy)buildSky()};
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function print(s,x,y,size,color='#fff',max=346,align='center',shade=true){
 c.font=size+'px Tiny,monospace';c.textAlign=align;c.textBaseline='middle';
 if(shade){c.fillStyle='#160b43';c.fillText(s,round(x),round(y)+2,max)}
 c.fillStyle=color;c.fillText(s,round(x),round(y),max);
}
const cyan='#58fcff',gold='#ffe154',pink='#ff5897',ink='#13093a';
function headline(str,y,size,w,warm=false){
 const gr=c.createLinearGradient(0,y-size*.4,0,y+size*.36);
 [warm?'#ffffd6':'#ffffff',warm?'#ffeb52':'#a3ffff',warm?'#ffb22b':'#46f8ff',warm?'#ff5b56':'#379aff'].forEach((col,i)=>gr.addColorStop([0,.4,.43,1][i],col));
 c.font=size+'px Tiny';c.lineJoin='round';c.lineWidth=6;c.textAlign='center';c.textBaseline='middle';
 c.strokeStyle=ink;c.strokeText(str,180,round(y)+2,w);
 for(let i=6;i>0;i--)print(str,180,y+i,size,i>4?ink:warm?'#b91d61':'#5033b5',w,'center',false);
 print(str,180,y,size,gr,w,'center',false);
}
function sprite(name,x,y,width,height=width){
 c.drawImage(images[name],round(x-width/2),round(y-height/2),width,height);
}
function star(x,y,r,col){
 box(x-r,y,r*2+1,1,col);box(x,y-r,1,2*r+1,col);box(x-1,y-1,3,3,col);
}
function buildSky(){
 bg.width=W;bg.height=H;
 const b=bg.getContext('2d');b.imageSmoothingEnabled=false;
 const g=b.createLinearGradient(0,0,0,H);
 [day?'#4098ff':'#0d0736',day?'#85d5ff':'#241060',day?'#54a4ff':'#120547',ink].forEach((v,i)=>g.addColorStop([0,.43,.70,1][i],v));
 b.fillStyle=g;b.fillRect(0,0,W,H);
 for(let i=0;i<320;i++){
  b.fillStyle=pick(['#62ebff','#fff','#ff8dd9','#9388ff']);b.globalAlpha=.2+rand()*.65;
  const r=i%8?1:2;b.fillRect(round(rand()*W),round(rand()*.7*H),r,r);
 }
 b.globalAlpha=1;
 const top=round(H*.70),h=round(H*.15);
 b.drawImage(images[day?'sky-light':'sky-dark'],0,top,W,h);
 const floor=top+h-1,gl=b.createLinearGradient(0,floor,0,H);
 gl.addColorStop(0,'#2d125a');gl.addColorStop(.4,'#140b39');gl.addColorStop(1,'#0c082b');
 b.fillStyle=gl;b.fillRect(0,floor,W,H-floor);
 b.strokeStyle='#9052f84f';b.beginPath();
 for(let i=-16;i<=16;i++){b.moveTo(180+i*16,floor);b.lineTo(180+i*59,H)}
 for(let i=0;i<=7;i++){const y=floor+i*i*.003*H;b.moveTo(0,y);b.lineTo(W,y)}
 b.stroke();b.fillStyle='#ea51ff';b.fillRect(0,floor,W,1);
}
function sky(){
 if(state!=='menu'||practice){environment();return}
 c.drawImage(bg,0,0);
 for(let i=0;i<14;i++){
   c.globalAlpha=.6+.4*sin(3*t+i);star((i*97+21)%350,H*((i*41+8)%70)/100,2+i%4,i%3?'#fff':cyan);
 }
 c.globalAlpha=1;
 for(let i=0;i<2;i++){
  const p=(t*95+i*380)%760;
  for(let j=0;j<9;j++){c.globalAlpha=(9-j)*.09;box(414-p+3*j,50+110*i+p*.53-1.6*j,4,2,i?cyan:'#ff8ddd')}
 }
 c.globalAlpha=1;
}
// Each saucer has a glass dome, a pilot and a running light strip.
const ship=[
'         aaaaa         ',
'       aabbbbbaa       ',
'      abbbcccccca      ',
'     abbcddddddcca     ',
'     abcddeeedddca     ',
'     acdeeeeeeedca     ',
'    aacdeadeaeedcaa    ',
'  afffccdeeeeeccfffffa ',
' afbbbbbbbbbbbbbbbbbfa ',
'afgggggggggggggggggggfa',
'ahhhiihhhiihhhiihhhiiha',
' aahhhhhhhhhhhhhhhhhaa ',
'   aagggggggggggggaa   ',
'     aaaaiiiiiaaaa     '];
const types=[
 ['ДОРОГО','#ff477e','#a01f64','#ffc1c3',4],
 ['Я ПОДУМАЮ','#9c6aff','#5126b6','#e5baff',2],
 ['СКИНЬТЕ КП','#ff9e26','#bb4350','#ffef99',2],
 ['НЕ СЕЙЧАС','#19dece','#086495','#c0fffd',2],
 ['САМ НАПИШУ','#4faaff','#343fc1','#a5fcff',2],
 ['ПОСЛЕ ПРАЗДНИКОВ','#ff306b','#ae184d','#ffcd57',36],
 ['ТАМ ДЕШЕВЛЕ','#f760cb','#a71198','#fface9',1],
 ['СПРОШУ МУЖА','#64e848','#136c6d','#ccff77',2]
];
const saucers=types.map(([,main,low,hi],index)=>[0,1].map(frame=>{
 const pal={a:'#170d41',b:'#fff',c:'#62e9ff',d:'#3666be',e:index===5?'#ff6050':'#adff64',f:hi,g:main,h:low,i:frame?'#fff490':'#62faff'};
 const off=document.createElement('canvas');off.width=23;off.height=14;
 const o=off.getContext('2d');
 ship.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!==' '){o.fillStyle=pal[ch];o.fillRect(x,y,1,1)}}));
 return off;
}));
function ufo(id,x,y,scale){
 const w=round(23*scale),h=round(14*scale);
 x=round(x);y=round(y);
 c.save();c.shadowColor=types[id][1];c.shadowBlur=15;
 c.drawImage(saucers[id][Math.floor(t*4)%2],x-Math.floor(w/2),y-Math.floor(h/2),w,h);c.restore();
 for(let j=-1;j<=1;j++){
  const d=scale*(2+sin(t*12+j));
  box(x+j*scale*3-scale*.5,y+h/2,scale,d,'#52eaff88');
 }
}
function bubble(s,x,y,id,size=16){
 c.font=size+'px Tiny';const w=Math.min(round(c.measureText(s).width)+14,size===15?102:330),h=size+9;
 const edge=types[id][3];
 box(x-w/2,y-h/2,w,h,edge);box(x-w/2+2,y-h/2+2,w-4,h-4,ink);
 box(x-4,y+h/2-1,8,4,edge);box(x-2,y+h/2+3,4,3,edge);
 print(s,x,y,size,'white',w-8,'center',false);
}
function hero(x,y,s,shield=false){
 y=round(y);
 const f=round(2+sin(t*31)*1.5);
 box(x-2*s,y+4*s,4*s,3*s,'#fe4a78');box(x-s,y+5*s,2*s,s*f+2*s,'#ffb730');box(x-s,y+4*s,2*s,2*s,'#ffffb6');
 c.save();c.shadowColor='#12daff';c.shadowBlur=16;sprite('buddy',x,y,s*12);c.restore();
 if(shield){c.strokeStyle=cyan;c.lineWidth=2;c.beginPath();c.arc(x,y,25+sin(t*8)*2,0,Math.PI*2);c.stroke()}
}
function cover(){
 const scale=clamp(H/630,.76,1.14);
 const high=day?ink:gold;
 if(practice){
  box(17,H*.058-14,326,28,ink);
  print('ТЕСТ '+level+' · '+zone().name.toUpperCase(),180,H*.058,18,gold,304)
 }else print('РЕКОРД  '+String(record).padStart(6,'0')+(rating?'   УР. '+rating:''),180,H*.058,18,high,310,'center',false);
 headline('ВТОРЖЕНИЕ',H*.143,Math.min(59,H*.092),304);
 headline('ВОЗРАЖЕНИЙ',H*.257,Math.min(57,H*.089),334,true);
 const bob=sin(t*2)*4;
 for(const [id,x,y,s] of [[1,180,H*.436+bob,3.8],[0,62,H*.549-bob,3],[2,298,H*.549-bob,3]]){
  ufo(id,x,y,s*scale);bubble(types[id][0],x,y-7*s*scale-24,id,17);
 }
 let py=H*.694+sin(t*3)*3;
 for(let i=0;i<3;i++){const k=(i/3+t*.9)%1;const y=py-35*scale-k*(py-H*.436-78*scale);box(178,y,4,10,cyan);box(179,y,2,7,'white')}
 hero(180,py,round(5*scale));
}

let px,target,score,wave,lives,enemies,shots,bolts,drops,bits,words,elapsed,cool,attack,guard,boost,banner,left,spawn,streak,destroyed,finalLine,drag;
let rings,shake,damage,finish,transition,pattern;
const keys=new Set();
const py=()=>H*.82;
const intro=1.65;
const waves=[
 null,
 {rows:[[2,0,1],[0,1,2],[1,2,0]],speed:.047,spacing:2.86,
  line:'Сбивай тарелки, лови монеты'},
 {rows:[[3,2,4],[1,0,3],[2,4,0],[3,1,2]],speed:.057,spacing:2.45,
  line:'«Не сейчас» рванёт вниз'},
 {rows:[[6,0,7],[2,3,1],[7,4,6],[1,2,0],[3,6,2]],speed:.067,spacing:2.11,
  line:'«Там дешевле» раздваивается'},
 {rows:[],line:'12 месяцев до сделки'}
];
function resizeMatch(old){
 if(!shots)return;
 for(const item of [...shots,...bolts,...drops,...bits,...words,...rings,...enemies]){
  item.y*=H/old;
  if(item.base!=null)item.base*=H/old;
 }
}
function reset(){
 score=streak=0;lives=3;changeLevel(practice?trial:1)
}
function nextWave(){
 wave++;elapsed=0;banner=intro;attack=(wave===4?.94:1.23)*(1-.34*difficulty());
 strike=null;beamDelay=wave===4?2.45:3.15;salvo=0;
 pattern=0;left=waves[wave].rows.length;bolts=[];shots=[];words=[];
 if(wave===4){
  if(lives<3)lives++;
  enemies.push({id:5,x:180,y:Math.max(180,H*.28),hp:hpMax(),r:57,flash:0,age:0});
  fx(190,55,.8,.053,'sawtooth')
 }else{
  addRow(226);addRow();spawn=waves[wave].spacing*(1-.36*difficulty());
  fx(350,740,.2);fx(450,900,.2,.04,'square',.12)
 }
}
function addRow(y=106){
 const rows=waves[wave].rows;
 incomingRow(rows[rows.length-left],rows.length-left).forEach((id,i)=>{
  const x=60+i*120;
  enemies.push({x,home:x,y,base:y,id,age:0,r:23,flash:0,hp:types[id][4]})
 });
 left--;
}
function mode(s){
 globalThis.ArcadeHaptics?.stop();
 state=s;drag=null;keys.clear();syncTrack();
 const result=['win','lose','passed','ended'].includes(s);
 document.body.classList.toggle('playing',s==='run');
 document.body.classList.toggle('result',result||s==='pause');
 $('footer').hidden=s==='run';
 action.textContent=({pause:'Продолжить',win:'Повторить',lose:'Ещё раз',ended:'Ещё раз',passed:'Дальше',menu:'Играть'})[s]||'';
 hint.textContent='Веди пальцем · Стрельба автоматическая';
 $('#share').hidden=!result&&s!=='pause';
 $('#share').textContent=s==='pause'?'Закончить игру':'Поделиться';
 prepareResult(result);
 if(s==='passed'||s==='win')globalThis.ArcadeHaptics?.pulse('win');
 if(s==='lose')globalThis.ArcadeHaptics?.pulse('loss');
}
function play(){
 if(sharing)return;
 wake();
 if(state==='passed')changeLevel(level+1);
 else if(state!=='pause'){trackOffset=0;reset()}
 else target=px;
 mode('run');
}
function pause(){if(state==='run')mode('pause')}
action.onclick=play;$('#pause').onclick=pause;
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.code==='KeyP'){if(!e.repeat){if(state==='pause')play();else pause()}return}
 if(e.key.startsWith('Arrow')){e.preventDefault();keys.add(e.key)}
 if(!action.disabled&&(e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target.tagName!=='BUTTON'&&state!=='run'){e.preventDefault();play()}
});
window.addEventListener('keyup',e=>keys.delete(e.key));
function aim(e){
 const b=field.getBoundingClientRect();
 target=clamp((e.clientX-b.left)*W/b.width,19,341)
}
field.onpointerdown=e=>{
 if(state!=='run'||!e.isPrimary)return;
 field.setPointerCapture(e.pointerId);drag=e.pointerId;aim(e);
};
field.onpointermove=e=>{if(state==='run'&&(e.pointerId===drag||e.pointerType==='mouse'))aim(e)};
field.onlostpointercapture=()=>drag=null;
field.oncontextmenu=e=>e.preventDefault();
function burst(x,y,col,n=14){
 for(let j=0;j<n;j++){
  const a=rand()*6.28,v=rand()*150+32;
  bits.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:.2+rand()*.45,col:pick([col,col,'white',gold]),r:2+round(rand()*3)})
 }
}
function say(s,x,y,col=gold){
 words.push({s,x:clamp(x,65,295),y,col,life:.8})
}
function boom(x,y,col,size=1){
 rings.push({x,y,col,size,age:0});
 burst(x,y,col,round(16*size));
 shake=Math.max(shake,Math.min(4.5,1.3*size*size))
}
function finale(win,x,y){
 finish={win,x,y,ttl:win?1.32:.73,stage:0};
 strike=null;bolts=[];shots=[];words=[];drops=[];enemies=[];
 saveRecord();
 if(win)prize=testPrize(level,practice);
 finalLine=win?['Кофе выпит. Беру!','Оформляем до десерта!','Ладно, задержусь.','Это серьёзно. Беру!','Приснилось, что надо брать.','Слышно? Я оплатил!','Внесите меня в базу.','Праздники отменяются. Беру!'][stage()]:pick(['Клиент ушёл думать. Навсегда.','Клиент купил. У другого.','КП прочитано. Ответа нет.','Вас добавили в архив.']);
 fx(win?420:240,win?1050:45,.55,.06,'triangle')
}
function hurt(){
 if(guard>0||finish)return;
 if(shield){
  globalThis.ArcadeHaptics?.pulse('shield');
  shield=false;guard=.82;boom(px,py(),cyan,1.25);fx(830,230,.18,.04);
  say('ЩИТ РАЗБИТ',px,py()-42,cyan);return
 }
 globalThis.ArcadeHaptics?.pulse('hurt');
 guard=1.48;damage=.4;streak=0;lives--;
 boom(px,py(),pink,1.8);
 fx(185,32,.34,.075,'sawtooth');
 if(!lives)finale(false,px,py());
}
function bolt(x,y,vx,vy,kind){
 bolts.push({x,y,vx,vy,kind})
}
function shoot(e){
 const speed=H*(.268+.038*wave)*(1+.46*difficulty());
 const travel=Math.max(.4,(py()-e.y-16)/speed);
 const dx=clamp((px-e.x)*(e.id===5?.54:(.82+.14*difficulty())/travel),-255,255);
 if(e.id===5){
  bossVolley(e,dx,speed)
 }else if(e.id===2){
  for(const d of wave===1?[-40,40]:[-68,0,68])bolt(e.x,e.y+16,dx+d,speed*.86,'paper')
 }else if(e.pair){
  for(const d of [-1,1])bolt(e.x+d*23,e.y+12,dx-d*36,speed,'plasma')
 }else{
  bolt(e.x,e.y+16,dx,e.id===0?speed*.74:speed,e.id===0?'heavy':'plasma')
 }
 fx(315,121,.12,.02,'triangle')
}
function hit(e,s){
 globalThis.ArcadeHaptics?.pulse('hit');
 e.flash=.095;
 if(e.id===6&&!e.cloned){
  e.pair=e.cloned=true;
  e.r=16;boom(e.x,e.y,types[6][1],.72);fx(310,920,.16);
  return
 }
 if(e.pair){
  const side=Math.sign(s.x-e.x)||1;
  e.pair=false;e.solo=-side;e.r=16;e.x-=side*23;
  boom(e.x+side*23,e.y,types[e.id][1],.82);
  score+=50;fx(470,135,.13);
  return
 }
 e.hp--;burst(s.x,e.y+8,types[e.id][1],4);
 if(e.hp>0){
  if(e.id===5&&(e.hp===Math.floor(hpMax()*2/3)||e.hp===Math.floor(hpMax()/3)))drop(e,true);
  if(e.id===5&&e.hp%3===0){
   say('+100',e.x,e.y+62);score+=100;fx(250,110,.14);
   boom(s.x,e.y+24,pink,.84)
  }
  if(e.id===0)fx(220,95,.068,.04,'triangle');
  return
 }
 score+=e.id===5?1500:100+Math.min(5,streak)*20;
 streak++;destroyed++;
 boom(e.x,e.y,types[e.id][1],e.id===5?2.3:1);
 say(pick(['БЕРУ!','ОПЛАЧЕНО','ДОГОВОРИЛИСЬ','КУПЛЕНО!']),e.home||e.x,e.y-16);
 fx(490,90,.16,.048,'sawtooth');
 if(destroyed%4===0&&e.id!==5)drop(e);
 if(e.id===5)finale(true,e.x,e.y)
}
function moveEnemy(e,dt){
 e.age+=dt;e.flash-=dt;
 if(e.id===5){
  const rage=Math.max(0,1-e.hp*3/hpMax());
  e.x=180+108*sin(elapsed*bossSpeed()+.35*sin(elapsed*3)+rage*.18+stage()*.46);
  e.y=Math.max(180,H*.28)+sin(elapsed*(1.55+stage()*.13))*16;
  return
 }
 const speed=Math.max(30,H*waves[wave].speed)*descent();
 e.base+=dt*speed;
 e.y=e.base;
 e.x=e.home+sin(elapsed*(1+wave*.18))*9;
 switch(e.id){
  case 0: // Heavy armour. Lag behind the rest of the line.
   e.y-=Math.min(12,e.age*5);e.x=e.home+sin(elapsed)*4;
   break;
  case 1: { // A short warning precedes the phase shift.
   const phase=e.age%3.25;
   e.warning=phase>1.55&&phase<2;
   e.ghost=phase>=2&&phase<2.8&&e.y<py()-82;
   e.x=e.home+sin(elapsed*2.7)*17;
   break
  }
  case 3: { // Wait, then make up the lost distance in a burst.
   const p=e.age%2.85;
   e.warning=p>=.84&&p<1.53;
   e.dash=p>=1.53&&p<1.81;
   e.y-=clamp(Math.min(p-.84,(1.81-p)*.69/.28),0,.69)*Math.min(40,speed);
   break
  }
  case 4:
   e.warning=e.age>3.1;
   if(e.age>4.35){
    e.hp=0;burst(e.x,e.y,cyan,14);
    say('ВЫШЕЛ ИЗ ЧАТА',e.home,e.y,cyan);
    fx(360,1250,.19,.026,'triangle')
   }
   break;
  case 7:
   if(e.age>=1.65&&!e.called){
    e.called=e.pair=true;e.r=16;
    burst(e.x+23,e.y,cyan,10);fx(620,880,.13,.025,'triangle')
   }
   break
 }
 if(e.pair)e.x=e.home;
 if(e.solo){
  e.rejoin=(e.rejoin||0)+dt*50;
  e.x=e.home+e.solo*Math.max(0,23-e.rejoin);
 }
 if(e.y>=py()-16){e.hp=0;hurt()}
}
function intersects(e,s){
 const dx=Math.abs(e.x-s.x);
 return e.hp>0&&!e.ghost&&(e.pair?Math.abs(dx-23):dx)<e.r+2&&Math.abs(e.y-s.y)<e.r*.61+6
}
function animate(dt){
 shake=Math.max(0,shake-18*dt);damage=Math.max(0,damage-dt);
 for(const q of rings)q.age+=dt;
 rings=rings.filter(q=>q.age<.42);
 for(const q of bits){q.life-=dt;q.x+=dt*q.vx;q.y+=dt*q.vy;q.vy+=dt*215}
 bits=bits.filter(q=>q.life>0);
 for(const w of words){w.life-=dt;w.y-=dt*48}
 words=words.filter(w=>w.life>0);
}
function update(dt){
 animate(dt);
 globalThis.ArcadeHaptics?.danger(!finish&&lives===1&&!shield&&guard<=0&&banner<=0&&transition<=0 ? .35 : 0);
 if(finish){
  finish.ttl-=dt;
  if(finish.win&&finish.stage<5&&finish.ttl<1.17-finish.stage*.16){
   if(finish.stage%2===0)globalThis.ArcadeHaptics?.pulse('boss');
   finish.stage++;boom(finish.x+rand()*92-46,finish.y+rand()*52-26,finish.stage%2?gold:pink,1.6);
   fx(180,48,.21,.045,'sawtooth')
  }
  if(finish.ttl<=0)mode(finish.win?(practice?'win':'passed'):'lose');
  return
 }
 const move=+keys.has('ArrowRight')-keys.has('ArrowLeft');
 if(move)target=clamp(px+move*dt*330,19,341);
 px+=clamp(target-px,-dt*930,dt*930);
 if(transition>0){
  transition-=dt;if(transition<=0)nextWave();
  return
 }
 if(banner>0){banner-=dt;return}
 const enemyDt=slow>0?dt*.52:dt;
 elapsed+=enemyDt;lifeFlash-=dt;guard-=dt;boost-=dt;slow-=dt;rapid-=dt;cool-=dt;
 attack-=enemyDt;spawn-=enemyDt;
 hazards(enemyDt);if(finish)return;
 if(cool<=0){
  for(const vx of boost>0?[-94,0,94]:[0])shots.push({x:px,y:py()-18,vx,hot:rapid>0});
  cool=rapid>0?.083:boost>0?.128:.158;fx(rapid>0?1320:920,440,.056,.014,'triangle')
 }
 if(left&&(spawn<=0||!enemies.length)&&enemies.every(e=>e.base>=217)){
  addRow();spawn=waves[wave].spacing*(1-.36*difficulty())
 }
 for(const e of enemies){
  moveEnemy(e,enemyDt);
  if(finish)return
 }
 if(attack<=0){
  const options=enemies.filter(e=>!e.ghost&&e.hp>0&&e.y<py()-115);
  if(options.length){
   const lead=pick(options);shoot(lead);
   const other=options.filter(e=>Math.abs(e.x-lead.x)>72);
   const tandem=level+wave>=4&&++salvo%(level>=5?2:3)===0;
   if(other.length&&tandem)shoot(pick(other))
  }
  attack=fireInterval()*(wave===4&&enemies[0].hp<=hpMax()/3?.79:1)
 }
 for(const s of shots){
  s.y-=dt*H*(s.hot?1.18:.98);s.x+=s.vx*dt;
  const e=enemies.find(e=>intersects(e,s));
  if(e){hit(e,s);s.y=-30;if(finish)return}
 }
 shots=shots.filter(s=>s.y>0);
 enemies=enemies.filter(e=>e.hp>0);
 for(const b of bolts){
  if(b.sway)b.x+=b.sway*enemyDt*61*cos((b.y/H)*14);
  if(b.accel)b.vy+=H*enemyDt*.16;
  b.x+=b.vx*enemyDt;b.y+=b.vy*enemyDt;
  const r=b.kind==='heavy'?18:15;
  if(Math.abs(b.x-px)<r&&Math.abs(b.y-py())<r){b.y=H+30;hurt();if(finish)return}
 }
 bolts=bolts.filter(b=>b.y<H+15);
 for(const d of drops){
  d.y+=dt*H*.31;
  if(Math.abs(d.x-px)<28&&Math.abs(d.y-py())<22){
   collect(d);d.y=H+40
  }
 }
 drops=drops.filter(d=>d.y<H+20);
 if(!left&&!enemies.length){transition=.54;bolts=[];shots=[];strike=null}
}
