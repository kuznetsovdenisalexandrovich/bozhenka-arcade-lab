'use strict';
const $=q=>document.querySelector(q), field=$('canvas'), c=field.getContext('2d'),
      action=$('#action'), hint=$('#hint'), root=document.documentElement;
const W=360, round=Math.round, sin=Math.sin, cos=Math.cos, rand=Math.random,
 clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), pick=a=>a[Math.floor(rand()*a.length)];
let H=640, t=0, state='menu', images={}, bg=document.createElement('canvas');
function read(key){try{return localStorage.getItem('arcade1.'+key)}catch{}}
function save(key,v){try{localStorage.setItem('arcade1.'+key,v)}catch{}}
let record=+read('best')||0, day=read('theme')==='light', silent=read('silent')==='true', ac;
function soundUI(){
 $('#mute').classList.toggle('off',silent);
 $('#mute').ariaLabel=silent?'Включить звук':'Выключить звук';
}
function wake(){
 if(silent)return;
 try{ac ||= new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}
}
function fx(f,to,len=.09,vol=.035,type='square',delay=0){
 if(silent||!ac||ac.state!=='running')return;
 const osc=ac.createOscillator(),gain=ac.createGain(),start=ac.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(f,start);osc.frequency.exponentialRampToValueAtTime(to,start+len);
 gain.gain.setValueAtTime(vol,start);gain.gain.exponentialRampToValueAtTime(.0001,start+len);
 osc.connect(gain);gain.connect(ac.destination);osc.start(start);osc.stop(start+len);
}
$('#mute').onclick=()=>{silent=!silent;save('silent',silent);soundUI();wake();fx(520,880)};
soundUI();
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
 ['ПОСЛЕ ПРАЗДНИКОВ','#ff306b','#ae184d','#ffcd57',36]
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
 c.font=size+'px Tiny';const w=round(c.measureText(s).width)+14,h=size+9;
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
 print('РЕКОРД  '+String(record).padStart(6,'0'),180,H*.058,18,high,280,'center',false);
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
const keys=new Set();
const py=()=>H*.82;
function resizeMatch(old){
 if(!shots)return;
 for(const item of [...shots,...bolts,...drops,...bits,...words,...enemies])item.y*=H/old;
}
function reset(){
 px=target=180;score=wave=streak=destroyed=0;lives=3;
 enemies=[];shots=[];bolts=[];drops=[];bits=[];words=[];
 cool=guard=boost=0;nextWave()
}
function nextWave(){
 wave++;elapsed=0;banner=1.35;attack=wave===4?1.8:3.1;spawn=0;
 left=[0,3,4,5,0][wave];bolts=[];shots=[];
 if(wave===4){
  lives=Math.min(3,lives+1);enemies.push({id:5,x:180,y:144,hp:36,r:57,flash:0,age:0});
  fx(190,55,.8,.07,'sawtooth')
 }else{addRow(216);addRow();spawn=3;fx(350,740,.2);fx(450,900,.2,.04,'square',.12)}
}
function addRow(y=106){
 const n=[0,3,4,5][wave]-left;
 const rows=[[2,0,3],[1,3,2],[0,2,1],[4,0,3],[1,2,4]];
 rows[(n+wave-1)%5].forEach((id,i)=>{
  const x=60+i*120;
  enemies.push({x,home:x,y,id,age:0,r:23,flash:0,hp:types[id][4],ghost:false})
 });
 left--;
}
function mode(s){
 state=s;drag=null;keys.clear();
 document.body.classList.toggle('playing',s==='run');
 $('footer').hidden=s==='run';
 action.textContent=({pause:'Продолжить',win:'Ещё раз',lose:'Ещё раз',menu:'Играть'})[s]||'';
 hint.textContent=s==='menu'?'Веди пальцем · Стрельба автоматическая':s==='pause'?'Веди пальцем, чтобы двигаться':'Рекорд на устройстве · '+record;
}
function play(){
 wake();if(state!=='pause')reset();
 else {guard=Math.max(guard,1);target=px}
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
 if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target.tagName!=='BUTTON'&&state!=='run'){e.preventDefault();play()}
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
function end(win){
 if(score>record){record=score;save('best',score)}
 finalLine=win?'Праздники отменяются. Беру!':pick(['Клиент ушёл думать. Навсегда.','Клиент купил. У другого.','КП прочитано. Ответа нет.','Вас добавили в архив.']);
 mode(win?'win':'lose');
 fx(win?420:240,win?1050:45,.55,.06,'triangle')
}
function burst(x,y,col,n=14){
 for(let j=0;j<n;j++){
  const a=rand()*6.28,v=rand()*150+32;
  bits.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:.2+rand()*.45,col:pick([col,col,'white',gold]),r:2+round(rand()*3)})
 }
}
function say(s,x,y,col=gold){
 words.push({s,x:clamp(x,65,295),y,col,life:.8})
}
function hurt(){
 if(guard>0)return;
 guard=2.1;streak=0;lives--;burst(px,py(),pink,24);
 fx(185,32,.34,.08,'sawtooth');
 if(!lives)end(false);
}
function shoot(e){
 const speed=H*(.245+.037*wave);
 const dx=clamp((px-e.x)*.46,-113,113);
 const spread=e.id===5?[-96,0,96]:e.id===2?[-35,35]:[0];
 for(const d of spread)bolts.push({x:e.x,y:e.y+18,vx:dx+d,vy:speed,paper:e.id===2});
 fx(315,121,.12,.02,'triangle')
}
function hit(e){
 e.flash=.095;e.hp--;
 burst(e.x,e.y+8,types[e.id][1],4);
 if(e.hp>0){
  if(e.id===5&&e.hp%3===0){say('+100',e.x,e.y+56);score+=100;fx(250,110,.14)}
  return
 }
 score+=e.id===5?1500:100+Math.min(5,streak)*20;
 streak++;destroyed++;
 burst(e.x,e.y,types[e.id][1],28);
 say(pick(['БЕРУ!','ОПЛАЧЕНО','ДОГОВОРИЛИСЬ','КУПЛЕНО!']),e.x,e.y);
 fx(490,90,.16,.054,'sawtooth');
 if(destroyed%4===0&&e.id!==5)drops.push({x:e.x,y:e.y,heal:lives<3&&destroyed%8===0});
 if(e.id===5)end(true);
}
function update(dt){
 elapsed+=dt;banner-=dt;guard-=dt;boost-=dt;cool-=dt;attack-=dt;
 const move=+keys.has('ArrowRight')-keys.has('ArrowLeft');
 if(move)target=clamp(px+move*dt*330,19,341);
 px+=clamp(target-px,-dt*930,dt*930);
 if(cool<=0){
  for(const vx of boost>0?[-94,0,94]:[0])shots.push({x:px,y:py()-18,vx});
  cool=boost>0?.117:.158;fx(920,440,.056,.014,'triangle')
 }
 spawn-=dt;
 if(left&&(spawn<=0||!enemies.length)&&enemies.every(e=>e.y>210)){
  addRow();spawn=[0,3.45,3.05,2.7][wave]
 }
 for(const e of enemies){
  e.age+=dt;e.flash-=dt;
  if(e.id===5){
   e.x=180+108*sin(elapsed*(1.16)+.35*sin(elapsed*3));
   e.y=Math.max(178,H*.28)+sin(elapsed*2)*16;
  }else{
   e.y+=dt*Math.max(31,H*[0,.046,.057,.071][wave]);
   e.x=e.home+sin(elapsed*(1+wave*.18))*(e.id===4?8:4);
   e.ghost=e.id===1&&e.age%3.1>2.42;
   if(e.y>=py()-12){e.hp=0;hurt();if(state!=='run')return}
  }
 }
 if(attack<=0){
  const options=enemies.filter(e=>!e.ghost&&e.hp>0&&e.y<py()-105);
  if(options.length)shoot(pick(options));
  attack=[0,2.45,1.65,1.22,1.05][wave]
 }
 for(const s of shots){
  s.y-=dt*H*.98;s.x+=s.vx*dt;
  const e=enemies.find(e=>e.hp>0&&!e.ghost&&Math.abs(e.x-s.x)<e.r+2&&Math.abs(e.y-s.y)<e.r*.61+6);
  if(e){s.y=-30;hit(e);if(state!=='run')return}
 }
 shots=shots.filter(s=>s.y>0);
 enemies=enemies.filter(e=>e.hp>0);
 for(const b of bolts){
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(Math.abs(b.x-px)<15&&Math.abs(b.y-py())<15){b.y=H+30;hurt();if(state!=='run')return}
 }
 bolts=bolts.filter(b=>b.y<H+15);
 for(const d of drops){
  d.y+=dt*H*.31;
  if(Math.abs(d.x-px)<28&&Math.abs(d.y-py())<22){
   if(d.heal&&lives<3){lives++;say('+1 ЖИЗНЬ',px,py()-38)}
   else {boost=5;say('ТРОЙНОЙ ЗАЛП',px,py()-38,cyan)}
   d.y=H+40;score+=50;fx(510,1330,.19)
  }
 }
 drops=drops.filter(d=>d.y<H+20);
 for(const q of bits){q.life-=dt;q.x+=dt*q.vx;q.y+=dt*q.vy;q.vy+=dt*215}
 bits=bits.filter(q=>q.life>0);
 for(const w of words){w.y-=dt*54;w.life-=dt}
 words=words.filter(w=>w.life>0);
 if(!left&&!enemies.length)nextWave()
}
function hud(){
 box(0,0,W,44,'#100935ef');box(0,43,W,1,'#6553bd');
 sprite('coin',23,22,20,14);print(String(score).padStart(6,'0'),44,22,19,gold,87,'left');
 print(wave===4?'БОСС':'ВОЛНА '+wave,185,22,18,cyan);
 for(let i=0;i<3;i++){c.globalAlpha=i<lives?1:.22;sprite('buddy',273+30*i,22,20)}
 c.globalAlpha=1;
}
function over(){
 box(0,0,W,H,'#0e0836db');
 const win=state==='win',paused=state==='pause';
 const y=H*.25;
 if(win)for(let i=0;i<26;i++)star(10+(i*61)%340,(t*57+i*97)%H,3,i%2?gold:cyan);
 hero(180,y-36+5*sin(t*3),5);
 headline(paused?'ПАУЗА':win?'ПОБЕДА!':'GAME OVER',H*.388,52,300,!paused);
 print(paused?'Возражения подождут':finalLine,180,H*.50,20,'#fff',320);
 print('СЧЁТ  '+score,180,H*.61,30,gold);
 print(wave===4?'Босс · После праздников':'Волна '+wave+' из 3',180,H*.69,19,cyan)
}
function match(dt){
 if(state==='run'){while(dt>0&&state==='run'){update(Math.min(dt,1/60));dt-=1/60}}
 if(state!=='run'){over();return}
 for(const s of shots){
  box(s.x-3,s.y-6,6,14,'#146bdb');box(s.x-2,s.y-6,4,11,cyan);box(s.x-1,s.y-6,2,8,'white')
 }
 for(const e of enemies){
  if(e.ghost)c.globalAlpha=.27;
  ufo(e.id,e.x,e.y,e.id===5?5:2);
  if(e.flash>0){c.globalAlpha=.8;star(e.x,e.y,11,'white')}
  c.globalAlpha=1;
  if(e.id===5){
   bubble('ДАВАЙТЕ ПОСЛЕ ПРАЗДНИКОВ',180,76,5,18);
   for(let j=0;j<12;j++){
    box(51+j*22,103,16,9,ink);
    box(53+j*22,105,12,5,j*3<e.hp?pink:'#493276')
   }
  }else{
   bubble(types[e.id][0],e.x,e.y-35,e.id,15);
   if(e.id===0)for(let i=0;i<e.hp;i++)box(e.x-15+i*8,e.y+22,6,3,gold)
  }
 }
 for(const q of bits){c.globalAlpha=Math.min(1,q.life*4);box(q.x,q.y,q.r,q.r,q.col)}
 c.globalAlpha=1;
 for(const d of drops){
  box(d.x-13,d.y-13,26,26,ink);box(d.x-11,d.y-11,22,22,d.heal?pink:gold);
  if(d.heal)sprite('buddy',d.x,d.y,18);else sprite('coin',d.x,d.y,20,14);
 }
 if(guard>0&&Math.floor(t*10)%2)c.globalAlpha=.5;
 hero(px,py(),3,guard>0);c.globalAlpha=1;
 for(const b of bolts){
  if(b.paper){
   box(b.x-6,b.y-8,13,16,'#bd2763');box(b.x-5,b.y-7,11,14,'#fff');print('КП',b.x,b.y,10,ink,10,'center',false)
  }else{
   box(b.x-6,b.y-6,12,12,ink);box(b.x-5,b.y-5,10,10,'#ff1757');box(b.x-2,b.y-2,4,4,'#ffff94')
  }
 }
 for(const w of words){
  c.globalAlpha=Math.min(1,w.life*4);box(w.x-62,w.y-11,124,22,ink);print(w.s,w.x,w.y,15,w.col,116);
 }
 c.globalAlpha=1;
 hud();
 if(banner>0&&H>555){
  c.globalAlpha=Math.min(1,banner*3);
  box(34,H*.51,292,56,'#130836ed');
  print(['','ВОЛНА 1','ВОЛНА 2','ВОЛНА 3','БОСС'][wave],180,H*.51+17,21,gold);
  print(['','Сбивай тарелки, лови монеты','Берегись летящих КП','Не пропускай тарелки','12 месяцев до сделки'][wave],180,H*.51+39,16);
  c.globalAlpha=1;
 }
 const status=boost>0?'Тройной залп · '+Math.ceil(boost)+' с':elapsed<6&&wave===1?'Веди пальцем влево и вправо':'';
 if(status){box(34,H*.927-15,292,30,'#110936df');print(status,180,H*.927,17,boost>0?gold:cyan)}
 else for(let j=-1;j<2;j++)box(164+j*42,H*.94,32,3,'#9377ef88')
}
