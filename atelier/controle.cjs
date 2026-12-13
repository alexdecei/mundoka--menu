// Test des invariants et reconstruction de l'édition hors ligne, sans serveur.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const vm=require('node:vm'),os=require('node:os'),cp=require('node:child_process');
process.chdir(path.join(__dirname,'..'));
const lire=p=>fs.readFileSync(p,'utf8');
const env=vm.runInNewContext(['reference/data.js','production/ui/climat.js','production/ui/fiches.js','production/ui/entree.js'].map(lire).join('\n')+';({Entree,pack,Climat,libres,prive,pistesSon,recits,fiches})');
const {pack,Climat:C,libres,prive,pistesSon,recits,fiches}=env;
assert.equal(new Set(libres).size,libres.length);
assert.equal(pack.people.length,5);assert.equal(C.pistes.length,10);
pack.people.forEach((p,i)=>{assert.equal(p.id,fiches[i].id);assert.equal(fiches[i].powers.length,2)});
pack.scenes.forEach((s,i)=>{
 assert.equal(libres.includes(i),!prive(i));assert(C.initial[i]);assert(fs.existsSync('pack/peintures/'+s.file));
 if(s.id!=='carte')assert(pistesSon.includes(s.id));
 const etat=C.base(C.initial[i]);
 const heure=C.changer(C.changer(etat,'duree',600,i),'heure',2,i);
 for(const j of C.recettes.keys()){
  const m=C.changer(heure,'recette',j,i);
  assert.equal(m.heure,2);assert.equal(m.duree,600);
  const vide=C.changer(m,'vide',0,i);assert(C.pistes.every(([k])=>vide[k]===0));assert.equal(vide.heure,2);
  assert.deepEqual(C.changer(m,'origine',0,i),etat)
 }
 assert.equal(C.changer(heure,'vent',-22,i).vent,0);assert.equal(C.changer(heure,'vent',235,i).vent,100);
 assert.equal(C.changer(heure,'heure',9,i),heure);assert.equal(C.changer(heure,'duree',0,i),heure)
});
for(const r of recits)assert(r.plans.every(([i,line,d])=>libres.includes(i)&&line&&d>0));
for(const id of [...pistesSon,'vent','averse'])assert(fs.existsSync('production/son/'+id+'.mp3'));
for(const html of ['index.html','PUPITRE.html']){
 const scripts=Array.from(lire(html).matchAll(/<script src="([^"]+)"/g),x=>lire(x[1]));
 new vm.Script(scripts.join('\n;\n'));
}
const E=env.Entree;
assert.equal(E.galerie.length,4);
E.galerie.forEach((fiche,index)=>{
 const p=E.valider({...fiche,index});
 assert(p);assert(fs.existsSync(E.portrait(p)));
 assert.equal(p.format,'duo');
 for(const format of ['duo','portrait','citation'])assert.equal(E.valider({...p,format}).format,format);
 assert.equal(E.valider({...p,format:'citation',dit:'   '}),null);
 assert.equal(E.valider({...p,format:'portrait',dit:''}).dit,'');
 assert.equal(E.valider({...p,format:'inconnu'}).format,'duo');
 for(const boss of [true,false])assert(fs.existsSync(E.fond({...p,boss})));
 for(const id of pack.scenes.keys()){
  assert.equal(!!E.valider({...p,lieu:id}),libres.includes(id)&&id!==2);
  assert.equal(!!E.valider({...p,suite:{id}}).suite,libres.includes(id))
 }
 assert.equal(E.valider({...p,photo:'https://example.invalid/photo.png'}),null);
 assert.equal(E.valider({...p,nom:'  '}),null);
 assert.equal(E.valider({...p,nom:'a'.repeat(65)}).nom.length,32);
 assert.equal(E.valider({...p,duree:0}).duree,0);
 assert.equal(E.valider({...p,duree:-1}).duree,8)
});
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mundo-'));
try{
 const file=path.join(tmp,'portable.html');
 cp.execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['assembler.py',file]);
 const html=lire(file);assert(!html.includes('<script src='));assert(!html.includes('<link rel="stylesheet"'));
 assert(html.includes('controller=deskWindow(nonce);'));
 assert(!html.includes("window.open('PUPITRE.html"));
 assert(html.includes('class="frise"'));assert(html.includes('pack/son/entree.wav'));
 const medias=new Set();
 for(const [,name,body] of html.matchAll(/files\["([^"]+)"\]=\["data:[^"]+",([\s\S]*?)\]\.join/g)){
  const value=JSON.parse('['+body+']').join('');
  assert(Buffer.from(value,'base64').equals(fs.readFileSync(name)),name);
  medias.add(name)
 }
 for(const dir of ['pack/peintures','production/son','pack/son','pack/polices']){
  for(const name of fs.readdirSync(dir))if(/\.(webp|mp3|wav|ttf)$/.test(name))assert(medias.has(dir+'/'+name),name)
 }
 console.log(pack.scenes.length+' tableaux, '+C.pistes.length+' calques, '+medias.size+' médias intégrés et identiques.');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
