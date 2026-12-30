'use strict';
// World coordinates are in arcade pixels, measured upwards. No DOM or wall clock here.
const Tower=(()=>{
 const W=360, gravity=1520, jump=650, boost=888, speed=480;
 const limit=(v,a,b)=>Math.max(a,Math.min(v,b));
 const labels={start:'СТАРТ',firm:'ПРЕДОПЛАТА',promise:'ОПЛАЧУ СЕГОДНЯ',split:'РАССРОЧКА',move:'ДОГОВОР',big:'КРУПНЫЙ ЧЕК',piece:''};
 const powers={ice:'Холодный звонок',magnet:'Магнит',shield:'Страховка'};
 const quota=level=>Math.round(100*Math.pow(1.3,Math.min(level-1,110)))*10;
 const compact=n=>n<1e6?String(n):n<1e9?(n/1e6).toFixed(2)+'М':n<1e12?(n/1e9).toFixed(2)+'МЛРД':n.toExponential(2).replace('e+','E');
 function create(h,seed){
  const g={h,seed:seed>>>0||1,played:0,age:0,x:180,vx:0,y:0,vy:jump,cam:-142,lava:-102,
   peak:0,tiles:[],loot:[],events:[],lastId:0,level:1,goal:quota(1),sum:0,score:0,streak:0,
   deals:0,last:0,coins:0,bestStreak:0,magnet:0,ice:0,shield:0,rocket:false,dead:false,freeze:false};
  g.tiles.push({x:180,y:0,base:180,w:126,kind:'start',id:0,hit:true,amp:0});
  populate(g);
  return g;
 }
 function rnd(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
 function add(g){
  const i=++g.lastId,prev=g.tiles.at(-1),d=limit((g.level-1)*.92+i/45,0,10);
  let k='firm';
  if(i<8)k=['','firm','firm','promise','move','split','firm','big'][i];
  else{
   const r=rnd(g);
   k=i%10===7?'big':r<.13+.012*d?'promise':r<.3+.02*d?'move':r<.46+.022*d?'split':'firm';
   if(prev.kind===k&&k!=='firm')k='firm';
  }
  const w=Math.round(({firm:116,big:116,promise:141,move:110,split:112})[k]-d*2.7);
  const amp=k==='move'?Math.round(17+d*1.6):0;
  const edge=w*.5+amp+6;
  let x=limit(prev.base+(rnd(g)<.5?-1:1)*(83+rnd(g)*50+1.6*d),edge,W-edge);
  if(Math.abs(x-prev.base)<60)x=limit(prev.base+(prev.base<180?108:-108),edge,W-edge);
  if(i<6)x=[0,269,138,238,94,218][i];
  const y=prev.y+Math.round(i<4?82:78+1.45*d+rnd(g)*16);
  const p={kind:k,id:i,x,base:x,y,w,amp,phase:rnd(g)*6.28,rate:1.75+d*.18,hit:false};
  g.tiles.push(p);
  const gift=i%6===4?['magnet','ice','shield'][Math.floor(i/6)%3]:null;
  if(gift)g.loot.push({x,y:y+32,kind:gift,p});
  else if(i<4||rnd(g)>.15){
   const count=i%5===0?3:1;
   for(let j=0;j<count;j++)g.loot.push({x:x+(j-(count-1)/2)*27,y:y+32,offset:(j-(count-1)/2)*27,kind:'coin',p});
  }
 }
 function populate(g){
  while(g.tiles.at(-1).y<g.cam+g.h+230)add(g);
  while(g.tiles.length>1&&g.tiles[0].y<g.cam-80)g.tiles.shift();
  g.loot=g.loot.filter(a=>!a.taken&&a.y>=g.cam-15);
 }
 function give(g,n){
  // Quotas rise faster than payouts at first. Late-game quotas are kept playable.
  const value=Math.round(n*Math.max(1,g.goal/2050)/5)*5;
  g.score+=value;g.sum+=value;
  return value;
 }
 function collect(g,o){
  o.taken=true;
  if(o.kind==='coin'){
   g.coins++;
   g.events.push({what:'coin',x:o.x,y:o.y,value:give(g,15)});
  }else{
   if(o.kind==='shield')g.shield=1;
   else g[o.kind]=o.kind==='ice'?5:7;
   g.events.push({what:o.kind,x:o.x,y:o.y});
  }
 }
 function land(g,p){
  g.y=p.y;g.rocket=p.kind==='big'&&!p.hit;g.vy=g.rocket?boost:jump;
  const clean=!p.hit&&p.id>g.last;
  if(!p.hit){
   g.deals++;
   g.streak=clean?g.streak+1:1;
   g.bestStreak=Math.max(g.bestStreak,g.streak);g.last=Math.max(g.last||0,p.id);
   p.hit=true;
   const val=give(g,(p.kind==='big'?120:50)+Math.min(5,g.streak-1)*5);
   g.events.push({what:p.kind,x:g.x,y:p.y,value:val,combo:g.streak});
  }else{
   g.streak=0;g.events.push({what:'hop',x:g.x,y:p.y});
  }
  p.bounce=.14;
  if(p.kind==='promise')p.gone=true;
  if(p.kind==='split')p.broken=true;
  if(p.kind==='piece')p.gone=true;
  g.peak=Math.max(g.peak,p.y);
  if(g.sum>=g.goal){
   g.sum-=g.goal;g.goal=quota(++g.level);g.freeze=g.level===2;
   g.events.push({what:'level',x:g.x,y:p.y});
  }
 }
 function tick(g,dt,target,axis){
  if(g.freeze||g.dead)return;
  g.played+=dt;g.age+=dt;
  g.ice=Math.max(0,g.ice-dt);g.magnet=Math.max(0,g.magnet-dt);
  const d=Math.min(1,(g.level-1)/10+g.deals/320);
  if(g.ice<=0)g.lava+=(27+51*d+Math.min(12,g.played/19))*dt;
  // Keep the fire in view even after a chain of big deals. Ice still buys a full five seconds.
  const chase=g.peak-.415*g.h;
  g.lava+=Math.max(0,chase-g.lava)*(1-Math.exp(-4*dt));
  const dest=Math.max(g.peak-Math.min(g.h*.52,g.h-218),g.y-g.h*.64,-142);
  g.cam=Math.max(g.cam,g.lava-38,g.cam+(dest-g.cam)*(1-Math.exp(-7*dt)));
  // During a rocket jump the surface follows the camera, including the frozen crust.
  g.lava=Math.max(g.lava,g.cam+38);
  const old=g.y;
  g.y+=g.vy*dt-gravity*dt*dt/2;g.vy-=gravity*dt;
  let dx=axis?speed*dt*axis:target==null?0:limit(target-g.x,-speed*dt,speed*dt);
  g.vx+=(dx/dt-g.vx)*Math.min(1,dt*18);
  g.x=limit(g.x+dx,14,W-14);
  for(const p of g.tiles){
   if(p.amp)p.x=p.base+p.amp*Math.sin(g.age*p.rate+p.phase);
   if(p.bounce)p.bounce=Math.max(0,p.bounce-dt);
  }
  for(const o of g.loot){
   if(o.taken)continue;
   if(!o.free)o.x=o.p.x+(o.offset||0);
   let dist=Math.hypot(g.x-o.x,g.y+16-o.y);
   if(o.kind==='coin'&&dist<(g.magnet?166:g.rocket?92:39)){
    o.free=true;const u=Math.min(1,dt*650/Math.max(1,dist));
    o.x+=(g.x-o.x)*u;o.y+=(g.y+16-o.y)*u;
   }
   if(dist<(o.kind==='coin'?26:34))collect(g,o);
  }
  if(g.vy<=0){
   g.rocket=false;
   for(let i=g.tiles.length-1;i>=0;i--){
    const p=g.tiles[i];
    if(p.gone||p.y>old||p.y<g.y||p.y<=g.lava)continue;
    const dist=Math.abs(g.x-p.x);
    if(dist>p.w/2+9||(p.broken&&dist<10))continue;
    if(p.broken)p.kind='piece';
    land(g,p);break;
   }
  }
  if(g.y<=g.lava){
   if(g.shield){
    g.shield=0;g.y=g.lava+4;g.vy=boost;g.rocket=true;g.ice=Math.max(2,g.ice);
    g.events.push({what:'rescue',x:g.x,y:g.y});
   }else{
    g.dead=true;g.events.push({what:'death',x:g.x,y:g.lava});return;
   }
  }
  if(g.tiles.at(-1).y<g.cam+g.h+150||g.tiles[0].y<g.cam-80)populate(g);
 }
 return {create,tick,labels,powers,quota,compact,limit,jump,boost,gravity,speed};
})();
if(typeof module!=='undefined')module.exports=Tower;
