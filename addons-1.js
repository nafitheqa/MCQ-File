/* addons.js — শুধু লোডার। প্রতিটি ফিচার নিজের ফাইলে থাকে। কোনো ফিচার বন্ধ করতে চাইলে নিচের তালিকা থেকে তার নামটা মুছে দিন। */
(function(){
  const FEATURES=['bcs-core.js','bcs-accounts.js','bcs-history.js','bcs-admin.js','bcs-changelog.js','bcs-livesync.js','bcs-learning.js','bcs-cloudsync.js','bcs-theme.js','bcs-progress.js','bcs-login-ui.js'];
  FEATURES.forEach(f=>{const s=document.createElement('script');s.src=f;s.async=false;document.body.appendChild(s)});
})();
