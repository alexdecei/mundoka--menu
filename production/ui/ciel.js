/* Superpositions dans les coordonnées du tableau (1280 × 720).
   Texture de brume calculée une fois ; particules déterministes sans bibliothèque. */
const Ciel=(()=>{
 const c=$('#ciel'),g=c.getContext('2d'),W=1280,H=720,TAU=Math.PI*2;
 c.width=W;c.height=H;
 let souffle=0,seed=1199,t=0,last=-1,phase=0,maintenant={},bolt=null,nextBolt=0,flyTime=0,dormant=true;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mod=(a,b)=>a-b*Math.floor(a/b),lerp=(a,b,s)=>a+(b-a)*s;
 const etats=Climat.initial.map(x=>Climat.base(x));
 const pix=Array.from({length:425},()=>[rand(),rand(),rand(),rand(),rand()]);
 const bonLieu=()=>mode==='pays'&&!!pack.scenes[scene]&&scene!==2;
 function layer(w,h){let v=document.createElement('canvas');v.width=w;v.height=h;return v}
 let cloud;
 function nuage(){
  const v=layer(500,132),k=v.getContext('2d'),d=k.createImageData(500,132);
  const grad=[4,8,16,32,64,128].map(n=>({n,a:Float32Array.from({length:n*n},rand)}));
  const ease=f=>f*f*(3-2*f);
  for(let j=0;j<132;j++)for(let i=0;i<500;i++){
   let f=0,weight=.65;
   for(const {a,n} of grad){
    const u=i*n/500,v=j*n/185,ix=Math.floor(u),iy=Math.floor(v),fx=ease(u-ix),fy=ease(v-iy);
    const x1=(ix+1)%n,top=iy*n,btm=((iy+1)%n)*n;
    f+=weight*lerp(lerp(a[top+ix],a[top+x1],fx),lerp(a[btm+ix],a[btm+x1],fx),fy);
    weight*=.55
   }
   const off=4*(i+500*j);d.data[off]=208;d.data[off+1]=224;d.data[off+2]=220;
   d.data[off+3]=Math.min(239,Math.max(0,(f-.35)*341))*Math.sin(Math.PI*j/132)**1.55
  }
  k.putImageData(d,0,0);return v
 }
 function fog(a){
  cloud??=nuage();
  const base=scene===0?365:scene===1?371:407;
  for(let j=0;j<3;j++){
   const h=[235,145,300][j],w=[1550,1050,1820][j];
   const u=mod(t*[6,-9,15][j]+299*j,w);
   const v=base+[-112,-30,50][j]+Math.sin(.19*t+j)*12;
   g.globalAlpha=a*[.87,.72,.68][j];
   for(let i=-1;i<2;i++)g.drawImage(cloud,Math.round(u+i*w),v,w,h)
  }
 }
 function shadow(a){
  const flock=flyTime%19;
  const count=3+Math.floor(a*9);
  for(let i=0;i<count;i++){
   const [u,v,z,r,h]=pix[120+i];
   const k=(flock-3*u)/(6+3*r);
   if(k<0||k>1)continue;
   const cx=-92+1464*k,cy=(scene===0?211:167)+(v-.52)*178+Math.sin(k*TAU+h*2)*30;
   const s=(.42+z*z*1.12)*(1-.18*Math.cos(k*TAU)),wing=Math.sin(6.6*t+r*18+i*.9)*.74+.28;
   g.save();g.translate(cx,cy);g.rotate(-.05+.19*Math.cos(k*TAU+h));
   g.scale(s,s);g.fillStyle='#061314';g.globalAlpha=Math.min(.91,.18+a*.87)*(.66+z*.34);
   g.beginPath();g.moveTo(-10,1);g.lineTo(-16,-1);g.quadraticCurveTo(-3,-1,6,-3);g.lineTo(13,-1);g.lineTo(6,1);g.lineTo(-4,2);g.lineTo(-15,4);g.fill();
   for(const l of [-1,1]){
    g.save();g.scale(l>0?1:.8,wing*(l>0?1:.68));g.translate(l*2,0);
    g.beginPath();g.moveTo(-4,1);g.quadraticCurveTo(-3,-8,2*l,-13);g.quadraticCurveTo(-3,-20,-16,-26);g.quadraticCurveTo(-8,-16,-8,-12);g.lineTo(-10,-13);g.lineTo(-7,-6);g.lineTo(-10,-8);g.lineTo(-5,0);g.fill();g.restore()
   }
   g.restore()
  }
  if(a>.45&&flock>12&&flock<16){
   let k=(flock-12)/4;
   g.save();g.translate(1480-1720*k,85+k*163);g.rotate(.26);
   g.scale(1.7,.65+.25*Math.sin(t*4));g.globalAlpha=.43*a;g.fillStyle='#040d11';
   g.fill(new Path2D('M-7 0Q-16 -44 38 -73L117 -102Q56 -74 40 -40L12 -7L43 14L5 8Q-15 58 -54 71L-96 88Q-22 35 -17 0L-32 -6Z'));g.restore()
  }
 }
 const leaf=new Path2D('M-10 0Q-3 -8 10 0Q-1 7 -10 0Z');
 const palette=['#ba5722','#dc972d','#933c1e','#d9752b','#dfb45e','#a26726'];
 function fall(a,kind){
  const snow=kind==='neige',rain=kind==='pluie';
  const qty=rain?410:snow?390:81,toShow=a*qty;
  for(let i=0;i<toShow;i++){
   const [u,v,z,h,r]=pix[i];const d=.25+z**1.95,phi=h*TAU;
   const speed=rain?420+410*d:snow?18+64*d:29+69*d;
   const travel=t*speed+v*840,cy=mod(travel,840)-60;
   const sway=rain?0:(snow?13:47)*Math.sin(t*(.67+h)+phi+v*12);
   const cx=mod(u*1460+(rain?-1:1)*souffle*d+(rain?-.21:.44)*travel+sway+12*Math.sin(t*.53+v*12),1460)-90;
   if(cx<-35||cx>1315||cy<-32||cy>760)continue;
   const fade=Math.min(1,toShow-i)*Math.min(1,a*4);
   if(rain){g.strokeStyle='#c9e6f4';g.globalAlpha=(.1+d*.24)*fade;g.lineWidth=.25+d*.84;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+(4.4+maintenant.vent*8)*d,cy-21*d);g.stroke()}
   else if(snow){
    const sz=.46+2.55*d*d;
    g.globalAlpha=fade*(.44+.45*r);g.fillStyle='#fffef6';
    g.beginPath();g.arc(cx,cy,sz,0,TAU);g.fill();
    if(sz>2.6){g.globalAlpha*=.25;g.beginPath();g.arc(cx,cy,sz*1.65,0,TAU);g.fill()}
   }else{
    g.save();g.translate(cx,cy);g.rotate(phi+.86*Math.sin(t*1.94+u*13)+t*.58);g.scale(d,d*Math.cos(t*2.35+phi));
    g.globalAlpha=fade*(.7+.3*z);g.fillStyle=palette[i%6];g.fill(leaf);g.strokeStyle='#f9c167';g.lineWidth=.72;
    g.beginPath();g.moveTo(-13,0);g.lineTo(7,0);g.stroke();g.restore()
   }
  }
 }
 function sparks(a){
  g.save();g.globalCompositeOperation='lighter';
  for(let i=0;i<65*a;i++){
   const [u,v,z,h]=pix[i+210],k=t*(.44+.36*h)+u*14;
   const x=100+u*1080+36*Math.sin(k),y=144+v*475+26*Math.cos(k*.8);
   const glow=(.52+.47*Math.sin(k*2.4))**2;
   const r=6+14*z,rad=g.createRadialGradient(x,y,0,x,y,r);rad.addColorStop(0,'#ffb840');rad.addColorStop(1,'#ffaf2300');
   g.globalAlpha=.52*glow;g.fillStyle=rad;g.fillRect(x-r,y-r,r*2,r*2);
   g.globalAlpha=glow;g.fillStyle='#fff9b3';g.beginPath();g.arc(x,y,.9+1.4*z,0,TAU);g.fill()
  }g.restore()
 }
 function strike(color,amp){
  const rgb={bleu:'61,154,255',rouge:'255,56,35',blanc:'243,248,255'}[color];
  const pic=layer(W,H),ink=pic.getContext('2d');
  // Limites de l'horizon et des ouvertures dans les intérieurs.
  const [x,y,largeur,eau,depart]=[
   [852,465,115,1], [800,392,75,1], [],
   [639,445,93,1], [164,285,87,0,113], [628,295,115,0],
   [635,322,151,0], [898,421,173,1], [213,411,58,0,68], [414,491,136,1]
  ][scene];
  const end={x:x+rand()*largeur,y:y+rand()*17,eau};
  const start={x:depart?x-34+rand()*36:end.x-220+rand()*369,y:depart||-4};
  if(scene===4){
   ink.beginPath();ink.ellipse(215,228,108,159,0,0,TAU);ink.clip()
  }
  function glow(x,y,r,amount){
   const f=ink.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'rgba('+rgb+','+amount+')');f.addColorStop(1,'rgba('+rgb+',0)');ink.fillStyle=f;ink.fillRect(x-r,y-r,2*r,2*r)
  }
  glow(start.x,Math.max(32,start.y),depart?115:390,.48);glow(end.x,end.y,89,.48);
  function split(a,b,n,noise,out){
   if(!n){out.push(b);return}
   const m={x:(a.x+b.x)/2+(rand()-.5)*noise,y:(a.y+b.y)/2+(rand()-.5)*noise*.47};
   split(a,m,n-1,noise*.56,out);split(m,b,n-1,noise*.56,out)
  }
  function trace(a,b,level){
   const pts=[a];split(a,b,level===0?7:5,Math.hypot(b.x-a.x,b.y-a.y)*.45,pts);
   const p=new Path2D();p.moveTo(a.x,a.y);for(const v of pts)p.lineTo(v.x,v.y);
   ink.lineJoin='round';ink.lineCap='round';
   const w=[1,.5,.21][level];
   for(const [width,alpha]of [[27,.043],[13,.115],[6,.33],[3,.87]]){
    ink.lineWidth=w*width;ink.strokeStyle='rgba('+rgb+','+alpha+')';ink.stroke(p)
   }
   ink.lineWidth=w*1.35;ink.strokeStyle='#fffef4';ink.stroke(p);
   if(level<2)for(let i=0;i<(level?2:8);i++){
    const origin=pts[Math.floor((.08+.74*rand())*pts.length)],s=level?45:145;
    trace(origin,{x:origin.x+(rand()>.5?1:-1)*s*(.4+rand()),y:origin.y+s*(.15+.87*rand())},level+1)
   }
  }
  trace(start,end,0);
  bolt={pic,at:t,amp,rgb,end};nextBolt=t+6+rand()*6;
 }
 function electricity(a){
  if(a>.045&&t>=nextBolt&&!bolt)strike(etats[scene].couleur,.4+.59*a);
  if(!bolt)return;
  const age=t-bolt.at;
  if(age>1.65){bolt=null;return}
  const {pic,amp,rgb,end}=bolt;
  g.save();g.globalCompositeOperation='screen';
  g.globalAlpha=amp*Math.min(1,age/.13)*Math.exp(-1.85*Math.max(0,age-.38));
  g.drawImage(pic,0,0);
  g.strokeStyle='rgb('+rgb+')';g.lineWidth=1.5;
  if(end.eau)for(let i=0;i<19;i++){const y=end.y+6+i*3,x=end.x+Math.sin(i*23+t*3)*6,s=5+4*Math.sin(i*19+t*4);
   g.beginPath();g.moveTo(x-s,y);g.lineTo(x+s,y);g.stroke()}
  g.restore()
 }
 function halo(a){
  const tone=Climat.teintes[etats[scene].couleur];
  g.save();g.globalCompositeOperation='lighter';
  for(let side=0;side<2;side++){
   if(side){g.translate(W,H);g.rotate(Math.PI)}
   const grad=g.createLinearGradient(0,0,230,0);grad.addColorStop(0,tone+'ad');grad.addColorStop(.42,tone+'33');grad.addColorStop(1,tone+'00');
   g.globalAlpha=a*(.55+.18*Math.sin(t*1.6+side));g.fillStyle=grad;g.fillRect(0,0,230,H);
   for(let j=0;j<4;j++){
    const seed=side*17+j*31,v=mod(t*(.14+j*.033)+j*.34+side*.41,1);
    const path=new Path2D();
    for(let i=0;i<101;i++){
     let f=i/100,y=H*(1.3-v*1.7)+350*f;
     let x=Math.sin(f*Math.PI)*((57+12*j)+21*Math.sin(t*3+seed+i*.21)+13*Math.cos(seed+i*.59-t*2)+7*Math.cos(i*2.7+t*4))-5;
     if(i===0)path.moveTo(x,y);else path.lineTo(x,y)
    }
    const b=a*Math.sin(Math.PI*v)**2*(.49+.32*Math.sin(seed+t*2));
    g.strokeStyle=tone;g.lineJoin='round';
    for(const [w,op] of [[13,.09],[6,.2],[2,.89]]){g.globalAlpha=b*op;g.lineWidth=w;g.stroke(path)}
    g.lineWidth=.68;g.strokeStyle='#fff9e9';g.globalAlpha=b;g.stroke(path)
   }
  }g.restore()
 }
 function paint(dt){
  if(!bonLieu()||still||!$('#noir').hidden){
   if(!dormant){g.clearRect(0,0,W,H);bolt=null;dormant=true;last=-1}return
  }
  if(last!==scene){last=scene;maintenant=Climat.base();bolt=null;flyTime=0;phase=0;nextBolt=t+1.6;g.clearRect(0,0,W,H)}
  if(paused&&!dlg.open)return;
  const m=etats[scene];t+=dt;phase+=dt;
  let live=false;
  for(const [k] of Climat.pistes){
   let a=maintenant[k],b=m[k]/100;
   if(k==='ombres'&&!a&&b)flyTime=2.15;
   if(k==='arcs'&&!a&&b&&!bolt)nextBolt=t+.52;
   a=lerp(a,b,1-Math.exp(-dt*3.1));maintenant[k]=Math.abs(b-a)<.006?b:a;
   if(maintenant[k]>0)live=true
  }
  souffle+=dt*maintenant.vent*(64+34*Math.sin(t*.91));
  if(!live&&!bolt&&dormant)return;
  dormant=!live&&!bolt;g.clearRect(0,0,W,H);
  if(dormant)return;
  const {brume,ombres,neige,feuilles,pluie,feux,arcs,aura}=maintenant;
  c.style.opacity=Math.min(1,phase*1.6);
  if(neige||pluie||arcs){
   const cold=neige*.16,sky=pluie*.36+arcs*.12;
   if(cold){g.fillStyle='#badcf7';g.globalAlpha=cold;g.fillRect(0,0,W,H)}
   if(sky){const veil=g.createLinearGradient(0,0,0,H);veil.addColorStop(0,'#051324');veil.addColorStop(1,'#0e192c64');g.fillStyle=veil;g.globalAlpha=sky;g.fillRect(0,0,W,H)}
  }
  if(maintenant.vent)Patine.ombrage(g,t,scene,maintenant.vent);
  if(maintenant.rayons)Patine.rayons(g,t,maintenant.rayons,scene);
  if(ombres){flyTime+=dt;shadow(ombres)}
  if(brume)fog(brume);
  if(pluie){fall(pluie,'pluie');Patine.gouttes(g,t,scene,pluie)}
  if(neige)fall(neige,'neige');
  if(feuilles)fall(feuilles,'feuilles');
  if(feux)sparks(feux);
  if(aura)halo(aura);
  if(arcs||bolt)electricity(arcs);
  g.globalAlpha=1
 }
 function command(id,k,v){
  if(!bonLieu()||id!==scene||!$('#noir').hidden)return;
  if(k==='eclair'){if(!still&&!paused&&(!bolt||t-bolt.at>.85))strike(etats[id].couleur,1)}
  else if(k==='animer'){if(still)motion()}
  else{
   etats[id]=Climat.changer(etats[id],k,v,id);
   if(k==='heure'||k==='origine')Patine.regler(id,etats[id].heure,etats[id].duree);
   if(k==='vide'||k==='origine'||k==='recette'||(k==='arcs'&&!v)){bolt=null;nextBolt=t+1.25}
   if(k==='couleur'&&etats[id].arcs&&!bolt)nextBolt=t+.52;
  }
  report()
 }
 const dlg=$('#climat'),handle=$('#montrerEffets');
 const render=Climat.construire($('#panneau'),(k,v)=>command(scene,k,v));
 function refresh(){
  handle.hidden=!bonLieu();
  if(!bonLieu()||!$('#noir').hidden){if(dlg.open)dlg.close();return}
  if(dlg.open)render(etats[scene],pack.scenes[scene].label,still,paused)
 }
 function open(){
  if(!bonLieu())return;
  if(dlg.open){dlg.close();return}
  dlg.showModal();refresh()
 }
 let timer;
 function reveal(){
  if(!bonLieu()||dlg.open||!$('#noir').hidden)return;
  $('#pays').classList.add('actif');clearTimeout(timer);timer=setTimeout(()=>$('#pays').classList.remove('actif'),2800)
 }
 $('#pays').addEventListener('pointermove',reveal);
 handle.onclick=e=>{e.stopPropagation();open()};
 $('#finEffets').onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()});
 dlg.onclose=()=>{handle.blur();$('#pays').classList.remove('actif')};
 return {paint,open,command,refresh,reveal,bonLieu,vent:()=>maintenant.vent||0,snap:()=>bonLieu()?{...etats[scene]}:null}
})();
