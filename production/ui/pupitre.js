'use strict';
const q=s=>document.querySelector(s),art='pack/peintures/',url=s=>art+s.file,tag=location.hash.slice(1),linked=!!(tag&&opener),target=location.protocol==='file:'?'*':location.origin;
let state={scene:1,previous:0,mode:'pays',black:false,guest:false},pick=2,connected=false;
const knight=pack.scenes.length;
const entries=[...pack.scenes,{label:'Le chevalier'}];
function tile(i){
 const el=document.createElement(i===knight?'div':'img');
 if(i===knight)el.className='knight';else{el.src=url(entries[i]);el.alt=''}
 return el
}
const people=pack.people;
Object.assign(state,{active:0,names:{},party:[],volume:52});
let armed=false,preparing=false,epoch=0,editKey='',dead=false;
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
const ordre=[...libres,...pack.scenes.map((_,i)=>i).filter(prive),knight];
ordre.forEach(i=>{
 button('#tiles',entries[i].label,()=>{armed=false;pick=i;refresh()},tile(i));
 if(prive(i))q('#tiles').lastElementChild.className='secret'
});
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

 const {black,mode,guest,scene,previous,active,party,names,sequence}=state;
 const cast=mode==='cast'&&!preparing,live=mode==='pays'?scene:guest?knight:-1;
 const actor=mode==='cast'?people[active]:mode==='parade'&&!guest?people.find(p=>p.name===state.voice):null;
 const title=black?'Noir':live>=0?entries[live].label:mode==='cast'?actor.name:mode==='parade'?state.voice:mode==='compagnie'?'La compagnie':'Écran titre';
 const top=q('#live'),sig=title+'|'+black;
 if(top.dataset.sig!==sig){top.dataset.sig=sig;let image=actor?portrait(actor):tile(Math.max(live,0));
 if(mode==='compagnie'){image=document.createElement('div');image.className='ensembleMJ';party.forEach(i=>image.append(portrait(people[i])))}
 top.firstElementChild.replaceWith(image);top.firstElementChild.style.opacity=black?0:1}
 q('#live span').textContent=title;q('#black').textContent=black?'Rétablir':'Faire le noir';q('#black').setAttribute('aria-pressed',black);
 q('#prev').disabled=black||(guest?scene<0:previous<0||mode!=='pays');
 q('#castPanel').hidden=!cast;q('#scenes').hidden=cast;q('#seq').hidden=!sequence;
 q('#skip').textContent=state.histoire>=0?'Passer':'Passer l’intro';
 q('#pause').textContent=state.paused?'Reprendre':'Pause';
 q('#toCast').textContent=cast?'Ambiances':'Personnages';
 q('#go').textContent=black?'Projection suspendue':cast?'Commencer'+(party.length?' · '+party.length+' / 5':' sans personnage'):pick===live?'Déjà à l’écran':'Montrer · '+entries[pick].label;
 if(!cast&&!black&&prive(pick)&&live!==pick)q('#go').textContent=armed?'Confirmer la révélation':'Révéler · '+entries[pick].label+'…';
 q('#go').disabled=(!cast&&pick===live)||black;
 q('#err').textContent=state.error||'';
 for(const b of document.querySelectorAll('button:not(#go):not(#prev):not(#black),input'))b.disabled=black;
 [...q('#tiles').children].forEach((el,i)=>el.setAttribute('aria-pressed',ordre[i]===pick));
 q('#weatherDesk').hidden=!state.weather||black;
 if(state.weather&&!black){
  panneau(state.weather,entries[scene].label,state.still,state.paused);
  const n=Climat.pistes.filter(([k])=>state.weather[k]>0).length;
  q('#weatherDesk summary').textContent='Effets du décor'+(n?' · '+n:'')
 }
 if(!cast)return;
 [...q('#roster').children].forEach((el,i)=>{el.setAttribute('aria-pressed',i===active);el.classList.toggle('chosen',party.includes(i))});
 const taken=party.includes(active),key=JSON.stringify([active,taken,names[active]]);
 if(editKey!==key){q('#player').value=names[active]||'';editKey=key}
 q('#reserve').textContent=taken?'Renommer':'Choisir';
 q('#drop').hidden=!taken;q('#drop').textContent='Libérer '+actor.name;
 q('#group').textContent=party.map(i=>people[i].name+(names[i]?' ('+names[i]+')':'')).join('  ·  ')
}
function send(command,id,name){
 if(!linked||!opener||opener.closed){offline();return}
 opener.postMessage({tag,command,id,name},target)
}
function offline(){
 dead=true;q('#etat').className='';q('#etat').textContent=linked?'Hors liaison':'Aperçu seul';q('#tips').hidden=false;
 q('#tips').textContent='Pour piloter la séance, fermez ce pupitre et pressez R sur l’écran du jeu.';
 document.querySelectorAll('button,input').forEach(b=>b.disabled=true)
}
q('#go').onclick=()=>{
 if(!q('#castPanel').hidden){send('start');return}
 if(prive(pick)&&!armed){armed=true;refresh();setTimeout(()=>{if(armed){armed=false;if(!dead)refresh()}},4500);return}
 armed=false;send(pick===knight?'guest':'take',pick)
};
q('#prev').onclick=()=>send('back');q('#black').onclick=()=>send(state.black?'voir':'noir');
q('#toHome').onclick=()=>send('title');
q('#toCast').onclick=()=>{if(state.mode==='cast'){armed=false;preparing=!preparing;refresh()}else send('cast')};
q('#pause').onclick=()=>send('pause');q('#skip').onclick=()=>send('skip');
q('form').onsubmit=e=>{e.preventDefault();send(state.party.includes(state.active)?'rename':'pick',state.active,q('#player').value)};
q('#drop').onclick=()=>send('drop',state.active);
addEventListener('message',e=>{
 if(!linked||e.source!==opener||e.origin!==location.origin||e.data?.tag!==tag)return;
 epoch=Date.now();if(dead){document.querySelectorAll('button,input').forEach(b=>b.disabled=false);dead=false}
 if(state.mode!==e.data.mode)preparing=false;
 if(state.mode!==e.data.mode||state.scene!==e.data.scene||state.black!==e.data.black)armed=false;
 state=e.data;q('#etat').textContent='Régie reliée';q('#etat').className='ok';q('#tips').hidden=true;refresh()
});
refresh();offline();
if(linked){q('#etat').textContent='Connexion';send('hello');setInterval(()=>{if(!opener||opener.closed){offline();return}if(Date.now()-epoch>8000)offline();send('hello')},2300)}