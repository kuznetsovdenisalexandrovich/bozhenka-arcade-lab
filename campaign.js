'use strict';
const trial=Number(new URLSearchParams(location.search).get('test'));
const practice=Number.isSafeInteger(trial)&&trial>0;
const bossPractice=practice&&new URLSearchParams(location.search).get('boss')==='1';
let level=practice?trial:1,land,prize='',rating=Number(read('level'))||0;
const rank=()=>level-1;
const difficulty=()=>rank()/(rank()+3.5);
const stage=()=>worldIndex(level);
const zone=()=>worldFor(level);
const hpMax=()=>Math.round((36+2*rank())*1.30);
const bossSpeed=()=>1.29+.79*difficulty();
function changeLevel(n){
 level=n;prize='';land=landscape(n,Math.round(H/2));
 wave=bossPractice?3:0;enemies=[];drops=[];bits=[];words=[];rings=[];finish=null;
 shake=damage=transition=cool=guard=boost=0;px=target=180;
 lives=Math.max(3,lives);shield=false;destroyed=lifeFlash=slow=rapid=lootCount=0;nextWave()
}
function incomingRow(row,i){
 if(level===1)return row;
 const shift=(stage()+i+wave)%3;
 const result=row.slice(shift).concat(row.slice(0,shift));
 if(level>2&&i===2)result[1]=[0,2,1,7,3,6,2,7][stage()];
 return result
}
// A wide volley always has a shorter answer. Aimed shots replace a lane.
const bossPatterns=[
 [[-49,49],[-100,0,100]],
 [[-108,0,108],[-62,62]],
 [[-90,-10,70],[-70,10,90],[-58,58]],
 [[-110,-30,30,110],[-57,57],[-104,0,104],[-64,64]],
 [[-90,0,90],[0],[-52,52],[-144,-72,0,72,144],[-60,60],[0]],
 [[-140,-50,50,140],[-60,60],[-105,0,105],[-148,-74,0,74,148],[-66,66],[-91,0,91]],
 [[-144,-48,48,144],[-100,0,100],[-64,64],[-140,-70,0,70,140],[-52,52],[-86,0,86]],
 [[-142,-66,0,66,142],[-63,63],[-103,-32,32,103],[-98,0,98]]
];
const crossfire=[-144,-72,0,72,144];
function bossVolley(e,dx,speed){
 const s=stage(),beat=pattern++,angry=e.hp<=hpMax()/3;
 const seq=bossPatterns[s];
 let fan=seq[beat%seq.length];
 if(level>8&&s<4)fan=beat%4===2?crossfire:beat%4===3?[-62,62]:fan;
 // Never combine a wide fan with a charging beam.
 if(strike&&!strike.fired&&fan.length>3)fan=[-64,64];
 const kind=['plasma','heavy','paper','plasma','heavy','plasma','paper','plasma'][s];
 const y=e.y+32,distance=py()-y,rate=difficulty();
 // Preserve reaction time on short displays, including the final third.
 const vy=Math.min(H*.42*(1+.11*rate)*(angry?1.04:1)*(kind==='heavy'?.94:1),
                   (distance-(kind==='heavy'?18:15))/(1.02-.14*rate));
 const aimed=fan.length===1||level>=2&&beat%3===1;
 const scale=1+.12*rate;
 for(const d of fan){
  const vx=aimed&&d===0?clamp((px-e.x)*vy/distance,-310,310):dx+d*scale;
  const b={x:e.x,y,vx,vy,kind};
  if(s===3||s===7)b.sway=d<0?-1:1;
  if(s===5&&beat%2===0)b.accel=true;
  bolts.push(b)
 }
}
function nextAttack(){
 if(wave!==4)return fireInterval();
 const angry=enemies[0].hp<=hpMax()/3;
 return .98*(1-.23*difficulty())*(angry?.90:1)
}
function bossArt(x,y,s){
 const id=zone().hue,d=s/5;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(d,d);
 // Side pods, shields and antennae identify the eight flagships.
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  const a=types[id][3],b=types[id][1];
  switch(stage()){
   case 0:box(33,-26,5,31,b);star(35,-27,6,gold);break;
   case 1:box(30,-18,27,19,ink);box(33,-15,21,12,a);box(39,-13,15,4,b);break;
   case 2:box(41,-15,9,47,b);box(43,-11,5,24,a);box(43,32,5,10,pink);break;
   case 3:for(let i=0;i<4;i++)box(33+i*7,-12-i*6,7,22,i%2?b:a);break;
   case 4:for(let i=0;i<6;i++)box(36+i*3,-16-i*4,7,28-4*i,a);break;
   case 5:for(let j=0;j<4;j++)box(37+j*5,-21+j*11,8,17,j%2?gold:b);break;
   case 6:box(35,-22,27,35,ink);box(38,-19,21,30,b);for(let i=0;i<3;i++)box(40,-15+i*8,17,4,cyan);break;
   case 7:for(let i=0;i<8;i++)box(16+i*5,-28+i*4,8,5,gold);star(49,0,7,cyan);break
  }
  c.restore()
 }
 ufo(id,0,0,5);
 if(stage()===7)for(let i=-1;i<=1;i++){box(i*12-5,-39,10,9,gold);box(i*12-3,-43,6,5,gold)}
 c.restore()
}
function environment(){
 if(!land||land.height!==round(H/2))land=landscape(level,round(H/2));
 c.drawImage(land,0,0,W,H);
 const time=reduced.matches?0:t;
 switch(stage()){
  case 0:case 1:case 2:
   for(let j=0;j<5;j++){
    const x=(time*13+62+j*16)%420-30,y=H*.49+Math.abs(j-2)*6+sin(time*2+j)*3;
    box(x,y,3,2,'#43296399');
    for(const d of [-1,1])box(x+d*4,y-2*sin(time*4+j),4,2,'#43296399')
   }break;
  case 5:{
   const phase=time%6;
   if(phase>4.5&&phase<5){
    c.globalAlpha=sin((phase-4.5)*Math.PI*2)*.74;
    for(let i=0;i<56;i++)box(88+Math.sin(i*.24)*9-i*.72,H*.5+i*2,4,3,'#d7ffff');
    c.globalAlpha=1
   }
   for(let j=0;j<63;j++)box((j*83+360-(time*47)%360)%360,(time*240+j*47)%H,1,9,'#b3edff66');
   break
  }
  case 6:
   for(let j=0;j<4;j++)box((time*(30+j*10)+j*127)%405-40,H*.56+j*21,19,2,j%2?'#ff8bdf':'#8cffff');
   break;
  default:
   for(let i=0;i<25;i++){
    c.globalAlpha=.5+.4*cos(time*2+i);
    star((i*97+21)%350,H*((i*41+8)%91)/100,1+i%3,'#fff')
   }c.globalAlpha=1
 }
 // Keep the hero and approaching shots readable against the horizon.
 box(0,44,W,H-44,stage()<2?'#28155028':'#10063112')
}

// A locked lane is visible for the full charge time. The beam never tracks a dodge.
let strike,beamDelay,salvo,shield,slow,rapid,lootCount,lifeFlash;
const fireInterval=()=>[0,1.52,1.16,.94,.98][wave]*(1-.49*difficulty());
const descent=()=>1.22+.85*difficulty();
function hazards(dt){
 if(strike){
  strike.ttl-=dt;
  if(strike.ttl<=0&&!strike.fired){
   strike.fired=true;fx(350,49,.24,.048,'sawtooth');
   shake=Math.max(shake,2);
  }
  if(strike.ttl<=0&&strike.ttl>-.2&&Math.abs(px-strike.x)<23)hurt();
  if(strike&&strike.ttl<=-.25)strike=null;
  return
 }
 if(wave!==4&&level+wave<5)return;
 beamDelay-=dt;
 if(beamDelay<=0){
  strike={x:px,ttl:1.04-.37*difficulty(),fired:false};
  beamDelay=(wave===4?3.5:4.7)*(1-.52*difficulty());
  fx(280,860,.33,.041,'triangle')
 }
}
const pickups={
 triple:['ТРОЙНОЙ ЗАЛП','#ffe064'],shield:['ЩИТ','#44f5ff'],
 rapid:['СКОРОСТРЕЛ','#ff7e42'],slow:['ЗАМЕДЛЕНИЕ','#d9a1ff'],heal:['+1 ЖИЗНЬ','#ff71a7']
};
const cycle=['triple','heal','shield','slow','rapid','triple','shield','slow','rapid'];
function drop(e,boss=false){
 let kind;
 if(boss){
  kind=e.hp>hpMax()/2?'rapid':lives===1?'heal':'slow'
 }else{
  kind=cycle[lootCount++%cycle.length];
  if(lives<3&&lootCount%4===0)kind='heal'
 }
 if(kind==='shield'&&shield)kind='triple';
 drops.push({x:clamp(e.x,17,343),y:e.y,kind})
}
function collect(d){
 globalThis.ArcadeHaptics?.pulse('bonus');
 let kind=d.kind;
 if(kind==='shield'&&shield)kind='triple';
 switch(kind){
  case 'heal':lives++;lifeFlash=1.1;fx(890,1580,.19,.04,'triangle',.1);break;
  case 'shield':shield=true;break;
  case 'rapid':rapid=3.8;break;
  case 'slow':slow=3.6;break;
  case 'triple':boost=4.2;break
 }
 say(pickups[kind][0],px,py()-48,pickups[kind][1]);
 score+=50;fx(510,1330,.19)
}
