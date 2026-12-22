/* bcs-progress.js — "আমার প্রগতি": মোট উত্তর, সঠিকের হার, streak ও বিষয়ভিত্তিক রিং + "সব প্রশ্ন / র‍্যান্ডম কুইজ" (লগইন করলে History ট্যাবে) */
(function(){'use strict';const {J,W,KEY,ld,IC,css}=window.BCS;
const streak=(...a)=>window.BCS.streak(...a),custom=(...a)=>window.BCS.custom(...a);
css('progress',`.pgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-top:12px}
.pt{background:rgba(127,127,127,.08);border:1px solid var(--line);border-radius:18px;padding:14px;text-align:center}.pt span{font-size:20px}.pt b{display:block;font-size:24px;color:var(--blue)}.pt small{color:var(--mute)}
.tp{display:flex;gap:14px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.ring{--p:0;flex:0 0 74px;height:74px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--blue) calc(var(--p)*1%),var(--line) 0)}
.ring b{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:var(--card);font-size:14px}
.tpi{flex:1;min-width:0}.tpi small{display:block;color:var(--mute);margin:2px 0 8px}.tpi .btn{padding:8px 12px;font-size:13.5px}`);
/* কোন প্রশ্নে সর্বশেষ সঠিক/ভুল হয়েছে তা মনে রাখে (এই ডিভাইসে) */
{const p1=window.pick;window.pick=function(i){try{const q=S.qs[S.i],st=J('bcs_stat',{});st[KEY(q)]=(i===q.ans)?1:0;W('bcs_stat',st)}catch(e){}return p1.apply(this,arguments)}}
{const h0=window.vHist;if(typeof h0==='function')window.vHist=async function(){await h0.apply(this,arguments);try{if(ld())block()}catch(e){console.warn('bcs-progress',e)}}}
function block(){const app=document.getElementById('app');if(!app||document.getElementById('prg'))return;
  const st=J('bcs_stat',{}),ks=Object.keys(st),seen=ks.length,ok=ks.filter(k=>st[k]).length,rate=seen?Math.round(ok/seen*100):0,by={};
  db.questions.forEach(q=>{const c=q.cat||'অন্যান্য';(by[c]=by[c]||{t:0,s:0,o:0}).t++;const k=KEY(q);if(k in st){by[c].s++;if(st[k])by[c].o++}});
  const tile=(i,v,l)=>`<div class="pt"><span>${i}</span><b>${v}</b><small>${l}</small></div>`;
  const cards=Object.keys(by).sort().map(c=>{const x=by[c],p=Math.round(x.s/x.t*100),ic=(IC.find(z=>c.includes(z[0]))||[0,'🏷'])[1];
    return `<div class="tp"><div class="ring" style="--p:${p}"><b>${p}%</b></div><div class="tpi"><b>${ic} ${esc(c)}</b><small>${x.s}/${x.t} প্রশ্ন করা · সঠিক ${x.o}</small><div class="row"><button class="btn sec" data-a="all" data-c="${esc(c)}">সব প্রশ্ন</button><button class="btn sec" data-a="rnd" data-c="${esc(c)}">র‍্যান্ডম কুইজ</button></div></div></div>`}).join('');
  app.insertAdjacentHTML('afterbegin',`<div id="prg"><div class="card"><h2>আমার প্রগতি<span class="bn">অনুশীলনের সারাংশ</span></h2><div class="pgrid">${tile('📝',seen,'প্রশ্ন করা')}${tile('🎯',rate+'%','সঠিকের হার')}${tile('🔥',streak(),'দিনের streak')}${tile('🧪',db.history.length,'পরীক্ষা')}</div></div><div class="card"><h2>বিষয়ভিত্তিক প্রগতি</h2>${cards||'<p class="mute">এখনো প্রশ্ন নেই</p>'}</div></div>`);
  app.querySelectorAll('#prg [data-a]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;
    if(b.dataset.a==='all'){libCat=c;tab='lib';render()}else custom(db.questions.filter(q=>q.cat===c).sort(()=>Math.random()-.5).slice(0,10),'এই বিষয়ে প্রশ্ন নেই')})}
})();
