/* Le même cadre sert au pupitre et à la projection. Aucune commande réseau.
   Les seules données externes autorisées sont des images locales en mémoire. */
const Entree=(()=>{
 const galerie=[
  {nom:'Alba',role:'La prévôte des marées',dit:'Sur ce quai, même la mer me doit de l’argent.',image:'alba',lieu:1,boss:true},
  {nom:'Le Chevalier',role:'Gardien du Fil du ciel',dit:'Vous pouvez passer. Vos ombres restent ici.',image:'fer',lieu:6,boss:false},
  {nom:'Nème',role:'L’interprète des racines',dit:'Parle moins fort. Les arbres se souviennent.',image:'neme',lieu:5,boss:false},
  {nom:'Lior',role:'Aubergiste de la Coque',dit:'La soupe est offerte. L’histoire, c’est vous qui la payez.',image:'lior',lieu:4,boss:false}
 ];
 const media=path=>typeof asset==='function'?asset(path):path;
 const peinture=f=>media('pack/peintures/'+f+'.webp');
 const local=p=>typeof p==='string'&&p.length<11200000&&/^data:image\/(png|jpeg|webp);base64,/.test(p);
 const portrait=p=>local(p.photo)?p.photo:peinture(p.image);
 const fond=p=>peinture(p.boss?'boss':pack.scenes[p.lieu].id);
 const nettoyer=(s,n)=>typeof s==='string'?Array.from(s.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,' ').trim()).slice(0,n).join(''):'';
 function valider(d){
  if(!d||!Number.isInteger(d.index)||!galerie[d.index]||!libres.includes(d.lieu)||d.lieu===2)return null;
  const nom=nettoyer(d.nom,32);if(!nom||d.photo&&!local(d.photo))return null;
  const suite=libres.includes(d.suite?.id)?{id:d.suite.id,recette:Number.isInteger(d.suite.recette)?d.suite.recette:-1,heure:Number.isInteger(d.suite.heure)?d.suite.heure:-1}:null;
  const format=['portrait','citation'].includes(d.format)?d.format:'duo';
  if(format==='citation'&&!nettoyer(d.dit,105))return null;
  return {format,suite,index:d.index,nom,role:nettoyer(d.role,40),dit:nettoyer(d.dit,105),image:galerie[d.index].image,photo:d.photo||'',lieu:d.lieu,boss:!!d.boss,son:!!d.son,duree:[0,5,8,12].includes(d.duree)?d.duree:8}
 }
 function creer(root){
  function add(parent,tag,cl){const el=document.createElement(tag);el.className=cl;parent.append(el);return el}
  const monde=add(root,'div','frMonde'),decor=add(monde,'img','frDecor');
  decor.alt='';add(monde,'div','frOmbre');
  const halo=add(monde,'div','frOrbite');
  for(let j=0;j<4;j++)add(halo,'i','');
  const sujet=add(monde,'img','frPortrait');sujet.alt='';
  add(monde,'div','frBord');
  const poudre=add(monde,'div','frPoudre');
  for(let i=0;i<62;i++){
   const dot=add(poudre,'i','');dot.style.cssText='left:'+(26+i*47%74)+'%;top:'+(i*37%100)+'%;--taille:'+(i%4*.069+.076)+'cqw;--delai:'+(i%12*.029)+'s;--vent:'+(4+i%7)+'cqw'
  }
  Encre.couche(monde,'noir','frEncre');Encre.couche(monde,'or','frOr');
  const bloc=add(monde,'div','frTexte'),titre=add(bloc,'div','frRole'),nom=add(bloc,'div','frNom');
  const filet=add(bloc,'div','frFilet');add(filet,'i','');
  add(monde,'div','frFlash');
  // La parole a son propre repère : l'afficher ne déplace jamais le titre.
  const voix=add(root,'div','frVoix');
  Encre.couche(voix,'bande','frBrosse');
  const mots=add(voix,'div','frDit');
  function citer(visible,anime=false,attente=false){
   voix.hidden=!visible||!mots.textContent;
   voix.classList.remove('prononce','differe');
   if(!voix.hidden&&anime){
    void voix.offsetWidth;voix.classList.toggle('differe',attente);voix.classList.add('prononce')
   }
  }
  let art='',arriere='';
  function poser(p,decorActuel=-1){
   const actif=p.format==='citation'&&!!pack.scenes[decorActuel];
   monde.classList.toggle('decorActuel',actif);
   const image=portrait(p),bg=actif?peinture(pack.scenes[decorActuel].id):fond(p);
   if(art!==image){art=image;sujet.src=image}
   if(arriere!==bg){arriere=bg;decor.src=bg}
   root.dataset.style=p.boss?'boss':'biome';root.dataset.portrait=p.photo?'photo':p.image;
   titre.textContent=p.role;nom.textContent=p.nom;
   const longueur=Array.from(p.nom).length;
   nom.style.fontSize=Math.min(11.9,97/Math.max(1,longueur),longueur>18?5:12)+'cqw';
   if(longueur>13&&p.nom.includes(' '))nom.style.fontSize=Math.min(longueur>25?5.5:7.5,75/Math.max(...p.nom.split(' ').map(m=>m.length)))+'cqw';
   if((p.nom.match(/\p{Lu}/gu)||[]).length>8)nom.style.fontSize=Math.min(parseFloat(nom.style.fontSize),54/Math.max(...p.nom.split(' ').map(m=>m.length)))+'cqw';
   mots.textContent=p.dit?'«\u00a0'+p.dit+'\u00a0»':'';mots.style.fontSize=(p.dit.length>68?2.36:p.dit.length>45?2.72:3.03)+'cqw';
   root.dataset.format=p.format||'duo';titre.hidden=!p.role;
   citer(p.format!=='portrait')
  }
  function lancer(fixe,prive=false){
   root.classList.remove('joue','sortie');
   if(!fixe&&root.dataset.format!=='citation'){void root.offsetWidth;root.classList.add('joue')}
   citer(root.dataset.format==='citation'||prive&&root.dataset.format==='duo',!fixe,root.dataset.format==='duo')
  }
  return {poser,lancer,citer,charger:()=>Promise.all([sujet.decode(),decor.decode()])}
 }
 function son(){
  const prise=new Audio(media('pack/son/entree.wav'));prise.preload='auto';
  const couper=()=>{prise.pause();prise.currentTime=0};
  return {couper,volume:v=>prise.volume=Math.max(0,Math.min(1,v/100*.73)),jouer(v){couper();this.volume(v);return prise.play().catch(()=>{})}}
 }
 return {galerie,creer,valider,portrait,fond,son,local}
})();
