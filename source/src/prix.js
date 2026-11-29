/* ---------- Prix de l'alvéole dans le temps ----------
   Chaque vente garde le prix auquel elle a été faite. Quand le DG change le prix,
   le nouveau prix ne vaut que pour la suite : la valeur d'un jour passé se calcule
   avec le prix qui était en vigueur ce jour-là. */
function histPrix(){return (D.prixHist||[]).slice().sort(function(a,b){return a.depuis<b.depuis?-1:a.depuis>b.depuis?1:0})}
function prixDu(d){var H=histPrix(),p=null;for(var i=0;i<H.length;i++){if(H[i].depuis<=d)p=H[i].prix;else break}
  if(p==null)p=H.length?H[0].prix:n0(D.reglages.prix);return n0(p)}
function valeurAlvJour(d){return alvDe(oeufsJour(null,d),cassesJour(null,d))*prixDu(d)}
function valeurAlvPer(deb,fin){var t=0,d=deb;while(d<=fin){t+=valeurAlvJour(d);d=decal(d,1)}return t}
function valeurAlvBatPer(c,deb,fin){var t=0,d=deb;while(d<=fin){var o=oeufsJour(c,d);if(o)t+=alvDe(o,cassesJour(c,d))*prixDu(d);d=decal(d,1)}return t}
/* Libellé du prix sur une période : « 43 000 » ou « 47 000 puis 43 000 » */
function prixLib(deb,fin){var L=[],d=deb;while(d<=fin){var p=prixDu(d);if(L[L.length-1]!==p)L.push(p);d=decal(d,1)}
  return L.length?L.map(nb).join(" puis "):nb(D.reglages.prix)}
function prixDifferents(deb,fin){return prixLib(deb,fin).indexOf("puis")>=0}
/* Sous le champ du prix, dans les réglages : rappel et historique */
function lignePrixHist(){var H=histPrix().slice().reverse();
  return '<p class="hint" style="margin:-6px 0 12px">Un nouveau prix vaut pour les ventes <b>à partir d\'aujourd\'hui</b>. Les ventes déjà faites gardent leur prix.'+
    (H.length?'<br>Historique : '+H.map(function(x){return nb(x.prix)+' depuis le '+dateCourte(x.depuis)}).join(" · "):'')+'</p>'}
