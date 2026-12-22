/* bcs-learning.js — ভুলের খাতা, ⭐ চিহ্নিত, দৈনিক লক্ষ্য ও streak, বিষয়ের রং-আইকন, "ভুলগুলো আবার করুন" */
(function(){'use strict';
const {J,W,ds,KEY,IC}=window.BCS;
const touch=(...a)=>window.BCS.touch(...a);
const premium=(...a)=>window.BCS.premium(...a);
const GOAL=10;
const inSet=(k,key)=>J(k,[]).includes(key),flip=(k,key)=>{let a=J(k,[]);a.includes(key)?a=a.filter(x=>x!==key):a.push(key);W(k,a);touch();return a.includes(key)};
function bump(key){const d=ds(new Date()),t=J('bcs_today',{d:'',k:[]});if(t.d!==d){t.d=d;t.k=[]}if(!t.k.includes(key)){t.k.push(key);W('bcs_today',t);const m=J('bcs_days',{});m[d]=t.k.length;const o={};Object.keys(m).sort().slice(-60).forEach(k=>o[k]=m[k]);W('bcs_days',o);touch()}}
function streak(){const m=J('bcs_days',{});const d=new Date();let n=0;if(!m[ds(d)])d.setDate(d.getDate()-1);while(m[ds(d)]){n++;d.setDate(d.getDate()-1)}return n}
function mark(q,ok){const key=KEY(q);let a=J('bcs_wrong',[]);const h=a.includes(key);if(ok&&h){a=a.filter(x=>x!==key);W('bcs_wrong',a);touch()}else if(!ok&&!h){a.push(key);W('bcs_wrong',a);touch()}}
{const p0=window.pick;window.pick=function(i){try{const q=S.qs[S.i];bump(KEY(q));if(!S.exam)mark(q,i===q.ans)}catch(e){}return p0.apply(this,arguments)}}
{const f1=window.finish;window.finish=function(){const r=f1.apply(this,arguments);try{if(S&&S.done&&S.exam)S.qs.forEach((q,i)=>{if(S.pick[i]>=0)mark(q,S.pick[i]===q.ans)})}catch(e){}return r}}
function custom(list,msg){if(!list.length){toast(msg);return}setupSel={cats:new Set(),mode:'practice',shuf:true,sopt:false,n:'',min:'',neg:'0.25'};tab='exam';startExam(list)}
const pool=k=>{const a=J(k,[]);return db.questions.filter(q=>a.includes(KEY(q)))};
window.bcsWrong=()=>custom(pool('bcs_wrong'),'ভুলের খাতা এখন ফাঁকা 🎉');window.bcsStar=()=>custom(pool('bcs_star'),'কোনো ⭐ চিহ্নিত প্রশ্ন নেই');
{const q0=window.qItem;window.qItem=function(q){const h=q0.apply(this,arguments);return h.replace('<div class="qi">','<div class="qi" data-k="'+esc(KEY(q))+'">')}}
const star=key=>{const b=document.createElement('button');b.className='star';b.type='button';b.setAttribute('aria-label','চিহ্নিত করুন');b.textContent=inSet('bcs_star',key)?'⭐':'☆';b.onclick=()=>{b.textContent=flip('bcs_star',key)?'⭐':'☆'};return b};
function deco(){const app=document.getElementById('app');if(!app)return;try{premium(app)}catch(e){console.warn(e)}
  app.querySelectorAll('.pill:not([data-h])').forEach(p=>{const t=p.textContent;let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%360;p.dataset.h='1';p.style.setProperty('--ph',h);p.textContent=((IC.find(x=>t.includes(x[0]))||[0,'🏷'])[1])+' '+t});
  app.querySelectorAll('.qi[data-k]:not([data-s])').forEach(el=>{el.dataset.s='1';const row=el.querySelector('.row.sp');if(row)row.appendChild(star(el.dataset.k))});
  if(app.classList.contains('run')&&S&&S.qs&&!app.querySelector('.card .star')){const q=S.qs[S.i],row=app.querySelector('.card .row.sp');if(q&&row)row.appendChild(star(KEY(q)))}
  if(/এখনই শুরু করুন/.test(app.textContent)&&!document.getElementById('bx')){const first=app.querySelector('.card'),t=J('bcs_today',{d:'',k:[]}),c=t.d===ds(new Date())?t.k.length:0;
    if(first)first.insertAdjacentHTML('afterend',`<div class="card" id="bx"><div class="row sp"><b>🎯 আজকের লক্ষ্য: ${c}/${GOAL}</b><span>🔥 ${streak()} দিন</span></div><div class="meter" style="margin:10px 0 14px"><b style="width:${Math.min(100,Math.round(c/GOAL*100))}%;background:var(--blue)"></b></div><div class="row"><button class="btn sec" onclick="bcsWrong()">📓 ভুলের খাতা (${J('bcs_wrong',[]).length})</button><button class="btn sec" onclick="bcsStar()">⭐ চিহ্নিত (${J('bcs_star',[]).length})</button></div></div>`)}
  if(S&&S.done&&!document.getElementById('rw')&&/Result/.test(app.textContent)){const bad=S.qs.filter((q,i)=>S.pick[i]!==q.ans),c=app.querySelector('.card');
    if(bad.length&&c){c.insertAdjacentHTML('beforeend',`<div class="row" style="margin-top:14px"><button class="btn" id="rw">📓 ভুলগুলো আবার করুন (${bad.length})</button></div>`);document.getElementById('rw').onclick=()=>custom(bad,'')}}}
{const app=document.getElementById('app');let busy=false;if(app)new MutationObserver(()=>{if(busy)return;busy=true;setTimeout(()=>{busy=false;try{deco()}catch(e){console.warn(e)}},30)}).observe(app,{childList:true,subtree:true})}
try{deco()}catch(e){}
Object.assign(window.BCS,{custom,streak});
})();
