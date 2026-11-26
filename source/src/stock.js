/* ---------- Onglet « Stock » du DG : alvéoles en magasin, jour par jour, et comptage réel ---------- */
function premierJourFerme(){var m=null;D.prod.forEach(function(p){if(!m||p.date<m)m=p.date});D.ventes.forEach(function(v){if(!m||v.date<m)m=v.date});return m}
function mvtAlvJour(d){var R=D.reglages,P=D.prod.filter(function(p){return p.date===d}),Vt=D.ventes.filter(function(v){return v.date===d});
  return {ram:Math.floor(somme(P,function(p){return n0(p.oeufs)-n0(p.casses)})/R.oeufsAlv),casses:somme(P,function(p){return p.casses}),vendu:somme(Vt,function(v){return v.alv}),nv:Vt.length}}
function prodMoyAlv(d,n){var t=0,k=0;for(var i=1;i<=n;i++){var j=decal(d,-i);if(D.prod.some(function(p){return p.date===j})){t+=mvtAlvJour(j).ram;k++}}return k?t/k:NaN}
function departAFaire(){var R=D.reglages;return !R.ouvDate&&!n0(R.ouvAlv)&&!D.inv.some(function(x){return x.type==="alveoles"})}

function contenuStock(){
  var R=D.reglages,a=auj(),deb=premierJourFerme(),st=stockAlv(a),prix=n0(R.prix);
  if(!deb)return '<p class="aide">Aucun ramassage ni aucune vente pour l\'instant.</p>';
  var totR=0,totV=0,totC=0;D.prod.forEach(function(p){totR+=n0(p.oeufs)-n0(p.casses);totC+=n0(p.casses)});totR=Math.floor(totR/R.oeufsAlv);totV=somme(D.ventes,function(v){return v.alv});
  var h='<div class="st-gros"><small>Alvéoles qui doivent être au magasin maintenant</small><b>'+nb(st)+'</b><span>'+nb(st*R.oeufsAlv)+' œufs · valeur '+gnf(st*prix)+'</span></div>';
  h+=kpis([[nb(totR),"ramassées depuis le "+dateCourte(deb)],[nb(totV),"vendues"],[nb(totC),"œufs cassés",false]]);
  /* Comptage réel */
  var L=dernierInv("alveoles");
  if(L){var e=n0(L.compte)-n0(L.theorique),cls=e<0?"alr":e>0?"att":"ok";
    h+='<div class="st-inv st-'+cls+'"><b>Dernier comptage au magasin : '+dateCourte(L.date)+'</b><span>Compté : <b>'+nb(L.compte)+'</b> · attendu : <b>'+nb(L.theorique)+'</b> · écart : <b>'+signe(e)+'</b>'+(e?' ('+gnf(e*prix)+')':'')+'</span>'+
      (e<0?'<small>Il manquait des alvéoles par rapport aux saisies : vente non enregistrée, casse non déclarée ou perte.</small>':e>0?'<small>Il y avait plus que prévu : stock de départ, ou ramassage pas saisi.</small>':'<small>Conforme : le magasin correspond aux saisies.</small>')+
      (L.note?'<small>Remarque : '+esc(L.note)+'</small>':'')+'</div>'}
  else h+='<div class="st-inv st-att"><b>Personne n\'a encore compté les alvéoles au magasin.</b><small>Le chiffre ci-dessus est un calcul (ramassé − vendu). Seul un comptage réel montre s\'il manque des alvéoles.'+(departAFaire()?' Le premier comptage sert aussi de point de départ : l\'application retrouve ce qui était déjà au magasin avant le '+dateCourte(deb).replace(/\.$/,"")+'.':'')+'</small></div>';
  h+='<button class="btn" data-act="ouvrirInv" data-v="alveoles">J\'ai compté les alvéoles au magasin</button>';
  /* Signaux */
  var S=[],pm=prodMoyAlv(a,7),neg=Math.floor(stockOeufs(a)/R.oeufsAlv);
  if(neg<0)S.push([2,'<b>'+nb(-neg)+' alvéoles ont été vendues de plus que ce qui a été ramassé.</b> Soit il y avait un stock avant le début (faites le comptage), soit des ramassages n\'ont pas été saisis.']);
  var jrs=isFinite(pm)&&pm>0?st/pm:NaN;
  if(isFinite(jrs)&&jrs>=4)S.push([2,'<b>Le stock représente '+Math.round(jrs)+' jours de production.</b> Les œufs vieillissent : soit les ventes sont trop lentes, soit des ventes ne sont pas enregistrées. Faites compter le magasin.']);
  else if(isFinite(jrs)&&jrs>=2)S.push([1,'<b>Le stock représente '+Math.round(jrs)+' jours de production.</b> À surveiller : vendre les plus anciens en premier.']);
  var bas=D.ventes.filter(function(v){return v.date>=decal(a,-30)&&n0(v.prix)>0&&n0(v.prix)<prix});
  if(bas.length){var manque=somme(bas,function(v){return (prix-n0(v.prix))*n0(v.alv)});
    S.push([1,'<b>'+bas.length+' vente'+(bas.length>1?"s":"")+' sous le prix de '+gnf(prix)+'</b> ce mois-ci, soit '+gnf(manque)+' de moins : '+bas.map(function(v){return esc(v.client)+' ('+nb(v.alv)+' alv. à '+nb(v.prix)+', '+dateCourte(v.date)+')'}).join(", ")+'. Qui a accordé ce prix ?'])}
  var j7=0;for(var i=0;i<7;i++){var jj=decal(a,-i);if(D.prod.some(function(p){return p.date===jj}))j7++}
  if(j7>=5&&!somme(D.prod.filter(function(p){return p.date>=decal(a,-6)}),function(p){return p.casses}))S.push([1,'<b>Aucun œuf cassé déclaré depuis une semaine.</b> C\'est peu probable : rappelez au commercial de noter les cassés à chaque ramassage.']);
  if(S.length)h+='<h3 class="sous-t">À vérifier</h3><ul class="pb-conseils">'+S.sort(function(x,y){return y[0]-x[0]}).map(function(x){return '<li class="pc-n'+x[0]+'"><i aria-hidden="true"></i><span>'+x[1]+'</span></li>'}).join("")+'</ul>';
  /* Jour par jour depuis le début */
  var lignes=[],j=a;
  while(j>=deb){var m=mvtAlvJour(j);lignes.push('<tr><td><b>'+(j===a?"Aujourd'hui":dateCourte(j))+'</b><small>'+jourSem(j)+'</small></td>'+cellN(m.ram?'+ '+nb(m.ram):null)+cellN(m.vendu?'<span class="sortie">− '+nb(m.vendu)+'</span>':null)+cellN(m.casses?nb(m.casses)+' œufs':null)+'<td class="n"><b>'+nb(stockAlv(j))+'</b></td></tr>');j=decal(j,-1)}
  h+='<h3 class="sous-t">Jour par jour</h3>'+tableau(["Jour","Entrées","Ventes","Cassés","Stock"],lignes)+'<p class="note-t">Entrées et ventes en alvéoles ; stock le soir.</p>';
  return h+'<p class="note-t">Calcul : '+(n0(R.ouvAlv)?nb(R.ouvAlv)+' alvéoles au départ + ':'')+'alvéoles ramassées (œufs cassés retirés) − alvéoles vendues. 1 alvéole = '+R.oeufsAlv+' œufs.</p>';
}
function valeurStock(){var s=stockAlv(auj());return [nb(s)+" alv.",gnf(s*n0(D.reglages.prix)),nb(s)]}
/* Premier comptage sans inventaire d'ouverture : il fixe le stock de départ des alvéoles */
function departAlveoles(F){
  var R=D.reglages;if(F.kind!=="alveoles"||!estDG()||!departAFaire())return false;
  var sans=Math.floor(stockOeufs(auj())/R.oeufsAlv),c=n0(F.n),dep=Math.max(0,c-sans),deb=premierJourFerme();
  R.ouvAlv=dep;ecrireConfig();
  if(!ecrire(auj(),"inv",uid(),{date:auj(),type:"alveoles",compte:c,theorique:sans+dep,note:"Premier comptage : stock de départ "+dep+" alv."+(F.note?" · "+F.note:"")}))return true;
  V.F={type:"ok",msg:c>=sans?"Comptage enregistré : "+nb(c)+" alvéoles.<br>Les saisies en expliquaient "+nb(sans)+". Les "+nb(dep)+" autres étaient déjà au magasin avant le "+dateCourte(deb).replace(/\.$/,"")+" : c'est maintenant le stock de départ.":
    "Compté : "+nb(c)+" alvéoles, attendu : "+nb(sans)+".<br><b class=\"rouge\">Il manque "+nb(sans-c)+" alvéoles ("+gnf((sans-c)*n0(R.prix))+").</b>"};
  vibrer();rendre();return true;
}
