/* MundoKaï — la partition est commune aux deux fenêtres. Aucun état privé dans le décor. */
const Climat=(()=>{
 const pistes=[
  ['vent','Vent',48],['rayons','Rayons',55],['brume','Brume',46],['ombres','Ombres ailées',55],['neige','Neige',60],
  ['feuilles','Feuilles',57],['pluie','Pluie',60],['feux','Lucioles',65],['arcs','Éclairs',58],['aura','Aura',72]
 ];
 const teintes={rouge:'#ff6655',bleu:'#76bfff',blanc:'#fff5dc'};
 const recettes=[
  ['Sous-bois',{brume:32,feuilles:61,feux:28,vent:26,rayons:57}],
  ['Givre',{brume:43,neige:77,vent:32}],
  ['Orage',{brume:32,vent:65,pluie:76,arcs:72,couleur:'bleu'}],
  ['Présage',{ombres:77,brume:46,arcs:53,aura:59,couleur:'rouge'}],
  ['Féerie',{feux:85,rayons:41,brume:36,feuilles:19,aura:34,couleur:'blanc'}]
 ];
 const initial=[{brume:18,ombres:31,rayons:27},{brume:14,feuilles:19},{},{brume:22,feux:28,rayons:35},{},{feuilles:26,ombres:16,vent:17,rayons:24},{brume:40,ombres:36,vent:24},{feux:18},{brume:16,rayons:26},{brume:32,feux:20,rayons:20}];
 function base(m={}){return Object.assign(Object.fromEntries(pistes.map(([k])=>[k,0])),{couleur:'bleu',heure:0,duree:4},m)}
 function changer(m,k,v,lieu){
  if(k==='recette'&&Number.isInteger(v)&&recettes[v])return base({...recettes[v][1],heure:m.heure,duree:m.duree});
  if(k==='vide')return base({couleur:m.couleur,heure:m.heure,duree:m.duree});
  if(k==='origine')return base(initial[lieu]);
  if(k==='heure'&&[0,1,2,3].includes(v))return {...m,heure:v};
  if(k==='duree'&&[4,60,600].includes(v))return {...m,duree:v};
  if(k==='couleur'&&Object.hasOwn(teintes,v))return {...m,couleur:v};
  if(pistes.some(p=>p[0]===k)&&Number.isFinite(v))return {...m,[k]:Math.max(0,Math.min(100,Math.round(v)))};
  return m
 }
 function construire(zone,emit){
  function el(parent,t,cls,label){const b=document.createElement(t);b.className=cls||'';if(label)b.textContent=label;parent.append(b);return b}
  function btn(parent,str,k,v,cls=''){const b=el(parent,'button',cls,str);b.type='button';b.onclick=()=>emit(k,v);return b}
  const head=el(zone,'div','meteoHead'),lieu=el(head,'span','');
  btn(head,'Réinitialiser','origine',0,'undo');
  const ligne=el(zone,'div','soleil'),cadence=el(ligne,'select','cadence');
  cadence.setAttribute('aria-label','Durée du fondu de lumière');
  for(const [v,label] of [[4,'4 s'],[60,'1 min'],[600,'10 min']])el(cadence,'option','',label).value=v;
  cadence.onchange=()=>emit('duree',+cadence.value);
  const heures=['Original','Aube','Couchant','Nuit'].map((h,i)=>btn(ligne,h,'heure',i));
  const presets=el(zone,'div','recettes'),choix=recettes.map(([n],j)=>btn(presets,n,'recette',j));
  const rows=pistes.map(([k,n,def])=>{
   const row=el(zone,'div','piste'),b=el(row,'button','toggle',n),bar=el(row,'input'),val=el(row,'output');
   b.type='button';bar.type='range';bar.min=0;bar.max=100;bar.step=1;bar.value=0;bar.setAttribute('aria-label','Intensité · '+n);
   let memo=def;
   b.onclick=()=>{const v=+bar.value;if(v)memo=v;emit(k,v?0:memo)};
   bar.oninput=()=>{if(+bar.value)memo=+bar.value;val.textContent=bar.value;emit(k,+bar.value)};
   return {b,bar,k,val}
  });
  const col=el(zone,'div','couleurs');
  const swatches=Object.entries(teintes).map(([k,c])=>{
   const b=btn(col,k[0].toUpperCase()+k.slice(1),'couleur',k,'nuance');b.style.setProperty('--sw',c);return [k,b]
  });
  const foot=el(zone,'div','meteoActions');
  btn(foot,'Tout couper','vide',0);
  const flash=btn(foot,'Lancer un éclair','eclair',1,'flash');
  const stopped=el(zone,'button','immobile','Réactiver le mouvement');stopped.onclick=()=>emit('animer',1);
  function paint(m,name,frozen,locked=false){
   lieu.textContent=name;stopped.hidden=!frozen;flash.disabled=frozen||locked;
   if(!m)return;
   heures.forEach((b,j)=>b.setAttribute('aria-pressed',j===m.heure));
   if(+cadence.value!==m.duree)cadence.value=m.duree;
   for(const {b,bar,k,val} of rows){
    if(!bar.matches(':active'))bar.value=m[k];val.textContent=bar.value;b.setAttribute('aria-pressed',m[k]>0);
    bar.style.setProperty('--v',bar.value+'%')
   }
   for(const [k,b] of swatches)b.setAttribute('aria-pressed',m.couleur===k);
   choix.forEach((b,j)=>{const a=base(recettes[j][1]);b.setAttribute('aria-pressed',Object.keys(a).every(k=>k==='heure'||k==='duree'||m[k]===a[k]||k==='couleur'&&!a.arcs&&!a.aura))})
  }
  return paint
 }
 return {pistes,teintes,recettes,base,initial,changer,construire}
})();
