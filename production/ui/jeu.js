'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)], people=pack.people, paints='pack/peintures/', party=new Set(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
let issue='',mode='home',active=0,choice=0,scene=-1,previous=-1,origin='home',silent=false,token=0,front=0,fg=0,audio,controller,nonce;
const paintCache=new Map();
function ready(src){if(!paintCache.has(src)){const im=new Image();im.src=src;paintCache.set(src,im.decode().catch(()=>{paintCache.delete(src);return false}))}return paintCache.get(src)}
for(const x of ['a','b'])ready(paints+'compagnie-'+x+'.webp');
function animate(el,frames,duration){el.getAnimations().forEach(a=>a.cancel());if(!still)el.animate(frames,{duration,easing:'ease-out'})}
function show(next){closeDialogs();
 if(mode!==next){document.activeElement?.blur();all('section').forEach(el=>{el.hidden=el.id!==next;el.inert=el.hidden||!!Projection.live()||!$('#noir').hidden});mode=next}
}
function atlas(el,p,small=false){
 el.style.backgroundImage='url('+paints+'compagnie-'+p.atlas+'.webp)';
 el.style.backgroundPosition=(p.col*49.7+.3)+'% '+(small?Math.round((p.eyes*2.18-.39)*100/1.18+4):4)+'%'
}
function frontLayer(els,idx,ms){
 els.forEach((v,i)=>{v.getAnimations().forEach(a=>a.cancel());v.style.zIndex=i===idx?1:0;v.style.opacity=1});
 animate(els[idx],[{opacity:0},{opacity:1}],ms)
}
const profiles=people.map(p=>profils[p.id]), names=new Map();
let still=reduce.matches, volume=52;
function element(parent,type,txt,cls=''){
 const e=document.createElement(type);e.textContent=txt;e.className=cls;parent.append(e);return e
}
function sheet(i){
 const f=fiches[i],g=$('#gifts');g.replaceChildren();
 f.powers.forEach(([title,desc],k)=>{
  const row=element(g,'div','','power');theatre.emblem(element(row,'canvas',''),2*i+k);
  const t=element(row,'div','');element(t,'b',title);element(t,'p',desc)
 });
 $('#nature').textContent=f.trait;$('#story').textContent=f.story;
 $('#saying').textContent='« '+profiles[i].speech+' »';
}
function select(i,force=false){
 const changed=i!==active||force;active=(i+people.length)%people.length;const p=people[active];
 if(changed){
  front=1-front;const faces=all('.face'),face=faces[front];atlas(face,p);face.style.maskImage=theatre.masks[active];
  $('#cast').style.setProperty('--light',theatre.lights[active]);
  faces.forEach(v=>v.getAnimations().forEach(a=>a.cancel()));face.style.opacity=1;faces[1-front].style.opacity=0;
  if(!still){face.animate([{opacity:.2,transform:'translateX(1.7%) scale(1.04)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.15,.65,.25,1)'});
   $('#dial').animate([{transform:'rotate(-9deg)'},{transform:'rotate(0)'}],{duration:800,easing:'ease-out'})}
  $('#who').textContent=p.name;$('#metier').textContent=p.role;element($('#metier'),'span',p.origin);
  const stats=$('#stats');stats.replaceChildren();p.values.forEach((v,j)=>{
   const s=element(stats,'span',pack.traits[j]),d=element(s,'div','');
   s.setAttribute('aria-label',pack.traits[j]+' '+v+' sur 5');d.setAttribute('aria-hidden','true');
   for(let k=0;k<5;k++)element(d,'i','',k<v?'filled':'');
   element(s,'small',v+'/5')
  });
  const s=pack.scenes[[0,5,1,8,7][active]];
  const canopy=$('#canopy');canopy.style.setProperty('--fond','url('+new URL(paints+s.file,document.baseURI).href+')');
  $('#cast').dataset.personne=p.id;
  const sceau=$('#insigne');sceau.style.setProperty('--col',active);
  animate(sceau,[{opacity:0,transform:'rotate(-19deg) scale(1.11)'},{opacity:1,transform:'none'}],660);
  sheet(active);animate($('#fiche'),[{opacity:.5,transform:'translateX(-.32cqw)'},{opacity:1,transform:'none'}],180)
 }
 all('#strip button').forEach((el,j)=>{el.classList.toggle('hot',j===active);el.classList.toggle('taken',party.has(j));el.setAttribute('aria-pressed',party.has(j));el.setAttribute('aria-current',j===active?'true':'false')});
 $('#nombre').textContent=names.get(active)|| (party.size?party.size+' / '+people.length:'');
 $('#choisir').textContent=(party.has(active)?'Libérer ':'Choisir ')+p.name;
 report()
}
function toggle(){if(party.has(active)){party.delete(active);names.delete(active)}else{party.add(active);Patine.sceller();ring();if(!still){$('#strip').children[active].animate([{filter:'brightness(2)'},{filter:'none'}],{duration:570});$('#dial').animate([{opacity:1,scale:.91},{opacity:.84,scale:1}],{duration:710,easing:'ease-out'})}}select(active)}
function ring(){if(silent||!volume)return;audio??=new Audio('pack/son/sceau.wav');audio.volume=volume/100;audio.currentTime=0;audio.play().catch(()=>{})}
people.forEach((p,i)=>{const b=document.createElement('button');atlas(element(b,'span','','mini'),p,true);b.setAttribute('aria-label',p.name);b.onpointerenter=e=>{if(e.pointerType==='mouse'&&mode==='cast'&&$('#noir').hidden){document.activeElement?.blur();select(i)}};b.onfocus=()=>select(i);b.onclick=()=>select(i);$('#strip').append(b)});
let queue=[],timer=0,deadline=0,left=0,paused=false,busy=false;
let histoire=-1;
function clearSeq(maintenir=false){if(!maintenir)Projection.stop();histoire=-1;clearTimeout(timer);timer=0;queue=[];paused=false;busy=false;left=0;token++}
function freeze(){if(timer){clearTimeout(timer);left=Math.max(0,deadline-performance.now());timer=0}}
function resume(){if(!$('#invites').open&&!Projection.live()&&!paused&&$('#noir').hidden&&queue.length&&!busy&&!timer){deadline=performance.now()+left;timer=setTimeout(step,left)}}

async function landscape(n,line='',serial=token){
 const s=pack.scenes[n];if(!s)return false;
 const path=paints+s.file;const decoded=await ready(path);if(serial!==token)return false; if(decoded===false){issue='Image indisponible : '+s.label;report();return false}issue='';
 const same=mode==='pays'&&scene===n;
 if(!same){
  const first=mode!=='pays';fg=1-fg;const layers=all('#pays img');const current=layers[fg];current.src=path;current.alt=s.alt;layers[1-fg].alt='';
  if(scene!==n){if(!prive(scene))previous=scene;scene=n}show('pays');frontLayer(layers,fg,first||Projection.live()?0:950);
  if(first&&!Projection.live())animate($('#pays'),[{opacity:0},{opacity:1}],440);$('#pays').classList.remove('actif')
 }
 $('#phrase').textContent=line;if(line)animate($('#phrase'),[{opacity:0},{opacity:1}],750);

 report();return true
}
function take(n,maintenir=false){clearSeq(maintenir);if(mode==='cast'||mode==='home')origin=mode;return landscape(n)}
function vignette(p,line){
 show('parade');const who=names.get(people.indexOf(p));$('#joueur').textContent=who?'Avec '+who:'';atlas($('#visage'),p);$('#role').textContent=p.role||'';$('#nom').textContent=p.name;$('#mot').textContent='« '+line+' »';animate($('#short'),[{opacity:0,transform:'translateY(.55cqw)'},{opacity:1,transform:'none'}],500);animate($('#visage'),[{opacity:0},{opacity:1}],470);report()
}
function reunion(){
 const ligne=$('#cortege');ligne.replaceChildren();
 ligne.style.setProperty('--n',party.size);
 for(const i of party){
  const p=people[i], v=element(ligne,'div','','banniere');
  const portrait=element(v,'div','','effigie');
  atlas(portrait,p);v.style.setProperty('--col',i);
  v.style.setProperty('--retard',(ligne.children.length-1)*95+'ms');
  v.style.setProperty('--ton',theatre.lights[i]);

  const badge=element(v,'div','','medaille');badge.setAttribute('aria-hidden','true');
  element(v,'strong',p.name);element(v,'span',p.role);
  if(names.get(i))element(v,'em',names.get(i))
 }
 show('compagnie');report()
}
async function step(){
 timer=0;const item=queue.shift(),stamp=token;if(!item)return;
 busy=true;
 if(item.ensemble)reunion();
 else if(item.person!=null)vignette(people[item.person],profiles[item.person].speech);
 else if(!await landscape(item.index,item.line,stamp)){if(stamp===token){clearSeq();report()}return}
 if(stamp!==token)return;
 busy=false;if(!queue.length)paused=false;left=item.ms;resume();report()
}
function interlude(j){
 closeDialogs();clearSeq();histoire=j;
 if(mode==='cast'||mode==='home')origin=mode;
 const plans=recits[j].plans;
 queue=plans.map(([index,line,ms])=>({index,line,ms}));queue.push({index:plans.at(-1)[0],line:'',ms:0});
 for(const n of new Set(plans.map(v=>v[0])))ready(paints+pack.scenes[n].file);
 step()
}
function start(){
 clearSeq();origin='cast';scene=-1;previous=-1;
 ready(paints+'port.webp');ready(paints+'rive.webp');
 queue=[...[...party].map(person=>({person,ms:3300})),...(party.size>1?[{ensemble:true,ms:5400}]:[]),...pack.intro.map((v,i)=>({line:v.line,index:pack.scenes.findIndex(s=>s.id===v.scene),ms:((pack.intro[i+1]?.at||v.at)-v.at)*1000}))];step()
}
function blackout(v){$('#ecran').classList.toggle('obscur',v);closeDialogs();if(v&&!queue.length&&!busy)token++;$('#noir').hidden=!v;Projection.black(v);$('#'+mode).inert=v||!!Projection.live();if(v){freeze();audio?.pause()}else resume();report()}
function menu(i){choice=i;all('nav button').forEach((v,j)=>v.classList.toggle('selected',j===i))}
function toCast(){issue='';clearSeq();scene=previous=-1;show('cast');select(active,true);report()}
function home(){issue='';clearSeq();scene=previous=-1;show('home');menu(0);report()}
function move(dir){if(busy)return;document.activeElement.blur();if(mode==='home')menu((choice+dir+all('nav button').length)%all('nav button').length);else if(mode==='cast')select(active+dir);else if((mode==='parade'||mode==='pays'||mode==='compagnie')&&queue.length){clearTimeout(timer);timer=0;paused=false;step()}else if(mode==='parade')take(Math.max(0,scene));else if(mode==='pays')take(prive(scene)?(previous>=0?previous:1):libres[(libres.indexOf(scene)+dir+libres.length)%libres.length])}
$('#help').onclick=()=>$('#aide').showModal();$('#fermer').onclick=()=>$('#aide').close();
$('#new').onclick=toCast;$('#amb').onclick=atlasOpen;$('#partir').onclick=start;$('#choisir').onclick=toggle;$('#back').onclick=home;
$('#compagnie').onclick=$('#pays').onclick=$('#parade').onclick=()=>move(1);$('#noir').onclick=()=>blackout(false);
all('nav button').forEach((b,i)=>b.onpointerenter=b.onfocus=()=>menu(i));
let keyFocus=false;document.addEventListener('pointerdown',()=>keyFocus=false);
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')keyFocus=true;
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 let k=e.key.toLowerCase(),dir=['arrowright','arrowdown'].includes(k)?1:['arrowup','arrowleft'].includes(k)?-1:0;
 if(k==='r'&&!e.repeat){closeDialogs();openDesk();return}
 if($('#invites').open){
  if(k==='p'&&!e.repeat)$('#invites').close();
  if(k==='b'&&!e.repeat)blackout(true);
  return
 }
 if($('#aide').open||$('#atlas').open)return;
 if($('#climat').open){
  if(e.repeat)return;
  if(k==='e'){e.preventDefault();Ciel.open()}
  if(k==='x')Ciel.command(scene,'eclair',1);
  if(k==='b')blackout(true);
  return
 }
 if(k==='b'&&!e.repeat){blackout($('#noir').hidden);return}
 if(!$('#noir').hidden){if(k==='escape')blackout(false);e.preventDefault();return}
 if(k==='p'&&!e.repeat&&!Projection.live()){Invites.open();return}
 if(Projection.live()&&!['v','f','m'].includes(k)){
  if(k==='c'&&!e.repeat)Projection.citer();
  if(dir||['escape','enter',' '].includes(k)){e.preventDefault();if(!e.repeat)Projection.retirer(k!=='escape')}
  return
 }
 if(k===' '&&document.activeElement.id==='regieMJ'&&keyFocus)return;
 if(dir){e.preventDefault();move(dir);return}
 if(e.repeat){if(k==='enter'||k===' ')e.preventDefault();return;}
 if(k==='escape'){if(mode==='parade'&&!queue.length&&scene>=0){take(scene);return}if(mode==='cast'||mode==='home'||origin==='home')home();else toCast();return}
 if(k==='f'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});return}
 if(k==='m'){mute();report();hint(silent?'Son coupé':'Son activé');return}
 if(k==='v'){motion();hint(still?'Mouvement coupé':'Mouvement activé');return}
 if(k==='a'){atlasOpen();return}
 if(k==='e'){ouvrirCiel();return}
 if(k==='x'&&Ciel.bonLieu()){Ciel.command(scene,'eclair',1);return}

 if(k===' '){e.preventDefault();if(mode==='cast')start();else if(mode==='home')all('nav button')[choice].click();else if(queue.length){paused=!paused;paused?freeze():resume();report()}else move(1);return}
 if(k==='enter'){if(document.activeElement.tagName==='BUTTON'&&keyFocus&&!document.activeElement.closest('#strip'))return;e.preventDefault();if(mode==='home')all('nav button')[choice].click();else if(mode==='cast')toggle();else move(1)}
 const digit=/^Digit[1-5]$/.test(e.code)?e.code.slice(-1):k;
 if(/^[1-3]$/.test(digit))take(Number(digit)-1);
 if(digit==='4'&&e.shiftKey)take(3);
 if(digit==='5')guest()
});
function guest(){Projection.play({...Entree.galerie[1],index:1,son:true,duree:8})}
$('#regieMJ').onclick=openDesk;
const target=location.protocol==='file:'?'*':location.origin;
function openDesk(){if(controller&&!controller.closed){controller.focus();return}nonce=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');controller=window.open('PUPITRE.html#'+nonce,'_blank','popup,width=940,height=890');if(!controller){$('#aide').showModal();$('#pop').hidden=false}}

function snapshot(){
 return {mode,black:!$('#noir').hidden,scene,previous,pnj:Projection.live(),
  weather:Ciel.snap(),histoire,track:soundLabel(),active,still,volume,party:[...party],names:Object.fromEntries(names),paused,sequence:!Projection.live()&&queue.length>0,muted:silent,voice:$('#nom').textContent,error:issue}
}
function report(){
 Projection.sync();Ciel.refresh();mix();
 const snap=snapshot();
 if(controller&&!controller.closed)controller.postMessage({tag:nonce,...snap},target);

}
function envoyerDecor(id,weather,maintenir=false){
   return take(id,maintenir).then(ok=>{
    if(!ok||scene!==id||!weather||id===2)return;
    if(weather.recette===-2)Ciel.command(id,'vide',0);
    if(Number.isInteger(weather.recette)&&weather.recette>=0)Ciel.command(id,'recette',weather.recette);
    if(Number.isInteger(weather.heure)&&weather.heure>=0)Ciel.command(id,'heure',weather.heure)
   })
}
function dispatch({command,id,name,weather}){
 if(command==='citer'&&$('#noir').hidden){Projection.citer();return}
 if(command==='pnj'){Projection.play(id);return}
 if(command==='retirer'&&$('#noir').hidden){Projection.retirer();return}
 if(Projection.live()&&!['hello','noir','voir','take','title','cast','sound','volume','motion','recit'].includes(command))return;
 if(command==='meteo'){if(typeof weather?.key==='string')Ciel.command(id,weather.key,weather.value);return}
 if(command==='noir')blackout(true);
 else if(command==='voir')blackout(false);
 else if($('#noir').hidden){
  if(command==='take'&&Number.isInteger(id)&&id>=0&&id<pack.scenes.length){
   envoyerDecor(id,weather)
  }
  if(command==='guest')guest();if(command==='recit'&&Number.isInteger(id)&&recits[id])interlude(id);
  if(command==='back'&&mode==='parade'&&scene>=0&&!prive(scene))take(scene);
  else if(command==='back'&&previous>=0&&!prive(previous))take(previous);
  if(command==='title')home();if(command==='cast')toCast();
  if(command==='sound')mute();if(command==='motion')motion();if(command==='volume'&&Number.isFinite(id))volume=Math.max(0,Math.min(100,id));if(command==='advance'&&queue.length&&!busy){clearTimeout(timer);timer=0;step()}
  if(command==='pause'&&queue.length){paused=!paused;paused?freeze():resume()}
  if(command==='skip'&&queue.length)take(histoire<0?1:recits[histoire].plans.at(-1)[0]);
  if(mode==='cast'){
   if(command==='focus'&&Number.isInteger(id)&&people[id])select(id)

   if(command==='pick'&&id===active&&!party.has(id)){
    const clean=limitName(name);if(clean)names.set(id,clean);
    toggle()
   }
   if(command==='drop'&&id===active&&party.has(id))toggle()
   if(command==='rename'&&id===active&&party.has(id)){names.set(id,limitName(name));select(active)}
   if(command==='start')start()
   if(command==='reset'){party.clear();names.clear();select(0,true)}
  }
 }
 report()
}
function limitName(value){
 if(typeof value!=='string')return '';
 const clean=value.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim();
 return [...new Intl.Segmenter('fr',{granularity:'grapheme'}).segment(clean)].slice(0,20).map(x=>x.segment).join('')
}
addEventListener('message',e=>{
 if(!controller||e.source!==controller||e.origin!==location.origin||e.data?.tag!==nonce)return;
 dispatch(e.data)
})

function closeDialogs(){for(const el of all('dialog'))if(el.open)el.close()}
function mute(){silent=!silent;if(silent)audio?.pause();updateOptions()}
function motion(){still=!still;updateOptions();report()}
function updateOptions(){
 document.body.classList.toggle('still',still);$('#son').textContent=silent?'Son coupé':'Son activé';
 $('#anim').textContent=still?'Mouvement coupé':'Mouvement activé'
}
async function ouvrirCiel(){
 closeDialogs();
 if(!Ciel.bonLieu()){
  if(mode==='pays'&&scene===2){hint('La carte reste fixe');return}
  clearSeq();origin=mode==='cast'?'cast':'home';
  if(!await landscape(0))return
 }
 Ciel.open()
}
$('#ouvrirEffets').onclick=ouvrirCiel;
function atlasOpen(){$('#ouvrirEffets').hidden=mode==='pays'&&scene===2;if(queue.length&&!paused){paused=true;freeze();report()}updateOptions();$('#atlas').showModal();all('#lieux button').forEach(b=>b.setAttribute('aria-current',mode==='pays'&&+b.dataset.index===scene?'true':'false'));($('#lieux [aria-current=true]')||$('#lieux button')).focus()}
$('#retourA').onclick=closeDialogs;$('#son').onclick=()=>{mute();report()};$('#anim').onclick=motion;
libres.forEach(i=>{const s=pack.scenes[i];
 const b=element($('#lieux'),'button',''),im=element(b,'img','');im.alt='';im.src=paints+s.file;
 const l=element(b,'span',s.label);element(l,'small',i===2?'Carte de l’île':nomsSon[pistesSon.indexOf(s.id)]);b.dataset.index=i;
 b.onclick=async()=>{closeDialogs();await take(i);Ciel.reveal()}
});
recits.forEach(({nom,plans},i)=>{
 const b=element($('#recits'),'button',nom);element(b,'small',Math.round(plans.reduce((a,x)=>a+x[2],0)/1000)+' s');b.onclick=()=>interlude(i)
});
$('#atlas').onkeydown=e=>{
 const dir={ArrowRight:1,ArrowLeft:-1,ArrowUp:-4,ArrowDown:4}[e.key];
 const l=all('#lieux button'),p=l.indexOf(document.activeElement);
 if(dir&&p>=0){e.preventDefault();l[(p+dir+l.length)%l.length].focus()}
};
const info=element($('#ecran'),'div','');info.id='feedback';info.role='status';let delay;
function hint(s){clearTimeout(delay);info.textContent=s;delay=setTimeout(()=>info.textContent='',1400)}
reduce.onchange=()=>{still=reduce.matches;updateOptions();report()};
updateOptions();
