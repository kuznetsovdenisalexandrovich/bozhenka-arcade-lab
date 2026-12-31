'use strict';
// Positions are fractions of the lane. The same course and steering work on every screen.
const ctx=field.getContext('2d'),X=.205;
let g,W,H,unit,held=false;
const quotes=['«Мы сами. У нас две лопаты».','«Это вы нам снег подбросили?»','«Снег? Вам в отдел осадков».','«Занято. Я откапываю машину».','«Мы уже наняли дворника».','«Скиньте прайс. Прямо в сугроб».','«Нет, нам бы наоборот. Мы каток».','«Бюджет на уборку заморозили».','«Может, весной?»','«Нас уже чистит конкурент».','«Это квартира, а не склад».','«Снег не наш, это с крыши».','«У нас всё по тендеру».','«Директор уехал в тёплые края».','«Я на лыжах. Мне нормально».','«Уже убрали. Правда, на соседний двор».','«Нет, спасибо. Мы на удалёнке».','«Снег? У нас он по документам убран».','«Звоните летом, обсудим».','«Вы вчера звонили на этот номер».'];
const districts=['Окраина','Спальный район','Вокзал','Деловой центр','Набережная','Северный порт'];
function district(n){return districts[(n-1)%districts.length]}
function newShift(level=1){
 const n=level-1;
 g={level,life:n?g.life:3,total:n?g.total:0,shield:n&&g.shield,combo:n?g.combo:0,hits:0,goal:24+Math.min(20,4*n),dialed:0,meetings:0,booked:n?g.booked:0,call:null,
 pool:n?g.pool:Array.from(leads.keys()),player:.53,vy:0,
 time:0,speed:.308+.258*(1-Math.exp(-n*.18)),gap:.535-.322*(1-Math.exp(-n*.215)),
 gates:[],tail:[],stars:[],id:0,shake:0,flash:0,wait:0,reply:'',timeout:0,history:0};
 if(!n)for(let i=g.pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [g.pool[i],g.pool[j]]=[g.pool[j],g.pool[i]]
 }
 for(let i=0;i<3;i++)addGate();
}
function addGate(){
 if(g.id>=g.goal)return;
 const last=g.gates.at(-1),first=g.id===0;
 let y=first?.375:.255+Math.random()*.49;
 if(last){
  if(Math.abs(y-last.base)<.135)y=last.base>.5?last.base-.18:last.base+.18;
  y=clamp(y,last.base-.31,last.base+.31);
 }
 y=clamp(y,g.gap/2+.055,.945-g.gap/2);
 const moving=g.level>=2&&!first&&((g.id+g.level)%3===0||g.level>=5&&g.id%2===0);
 const r={x:first?.56:last.x+.525,y,base:y,id:g.id++,moving,got:false,passed:false,hit:false,bonus:g.level>=3&&!first&&g.id%7===0};
 g.gates.push(r);
}
function report(words,time=1.6){g.reply=words;g.timeout=time;$('#reply').textContent=words}
function hud(){
 $('#level').textContent='Звонки '+g.dialed+'/'+g.goal;
 $('#hud').style.setProperty('--filled',(100*g.dialed/g.goal)+'%');
 $('#score').textContent='Встречи '+g.meetings;
 $('#lives').innerHTML=Array.from({length:3},(_,i)=>'<svg viewBox="0 0 11 10" aria-hidden="true" fill="currentColor" opacity="'+(i<g.life?1:.21)+'"><path d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1Z"/></svg>').join('');
 $('#lives').setAttribute('aria-label','Жизни '+g.life+' из 3');
}
function shards(x,y,n){
 for(let i=0;i<n&&!reduced;i++)
  g.stars.push({x,y,vx:Math.random()*.52-.31,vy:Math.random()*.46-.23,l:Math.random()*.34+.15})
}
function countdown(){
 const n=g.goal-g.dialed;
 report('До конца смены '+(n===1?'один звонок':n+' звонка'),2.1)
}
function closeNumber(a){
 if(a.closed)return;
 a.closed=true;g.dialed++;
 hud();
 if(!g.life){g.wait=.55;return}
 // Stop the course while a prospect is speaking. A conversation is never timed.
 if(a.got&&g.hits%6===2){openCall();return}
 if(g.dialed===g.goal){report('Последний номер набран. Подводим итоги…');g.wait=1.15}
 else if(g.goal-g.dialed<=3)countdown()
}
function collect(a){
 a.got=true;g.hits++;g.combo++;g.total++;
 shards(a.x,a.y,20);
 fx(860,860,.13,.06,'sine');fx(1140,1140,.14,.05,'sine',.09);
 pulse('bonus');
 if(a.bonus&&g.life<3){g.life++;report('Клиент перезвонил! Жизнь +1')}
 else if(g.combo>=3&&!g.shield){
  g.shield=true;g.combo=0;report('Три подряд! Защита от удара.',2);
  fx(1500,1980,.27,.05,'sine',.16)
 }else report(quotes[(g.total-1)%quotes.length]);
 closeNumber(a);
}
function crash(a){
 a.hit=true;g.combo=0;g.shake=.23;g.flash=.23;
 shards(X,g.player,28);
 fx(185,42,.35,.1,'triangle');fx(113,64,.28,.05,'sawtooth',.08);
 if(g.shield){g.shield=false;pulse('shield');report('Защита сработала. Линия цела.')}
 else{g.life--;pulse('hurt');report('Связь оборвалась. Жизнь −1');hud()}
 closeNumber(a);
 if(!g.life)return
 // Broken ice no longer has a hitbox. Guide the signal just inside the gap.
 g.player=clamp(g.player,a.y-g.gap*.42,a.y+g.gap*.42);g.vy=0
}
function step(dt){
 g.time+=dt;
 for(let p of g.stars){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*.32;p.l-=dt}
 if(g.stars.length)g.stars=g.stars.filter(p=>p.l>0);
 g.shake=Math.max(0,g.shake-dt);g.flash=Math.max(0,g.flash-dt);
 if(g.wait>0){g.wait-=dt;if(g.wait<=0)finish();return}
 if(g.timeout>0){
  g.timeout-=dt;
  if(g.timeout<=0)report(g.shield?'Защита активна':'Смена '+g.level+'   /   Ответили '+g.hits,0)
 }
 const sp=g.speed+.025*g.dialed/g.goal,dx=sp*dt;
 const steer=.46+(sp-.308)*.95;
 g.vy+=((held?-steer:steer)-g.vy)*(1-Math.exp(-12*dt));
 g.player=clamp(g.player+dt*g.vy,.022,.978);
 if(g.player===.022||g.player===.978)g.vy=0;
 for(let p of g.tail)p.x-=dx;
 if((g.history-=dt)<=0){g.tail.push({x:X,y:g.player});g.history=.012}
 while(g.tail[0]?.x<-.02)g.tail.shift();
 for(const a of g.gates){
  a.x-=dx;
  if(a.moving)a.y=a.base+Math.min(.091,.027+g.level*.009)*Math.sin(g.time*(2.18+Math.min(1.48,g.level*.135))+a.id);
  if(a.closed||a.hit||a.passed)continue;
  const u=Math.abs(a.x-X),v=Math.abs(a.y-g.player);
  if(u<.04&&v>g.gap/2-.009){crash(a);if(g.wait)return;continue}
  if(!a.got&&Math.hypot(u/.062,v/.089)<1){collect(a);if(g.wait||g.call)return}
  if(a.x<X-.063){
   a.passed=true;
   g.combo=0;report('Длинные гудки. Не ответили.',1);fx(410,410,.28,.036,'sine');closeNumber(a);if(g.wait)return
  }
 }
 if(g.gates[0]?.x<-.12){g.gates.shift();addGate()}
}
function sizeLane(){
 const d=Math.min(2,window.devicePixelRatio||1);
 W=field.clientWidth;H=field.clientHeight;
 if(!W||!H)return;
 field.width=Math.round(W*d);field.height=Math.round(H*d);
 ctx.setTransform(d,0,0,d,0,0);
 unit=clamp(Math.min(W/370,H/440),.72,1.42)
}
function circle(x,y,r,f){
 ctx.fillStyle=f;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function barrier(a,top){
 const c=ctx,x=a.x*W,w=.038*W,b=(top?a.y-g.gap/2:1-a.y-g.gap/2)*H;
 if(b<2)return;
 c.save();c.translate(x,top?0:H);if(!top)c.scale(1,-1);
 c.fillStyle='#06080c';c.strokeStyle='#c2ccd4';c.lineWidth=1.3;
 c.beginPath();c.moveTo(-w,-1);
 for(let i=0;i<b-15;i+=13)c.lineTo(-w+Math.sin(i+a.id)*2,i);
 c.lineTo(-w*.86,b-6);c.lineTo(-w*.52,b-12);c.lineTo(-w*.15,b);c.lineTo(w*.14,b-10);
 c.lineTo(w*.57,b-4);c.lineTo(w,b-19);c.lineTo(w,-1);c.fill();c.stroke();
 c.clip();
 c.fillStyle='#343b44';c.fillRect(-w,0,w*.5,b);c.fillStyle='#8994a1';c.fillRect(-w,0,2,b);
 for(let i=0;i<7;i++){
  const p=w*(i*2/7-1),k=13+Math.abs(Math.sin(i+a.id))*Math.min(65,b*.64);
  c.fillStyle=['#a9b5c3','#eff6ff','#707987'][i%3];
  c.beginPath();c.moveTo(p,b-k);c.lineTo(p+w*.32,b-k*.33);c.lineTo(p+w*.32,b);c.lineTo(p-1,b);c.fill()
 }
 c.strokeStyle='#78848d';c.lineWidth=1.5;
 for(let i=b-48;i>0;i-=29){c.beginPath();c.moveTo(-w,i-9);c.lineTo(w,i);c.stroke()}
 c.restore()
}
const handset=new Path2D('M-8 -10 L-4 -10 L-2 -5 L-5 -2 Q-2 3 2 5 L5 2 L10 4 L10 9 Q6 13 -4 6 Q-13 -2 -10 -9Z');
function drawLane(){
 if(!W||!H)return;
 const c=ctx;
 c.clearRect(0,0,W,H);c.save();
 if(!reduced&&g.shake>0)c.translate(Math.sin(g.time*91)*g.shake*12,Math.cos(g.time*111)*g.shake*15);
 for(let a of g.gates){
  if(a.x>1.1||a.hit)continue;
  const x=a.x*W,y=a.y*H;
  barrier(a,true);barrier(a,false);
  if(!a.got&&!a.passed){
   const u=unit*(1+(reduced?0:.045*Math.sin(g.time*6+a.id)));
   c.save();c.translate(x,y);c.scale(u,u);
   circle(0,0,23,'#f5faff30');circle(0,0,18,'#fff');c.fillStyle='#090b0e';
   if(a.bonus&&g.life<3){c.fillRect(-3,-10,6,20);c.fillRect(-10,-3,20,6)}
   else{
    c.fill(handset);
    if(!reduced){
     const wave=(g.time*1.35+a.id)%1;
     c.strokeStyle='rgba(245,248,255,'+(1-wave)+')';c.lineWidth=2;
     for(const side of [0,Math.PI]){c.beginPath();c.arc(0,0,21+wave*11,side-.46,side+.46);c.stroke()}
    }
   }
   if(a.moving){
    for(let d of [-1,1]){c.beginPath();c.moveTo(-5,d*25);c.lineTo(5,d*25);c.lineTo(0,d*31);c.fillStyle='white';c.fill()}
   }
   c.restore()
  }
 }
 const x=X*W,y=g.player*H;
 const trail=c.createLinearGradient(0,0,x,0);trail.addColorStop(0,'#ffffff00');trail.addColorStop(1,'#ffffff');
 c.strokeStyle=trail;c.lineWidth=3*unit;c.beginPath();c.moveTo(0,(g.tail[0]?.y??g.player)*H);
 for(const p of g.tail)c.lineTo(p.x*W,p.y*H);c.lineTo(x,y);c.stroke();
 if(g.shield){circle(x,y,19*unit,'#eefaff28');c.strokeStyle='#fff';c.lineWidth=1.4;c.stroke()}
 circle(x,y,15*unit,'#e1efff44');circle(x,y,10*unit,'#ffffff66');circle(x,y,7.2*unit,'white');
 if(!g.shield&&g.combo>0){
  for(let i=0;i<3;i++)circle(x+(i-1)*7*unit,y+(y>H-30*unit?-19:19)*unit,2*unit,i<g.combo?'white':'#ffffff55')
 }
 c.fillStyle='#fff';
 for(let p of g.stars){c.globalAlpha=clamp(p.l*5,0,1);c.fillRect(p.x*W,p.y*H,3,3)}
 if(g.flash&&!reduced){c.globalAlpha=g.flash;c.fillRect(0,0,W,H)}
 c.restore()
}
