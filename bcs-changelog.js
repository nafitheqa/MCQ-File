/* bcs-changelog.js — পরিবর্তনের ইতিহাস (কী যোগ/মোছা/বদলানো হলো), Admin-এর জন্য */
(function(){'use strict';
/* ===== পরিবর্তনের ইতিহাস — আলাদা storage (bcs_log), প্রশ্নের ডেটা ছোঁয় না ===== */
const LK='bcs_log',rdL=()=>{try{return JSON.parse(localStorage.getItem(LK))||[]}catch(e){return[]}},wrL=l=>{try{localStorage.setItem(LK,JSON.stringify(l.slice(-300)))}catch(e){}};
const sig=q=>(q.opts||[]).join('|')+'#'+q.ans+'#'+(q.exp||''),snap=()=>{const m=new Map();(db.questions||[]).forEach(q=>m.set(norm(q.cat+'|'+q.q),{c:q.cat,q:q.q,s:sig(q)}));return m};
let prev=snap(),act=null,actT=0,actD=60000;const setAct=(l,d)=>{act=l;actT=Date.now();actD=d||60000};
function logDiff(){const cur=snap(),ex=[];let ad=0,de=0,ch=0;
  try{if(!localStorage.getItem('bcs_admdev')){prev=cur;return}}catch(e){prev=cur;return}  /* যে ডিভাইসে Admin সেটআপ হয়নি (সাধারণ ভিজিটর), সেখানে কিছু জমে না */
  cur.forEach((v,k)=>{const p=prev.get(k);if(!p){ad++;if(ex.length<6)ex.push(['+',v.c,v.q])}else if(p.s!==v.s){ch++;if(ex.length<6)ex.push(['~',v.c,v.q])}});
  prev.forEach((v,k)=>{if(!cur.has(k)){de++;if(ex.length<6)ex.push(['-',v.c,v.q])}});
  if(ad||de||ch){const l=rdL();l.push({t:Date.now(),a:act&&Date.now()-actT<actD?act:'স্বয়ংক্রিয় (sync বা অন্য)',ad,de,ch,n:cur.size,ex:ex.map(x=>[x[0],x[1],String(x[2]).slice(0,60)])});wrL(l)}
  prev=cur}
{const s0=window.save;window.save=function(){const r=s0.apply(this,arguments);try{logDiff()}catch(e){}return r}}
[['delQ','প্রশ্ন মোছা'],['delCat','category মোছা'],['saveEdit','প্রশ্ন সম্পাদনা'],['addOne','প্রশ্ন যোগ (Admin)'],['doImport','ফাইল আপলোড'],['admClear','সব মুছুন (Admin)'],['admReset','মুছে নতুন করে sync'],['wipe','সব মুছুন (Library)'],['restore','Backup restore'],['autoFixAll','auto ঠিক করা'],['syncNow','Sheet sync']].forEach(([n,l])=>{const f=window[n];if(typeof f==='function')window[n]=function(){setAct(l,n==='syncNow'?120000:60000);return f.apply(this,arguments)}});
function logBox(){if(!isAdm)return document.createElement('span');const L=rdL().slice().reverse(),d=document.createElement('details');d.className='adbox';d.id='sec-log';
  const fm=t=>new Date(t).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  d.innerHTML='<summary>🕘 পরিবর্তনের ইতিহাস ('+L.length+')</summary><div style="padding-bottom:12px"><div class="row" style="margin-bottom:10px"><button class="btn sec" id="lgx">CSV নামান</button><button class="btn sec" id="lgc">ইতিহাস মুছুন</button></div>'+(L.length?L.map(e=>`<details class="lg"><summary><b>${esc(e.a)}</b> <span class="mute">${fm(e.t)}</span><br><span><i style="color:#12775b">+${e.ad}</i> <i style="color:#b42318">−${e.de}</i> <i style="color:#b26a00">~${e.ch}</i> <span class="mute">· মোট ${e.n}</span></span></summary>${e.ex.map(x=>`<div class="mute" style="padding:3px 0">${x[0]==='+'?'➕':x[0]==='-'?'➖':'✏️'} ${esc(x[1])}: ${esc(x[2])}</div>`).join('')}</details>`).join(''):'<p class="mute">এখনো কিছু নথিভুক্ত হয়নি। এখন থেকে প্রতিটি যোগ, মোছা ও সম্পাদনা এখানে জমবে।</p>')+'</div>';
  d.querySelector('#lgc').onclick=()=>{if(confirm('ইতিহাস মুছবেন? (প্রশ্ন মুছবে না)')){wrL([]);render()}};
  d.querySelector('#lgx').onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"';dl('history-'+new Date().toISOString().slice(0,10)+'.csv','\ufeffসময়,কাজ,যোগ,মোছা,সম্পাদনা,মোট\n'+rdL().map(e=>[new Date(e.t).toISOString(),e.a,e.ad,e.de,e.ch,e.n].map(q).join(',')).join('\n'),'text/csv')};
  return d}
Object.assign(window.BCS,{logBox});
})();
