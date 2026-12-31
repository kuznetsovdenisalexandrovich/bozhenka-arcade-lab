'use strict';
// A two-line, hand-lettered bitmap title.
(()=>{
 const glyphs={
 Х:['c6','c6','6c','38','38','6c','c6','c6'],
 О:['7c','c6','c6','c6','c6','c6','c6','7c'],
 Л:['3e','66','66','66','66','66','66','c6'],
 Д:['3c','6c','6c','6c','6c','6c','ff','c3'],
 Н:['c6','c6','c6','fe','fe','c6','c6','c6'],
 Ы:['c3','c3','c3','fb','cf','cf','cf','fb'],
 Е:['fe','c0','c0','fc','fc','c0','c0','fe'],
 З:['7c','c6','06','3c','06','06','c6','7c'],
 В:['fc','c6','c6','fc','c6','c6','c6','fc'],
 К:['c6','cc','d8','f0','f0','d8','cc','c6'],
 И:['c6','c6','ce','de','f6','e6','c6','c6']
 };
 const t=$('#logo'),c=t.getContext('2d');t.width=144;t.height=53;
 function line(str,y,step,left){
  Array.from(str).forEach((ch,i)=>glyphs[ch].forEach((row,j)=>{
   c.fillStyle=j<6?'#fcfdff':'#d9dce0';
   for(let b=0;b<8;b++)if(parseInt(row,16)&(128>>b))c.fillRect(left+step*i+2*b,y+j*3,2,3);
  }));
 }
 line('ХОЛОДНЫЕ',0,18,2);line('ЗВОНКИ',29,19,18);
})();
const city=$('#city'),scene=city.getContext('2d',{alpha:false}),art=document.createElement('canvas'),s=art.getContext('2d');
let flakes=[],cw,ch,street,boothX,zoom,land,menuArt;
function paintCity(){
 const block=state==='menu'?0:(g.level-1)%6;
 let seed=3391+block*87;
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)}
 land=matchMedia('(orientation:landscape) and (max-height:550px)').matches;
 const w=cw=city.width=art.width=land?Math.round(main.clientWidth*205/main.clientHeight):240;
 const h=ch=city.height=art.height=land?205:Math.round(w*main.clientHeight/main.clientWidth);
 const home=menuArt=state==='menu';
 const z=zoom=land?1:Math.min(1.45,h/366);
 const deck=street=Math.round(h*(home?(land?.88:.754):.84));
 function box(x,y,a,b,f){s.fillStyle=f;s.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
 function dot(x,y,c){box(x,y,1,1,c)}
 function wire(x,y,dx,dy,sag,f,width=1){
  const n=Math.max(Math.abs(dx-x),Math.abs(dy-y));
  for(let i=0;i<=n;i++){let p=i/n;box(x+(dx-x)*p,y+(dy-y)*p+4*p*(1-p)*sag,width,width,f)}
 }
 function glow(x,y,r,f){
  let g=s.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,'#cbd7e000');box(x-r,y-r,r*2,r*2,g)
 }
 const night='#07080b',sky=s.createLinearGradient(0,0,0,deck);
 sky.addColorStop(0,'#090a0d');sky.addColorStop(.52,'#20232a');sky.addColorStop(.81,'#7f8790');sky.addColorStop(1,'#ced4d9');box(0,0,w,h,sky);
 for(let i=0;i<w*h/9;i++)dot(rand(w),rand(deck),rand(2)?'#ffffff08':'#00000012');
 const moonX=Math.floor(w*(land?.61:[.32,.56,.67,.47,.77,.24][block])),moonY=Math.floor(deck*.684),r=Math.round(z*(14+block*1.6));
 glow(moonX,moonY,r*3.4,'#e5ecff77');
 for(let i=-r;i<=r;i++){let a=Math.round(Math.sqrt(r*r-i*i));box(moonX-a,moonY+i,a*2,1,'#e0e4e6')}
 for(let i=0;i<80;i++)box(rand(w),moonY+rand(45)-20,rand(74),1+rand(3),'#80858d35');
 const van=Math.floor(w*(land?.55:.396));
 for(let k=0;k<3;k++){
  const color=['#6c737b','#424850','#1c1f25'][k];
  for(let x=-4;x<w;){
   let a=7+k*7+rand(10),b=Math.floor((10+rand(24)+Math.abs(x+a/2-van)*(.12+k*.24))*z);
   if(k===2&&Math.abs(x-van)<44)b=8;
   if(k===2&&x>w*.54&&x<w*.88)b=Math.min(b,35);
   let y=deck-b;
   box(x,y,a,b,color);box(x+3,y-3,4,4,color);box(x,y,a,1,'#bbc1c8');
   if(rand(4)===0){box(x+5,y-11,1,13,color);box(x+2,y-9,7,1,color)}
   for(let j=y+5;j<deck;j+=5+k)for(let l=x+2;l<x+a-2;l+=4+k){
    box(l,j,2+k,2+k,rand(7)===0?'#d7dce0':rand(2)?'#f2f4ff1c':'#07080f37')
   }
   x+=a+rand(4);
  }
 }
 // Snowy avenue and long reflections.
 box(0,deck-4,w,h-deck+5,'#292d34');
 for(let i=-4;i<h-deck;i++){
  let a=i*2.7+9;
  box(0,deck+i,van-a,1,'#939aa3');box(van+a,deck+i,w-van-a,1,'#7e858e');
  for(let j=0;j<20;j++)box(rand(w),deck+i,rand(8)+1,1,rand(2)?'#c2c9d441':'#0a0c1044');
 }
 wire(van,deck-7,van-65,h,0,'#12161a',2);
 wire(van,deck-7,van+42,h,0,'#15171a',2);
 // Telegraph poles and sagging lines.
 const px=land?w*.91:(block%2?w-24:22),py=deck-121*z;
 for(let j=0;j<3;j++){
  const y=py+8+10*j;
  wire(px,y,w+1,y-18-j*8,26+5*j,'#0c0f13');
  wire(px,y,-2,y-8,2,night);box(px-9,y,22,2,night);
  for(let i=-7;i<13;i+=6)box(px+i,y-3,2,4,night);
 }
 box(px,py,4,deck-py+8,night);box(px,py,1,deck-py,'#90969c');
 for(let i=0;i<4;i++){
  let a=land?van-65+i*16:42+i*13,d=deck+5-3*i,b=d-67+i*14;
  box(a,b,2,d-b,night);wire(a,b+5,a+7,b-2,0,night);
  box(a+6,b-2,7,2,night);box(a+7,b,5,1,'#fff');glow(a+9,b,15,'#fcfcfcab');
 }
 if(home){
  // Kiosk in three-quarter perspective, lit glass with an old payphone inside.
  const X=boothX=Math.round(w*(land?.76:.732));
  s.save();s.translate(X,deck+8);s.scale(z,z);
  glow(0,-50,60,'#dfe9ff66');
  box(-26,-98,53,98,night);box(-29,-4,57,6,night);
  box(-23,-82,33,76,'#e0e4e8');box(14,-82,10,76,'#929ba3');
  for(let i=0;i<240;i++)box(rand(31)-22,rand(75)-82,1,2,'#30343b21');
  box(-25,-96,37,11,'#fcfcfc');box(14,-96,11,11,'#727882');
  box(-29,-100,56,4,night);box(-30,-102,59,3,'#c1c6ce');
  for(let i=-29;i<28;i++)box(i,-102-rand(3),1,3,'#f2f4f6');
  for(let i=0;i<12;i++)box(rand(55)-28,-101,1,rand(12),'#dee3edaf');
  box(-11,-94,8,2,night);box(-13,-93,4,3,night);box(-5,-93,4,3,night);
  box(-13,-90,3,2,night);box(-4,-90,3,2,night);
  box(-26,-29,51,2,night);box(-22,-25,31,18,'#32363c');box(14,-25,10,18,'#171a1f');
  for(let i=-20;i<8;i+=3)box(i,-23,1,15,'#555a61');
  box(-17,-65,21,29,'#15191e');box(-15,-63,17,14,'#555b62');box(-7,-61,7,4,'#f0f3f5');
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)box(-7+3*i,-54+j*3,2,2,'#c1c7ce');
  box(-16,-61,3,15,night);box(-16,-63,5,5,night);box(-16,-48,5,5,night);
  wire(-15,-44,-8,-37,9,night);box(-20,-36,25,2,night);
  box(-23,-81,1,76,'#fefefe');box(19,-82,1,78,night);box(14,-58,11,2,night);
  box(10,-84,1,80,'#8e98a4');box(-25,-4,50,1,'#6c747d');
  for(let i=0;i<48;i++)box(rand(60)-30,-rand(4),4,2,'#d3d8df');
  // Caller, coat and a windblown scarf.
  s.translate(-43,-3);box(-6,-46,10,11,night);box(-7,-44,13,6,night);
  box(-3,-48,5,3,night);box(-7,-45,10,1,'#939da9');
  box(-7,-36,13,21,night);box(-9,-25,17,13,night);box(-9,-33,3,12,night);
  box(-12,-22,5,9,night);wire(5,-34,11,-29,1,night,3);wire(11,-29,7,-39,0,night,3);
  box(6,-41,2,6,'#eff3fa');box(-7,-12,5,12,night);box(1,-12,5,12,night);
  box(-7,0,8,2,night);box(1,0,9,2,night);box(-7,-37,12,2,'#dce2e7');
  wire(-8,-37,-22,-34,2,'#dce2e7',2);wire(-22,-34,-31,-35,-1,'#dce2e7',2);
  s.restore()
 }
 let fade=s.createLinearGradient(0,deck,0,h);
 fade.addColorStop(0,'#06070a00');fade.addColorStop(home?.74:1,night);box(0,deck,w,h-deck,fade);
 if(!home)box(0,0,w,h,'#0305076b');
 if(land&&home)box(0,0,w*.5,h,'#0000005e');
 flakes=Array.from({length:Math.min(440,Math.round(w*h/(300+block*35)))},()=>({x:rand(w),y:rand(h),v:rand(22)+6+block*3}));
}
function winter(t){
 scene.drawImage(art,0,0);
 if(!reduced)t=0.001*t;else t=0;
 for(let p of flakes){
  const x=(p.x+cw-(t*p.v*.64)%cw)|0,y=(p.y+t*p.v)%ch|0;
  scene.fillStyle=p.v>22?'#ffffffba':'#f6f7ff6b';
  scene.fillRect(x%cw,y,p.v>25?2:1,1)
 }
}
