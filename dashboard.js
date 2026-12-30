'use strict';
const $=q=>document.querySelector(q);
let editing=null;
const number=$('#number'),value=$('#value'),kind=$('#kind');
const levelNumber=s=>/^[1-9]\d*$/.test(s)&&Number.isSafeInteger(+s)?+s:0;
const link=n=>'./?v=3&test='+n;
try{document.documentElement.dataset.theme=localStorage.getItem('arcade1.theme')==='light'?'light':'dark'}catch{}
$('#theme').onclick=()=>{
 const d=document.documentElement.dataset;
 d.theme=d.theme==='dark'?'light':'dark';
 try{localStorage.setItem('arcade1.theme',d.theme)}catch{}
};
function message(text,error=false){
 $('#status').textContent=text;$('#status').classList.toggle('error',error)
}
function updateType(){
 const card=kind.value==='card';
 $('#caption').textContent=card?'Название карточки':'Количество баллов';
 value.inputMode=card?'text':'numeric';value.maxLength=card?36:7;
 value.placeholder=card?'Звезда продаж':'Например, 250';
}
kind.onchange=()=>{value.value='';updateType()};
function begin(r){
 editing=r?.level??null;
 let next=1;
 const used=new Set(rules().map(o=>o.level));
 while(used.has(next))next++;
 number.value=editing??next;
 kind.value=r?.type||'points';value.value=r?.value||'';
 $('#submit').textContent=r?'Сохранить':'Добавить приз';
 $('#cancel').hidden=!r;
 message('');updateType();
 if(r)value.focus()
}
$('#cancel').onclick=()=>begin();
function persist(list,msg){
 try{localStorage.setItem(prizeKey,JSON.stringify(list.sort((a,b)=>a.level-b.level)))}
 catch{return message('Не удалось сохранить в этом браузере.',true)}
 begin();drawList();message(msg)
}
function drawList(){
 const list=$('#list');list.replaceChildren();
 const current=rules();
 if(!current.length)list.textContent='Призы пока не назначены';
 for(const r of current){
  const row=document.createElement('div'),desc=document.createElement('div'),note=document.createElement('span');
  row.className='row';desc.textContent='Уровень '+r.level+' · '+prizeText(r);
  note.textContent=worldFor(r.level).name;
  try{
   const earned=localStorage.getItem('arcade1.earned.'+r.level);
   if(earned)note.textContent+=' · Уже выдано в тесте — '+earned
  }catch{}
  desc.append(note);row.append(desc);
  for(const name of ['Изменить','Удалить']){
   const button=document.createElement('button');button.textContent=name;
   button.setAttribute('aria-label',name+' приз за уровень '+r.level);
   button.onclick=()=>{
    if(name==='Изменить'){begin(r);return}
    if(confirm('Удалить тестовый приз за уровень '+r.level+'?'))persist(rules().filter(o=>o.level!==r.level),'Приз удалён.')
   };
   row.append(button)
  }
  list.append(row)
 }
}
$('#settings').onsubmit=e=>{
 e.preventDefault();
 const r={level:levelNumber(number.value),type:kind.value,value:value.value.trim()};
 if(!validRule(r))return message(!r.level?'Укажи целый номер уровня от 1.':r.type==='points'?'Введи от 1 до 9 999 999 баллов.':'Укажи название карточки.',true);
 const list=rules().filter(o=>o.level!==editing);
 if(list.some(o=>o.level===r.level))return message('На этот уровень уже назначен приз. Нажми «Изменить».',true);
 persist([...list,r],'Приз за уровень '+r.level+' сохранён в этом браузере.');
 $('#jump').value=r.level;preview()
};
function preview(){
 const n=levelNumber($('#jump').value),open=$('#open');
 if(!n){open.removeAttribute('href');open.textContent='Введи целый номер от 1';return}
 open.href=link(n);open.textContent='Играть · '+worldFor(n).name
}
$('#jump').oninput=preview;
document.fonts.load('20px Tiny').then(()=>{
 worlds.forEach((world,i)=>{
  const tile=document.createElement('a'),caption=document.createElement('b');
  tile.className='tile';tile.href=link(i+1);
  const scene=landscape(i+1,231),crop=document.createElement('canvas');
  crop.width=180;crop.height=126;crop.getContext('2d').drawImage(scene,0,-105);
  caption.textContent=(i+1)+' · '+world.name;tile.append(crop,caption);$('#gallery').append(tile)
 })
});
begin();drawList();window.addEventListener('pageshow',drawList);
window.addEventListener('storage',e=>{if(e.key===prizeKey)drawList()});
