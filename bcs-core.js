/* bcs-core.js — সবার শেয়ার করা মূল অংশ (API ঠিকানা, লগইন-তথ্য, ছোট সহায়ক ফাংশন)। USER_API এখানেই বসে। */
(function(){'use strict';
window.BCS=window.BCS||{};
/* Admin-এর সুরক্ষিত কোড আলাদা ফাইল admin-config.js-এ */
const ADMIN=new Proxy({},{get:(_,k)=>(window.ADMIN_CFG||{})[k]});
{const sc=document.createElement('script');sc.src='admin-config.js';document.head.appendChild(sc)}
const USER_API='https://script.google.com/macros/s/AKfycbwqVrsFQgtYz3R3QTBtLKxM75YAygMtQxJWpnkAvFg-wCklc2ECewbF7d4hXLUtT64Y/exec';   /* ← এখানে Apps Script Web app URL (…/exec) বসান */
const K='bcs_user';
const ld=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}};
const sv=u=>{try{u?localStorage.setItem(K,JSON.stringify(u)):localStorage.removeItem(K)}catch(e){}};
const api=async o=>(await fetch(USER_API,{method:'POST',body:JSON.stringify(o)})).json();
const J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KEY=q=>norm(q.cat+'|'+q.q),ds=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const IC=[['গণিত','🧮'],['বাংলাদেশ','🇧🇩'],['আন্তর্জাতিক','🌍'],['বাংলা','📖'],['English','🔤'],['ইংরেজি','🔤'],['বিজ্ঞান','🔬'],['ভূগোল','🗺️'],['ICT','💻'],['কম্পিউটার','💻'],['জ্ঞান','💡'],['GK','💡']];
const css=(id,t)=>{if(document.getElementById('css-'+id))return;const s=document.createElement('style');s.id='css-'+id;s.textContent=t;document.head.appendChild(s)};
Object.assign(window.BCS,{ADMIN,USER_API,K,ld,sv,api,J,W,ds,KEY,IC,css});
})();
