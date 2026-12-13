'use strict';
const q=s=>document.querySelector(s),art='pack/peintures/',url=s=>art+s.file,tag=location.hash.slice(1),linked=!!(tag&&opener),target=location.protocol==='file:'?'*':location.origin;
const entries=pack.scenes;
function tile(i){
 const el=document.createElement('img');el.src=url(entries[i]);el.alt='';return el
}
let state={scene:-1,previous:-1,mode:'home',black:false,pnj:null},pick=1;
const people=pack.people;
Object.assign(state,{active:0,names:{},party:[],volume:52});
let armed=false,epoch=0,editKey='',dead=false;
function portrait(p){
 const el=document.createElement('div');el.className='buste';
 el.style.backgroundImage='url('+art+'compagnie-'+p.atlas+'.webp)';
 el.style.backgroundPosition=(p.col*49.7+.3)+'% '+p.eyes*100+'%';return el
}
function button(where,title,act,art){
 const b=document.createElement('button');if(art)b.append(art);
 const l=document.createElement('span');l.textContent=title;b.append(l);b.onclick=act;q(where).append(b)
}
people.forEach((p,i)=>button('#roster',p.name,()=>send('focus',i),portrait(p)));
const ordre=[...libres,...entries.map((_,i)=>i).filter(prive)];
for(const i of ordre){
 q('#place').add(new Option((prive(i)?'Secret · ':'')+entries[i].label,i));
 if(!prive(i)&&i!==2)q('#fond').add(new Option(entries[i].label,i))
}
Climat.recettes.forEach(([n],i)=>q('#preset').add(new Option(n,i)));
let confirmation;
function prepare(){
 armed=false;pick=+q('#place').value;
 q('#decor').src=url(entries[pick]);
 q('#lier').checked=false;
 q('#suite').hidden=prive(pick);
 q('#light').disabled=q('#preset').disabled=pick===2;
 refresh()
}
q('#place').value=pick;q('#place').onchange=prepare;
q('#light').onchange=q('#preset').onchange=()=>{armed=false;refresh()};
recits.forEach(({nom},i)=>button('#recits',nom,()=>{armed=false;send('recit',i)}));
q('#gain').oninput=e=>send('volume',+e.target.value);
q('#son').onclick=()=>send('sound');q('#motion').onclick=()=>send('motion');q('#next').onclick=()=>send('advance');
const panneau=Climat.construire(q('#consoleCiel'),(key,value)=>{
 if(dead||!linked||!opener||opener.closed||!state.weather||state.black)return;
 opener.postMessage({tag,command:'meteo',id:state.scene,weather:{key,value}},target)
});
function refresh(){
 q('#ambiance').textContent=state.track||'';
 q('#son').textContent=state.muted?'Rétablir le son':'Couper le son';
 q('#motion').textContent=state.still?'Animer':'Image fixe';
 if(!q('#gain').matches(':active'))q('#gain').value=state.volume;

 const {black,mode,pnj,scene,previous,active,party,names,sequence}=state;
 const cast=mode==='cast'&&!pnj,live=mode==='pays'?scene:-1;
 const actor=mode==='cast'?people[active]:mode==='parade'?people.find(p=>p.name===state.voice):null;
 const title=black?'Noir':pnj?pnj.nom:live>=0?entries[live].label:mode==='cast'?actor.name:mode==='parade'?state.voice:mode==='compagnie'?'La compagnie':'Écran titre';
 const top=q('#live'),sig=JSON.stringify([title,mode,black,pnj,party,live]);
 if(top.dataset.sig!==sig){top.dataset.sig=sig;let image=actor?portrait(actor):tile(Math.max(live,0));
 if(pnj){
  image=tile(Math.max(live,0));
  if(!pnj.personnalise&&pnj.format!=='citation'){image.src=Entree.portrait(Entree.galerie[pnj.index]);image.className='portraitLive'}
 }
 else if(mode==='compagnie'){image=document.createElement('div');image.className='ensembleMJ';party.forEach(i=>image.append(portrait(people[i])))}
 top.firstElementChild.replaceWith(image);top.firstElementChild.style.opacity=black?0:1}
 q('#live span').textContent=title;
 q('#live small').textContent=!black&&pnj?.suite?'Puis : '+entries[pnj.suite.id].label:'À l’écran';q('#black').textContent=black?'Rétablir':'Faire le noir';q('#black').setAttribute('aria-pressed',black);
 q('#dire').hidden=!pnj?.peutCiter;
 q('#dire').textContent=pnj?.visible?'Masquer la citation':'Afficher la citation';
 q('#prev').textContent=pnj?(pnj.suite?'Enchaîner':pnj.format==='citation'?'Retirer la citation':'Retirer le PNJ'):'↶ Retour';
 q('#castPanel').hidden=!cast;q('#seq').hidden=!sequence;
 q('#skip').textContent=state.histoire>=0?'Passer':'Passer l’intro';
 q('#pause').textContent=state.paused?'Reprendre':'Pause';
 q('#startGame').textContent='Commencer'+(party.length?' · '+party.length+' / 5':' sans personnage');
 q('#go').textContent=black?'Projection suspendue':prive(pick)?armed?'Confirmer la révélation':'Révéler · '+entries[pick].label+'…':'Envoyer le décor';
 q('#err').textContent=state.error||'';
 for(const b of document.querySelectorAll('#broadcast button,#broadcast input'))b.disabled=dead||black;
 q('#black').disabled=dead;q('#prev').disabled=dead||black||!pnj&&(previous<0||mode!=='pays');
 canSend();
 q('#weatherDesk').hidden=!state.weather||black||!!pnj;
 if(state.weather&&!black&&!pnj){
  panneau(state.weather,entries[scene].label,state.still,state.paused);
  const n=Climat.pistes.filter(([k])=>state.weather[k]>0).length;
  q('#weatherDesk summary').textContent='Effets en direct'+(n?' · '+n:'')
 }
 if(!cast)return;
 [...q('#roster').children].forEach((el,i)=>{el.setAttribute('aria-pressed',i===active);el.classList.toggle('chosen',party.includes(i))});
 const taken=party.includes(active),key=JSON.stringify([active,taken,names[active]]);
 if(editKey!==key){q('#player').value=names[active]||'';editKey=key}
 q('#reserve').textContent=taken?'Renommer':'Choisir';
 q('#drop').hidden=!taken;q('#drop').textContent='Libérer '+actor.name;
 q('#group').textContent=party.map(i=>people[i].name+(names[i]?' ('+names[i]+')':'')).join('  ·  ')
}
function send(command,id,name,weather){
 if(!linked||!opener||opener.closed){offline();return}
 opener.postMessage({tag,command,id,name,weather},target)
}
function offline(){
 dead=true;q('#etat').className='';q('#etat').textContent=linked?'Hors liaison':'Aperçu seul';q('#tips').hidden=false;
 q('#tips').textContent='Pour piloter la séance, fermez ce pupitre et pressez R sur l’écran du jeu.';
 refresh()
}
function meteoPrete(){return {recette:+q('#preset').value,heure:+q('#light').value}}
q('#go').onclick=()=>{
 if(prive(pick)&&!armed){
  armed=true;refresh();clearTimeout(confirmation);
  confirmation=setTimeout(()=>{armed=false;refresh()},4500);return
 }
 armed=false;send('take',pick,null,meteoPrete());q('#lier').checked=false
};
q('#startGame').onclick=()=>send('start');
q('#dire').onclick=()=>send('citer');
q('#prev').onclick=()=>send(state.pnj?'retirer':'back');q('#black').onclick=()=>send(state.black?'voir':'noir');
q('#toHome').onclick=()=>send('title');
q('#toCast').onclick=()=>send('cast');
q('#pause').onclick=()=>send('pause');q('#skip').onclick=()=>send('skip');
q('form').onsubmit=e=>{e.preventDefault();send(state.party.includes(state.active)?'rename':'pick',state.active,q('#player').value)};
q('#drop').onclick=()=>send('drop',state.active);

// Les quatre fiches de travail ne quittent la régie qu'à l'envoi.
const initial=index=>({...Entree.galerie[index],index,duree:8,son:true,format:'duo'});
const drafts=Entree.galerie.map((_,i)=>initial(i)),viseur=Entree.creer(q('#viseur'));
let index=0,photoTicket=0,testing=0,loading=false;
const champs={format:'format',identite:'nom',appel:'role',citation:'dit',temps:'duree',fond:'lieu',bruit:'son'};
drafts.forEach((p,i)=>{
 const img=document.createElement('img');img.alt='';img.src=Entree.portrait(p);
 button('#galerie',p.nom,()=>fiche(i),img)
});
function canSend(){
 const ok=!loading&&!!Entree.valider(drafts[index]);
 q('#envoyer').disabled=dead||state.black||!ok;
 q('#tester').disabled=!ok
}
function draw(){
 const p=drafts[index];++testing;
 viseur.poser(p,state.mode==='pays'?state.scene:state.mode==='home'?0:-1);
 viseur.lancer(true,true);
 q('#fond').disabled=p.boss||p.format==='citation';
 q('#boss').disabled=q('#biome').disabled=p.format==='citation';
 q('#bruit').disabled=p.format==='citation';
 q('#envoyer').textContent=p.format==='citation'?'Envoyer la citation':p.format==='portrait'?'Envoyer le portrait':'Envoyer le PNJ';
 q('#boss').setAttribute('aria-pressed',p.boss);
 q('#biome').setAttribute('aria-pressed',!p.boss);
 const b=q('#galerie').children[index];
 b.lastElementChild.textContent=p.nom||'Sans nom';
 if(b.firstChild.getAttribute('src')!==Entree.portrait(p))b.firstChild.src=Entree.portrait(p);
 canSend()
}
function fiche(i){
 index=i;photoTicket++;loading=false;q('#alerte').textContent='';
 [...q('#galerie').children].forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
 for(const [id,key] of Object.entries(champs))q('#'+id)[key==='son'?'checked':'value']=drafts[i][key];
 draw()
}
for(const [id,key] of Object.entries(champs)){
 q('#'+id).oninput=e=>{
  const el=e.target;
  drafts[index][key]=key==='son'?el.checked:['lieu','duree'].includes(key)?+el.value:el.value;
  draw()
 }
}
q('#boss').onclick=()=>{drafts[index].boss=true;draw()};
q('#biome').onclick=()=>{drafts[index].boss=false;draw()};
q('#importer').onclick=()=>q('#photo').click();
q('#photo').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const ticket=++photoTicket;e.target.value='';loading=true;canSend();
 try{
  if(!['image/png','image/webp','image/jpeg'].includes(file.type)||file.size>8*1024*1024)throw Error();
  const data=await new Promise((ok,ko)=>{
   const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=ko;reader.readAsDataURL(file)
  });
  const image=new Image();image.src=data;await image.decode();
  if(!Entree.local(data)||image.naturalWidth*image.naturalHeight>25000000)throw Error();
  if(ticket!==photoTicket)return;
  drafts[index].photo=data;q('#alerte').textContent=''
 }catch{if(ticket===photoTicket)q('#alerte').textContent='Photo illisible. JPEG, PNG ou WebP · 8 Mo, 25 Mpx maximum.'}
 finally{if(ticket===photoTicket){loading=false;draw()}}
};
q('#restore').onclick=()=>{drafts[index]=initial(index);fiche(index)};
q('#tester').onclick=async()=>{
 const ticket=++testing;
 try{await viseur.charger();if(testing===ticket)viseur.lancer(state.still,true)}
 catch{if(testing===ticket)q('#alerte').textContent='Média indisponible.'}
};
q('#envoyer').onclick=()=>{
 const p=Entree.valider(drafts[index]);if(!p||state.black||dead)return;
 if(q('#lier').checked&&!prive(pick))p.suite={id:pick,...meteoPrete()};
 send('pnj',p);q('#lier').checked=false
};
addEventListener('message',e=>{
 if(!linked||e.source!==opener||e.origin!==location.origin||e.data?.tag!==tag)return;
 epoch=Date.now();dead=false;
 if(state.mode!==e.data.mode||state.scene!==e.data.scene||state.black!==e.data.black||e.data.pnj?.nom!==state.pnj?.nom)armed=false;
 const decorChange=state.scene!==e.data.scene||state.mode!==e.data.mode;
 state=e.data;
 if(decorChange&&drafts[index].format==='citation')draw();
 q('#etat').textContent='Régie reliée';q('#etat').className='ok';q('#tips').hidden=true;refresh()
});
fiche(0);prepare();offline();
if(linked){q('#etat').textContent='Connexion';send('hello');setInterval(()=>{if(!opener||opener.closed){offline();return}if(Date.now()-epoch>8000)offline();send('hello')},2300)}