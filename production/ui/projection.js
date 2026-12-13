/* Le plan de coupe ne remplace ni le lieu, ni la file de lecture. */
const Projection=(()=>{
 let actif=null,serie=0,horloge,fin,reste,sortie;
 const son=Entree.son();
 let cadre,delai,quand,avant;
 function citer(visible=!actif?.visible){
  if(!actif?.peutCiter||!$('#noir').hidden||$('#entree').classList.contains('sortie'))return;
  clearTimeout(delai);avant=0;
  actif.visible=visible;cadre.citer(visible,!still);report()
 }
 function parole(){
  if(avant>0){quand=performance.now()+avant;delai=setTimeout(()=>citer(true),avant)}
 }
 function stop(){
  ++serie;clearTimeout(horloge);clearTimeout(sortie);son.couper();
  clearTimeout(delai);avant=0;cadre=null;actif=null;$('#entree').hidden=true;$('#entree').replaceChildren();$('#'+mode).inert=!$('#noir').hidden
 }
 async function retirer(enchainer=true){
  if(!actif||$('#entree').classList.contains('sortie'))return;
  const stamp=++serie;clearTimeout(delai);avant=0;clearTimeout(horloge);
  if(enchainer&&actif.suite){
   const suite=actif.suite;actif.suite=null;
   await envoyerDecor(suite.id,suite,true);
   if(stamp!==serie)return
  }
  $('#entree').classList.add('sortie');
  sortie=setTimeout(()=>{stop();resume();report()},still?0:390)
 }
 function minuter(){
  parole();if(!actif?.duree)return;
  fin=performance.now()+reste;
  horloge=setTimeout(retirer,reste)
 }
 function black(v){
  if(v)++serie;
  if(!actif)return;
  $('#entree').inert=v;
  $('#entree').classList.toggle('suspendue',v);
  if(v){
   if($('#entree').classList.contains('sortie')){stop();return}
   clearTimeout(delai);if(avant>0)avant=Math.max(1,quand-performance.now());
   clearTimeout(horloge);son.couper();if(actif.duree)reste=Math.max(0,fin-performance.now())
  }else minuter()
 }
 async function play(data){
  const p=Entree.valider(data);
  if(!p||!$('#noir').hidden)return;
  const stamp=++serie;
  const plan=document.createElement('div');plan.id='entree';plan.className='frise';
  plan.onclick=()=>retirer();
  const suivant=Entree.creer(plan);suivant.poser(p);
  try{if(p.format!=='citation')await suivant.charger()}catch{
   if(stamp===serie){issue='Portrait ou décor illisible.';report()}return
  }
  if(stamp!==serie||!$('#noir').hidden)return;
  issue='';closeDialogs();$('#pays').classList.remove('actif');freeze();clearTimeout(horloge);clearTimeout(sortie);son.couper();
  clearTimeout(delai);cadre=suivant;
  avant=p.dit&&p.format==='duo'?1360:0;
  actif={format:p.format,peutCiter:!!p.dit&&p.format!=='citation',visible:p.format==='citation',nom:p.nom,index:p.index,duree:p.duree,suite:p.suite,personnalise:!!p.photo};
  $('#'+mode).inert=true;$('#entree').replaceWith(plan);
  cadre.lancer(still);
  if(p.son&&p.format!=='citation'&&!silent&&volume)son.jouer(volume);
  if(p.suite){const s=pack.scenes[p.suite.id];ready(paints+s.file)}
  reste=p.duree*1000;minuter();report()
 }
 function sync(){
  if(!actif)return;
  if(still){
   $('#entree').classList.remove('joue');
   $('#entree .frVoix')?.classList.remove('prononce')
  }
  if(silent)son.couper();else son.volume(volume)
 }
 return {live:()=>actif,play,citer,retirer,stop,black,sync}
})();

/* Sur la TV, ne jamais montrer un brouillon privé du meneur. */
const Invites=(()=>{
 const dlg=$('#invites'),liste=$('#invitesChoix');
 let format='duo',choisi=0;
 const cartes=Entree.galerie.map((p,index)=>{
  const b=element(liste,'button','');
  b.setAttribute('aria-label',p.nom);
  const fond=element(b,'img','','lieuPNJ'),portrait=element(b,'img','','portraitPNJ');
  fond.alt=portrait.alt='';fond.src=Entree.fond(p);portrait.src=Entree.portrait(p);
  const texte=element(b,'span','','legendePNJ');
  element(texte,'strong',p.nom);element(texte,'small',p.role);
  b.onclick=()=>{
   choisi=index;
   Projection.play({...p,index,format,son:true,duree:format==='portrait'?0:8})
  };
  return b
 });
 for(const b of all('#formats button'))b.onclick=()=>{
  format=b.dataset.mode;
  for(const el of all('#formats button'))el.setAttribute('aria-pressed',el===b);
  $('#indicePNJ').textContent=format==='citation'?'Citation sur la scène en cours · 8 s':format==='portrait'?'C · Afficher ou masquer la citation   —   Échap · Retirer le portrait':'C · Afficher ou masquer la citation   —   Retour après 8 s'
 };
 function open(){
  if(dlg.open||!$('#noir').hidden||Projection.live())return;
  freeze();dlg.showModal();cartes[choisi].focus()
 }
 dlg.onkeydown=e=>{
  const i=cartes.indexOf(document.activeElement);
  if(i>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();cartes[(i+(e.key==='ArrowRight'?1:-1)+cartes.length)%cartes.length].focus()
  }
  if(!e.repeat&&/^Digit[1-4]$/.test(e.code)){e.preventDefault();cartes[+e.code.slice(-1)-1].click()}
 };
 dlg.onclose=()=>{resume();$('#pays').classList.remove('actif')};
 $('#finPNJ').onclick=()=>dlg.close();
 $('#rencontres').onclick=open;
 $('#pnjScene').onclick=e=>{e.stopPropagation();open()};
 return {open}
})();
