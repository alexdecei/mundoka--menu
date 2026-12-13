/* Mélange local. Une première interaction sur l'écran public autorise le son. */
function soundLabel(){
 if(silent||volume===0||!$('#noir').hidden)return 'Silence';
 if(mode==='pays'&&scene===2)return 'Carte silencieuse';
 if(!unlocked)return 'Activer le son sur la TV';
 const i=pistesSon.findIndex((_,j)=>!tracks[j].paused&&tracks[j].readyState>=2&&tracks[j].volume>.01);
 return i<0?'Fondu…':nomsSon[i]
}
const tracks=[...pistesSon,'vent','averse'].map(id=>{
 const el=new Audio('production/son/'+id+'.mp3');el.loop=true;el.volume=0;el.preload='auto';
 el.onerror=()=>{issue='Son indisponible : '+id};return el
});
let unlocked=false,lastTarget=-1,mixer=0;
function mix(){
 const obscur=!$('#noir').hidden,stop=silent||obscur||!unlocked||volume===0;
 const sceneMix=mode==='pays'?pistesSon.indexOf(pack.scenes[scene]?.id):mode==='home'?0:2;
 const level=volume/100*(Projection.live()&&Projection.live().format!=='citation' ? .55 : 1)*(mode==='pays'?.72:.36);
 if(stop){clearInterval(mixer);lastTarget=-1;tracks.forEach(t=>{t.pause();t.volume=0});return}
 const temps=Ciel.snap();
 const gains=tracks.map((_,i)=>i===sceneMix?level:0);
 if(temps){
  gains[pistesSon.length]=level*.56*temps.vent/100;
  gains[pistesSon.length+1]=level*.72*temps.pluie/100
 }
 const key=gains.join(':')+'|'+sceneMix+'|'+level;
 if(key===lastTarget)return;lastTarget=key;clearInterval(mixer);
 const from=tracks.map(t=>t.volume),start=performance.now(),fondu=Projection.live()?340:1650;
 tracks.forEach((t,i)=>{if(gains[i]&&t.paused)t.play().catch(()=>{if(lastTarget===key){lastTarget=-1;unlocked=false;hint('Cliquez sur la scène pour activer le son')}})});
 mixer=setInterval(()=>{
  const f=Math.min(1,(performance.now()-start)/fondu);
  tracks.forEach((v,i)=>{v.volume=Math.hypot(from[i]*Math.cos(f*Math.PI/2),gains[i]*Math.sin(f*Math.PI/2));
   if(f===1&&!gains[i]){v.pause();v.volume=0}});
  if(f===1)clearInterval(mixer)
 },50)
}
function unlock(){if(!unlocked){unlocked=true;mix()}}
addEventListener('pointerdown',unlock,{capture:true});addEventListener('keydown',unlock,{capture:true});
addEventListener('pagehide',()=>{unlocked=false;mix()});
const extrait=/^#fiche-(ysel|brann|maude|senn|ode)$/.exec(location.hash);
if(extrait){active=people.findIndex(p=>p.id===extrait[1]);toCast()}
// Plan de lumière à résolution plafonnée ; coordonnées de composition 1280 × 720.
const fx=$('#fx'),ctx=fx.getContext('2d'),pi=Math.PI;
fx.width=1280;fx.height=720;
let dx=0,dy=0,x=0,y=0,last=0,elapsed=0,current='',switched=0,blank=false;
const fgNode=$('#figure'),near=$('#canopy'),sun=$('#halo');
const slide=(el,x,y)=>el.style.transform='translate3d('+x+'%, '+y+'%, 0)';
const parallax=(x,y)=>{slide(fgNode,x*1.95,y*.78);slide(near,-x*.92,-y*.64);slide(sun,x*.68,y*.32)};
document.addEventListener('pointermove',e=>{dx=e.clientX/innerWidth*2-1;dy=e.clientY/innerHeight*2-1});
document.addEventListener('pointerleave',()=>{dx=dy=0});
function light(cx,cy,r,color,strength){
 const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 ctx.globalAlpha=Math.min(1,Math.max(0,strength));ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2)
}
function drift(t,casting){
 for(let i=1;i<=53;i++){
  const life=(i*.349+t*(.04+(i%7)*.006))%1;
  const u=casting?740+(i*179%550):285+(i*183%835);
  const a=u+Math.sin(i+t*.48)*23+20*x,b=(i*127%350)+280-life*285;
  const k=Math.sin(pi*life)**2*(.4+.3*Math.sin(t*2+i));
  if(casting && a>815&&a<1140&&b<398)continue;
  light(a,b,i%5===0?11:5,'#ffb643',k*.58);
  light(a,b,i%5===0?3.5:2,'#fff6b8',k*1.7)
 }
}
function ripples(t,cx,cy,w,h,kind){
 ctx.lineWidth=.85;ctx.strokeStyle=kind===1?'#ffc478':'#fff4bd';
 for(let i=1;i<76;i++){
  const a=i*1.243,b=t*(.8+i%6*.21)+a;
  const xp=cx+Math.sin(a*4.44)*w*(.18+i%11/13)+Math.sin(b*.5)*6;
  const yp=cy+h*(i/76-.5)+Math.cos(b)*1.25;
  ctx.globalAlpha=.35*(.5+.5*Math.sin(b))**3;
  ctx.beginPath();ctx.moveTo(xp,yp);ctx.lineTo(xp+5+i%13,yp+.29);ctx.stroke()
 }
}
function fall(t,u,v,length){
 for(let i=0;i<32;i++){
  let phase=(i*.869+t*(.48+i%4*.09))%1;
  ctx.fillStyle='#fffee2';ctx.globalAlpha=.22*Math.sin(phase*pi);
  ctx.fillRect(u+(i%7)*1.4+phase*2,v+phase*length,1.15,10+phase*12)
 }
}
function sea(t){
 ripples(t,943,504,97,88,0);fall(t,844,171,126);fall(t,1087,137,68);
 light(1235,353,42,'#ffe199',.26+.14*Math.sin(t*2));
 for(let i=0;i<4;i++){const v=(i*.3+t*.014)%1;ctx.globalAlpha=.07*Math.sin(v*pi);ctx.fillStyle='#fffcde';ctx.beginPath();ctx.ellipse(960-340*v,320+i*18,145,4,0,0,pi*2);ctx.fill()}
}
function port(t){
 [[325,220,53],[60,132,78],[391,282,37],[532,276,24],[522,379,35],[725,341,21],[584,335,19]].forEach(([u,v,r],j)=>{
 const intensity=.28+.09*Math.sin(t*2.7+j)+.046*Math.sin(t*6+j*4);
 light(u,v,r,'#ff9023',intensity);light(u,v,r*.36,'#ffdf78',intensity)
 });
 ripples(t,871,501,77,105,1);ripples(t,536,480,14,97,1);
 for(let i=0;i<12;i++){
  const v=(i/12+t*.078)%1;light(457-44*v+Math.sin(t+v*8)*v*6,151-83*v,5+v*18,'#d7e5df',.087*Math.sin(v*pi))
 }
}
function pool(t){
 drift(t,false);ripples(t,678,471,35,135,3);
 light(870,435,56,'#fbd672',.32+.19*Math.sin(t*1.8));light(870,435,15,'#feefae',.76);
 for(let j=0;j<3;j++){
  const v=(t*.144+j*.17)%1;ctx.globalAlpha=(1-v)*.28;ctx.strokeStyle='#f8eab0';ctx.lineWidth=1.1;
  ctx.beginPath();ctx.ellipse(867,480,6+v*79,1+v*12,0,0,2*pi);ctx.stroke()
 }
}
// Réfraction localisée. Les zones de rive fixes ne sont jamais déformées.
const eau=$('#eau'),water=eau.getContext('2d');
const patches={
 0:[[805,473,1000,522],[922,522,960,550]],
 1:[[854,465,976,521],[776,534,1020,581],[490,455,594,507]],
 3:[[515,420,801,531],[817,463,997,513],[601,541,858,582]],
 4:[[127,314,290,346]],5:[[674,317,770,350]],
 7:[[805,394,1230,483],[960,480,1110,574],[1020,575,1092,612]],
 8:[[140,440,440,565],[213,554,306,641],[617,480,714,522]],
 9:[[568,500,1186,608],[722,600,1086,666]]
};
function refraction(t,n,amount){
 const im=Patine.source()||all('#pays img')[fg];if(!im.naturalWidth)return;
 const scale=im.naturalWidth/1280,sv=im.naturalHeight/720;
 for(const [a,b,c,d] of patches[n]){
  const mid=(c+a)*.5;
  for(let y=b;y<d;y+=2){
   const f=Math.sin(pi*(y-b)/(d-b));
   const w=(c-a)*Math.sqrt(f);if(w<2)continue;
   const shift=1.54*Math.sin(y*.19+t*1.61)+.66*Math.cos(y*.55+t*1.89);
   const v=.88*Math.cos(t*1.7+y*.34);
   water.globalAlpha=.78*f*amount*Math.abs(1-2*Patine.jour());
   water.drawImage(im,(mid-w*.5+shift)*scale,(y+v)*sv,w*scale,2*sv,mid-w*.5,y,w,2)
  }
 }
}
function tick(ms){
 requestAnimationFrame(tick);
 if(ms-last<32||Projection.live()&&Projection.live().format!=='citation'&&!$('#entree').classList.contains('sortie'))return;
 const dt=Math.min(.09,(ms-last)*.001);last=ms;Patine.tick(dt);Ciel.paint(dt);
 const target=mode==='home'?0:mode==='cast'?'cast':mode==='pays'?scene:'pause';
 if(still||!$('#noir').hidden||target===2||target==='pause'||$('#atlas').open){
  if(!blank){water.clearRect(0,0,1280,720);ctx.clearRect(0,0,1280,720);parallax(0,0);blank=true}return
 }
 if(paused)return;
 blank=false;elapsed+=dt;
 if(current!==mode+target){current=mode+target;switched=elapsed}
 const t=elapsed;
 water.clearRect(0,0,1280,720);
 if(mode==='pays'&&patches[scene])refraction(t,scene,Math.min(1,(elapsed-switched)*.95));
 if(mode==='pays'&&elapsed-switched>.9)Patine.souffle(water,t,scene,Ciel.vent(),Math.min(1,elapsed-switched-.9));
 x+=(dx-x)*.12;y+=(dy-y)*.12;
 ctx.clearRect(0,0,1280,720);fx.style.opacity=Math.min(1,(elapsed-switched)*1.4);
 if(target==='cast'){parallax(x+.16*Math.sin(.53*t),y+.24*Math.cos(.64*t));Patine.signe(ctx,t,active);drift(t,true)}
 else if(target===0)sea(t);else if(target===1)port(t);else if(target===3)pool(t);else if(target>=4)animerLieu(target,t);
 if(mode==='pays')Patine.rare(ctx,t,target,elapsed-switched)
}
requestAnimationFrame(tick)

// Les foyers, chutes, étoiles et reflets appartiennent aux tableaux.
// Les huit calques du ciel restent réglables indépendamment.
function veilleuse(t,u,v,r){
 const a=.27+.08*Math.sin(5.1*t+v)+.05*Math.cos(9*t+u)+.035*Math.sin(17*t+u*v);
 light(u,v,r,'#ff8521',a);light(u,v,r*.3,'#ffcb59',a*1.25)
}
function foyer(t,u,v){
 veilleuse(t,u,v,173);veilleuse(t+3,u+10,v-11,75);
 for(let i=0;i<22;i++){
  const h=(i*.636+t*(.21+.047*(i%5)))%1;
  const px=u+Math.sin(i*17)*27+Math.sin(t*2.7+i)*h*17+h*h*14;
  const py=v-h*(58+i*4.6),a=Math.sin(h*pi)**2;
  light(px,py,4.2,'#ff8429',a*.7);light(px,py,1.7,'#fff093',a);
 }
}
function poussiere(t,u,v,w,h,n,c){
 for(let i=0;i<n;i++){
  const f=(t*(.029+i%8*.008)+i*.741)%1;
  const px=u+w*((i*.417)%1)+18*Math.cos(t*.56+i)+f*31;
  const py=v+h*(1-f)+12*Math.sin(t*.89+i*3);
  const a=Math.sin(pi*f)**2*(.49+.32*Math.sin(i+t*2));
  light(px,py,1.35+i%3*.65,c,a)
 }
}
function anneau(t,u,v,r){
 const f=t%1;ctx.beginPath();ctx.ellipse(u,v,1+r*f,1+r*f*.15,0,0,pi*2);
 ctx.strokeStyle='#e3f6fa';ctx.lineWidth=1.1;ctx.globalAlpha=(1-f)**2*.52;ctx.stroke()
}
function animerLieu(n,t){
 switch(n){
 case 4:
  foyer(t,1203,422);
  [[320,74,105],[153,449,82],[634,217,58],[815,301,37],[584,353,32]].forEach(p=>veilleuse(t,...p));
  poussiere(t,99,112,242,306,25,'#ede3be');break;
 case 5:
  fall(t,891,132,62);poussiere(t,45,279,1125,416,73,'#fffdd1');
  light(512,108,264,'#ffdf92',.095+.056*Math.sin(.63*t));
  light(1024,451,16,'#ffe68b',.42*Math.max(0,Math.sin(t*.78))**16);break;
 case 6:
  fall(t,1156,346,271);fall(t*.94,1146,354,295);fall(t,424,290,95);
  light(732,242,162,'#ff8241',.17+.056*Math.sin(t*.63));
  light(1082,206,62,'#ffac4e',.24+.17*Math.sin(t*.77));break;
 case 7:
  foyer(t,482,477);ripples(t,1040,480,56,186,0);
  light(1050,190,126,'#ffeac5',.14+.04*Math.sin(t*.48));
  if(Patine.jour()<.33)for(let i=0;i<54;i++){
   const u=700+i*209%541,v=9+(i*137)%169;
   if(v>149||u<820&&v>93||u<1112&&u>982&&v>125)continue;
   light(u,v,1.15+i%3*.64,'#def1ff',.82*(.5+.5*Math.sin(i+t*(.59+i%4*.22)))**3)
  }break;
 case 8:
  [[1129,618],[1091,471],[1080,490],[909,448],[1230,371]].forEach(p=>veilleuse(t,...p,55));
  ripples(t,234,510,37,158,0);light(239,404,58,'#beffff',.26+.2*Math.sin(t*1.3));
  poussiere(t,127,99,95,315,47,'#d7faff');
  anneau(t*.19,392,508,62);anneau(.41+t*.14,215,463,44);break;
 case 9:{
  const inhale=(1+Math.sin(t*1.06))*.5,age=t-switched;
  for(const [u,v] of [[880,239],[977,232]]){
   light(u,v,23,'#ff9b27',.16+inhale*.31);
   light(u,v,4,'#ffe483',.48+inhale*.42)
  }
  for(let i=0;i<8;i++){
   const f=(t*.168+.062*i)%1;
   light(927-95*f+Math.sin(i)*17,366+115*f,25+65*f,'#d6dbcf',.078*Math.sin(pi*f)**2)
  }
  if(age<5)light(940,270,352,'#e1ccac',.37*(1-age/5)**2);
  poussiere(t,220,82,590,382,50,'#ffe08f');anneau(.11*t,809,567,97);break}
 }
}
