'use strict';
// Local test ledger only. No account data or club endpoints.
const prizeKey='arcade1.sandboxPrizes';
const defaultRules=[{level:1,type:'points',value:'100'},{level:8,type:'card',value:'Покоритель галактики'}];
function validRule(r){
 return !!r&&Number.isSafeInteger(r.level)&&r.level>0&&typeof r.value==='string'&&
  (r.type==='points'?/^[1-9]\d{0,6}$/.test(r.value):r.type==='card'&&!!r.value.trim()&&r.value.length<=36)
}
function rules(){
 try{
  const saved=localStorage.getItem(prizeKey);
  if(saved===null)return defaultRules;
  const list=JSON.parse(saved);
  return Array.isArray(list)?list.filter(validRule):[];
 }catch{return []}
}
function prizeText(r){return r.type==='points'?'+'+r.value+' балл'+(r.value%100>=11&&r.value%100<=14?'ов':(['ов','','а','а','а'][r.value%10]??'ов')):'Карта «'+r.value+'»'}
function testPrize(level,practice){
 const r=rules().find(v=>v.level===level);
 if(!r)return '';
 const label=prizeText(r);
 if(practice)return 'Тест · '+label;
 try{
  const key='arcade1.earned.'+level;
  if(localStorage.getItem(key))return 'Тестовый приз уже получен';
  localStorage.setItem(key,label);
  return 'Тест · '+label
 }catch{return 'Тест без сохранения · '+label}
}
