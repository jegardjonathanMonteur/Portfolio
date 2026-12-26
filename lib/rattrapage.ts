/**
 * Filet de sécurité quand le réseau (ou un antivirus qui filtre le HTTPS, comme Norton) coupe un
 * fichier en route. Sans lui, un seul morceau perdu laisse la page figée : Next ne le redemande pas.
 *
 * 1. Un script ou un style du site ne s'est pas chargé : on le redemande, 5 fois au plus.
 * 2. La page elle-même a été coupée (React dit « Connection closed » au démarrage), ou elle n'est
 *    toujours pas vivante 6 s après son chargement : on la recharge, 3 fois au plus.
 *    Le témoin « vivante » est posé par components/PageVivante.tsx.
 */
export const RATTRAPAGE = `(function(){
var n={},parti=false;
function relancer(){
  if(window.__pageVivante||parti)return;
  try{var x=+sessionStorage.getItem('vexi_relance')||0;if(x>=3)return;sessionStorage.setItem('vexi_relance',x+1)}catch(e){return}
  parti=true;setTimeout(function(){location.reload()},150);
}
function coupee(m){if(String(m).indexOf('Connection closed')>=0)relancer()}
addEventListener('error',function(e){
  if(e.message)return coupee(e.message);
  var t=e.target;if(!t||!t.tagName)return;
  var s=t.tagName==='SCRIPT',u=s?t.src:t.tagName==='LINK'&&t.rel==='stylesheet'?t.href:'';
  if(!u||u.indexOf('/_next/static/')<0)return;
  n[u]=(n[u]||0)+1;if(n[u]>5)return;
  setTimeout(function(){
    var c=document.createElement(t.tagName);
    if(s){c.async=true;c.src=u}else{c.rel='stylesheet';c.href=u}
    document.head.appendChild(c);
  },200*n[u]);
},true);
addEventListener('unhandledrejection',function(e){coupee(e.reason&&e.reason.message)});
addEventListener('load',function(){setTimeout(relancer,6000)});
})();`;
