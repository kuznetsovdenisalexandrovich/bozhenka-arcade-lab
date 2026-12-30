'use strict';
const trial=Number(new URLSearchParams(location.search).get('test'));
const practice=Number.isSafeInteger(trial)&&trial>0;
let level=practice?trial:1,land,prize='',rating=Number(read('level'))||0;
const rank=()=>level-1;
const difficulty=()=>rank()/(rank()+9);
const stage=()=>worldIndex(level);
const zone=()=>worldFor(level);
const hpMax=()=>36+2*rank();
const bossSpeed=()=>1.16+.42*difficulty();
function changeLevel(n){
 level=n;prize='';land=landscape(n,Math.round(H/2));
 wave=0;enemies=[];drops=[];bits=[];words=[];rings=[];finish=null;
 shake=damage=transition=cool=guard=boost=0;px=target=180;
 lives=3;nextWave()
}
function incomingRow(row,i){
 if(level===1)return row;
 const shift=(stage()+i+wave)%3;
 const result=row.slice(shift).concat(row.slice(0,shift));
 if(level>2&&i===2)result[1]=[0,2,1,7,3,6,2,7][stage()];
 return result
}
function bossVolley(e,dx,speed){
 const angry=e.hp<=hpMax()/3;
 const beat=pattern++;
 const fans=[
  [[-49,49],[-100,0,100]],
  [[-108,0,108],[-62,62]],
  [[-90,-10,70],[-70,10,90]],
  [[-110,-25,25,110],[-57,57]],
  [[-90,0,90],[0],[-45,45]],
  [[-140,-50,50,140],[-105,0,105]],
  [[-144,-48,48,144],[-100,0,100]],
  [[-142,-66,0,66,142],[-103,-32,32,103]]
 ][stage()];
 const fan=fans[beat%fans.length].slice();
 if(angry&&fan.length<4)fan.push(-159,159);
 const kind=['plasma','heavy','paper','plasma','heavy','plasma','paper','plasma'][stage()];
 for(const d of fan){
  const b={x:e.x,y:e.y+32,vx:dx+d,vy:speed*(angry?1.06:1)*(kind==='heavy'?.91:1),kind};
  if(stage()===3||stage()===7)b.sway=d<0?-1:1;
  if(stage()===5&&beat%2===0)b.accel=true;
  bolts.push(b)
 }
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
