'use strict';
// World coordinates are intersections. Positive yaw turns right in street space.
const corners=[[-1,0],[0,-1],[1,0],[0,1]];
const side=.379;
function route(n){
 const count=4+min(4,floor(n.level/2));
 let x=0,y=0,dir=1;
 n.steps=[];
 for(let i=0;i<=count;i++){
  const prev=n.steps;
  let sign=Math.random()<.5?-1:1;
  if(i===0&&n.level===1)sign=1;
  if(i>=2&&prev[i-1].sign===prev[i-2].sign)sign=-prev[i-1].sign;
  const [dx,dy]=corners[mod(dir,4)];
  x+=dx;y+=dy;
  n.steps.push({x,y,dir,sign});
  dir+=sign;
 }
 n.turns=count;n.beat=14.4/count;n.index=0;n.turnTime=0;n.choice=0;n.window=false;n.chain=0;
}
function redirect(n,sign){
 const at=n.steps[n.index];at.sign=sign;
 for(let i=n.index+1;i<n.steps.length;i++){
  const prev=n.steps[i-1],next=n.steps[i];next.dir=prev.dir+prev.sign;
  const [dx,dy]=corners[mod(next.dir,4)];
  next.x=prev.x+dx;next.y=prev.y+dy
 }
}
function pose(n,t){
 const i=clamp(Math.round(t)-1,0,n.steps.length-1),k=n.steps[i],z=t-i-1,r=.18;
 const [ax,ay]=corners[mod(k.dir,4)],[bx,by]=corners[mod(k.dir+k.sign,4)];
 const f=clamp((z+r)/(r*2)),da=z<=-r?z:-r*(1-f)**2,db=z>=r?z:r*f*f;
 const yaw=(k.dir+2+f*k.sign)*PI/2;
 return {x:k.x+ax*da+bx*db,y:k.y+ay*da+by*db,yaw,slip:sin(f*PI)*k.sign};
}
function isoCar(x,y,a,s,police,drift,boost){
 const u=cos(a),v=sin(a);
 const fx=(u-v)*s,fy=(u+v)*s*side,rx=(-v-u)*s,ry=(u-v)*s*side;
 const X=(j,k)=>x+fx*j+rx*k,Y=(j,k,h=0)=>y+fy*j+ry*k-h*s;
 function face(c,l,w,h,m,b,t){
  poly(c,X(l,w),Y(l,w,h),X(l,-w),Y(l,-w,h),X(m,-b),Y(m,-b,t),X(m,b),Y(m,b,t))
 }
 ctx.fillStyle='#080720b9';ctx.beginPath();ctx.ellipse(x,y,s*1.52,s*.59,0,0,tau);ctx.fill();
 const base=police?'#181634':'#950931',bright=police?'#454974':'#ff3152';
 for(let j of [-1,1]){
  const tx=X(-.96,j*.32),ty=Y(-.96,j*.32);
  glow(tx,ty,s*.99,s*.5,boost?'#57eaff':'#ff2849');
  if(boost)line('#95feff',s*.14,tx,ty,tx-fx,ty-fy)
 }
 for(const j of [-1,1])for(const k of [-1,1]){
  const tx=X(j*.63,k*.45),ty=Y(j*.63,k*.45,.09);
  ctx.beginPath();ctx.ellipse(tx,ty,s*.175,s*.14,Math.atan2(fy,fx),0,tau);ctx.fillStyle='#09091c';ctx.fill();
  rect(tx-.055*s,ty-.04*s,.11*s,.08*s,'#68567c')
 }
 for(let z=.14;z<.42;z+=.05)face(z<.23?'#131126':base,-1,.48,z,1,.48,z);
 face(bright,-1,.48,.42,1,.48,.42);face('#131228',-.69,.43,.43,-.34,.4,.7);
 face('#171832',.62,.45,.43,.22,.38,.7);
 face(bright,-.34,.4,.7,.22,.39,.7);
 for(let j=0;j<5;j++){
  const p=-.35-j*.066,z=.7-j*.05;
  line('#6c4881',s*.017,X(p,-.4),Y(p,-.4,z),X(p,.4),Y(p,.4,z))
 }
 line('#f8dfc7',s*.07,X(-1,-.12),Y(-1,-.12,.21),X(-1,.12),Y(-1,.12,.21));
 for(let j of [-1,1]){
  poly('#171129',X(-.68,j*.46),Y(-.68,j*.46,.43),X(-.34,j*.39),Y(-.34,j*.39,.69),X(.23,j*.38),Y(.23,j*.38,.69),X(.62,j*.46),Y(.62,j*.46,.43));
  line(police?'#748aba':'#ffa18a',s*.04,X(-1,j*.48),Y(-1,j*.48,.42),X(.96,j*.48),Y(.96,j*.48,.42));
  const ax=X(1,.34*j),ay=Y(1,.34*j,.32);
  poly('#fff7ab21',ax,ay,ax+fx*1.9+rx*.46,ay+fy*1.9+ry*.46,ax+fx*1.9-rx*.46,ay+fy*1.9-ry*.46)
 }
 for(const j of [1,-1]){
  const col=j===1?'#fff5b4':'#ff4054';
  line(col,s*.115,X(j,-.41),Y(j,-.41,.33),X(j,.41),Y(j,.41,.33))
 }
 if(police){
  const c=clock%.5>.25?'#218aff':'#ec265b';
  glow(x,y-s*.77,s*1.72,s*1.26,c);line('#99fdff',s*.14,X(0,-.31),Y(0,-.31,.86),X(0,.31),Y(0,.31,.86))
 }
 if(abs(drift)>.1)for(let i=0;i<8;i++){
  const t=mod(i*.14+clock*2.35,1);
  ctx.globalAlpha=abs(drift)*(1-t)*.65;glow(x-fx*(.96+t*1.78)+rx*sin(i)*.45,y-fy*(.95+t*1.25)-s*.5*t,s*(.42+t),s*(.3+t),'#d9bce2')
 }
 ctx.globalAlpha=1;
}
function city(n){
 const t=n.turnTime/n.beat-.17,car=pose(n,t);
 const unit=min(W*.55,H*.88)*(n.turbo>0?.94:1);
 const lead=pose(n,t+.32);
 const cx=W*.5-(lead.x-car.x-lead.y+car.y)*unit*(portrait?.24:.5);
 const cy=H*.53-(lead.x-car.x+lead.y-car.y)*unit*side*.62;
 const X=(x,y)=>cx+(x-y-car.x+car.y)*unit,Y=(x,y)=>cy+(x+y-car.x-car.y)*unit*side;
 const road=.194;
 ctx.fillStyle=grad(0,H,'#211943','#11112b');ctx.fillRect(0,0,W,H);
 const blocks=[];
 const radius=Math.ceil((W+H/side)/(4*unit)+1.2);
 for(let x=floor(car.x)-radius;x<=floor(car.x)+radius;x++){
  for(let y=floor(car.y)-radius;y<=floor(car.y)+radius;y++){
   let px=X(x,y),py=Y(x,y);
   if(px<-unit*1.4||px>W+unit*1.4||py<-unit||py>H+unit)continue;
   const rand=rng(72839+x*3123+y*697);
   // Keep the near side of the player's block low, so roofs never cover a turn.
   const house=mod(x*31+y*73+n.level,5);
   blocks.push({x:px,y:py+side*unit,house});
   for(const axis of [1,-1]){
    const f=(a,b)=>px+axis*(a-b)*unit,k=(a,b)=>py+(a+b)*unit*side;
    function stripe(a,b,z,c,w){line(c,w*unit,f(a,z),k(a,z),f(b,z),k(b,z))}
    stripe(road,1-road,road,'#63517a',.012);
    stripe(road,1-road,-road,'#433459',.022);
    stripe(road,1-road,-.01,'#f9b88796',.004);stripe(road,1-road,.01,'#f9b88796',.004);
    for(let i=0;i<6;i++)stripe(.25+i*.09,.29+i*.09,.1,'#b4aec180',.005);
    for(let i=0;i<10;i++){
     const z=-.16+i*.035;
     stripe(.19,.254,z,'#bbb1c7a6',.011);stripe(.746,.81,z,'#bbb1c7a6',.011)
    }
    for(let i=0;i<12;i++){
     const a=rand(),b=rand()*.36-.18;
     rect(f(a,b),k(a,b),rand()*.045*unit,unit*.003,'#b9bfe01e')
    }
    ctx.globalAlpha=.43;glow(f(.52,.177),k(.52,.177),unit*.26,unit*.1,house%2?'#ff3191':'#009bff');ctx.globalAlpha=1
   }
   glow(px,py,unit*.16,unit*.09,'#663753');
  }
 }
 // The route light lies on the asphalt. Twin tire marks follow the same curved path as the car.
 for(let i=0;i<=48;i++){
  const a=pose(n,t-i/48),b=pose(n,t-(i+1)/48);
  for(const s of [-1,1]){
   const o=sin(a.yaw)*s*.026,r=cos(a.yaw)*s*.026;
   line('#080718b0',.009*unit,X(a.x-o,a.y+r),Y(a.x-o,a.y+r),X(b.x-o,b.y+r),Y(b.x-o,b.y+r))
  }
 }
 const turn=n.steps[n.index];
 if(n.window&&turn&&!n.choice){
  const [dx,dy]=corners[mod(turn.dir+turn.sign,4)];
  const p=X(turn.x,turn.y),q=Y(turn.x,turn.y);
  const a=(dx-dy)*unit,b=(dx+dy)*side*unit;
  for(let i=0;i<3;i++){
   const h=.06+i*.094+mod(clock*.35,.094),x=p+a*h,y=q+b*h;
   line('#4cfdeb',.013*unit,x-b*.19-a*.064,y+a*.028-b*.064,x,y);
   line('#4cfdeb',.013*unit,x+b*.19-a*.064,y-a*.028-b*.064,x,y)
  }
 }
 blocks.sort((a,b)=>a.y-b.y);
 for(let b of blocks){
  const {x,y,house}=b,w=(1-2*road)*unit*2;
  if(x<-w*.6||x>W+w*.6||y<-w*.26||y>H+w*.6)continue;
  const h=w*.192;
  poly('#3a2b47',x-w/2,y,x,y-h,x+w/2,y,x,y+h);
  const blend=clamp((abs(x-cx)/w+abs(y-cy)/w*2.5-.54)*2+.07);
  if(house<3&&loaded(art.block)&&loaded(art.bank)){
   const asset=house===1?art.bank:art.block;
   if(y>cy)ctx.globalAlpha=blend;
   ctx.drawImage(asset,x-w*.56,y+h-w*.536,w*1.12,w*.539);ctx.globalAlpha=1;
  }else{
   poly('#191f36',x-w*.46,y,x,y-h*.92,x+w*.46,y,x,y+h*.92);
   for(let j=0;j<18;j++){
    const p=(j-9)*w*.04,z=y+h*(.86-abs(p)*2/w);
    rect(x+p,z,w*.015,w*.005,'#e1a47c');rect(x+p,2*y-z,w*.015,w*.005,'#7178be')
   }
   for(let j=0;j<4;j++){
    const a=x+(j-1.5)*w*.19,b=y+h*(j%2?.17:-.22);
    ctx.drawImage(palms[j%3],a-w*.106,b-w*.23,w*.21,w*.28);glow(a,b,w*.06,w*.04,'#ffb35f')
   }
   ctx.fillStyle='#1f8acc';ctx.beginPath();ctx.ellipse(x,y,w*.119,h*.28,0,0,tau);ctx.fill();
   for(let i=0;i<5;i++){
    const z=(i-2)*w*.04;
    line('#83dfff',w*.005,x+z,y,x+z*1.2,y-h*(.18+.08*sin(clock*3+i)))
   }
   glow(x,y,w*.18,h*.5,'#28dcff')
  }
 }
 for(const i of [2,1,0]){
  const o=pose(n,t-i*(.19+.03*n.hp+(n.turbo>0?.08:0)));
  isoCar(X(o.x,o.y),Y(o.x,o.y),o.yaw+o.slip*.33,unit*.083,i,o.slip,!i&&n.turbo>0)
 }
 if(n.level%2===0)rain()
}
