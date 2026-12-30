'use strict';
// A single user-activated context keeps the mix consistent on mobile Safari.
// Respect the previous all-sound switch for returning players until they choose.
let musicOff=read('musicOff')==null?silent:read('musicOff')==='true';
let buffer,loading,track,trackGain,trackOffset=0,trackStart=0,effects;
function soundUI(){
 for(const [id,off,noun] of [['#music',musicOff,'музыку'],['#mute',silent,'эффекты']]){
  const el=$(id);
  el.classList.toggle('off',off);
  el.title=(off?'Включить ':'Выключить ')+noun;
  el.setAttribute('aria-label',el.title);
 }
}
function wake(){
 if(silent&&musicOff)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   effects=ac.createGain();effects.connect(ac.destination);
   effects.gain.value=silent?0:1;
  }
  if(ac.state!=='running')ac.resume().catch(()=>{});
 }catch{}
}
function syncTrack(){
 if(!ac)return;
 const now=ac.currentTime;
 if(musicOff||state!=='run'||document.hidden){
  if(track){
   trackOffset=(trackOffset+Math.max(0,now-trackStart))%buffer.duration;
   trackGain.gain.cancelScheduledValues(now);
   trackGain.gain.setTargetAtTime(0,now,.009);
   track.stop(now+.05);
   track=null;
  }
  return;
 }
 if(loading||track)return;
 if(!buffer){
  loading=true;
  fetch('invasion.mp3').then(r=>{
   if(!r.ok)throw Error('audio unavailable');
   return r.arrayBuffer();
  }).then(data=>ac.decodeAudioData(data)).then(decoded=>{
   buffer=decoded;loading=false;syncTrack()
  }).catch(()=>{
   loading=false;musicOff=true;soundUI();
   $('#music').title='Музыка не загрузилась. Нажми, чтобы повторить';
   $('#music').setAttribute('aria-label',$('#music').title);
  });
  return;
 }
 track=ac.createBufferSource();track.buffer=buffer;track.loop=true;
 trackGain=ac.createGain();trackGain.gain.value=0;
 trackGain.gain.linearRampToValueAtTime(.32,now+.07);
 track.connect(trackGain);trackGain.connect(ac.destination);
 trackStart=now;track.start(now,trackOffset);
}
$('#music').onclick=()=>{
 musicOff=!musicOff;save('musicOff',musicOff);soundUI();wake();syncTrack();
};
$('#mute').onclick=()=>{
 silent=!silent;save('silent',silent);save('musicOff',musicOff);
 soundUI();wake();if(effects)effects.gain.value=silent?0:1;
 fx(520,880);
};
soundUI();
function fx(f,to,len=.09,vol=.035,type='square',delay=0){
 if(silent||!ac||ac.state!=='running')return;
 const osc=ac.createOscillator(),gain=ac.createGain(),start=ac.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(f,start);osc.frequency.exponentialRampToValueAtTime(to,start+len);
 gain.gain.setValueAtTime(vol,start);gain.gain.exponentialRampToValueAtTime(.0001,start+len);
 osc.connect(gain);gain.connect(effects);osc.start(start);osc.stop(start+len);
}
