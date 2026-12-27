/**
 * Filet de sécurité quand le réseau (ou un antivirus qui filtre le HTTPS, comme Norton) coupe un
 * fichier en route. Sans lui, un seul morceau perdu laisse la page figée : Next ne le redemande pas.
 *
 * 1. Un script ou un style du site ne s'est pas chargé : on le redemande, 6 fois au plus.
 *    Next place ce code APRÈS les styles : ceux qui ont échoué avant lui sont repérés en relisant
 *    la page (au démarrage, puis à la fin du chargement). Un style redemandé reprend sa place : l'ordre
 *    des styles compte. Chrome refuse de lire les règles d'un style coupé : illisible = à redemander.
 *    Une image du site est redemandée aussi (les grands drapeaux ont leur propre reprise, SceneDrapeau).
 *    Une police coupée laisse le texte en Arial pour toute la visite : on la redemande aussi, 5 fois au plus.
 * 2. La page elle-même a été coupée : React dit « Connection closed » au démarrage, ou elle n'avance
 *    plus depuis 3 s en plein chargement (coupée tôt, le navigateur ne la déclare jamais chargée), ou
 *    elle n'est toujours pas vivante 6 s après son chargement. On la recharge, 3 fois au plus.
 *    Le témoin « vivante » est posé par components/PageVivante.tsx.
 */
export const RATTRAPAGE = `(function(){
var n={},vus=[],parti=false;
function redemander(t){
  var s=t.tagName==='SCRIPT',u=s?t.src:t.href;
  if(!u||u.indexOf('/_next/static/')<0||vus.indexOf(t)>=0)return;
  vus.push(t);n[u]=(n[u]||0)+1;if(n[u]>6)return;
  setTimeout(function(){
    var c=document.createElement(t.tagName);
    if(s){c.async=true;c.src=u;document.head.appendChild(c)}
    else{c.rel='stylesheet';c.href=u;(t.parentNode||document.head).insertBefore(c,t.nextSibling)}
  },150*n[u]);
}
function relire(fini){
  var i,l=document.querySelectorAll('link[rel=stylesheet]'),ok;
  for(i=0;i<l.length;i++){try{ok=l[i].sheet&&l[i].sheet.cssRules.length}catch(e){ok=0}if(!ok&&(fini||!n[l[i].href]))redemander(l[i])}
  if(!fini||window.__pageVivante||!window.performance||!performance.getEntriesByName)return;
  l=document.querySelectorAll('script[src]');
  for(i=0;i<l.length;i++){if(l[i].noModule||n[l[i].src])continue;ok=performance.getEntriesByName(l[i].src);ok=ok[ok.length-1];if(!ok||!ok.decodedBodySize||ok.responseStatus===0)redemander(l[i])}
}
function police(f){
  var i,j,r,s,m;
  for(i=0;i<document.styleSheets.length;i++){
    s=document.styleSheets[i];try{r=s.cssRules}catch(e){continue}
    for(j=0;j<r.length;j++){
      if(r[j].type!==5||nomDe({family:r[j].style.getPropertyValue('font-family')})!==nomDe(f)||(r[j].style.getPropertyValue('font-weight')||'normal')!==f.weight)continue;
      m=/url\\(["']?([^"')]+)/.exec(r[j].style.getPropertyValue('src'));if(!m)continue;
      return chercher(f,new URL(m[1],s.href||location.href).href);
    }
  }
}
function chercher(f,u){
  n[u]=(n[u]||0)+1;if(n[u]>5)return;
  setTimeout(function(){
    fetch(u).then(function(x){if(!x.ok)throw 0;return x.arrayBuffer()}).then(function(b){return new FontFace(nomDe(f),b,{weight:f.weight,style:f.style}).load()}).then(function(p){document.fonts.add(p)}).catch(function(){chercher(f,u)});
  },200*n[u]);
}
function nomDe(f){return String(f.family).replace(/["']/g,'')}
if(document.fonts&&document.fonts.addEventListener&&window.fetch)document.fonts.addEventListener('loadingerror',function(e){(e.fontfaces||[]).forEach(police)});
function relancer(){
  if(window.__pageVivante||parti)return;
  try{var x=+sessionStorage.getItem('vexi_relance')||0;if(x>=3)return;sessionStorage.setItem('vexi_relance',x+1)}catch(e){return}
  parti=true;setTimeout(function(){location.reload()},150);
}
function coupee(m){if(String(m).indexOf('Connection closed')>=0)relancer()}
addEventListener('error',function(e){
  if(e.message)return coupee(e.message);
  var t=e.target,u;
  if(t&&t.tagName==='IMG'){
    u=t.currentSrc||t.src;if(u.indexOf(location.origin)||u.indexOf('/drapeaux/')>0)return;
    n[u]=(n[u]||0)+1;if(n[u]<=5)setTimeout(function(){t.removeAttribute('srcset');t.removeAttribute('src');t.src=u},200*n[u]);
    return;
  }
  if(t&&(t.tagName==='SCRIPT'||(t.tagName==='LINK'&&t.rel==='stylesheet')))redemander(t);
},true);
addEventListener('unhandledrejection',function(e){coupee(e.reason&&e.reason.message)});
addEventListener('load',function(){relire(true);setTimeout(function(){relire(true)},1500);setTimeout(relancer,6000)});
relire(false);
var taille=0,fige=0,veille=setInterval(function(){
  if(document.readyState!=='loading')return clearInterval(veille);
  var x=document.getElementsByTagName('*').length;
  fige=x===taille?fige+1:0;taille=x;
  if(fige>=6){clearInterval(veille);relancer()}
},500);
})();`;
