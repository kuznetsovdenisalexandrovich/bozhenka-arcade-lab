'use strict';
function read(k){try{return localStorage.getItem('drive1.'+k)}catch{return null}}
function save(k,v){try{localStorage.setItem('drive1.'+k,v)}catch{}}
let musicOn=read('music')!=='off',effects=read('fx')!=='off',ac,engine,hum,humGain;
const song=new Audio();
song.preload='none';song.playsInline=true;
function unlock(){
 try{
  if(navigator.audioSession)navigator.audioSession.type=effects||musicOn?'playback':'auto';
  if(!effects)return;
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   hum=ac.createGain();humGain=hum.gain;humGain.value=0;hum.connect(ac.destination);
   engine=ac.createOscillator();engine.type='triangle';engine.connect(hum);engine.frequency.value=56;engine.start()
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
 }catch{}
}
function noise(f,end,len,vol=.06,wave='sine',delay=0){
 if(!ac||ac.state!=='running'||!effects)return;
 const t=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain();
 osc.type=wave;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+len);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.014);
 gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 osc.connect(gain);gain.connect(ac.destination);osc.start(t);osc.stop(t+len+.01)
}
function cue(k){
 window.ArcadeHaptics?.pulse(k);
 if(!effects)return;
 if(k==='hit'||k==='select')noise(147,50,.14,.05,'triangle');
 if(k==='hurt'||k==='loss'){noise(135,28,.61,.16,'sawtooth');noise(95,37,.4,.13,'square',.06)}
 if(k==='alarm'){noise(480,830,.43,.075);noise(850,396,.5,.055,'sine',.36)}
 if(k==='boost'||k==='win')noise(74,325,.95,.1,'triangle');
 if(k==='bonus'||k==='shield')noise(640,1290,.24,.065);
 if(k==='land')noise(560,125,.31,.025,'sawtooth')
}
function soundUI(){
 for(let [key,on,label] of [['music',musicOn,'музыку'],['mute',effects,'эффекты']]){
  const el=$('#'+key);el.classList.toggle('off',!on);el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',(on?'Выключить ':'Включить ')+label)
 }
}
function position(){
 if(!g)return 0;
 if(g.free)return g.age%96;
 return g.age<36?g.age:21.6+mod(g.age-36,14.4)
}
function playRadio(fresh=false){
 unlock();
 const src=g?.free?'coast.mp3':'dusk.mp3';
 if(song.getAttribute('src')!==src){song.src=src;song.loop=!!g?.free}
 if(!musicOn)return;
 try{
  if(fresh||abs(song.currentTime-position())>.24)song.currentTime=position();
  song.play()?.catch(()=>{})
 }catch{}
}
function hush(){
 song.pause();if(humGain)humGain.value=0
}
function radioTick(){
 if(humGain){
  humGain.value=effects?(g.turbo>0?.066:.018):0;
  engine.frequency.value=54+g.speed*.73+sin(clock*6)*1.8
 }
 if(!g.free&&musicOn&&!song.paused&&song.readyState>=2&&abs(position()-song.currentTime)>.38&&
   !song.seeking&&clock>lastSeek+.85){
  lastSeek=clock;try{song.currentTime=position()}catch{}
 }
}
let lastSeek=-1;
$('#music').onclick=()=>{
 musicOn=!musicOn;save('music',musicOn?'on':'off');soundUI();
 if(musicOn&&mode!=='pause')playRadio();else song.pause()
};
$('#mute').onclick=()=>{
 effects=!effects;save('fx',effects?'on':'off');soundUI();unlock();cue('select')
};
soundUI();
