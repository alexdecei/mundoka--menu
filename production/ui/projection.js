/* Le plan de coupe ne remplace ni le lieu, ni la file de lecture. */
const Projection=(()=>{
 let actif=null,serie=0,horloge,fin,reste,sortie;
 const son=Entree.son();
 function stop(){
  ++serie;clearTimeout(horloge);clearTimeout(sortie);son.couper();
  actif=null;$('#entree').hidden=true;$('#entree').replaceChildren();$('#'+mode).inert=!$('#noir').hidden
 }
 async function retirer(enchainer=true){
  if(!actif||$('#entree').classList.contains('sortie'))return;
  const stamp=++serie;clearTimeout(horloge);
  if(enchainer&&actif.suite){
   const suite=actif.suite;actif.suite=null;
   await envoyerDecor(suite.id,suite,true);
   if(stamp!==serie)return
  }
  $('#entree').classList.add('sortie');
  sortie=setTimeout(()=>{stop();resume();report()},still?0:390)
 }
 function minuter(){
  if(!actif?.duree)return;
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
   clearTimeout(horloge);son.couper();reste=Math.max(0,fin-performance.now())
  }else minuter()
 }
 async function play(data){
  const p=Entree.valider(data);
  if(!p||!$('#noir').hidden)return;
  const stamp=++serie;
  const plan=document.createElement('div');plan.id='entree';plan.className='frise';
  plan.onclick=()=>retirer();
  const cadre=Entree.creer(plan);cadre.poser(p);
  try{await cadre.charger()}catch{
   if(stamp===serie){issue='Portrait ou décor illisible.';report()}return
  }
  if(stamp!==serie||!$('#noir').hidden)return;
  issue='';closeDialogs();freeze();clearTimeout(horloge);clearTimeout(sortie);son.couper();
  actif={nom:p.nom,index:p.index,duree:p.duree,suite:p.suite,personnalise:!!p.photo};
  $('#'+mode).inert=true;$('#entree').replaceWith(plan);
  cadre.lancer(still);
  if(p.son&&!silent&&volume)son.jouer(volume);
  if(p.suite){const s=pack.scenes[p.suite.id];ready(paints+s.file)}
  reste=p.duree*1000;minuter();report()
 }
 function sync(){
  if(!actif)return;
  if(still)$('#entree').classList.remove('joue');
  if(silent)son.couper();else son.volume(volume)
 }
 return {live:()=>actif,play,retirer,stop,black,sync}
})();
