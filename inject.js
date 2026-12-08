(function(){
var O=location.origin,me=null,t;
function H(e){e.style.setProperty('display','none','important')}
function killLogin(){
 if(!document.body)return;
 var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,hit=[];
 while((n=w.nextNode())){if(n.nodeValue.indexOf('Accès réservé aux comptes')>-1&&n.parentElement)hit.push(n.parentElement)}
 hit.forEach(function(el){var o=el;while(o.parentElement&&o.parentElement!==document.body&&o.parentElement.textContent.length<800)o=o.parentElement;H(o)});
 if(hit.length)document.body.style.overflow='auto';
}
function tabs(){
 if(!me||me.role==='admin')return;
 [].forEach.call(document.querySelectorAll('button,a,[role=tab],li,.tab'),function(e){
  if(e.textContent.length<40&&/^\s*[45]\s*[.\-)]/.test(e.textContent))H(e)});
}
function bar(){
 if(!me||me.role!=='admin'||!document.body||document.getElementById('jx-admin'))return;
 var a=document.createElement('a');a.id='jx-admin';a.href=O+'/admin.html';a.textContent='Administration des agents';
 a.style.cssText='position:fixed;left:10px;bottom:10px;z-index:2147483647;background:#0b6e4f;color:#fff;padding:10px 14px;border-radius:8px;font:600 14px system-ui;text-decoration:none';
 document.body.appendChild(a);
}
function sweep(){killLogin();tabs();bar()}
document.addEventListener('click',function(ev){
 var b=ev.target.closest&&ev.target.closest('button,a');
 if(b&&/déconnecter/i.test(b.textContent)){ev.preventDefault();ev.stopPropagation();
  fetch(O+'/api/logout',{method:'POST'}).then(function(){location.href=O+'/login.html'})}
},true);
fetch(O+'/api/me').then(function(r){return r.ok?r.json():null}).then(function(m){
 if(!m){location.href=O+'/login.html';return}me=m;sweep()});
document.addEventListener('DOMContentLoaded',sweep);
new MutationObserver(function(){clearTimeout(t);t=setTimeout(sweep,150)}).observe(document.documentElement,{childList:true,subtree:true});
setInterval(sweep,1500);
})();
