/* bcs-theme.js — Premium চেহারা: বিষয়ের চিপ, ভাসমান বোতাম, ডার্ক মোড বোতাম */
(function(){'use strict';
const {J,W,IC}=window.BCS;
function premium(app){
  let f=document.getElementById('fab');if(!f){f=document.createElement('button');f.id='fab';f.type='button';f.setAttribute('aria-label','অনুশীলন শুরু');f.innerHTML='🎯<small>শুরু</small>';f.onclick=()=>quick('practice');document.body.appendChild(f)}
  if(!isAdm)[...app.querySelectorAll('.card')].filter(c=>/^Google Sheet sync/.test(c.innerText.trim())).forEach(c=>{c.style.display='none'});
  f.style.visibility=(app.classList.contains('run')||tab==='up'||tab==='hist'||!db.questions.length)?'hidden':'visible';
  if(tab==='lib'&&!document.getElementById('cats')&&/এখনই শুরু করুন/.test(app.textContent)){
    const sel=[...app.querySelectorAll('select')].find(s=>s.options[0]&&/সব/.test(s.options[0].text));
    if(sel){const bar=document.createElement('div');bar.id='cats';bar.className='cats';
      const mk=(l,v)=>{const b=document.createElement('button');b.type='button';b.textContent=l;if((libCat||'')===v)b.className='on';b.onclick=()=>{libCat=v;render()};return b};
      bar.appendChild(mk('🗂 সব',''));Object.keys(cats()).forEach(c=>bar.appendChild(mk(((IC.find(x=>c.includes(x[0]))||[0,'🏷'])[1])+' '+c,c)));
      const card=sel.closest('.card')||sel.parentElement;card.parentElement.insertBefore(bar,card);sel.style.display='none'}}}
function dk(on){document.body.classList.toggle('dark',on);const b=document.getElementById('dk');if(b)b.textContent=on?'☀️ লাইট মোড':'🌙 ডার্ক মোড'}
{const pf=J('bcs_dark',null),on=pf===null?true:pf,s=document.querySelector('.side');
  if(s){const b=document.createElement('button');b.id='dk';b.className='btn sec';b.style.cssText='width:100%;order:5;margin:0 0 14px';b.onclick=()=>{const n=!document.body.classList.contains('dark');W('bcs_dark',n);dk(n)};s.appendChild(b)}dk(on)}
Object.assign(window.BCS,{premium});
})();
