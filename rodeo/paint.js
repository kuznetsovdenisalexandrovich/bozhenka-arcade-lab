'use strict';
// A low resolution stage. The background is cached, moving parts are drawn separately.
const canvas=field.getContext('2d',{alpha:false}),bg=document.createElement('canvas'),ink='#200f39';
let c,W,H,bounds,ground,winter,dots,scale,land;
const {sin,cos,abs,round,PI}=Math;
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
function path(pts,fill,edge=ink,thick=2){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=thick;c.lineJoin='round';c.lineCap='round';c.stroke()}
}
function line(pts,col,width=1){path(pts,null,col,width)}
function star(x,y,r,col){
 path([x-r,y,x-r*.22,y-r*.22,x,y-r*1.35,x+r*.23,y-r*.22,x+r,y,x+r*.23,y+r*.22,x,y+r*1.35,x-r*.22,y+r*.22],col,null)
}
function grad(y,end,colors){
 const g=c.createLinearGradient(0,y,0,end);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');rect(x-r,y-r,2*r,2*r,g)
}
function stage(){
 const frame=main.getBoundingClientRect(),box=$('#sky').getBoundingClientRect();
 const sign=$('#readout').getBoundingClientRect();
 land=matchMedia('(orientation:landscape) and (max-height:550px)').matches;
 const unit=land?frame.height/222:frame.width/248;
 W=field.width=bg.width=round(frame.width/unit);H=field.height=bg.height=round(frame.height/unit);
 const top=(Math.max(box.y,land?box.y:sign.bottom)-frame.y)/unit;
 bounds={x:(box.x+box.width*.5-frame.x)/unit,y:top,w:box.width/unit,h:Math.max(1,(box.bottom-frame.y)/unit-top)};
 scale=Math.min(bounds.w/185,bounds.h/190,1.58);
 ground=round(top+bounds.h*.54+scale*65);
 winter=main.classList.contains('frost');
 c=bg.getContext('2d');
 let seed=846;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 dots=Array.from({length:110},()=>[rand(W),rand(H),rand(24)+6]);
 if(winter)office(rand);else desert(rand);
 c=canvas
}
function desert(rand){
 const y=ground-23,day=(g?.day||1)-1;
 const schemes=[['#180e45','#401690','#9625bf','#ff4488','#ff8b38','#ffd45c'],['#080840','#183999','#008fa9','#ffa03b','#ff615f','#ffb954'],['#15165e','#313cd6','#974bed','#fd55c1','#ff546b','#ffbb48']];
 rect(0,0,W,H,grad(0,y,schemes[day%3]));
 for(let i=0;i<200;i++)rect(rand(W),rand(y-58),1,1,['#ffffff88','#865fec','#ffa8ed'][i%3]);
 const x=round(bounds.x+33*scale),r=round(54*scale),sy=y-49*scale;
 glow(x,sy,r*1.75,'#ffb749fb');
 const disc=grad(sy-r,sy+r,['#fffbc1','#ffe347','#ff6758']);
 for(let i=-r;i<=r;i++){
  const a=round(Math.sqrt(r*r-i*i));
  if(i<0||i%8>1)rect(x-a,sy+i,2*a,1,disc)
 }
 for(let i=0;i<45;i++)rect(rand(W),sy+rand(76)-48,rand(43)+3,rand(3)+1,'#ffbc8055');
 // Sandstone buttes with sunlit ledges
 for(let layer=0;layer<2;layer++){
  let a=-17;
  while(a<W){
   let w=15+rand(26),b=y-24-rand(18)-rand(35)*(abs(a-x)>45?1:.22)+layer*17;
   let rock=layer?'#562264':'#b6346a';
   path([a-16,y,a,b+24,a+5,b+17,a+7,b,a+w-7,b,a+w-5,b+19,a+w,b+23,a+w+15,y],rock,null);
   rect(a+7,b,w-14,2,layer?'#ed4b56':'#ff9354');
   for(let j=0;j<w-15;j+=4)rect(a+7+j,b+2,2,4+rand(16),'#842869');
   a+=w+rand(10)
  }
 }
 for(const side of [0,1]){
  c.save();if(side){c.translate(W,0);c.scale(-1,1)}
  const b=y-96;
  rect(13,b,4,103,ink);rect(21,b,3,101,ink);
  for(let i=0;i<8;i++)line([14,b+i*12,22,b+i*12+6,14,b+i*12+12],ink,2);
  c.save();c.translate(18,b);c.rotate(.19);rect(-16,-11,32,22,ink);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){rect(i*7-13,j*6-8,5,4,'#fffdae');rect(i*7-13,j*6-8,4,3,'white')}
  c.restore();glow(18,b,33,'#fff19c91');
  for(let i=0;i<4;i++){
   const k=i*23+4,h=b+22+Math.floor(10*sin(i*.73));
   line([k,h,k+23,b+22+Math.floor(10*sin((i+1)*.73))],ink);
   for(let j=0;j<2;j++){const l=k+j*11;path([l,h,l+10,h+1,l+4,h+10],['#ff3e47','#34ffeb','#ffed5e'][rand(3)],ink,.65)}
  }
  c.restore()
 }
 // Stands, spectators and timber rails
 rect(0,y-18,W,22,'#461651');
 for(let i=0;i<260;i++){
  const a=rand(W),b=y-8-rand(16);
  rect(a,b,4,6,ink);rect(a,b-2,3,3,['#ff793d','#722972','#ffbb47','#30d1cc','#ff3c8a'][rand(5)]);rect(a-1,b-3,6,1,ink)
 }
 rect(0,y,W,H-y,grad(y,H,['#ffad38','#f56231','#ae2145','#441248','#170e32']));
 for(let i=0;i<3;i++){rect(0,y-13+i*7,W,5,'#471536');rect(0,y-13+i*7,W,2,'#ee8049')}
 for(let a=-4;a<W;a+=31){rect(a,y-16,6,24,ink);rect(a+1,y-16,3,23,'#9b3936');rect(a,y-16,6,2,'#ffb253')}
 for(let i=0;i<320;i++)rect(rand(W),y+5+rand(Math.max(5,H-y-5)),rand(9)+1,rand(2)+1,rand(2)?'#ffdc7352':'#43093d55');
 rect(0,ground+7,W,H-ground,grad(ground+7,H,['#19042a00','#170831cc','#190a36']));
}
function office(rand){
 const y=ground-27;
 rect(0,0,W,H,grad(0,y,['#08090c','#191d22','#4a5058','#c5c9ca']));
 const x=bounds.x;
 glow(x-56,y-80,48,'#ecf6ff77');oval(x-56,y-80,13,13,'#e1e3e4');
 for(let k=0;k<2;k++){
  for(let i=-3;i<W;){
   const h=12+rand(57)-8*k,w=13+rand(26);
   rect(i,y-h,w,h+1,k?'#202328':'#474b50');rect(i,y-h,w,1,'#b3b9bf');
   for(let j=2;j<w-3;j+=6)for(let l=4;l<h;l+=7)rect(i+j,y-h+l,3,3,['#eeeeee','#ffffff24','#0b0e11','#ffffff17'][rand(4)]);
   i+=w+1
  }
 }
 for(let j=-1;j<2;j+=2)rect(x+j*88,0,5,y,'#121518');
 rect(0,y-4,W,8,'#0c0c10');
 rect(0,y+4,W,H-y,grad(y+4,H,['#777c83','#323338','#101216','#05060a']));
 for(let i=0;i<140;i++)rect(rand(W),y+6+rand(47),rand(35),1,'#090a0d39');
 // Papers and a coffee mug
 for(let i=0;i<4;i++){
  let a=x-108+i*3;
  path([a,y+18-i*2,a+55,y+12-i*2,a+67,y+27-i*2,a+9,y+33-i*2],'#ccccce','#3c3e42',1)
 }
 for(let i=0;i<4;i++)line([x-91,y+13+3*i,x-63,y+10+3*i],'#55575b');
 oval(x+88,y+19,19,4,'#101114');oval(x+103,y+5,9,10,'#c7c7c9');oval(x+103,y+5,5,6,'#26282d');
 rect(x+75,y-9,24,27,'#c4c6ca');rect(x+76,y-9,5,26,'#787b81');oval(x+87,y-9,12,4,'#eeeeef');oval(x+87,y-8,10,2,'#212228')
}
function receiver(){
 // Red Bakelite, with a bright highlight across the curved grip.
 const shell=[-65,1,-57,-10,-42,-14,-32,-12,-12,-16,17,-16,34,-13,48,-15,59,-11,67,-1,70,17,64,25,39,25,34,18,31,5,17,1,-16,1,-31,5,-35,19,-40,24,-64,24,-69,17];
 path(shell,'#aa113b',ink,3);
 path([-64,0,-55,-10,-42,-12,-32,-10,-12,-14,18,-14,32,-11,49,-13,59,-9,65,2,62,10,37,11,33,1,12,-5,-19,-5,-34,1,-38,11,-66,12],'#f52b35',null);
 line([-60,-1,-54,-6,-43,-8,-31,-6,-12,-10,18,-10,32,-7,47,-9,55,-7],'#ff8b53',3);
 line([-57,-3,-52,-6,-45,-6],'#ffebc2',2);
 for(const a of [-52,52]){
  path([a-17,12,a+17,12,a+19,23,a+14,28,a-14,28,a-19,23],'#bc1439',ink,2.8);
  rect(a-16,14,32,6,'#ff3841');rect(a-13,15,8,2,'#ffbea0');
  for(let i=-11;i<14;i+=5)rect(a+i,22,2,3,'#580f39')
 }
}
function telephone(t){
 const x=bounds.x,y=ground-8,k=Math.min(1.17,scale*1.30);
 for(let [a,b,v] of dots){const l=(b+v*t)%H;if(l<ground-32)rect((a+W-t*v*.24%W)%W,l,1,1,'#fff9')}
 for(let i=0;i<16;i++)rect(x+88+3*sin(i*.3+2*t),ground-41-i*2,2,1,'#fff6');
 c.save();c.translate(x,y);c.scale(k,k);
 const shake=state==='hello'?4:state==='dial'&&dialPress?1.7:0;
 c.translate(shake*sin(39*t),0);oval(0,4,77,9,'#0d0e13aa');
 line([-50,-53,-80,-35,-82,-4,-74,8,-49,7,-46,-6],'#16151b',5);
 for(let i=0;i<13;i++)oval(-81+2*sin(3*i),-33+3*i,4,1,'#73777e');
 path([-60,-1,-57,-18,-40,-49,-39,-67,-28,-67,-26,-55,26,-55,28,-67,39,-67,40,-49,57,-18,60,-1,54,6,-54,6],'#1d1e22','#07080a',3);
 path([-56,-10,-36,-49,36,-49,56,-10],'#464850',null);
 rect(-52,-7,104,4,'#737880');
 oval(0,-29,26,19,'#101216');oval(0,-30,23,17,'#d7dbe0');
 for(let i=0;i<10;i++){let a=PI*.26+i*.535;oval(17*cos(a),-30+12*sin(a),3.7,2.8,'#2c3037')}
 oval(0,-30,10,8,'#373b42');oval(0,-30,7,5,'#eee');
 c.translate(0,-76-shake*abs(sin(t*28)));c.rotate(shake*.022*sin(21*t));
 receiver();c.restore();
 if(land){rect(W*.5,0,W*.5,H,'#02030855')}
 if(state==='hello'||dialPress!==null){
  c.save();c.translate(x,y-93*k);c.scale(k,k);
  for(let d of [-1,1])for(let i=0;i<3;i++){
   const h=i*8+(t*22)%8;
   line([d*(35+h),-8-h*.2,d*(41+h),-14-h*.5,d*(47+h),-11-h*.35],'#ffffffcf',2)
  }
  c.restore()
 }
}

function hoof(x,y,a){
 c.save();c.translate(x,y);c.rotate(a);
 path([-5,0,5,0,4,11,8,17,5,22,-4,22,-6,16,-3,10],'#9c1836',ink,2.4);
 rect(-6,15,14,7,ink);rect(-4,16,8,2,'#674375');c.restore()
}
function rider(t,lean,fly){
 c.save();c.translate(-8-78*fly,-13-88*fly+80*fly*fly);
 c.rotate(lean*.53+fly*4.2);
 const a=sin(t*9),b=cos(t*6);
 // Rolled sleeves, flying tie and ID badge
 path([-9,-4,-12,-25,-7,-32,7,-33,14,-24,11,-4],'#5cd8ff',ink,2.7);
 path([-6,-27,-1,-18,6,-29,10,-10,-3,-9],'#fff4d8',null);
 path([-2,-28,-14,-21,-25,-24+a*3,-39,-18+a*4,-47,-21+a*4,-39,-25+a*4,-25,-30+a*3,-15,-26],'#fc2854',ink,1.8);
 rect(-10,-8,22,6,'#593153');rect(3,-8,6,5,'#ffb934');
 // Back arm up
 line([-8,-27,-21,-36,-25-4*b,-49+a*4],ink,10);
 line([-8,-27,-21,-36,-25-4*b,-49+a*4],'#ff9b53',6);
 line([-10,-27,-17,-32],'#77d9ff',8);
 c.save();c.translate(-25-4*b,-50+a*4);c.rotate(-.5);
 path([-5,2,-5,-5,-1,-7,4,-7,6,-1,3,4,-3,4],'#ffbc64',ink,2);
 line([-2,-6,-2,-3],'#bd572d');line([1,-7,1,-4],'#bd572d');c.restore();
 // Big worried eyes
 c.save();c.translate(2,-45);c.rotate(-.08+sin(t*6)*.07);
 path([-15,-8,-7,-15,12,-14,18,-7,18,4,21,6,16,9,15,15,3,17,-9,12,-15,4],'#ffa44c',ink,2.6);
 path([-3,-8,15,-9,16,4,20,6,13,9,12,14,1,14,-4,7],'#ffd087',null);
 path([-14,5,-18,-3,-14,-13,-5,-16,11,-14,13,-8,3,-4,-5,-5,-8,4],'#59213e',ink,2.1);
 oval(-11,5,5,5,ink);oval(-11,5,3.5,3.5,'#ff9161');
 for(let i of [3,13]){oval(i,1,5.5,7,ink);oval(i,1,4,5.7,'#fffbea');oval(i+1,2,2,3.5,ink);rect(i,0,1.2,1.5,'white')}
 line([-2,-5,4,-8],ink,2.4);line([12,-7,17,-5],ink,2.4);
 oval(8,11,4,3.5,ink);rect(6,12,4,1.7,'#ff5961');
 // Stetson
 c.translate(0,-12);c.rotate(-.15);
 path([-19,2,-14,-16,-7,-19,2,-16,10,-20,17,-16,18,2],'#d66927',ink,2.8);
 path([-14,-14,-7,-17,2,-14,10,-18,15,-15,12,-10,-10,-8],'#ffbf3d',null);
 path([-17,-7,17,-9,19,0,-18,1],'#00dcca',ink,1.8);
 path([-29,-7,-19,-3,-4,-2,16,-5,27,-11,25,-1,18,2,6,4,-18,5,-27,1],'#ffaf31',ink,2.6);
 line([-25,-3,-18,1,3,0,19,-3],'#ffe370',2);
 star(2,-6,5,'#fff193');c.restore();
 line([10,-25,16,-13,23,-11],ink,9);line([10,-25,16,-13,23,-11],'#ff9e4b',5.5);
 line([9,-26,13,-20],'#fcfeff',8);
 oval(22,-12,5,5,ink);oval(22,-12,3,3,'#ffcc7c');
 // Legs in denim and pointed leather boots
 path([-9,-3,7,-4,12,2,3,11,-6,16,-13,11,-7,5],'#3151c0',ink,2.6);
 line([1,-1,6,2,-3,9],'#45bcff',3);
 c.save();c.translate(-7,12);c.rotate(.32*a);
 path([-7,-2,6,-1,3,9,10,12,10,16,-7,16,-9,12],'#8c3328',ink,2.6);
 rect(-6,0,10,3,'#ff9742');star(-8,12,4,'#ffe251');c.restore();c.restore()
}
function horns(){
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  path([10,-7,17,-18,25,-19,30,-25,31,-34,36,-24,34,-15,27,-9,19,-3],'#ffbd49',ink,2.5);
  path([15,-10,19,-16,26,-18,32,-27,31,-19,26,-14],'#fff6b8',null);
  path([19,0,27,-3,31,-1,25,6,17,6],'#ff4a42',ink,2);
  c.restore()
 }
}
function bull(t){
 const idle=state==='menu'||state==='mount',won=state==='win',thrown=state==='fall';
 const phase=t*(idle?5.4:9.6),buck=abs(sin(phase*.5)),force=idle?.55:1;
 const lean=state==='ride'?clamp((g.pos-g.target)*3,-1,1):idle?-.14:0;
 const turn=state==='ride'?(g.target-.5):0;
 const x=bounds.x+(turn*22+3*sin(phase*.5))*scale;
 const fly=thrown?clamp(g.fx*1.6,0,1):0;
 const k=scale;
 const base=ground-43*k;
 const hop=force*17*buck;
 const u=sin(phase),angle=-.12+force*.23*u;
 for(let i=0;i<18;i++){
  const n=(t*1.6+i*.387)%1,side=i%2?1:-1;
  oval(x+(37+56*n)*side*k,ground-(sin(n*PI)*13+i%4)*k,k*(4+5*n),k*(2+n),'#ffd46a85')
 }
 oval(x,ground,65*k,7*k,'#500b3d75');oval(x,ground,44*k,4*k,'#681142a0');
 c.save();c.translate(x,base-hop*k);c.scale(k,k);c.rotate(angle);
 // Coiled tail, strain relief and jack
 let cable=[];
 for(let i=0;i<=70;i++){
  const p=i/70;
  cable.push(-49-30*p+3*cos(p*53),8-40*p+10*sin(p*4+t*6)+3*sin(p*53))
 }
 line(cable,ink,3);line(cable,'#7c65a5',1);
 c.save();c.translate(...cable.slice(-2));c.rotate(-.36);rect(-4,-9,8,10,ink);rect(-2,-13,4,6,'#ffcf68');c.restore();
 for(let side of [-1,1]){
  hoof(side*44,18,-.34+side*.65*u);
  hoof(side*56,19,.25+side*(.4+.7*sin(phase+.9)))
 }
 receiver();
 line([16,-18,20,-7,35,3,51,2],'#291338',5);
 line([16,-18,20,-7,35,3,51,2],'#ffcb57',2.4);
 rider(t,-angle-.18*u+lean,fly);
 c.translate(54,-5);c.rotate(.09*cos(phase));
 horns();
 path([-20,-11,-10,-17,10,-16,21,-8,20,12,11,21,-13,20,-21,10],'#c21636',ink,2.5);
 path([-17,-10,-9,-14,8,-14,18,-7,18,7,-17,4],'#ff4031',null);
 for(let d of [-1,1]){
  c.save();c.scale(d,1);
  path([2,0,16,-6,16,4,11,7,4,6],'#fff5b4',ink,1.8);rect(6,0,4,6,ink);
  line([2,-1,16,-7],ink,3.5);
  c.restore()
 }
 oval(1,14,17,10,ink);oval(1,14,15,8,'#ff8d65');oval(-6,13,3,3.6,'#601039');oval(8,13,3,3.6,'#601039');
 c.strokeStyle='#ffda47';c.lineWidth=3;c.beginPath();c.arc(1,19,5,0,PI*1.99);c.stroke();
 if(!idle&&u>.55){for(let d of [-1,1])for(let i=0;i<3;i++)oval(1+d*(10+i*5),17+i*3,2+i,2+i,'#fff8dfbb')}
 c.restore();
 if(!reduced){
  for(const [a,b,v] of dots.slice(0,30)){
   const h=(b+t*v)%H;
   if(h>bounds.y&&h<ground&&abs(a-x)>55*k)star(a,h,1.7+1.15*sin(t*4+a),'#fffa8c')
  }
  if(won)for(const [a,b,v] of dots){
   const h=(b+t*v*4)%H;
   rect(a+6*sin(h*.1),h,2,4,['#ff3079','#32ffec','#ffcf33','#fef1ff'][a%4])
  }
 }
}
function paint(ms){
 const t=reduced?.26:ms/1000;
 c.drawImage(bg,0,0);
 if(winter)telephone(t);else bull(t);
 if(!reduced&&flash>0)rect(0,0,W,H,'rgba(255,250,195,'+flash+')')
}
