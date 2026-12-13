/* Transitions de lumière et mouvements internes, repère fixe de 1280 × 720.
   Éclairage distinct des superpositions de météo : changer de pluie ne remet pas l'heure à zéro. */
const Patine=(()=>{
 const aurore=$('#aurore'), glacis=all('#lumieres div'), photo=new Image();
 const s={file:'aurore.webp'};photo.src=paints+s.file;
 aurore.style.backgroundImage='url('+photo.src+')';
 const matins=pack.scenes.map(()=>({val:[0,0,0],from:[0,0,0],goal:[0,0,0],ms:0,total:0}));
 let jour=0,dernier=-1,avant='',last=performance.now();
 function regler(i,heure,duree){
  const m=matins[i];m.from=m.val.slice();m.goal=[1,2,3].map(h=>Number(h===heure));
  m.ms=0;m.total=duree*1000
 }
 function tick(){
  const now=performance.now(),delta=Math.min(500,now-last);last=now;
  const n=mode==='pays'&&scene!==2?scene:-1;
  if(n<0){if(dernier>=0){aurore.style.opacity=0;glacis.forEach(el=>el.style.opacity=0);dernier=-1;avant='';jour=0}return}
  const m=matins[n],entree=dernier!==n;
  if(m.ms<m.total&&(still||(!paused&&$('#noir').hidden&&!$('#atlas').open))){
   m.ms=still?m.total:Math.min(m.total,m.ms+delta);
   let k=m.ms/m.total;k=k*k*(3-2*k);
   m.val=m.from.map((v,i)=>v+(m.goal[i]-v)*k)
  }
  const key=m.val.map(v=>v.toFixed(4)).join('|');
  if(!entree&&key===avant)return;
  dernier=n;avant=key;
  const [a,b,c]=m.val;
  jour=n===7?a+.63*b:0;
  [jour,n===7?0:a,b,c].forEach((v,i)=>{
   const el=i===0?aurore:glacis[i-1];
   el.style.opacity=v;
   if(entree&&!still){el.getAnimations().forEach(x=>x.cancel());if(v)animate(el,[{opacity:0},{opacity:v}],970)}
  })
 }
 function source(){return jour>.5&&photo.naturalWidth?photo:null}
 // Chaque zone est retranscrite en bandes fines ; les bords se fondent dans
 // l'original. Les tuiles de travail ne sont allouées qu'au changement de lieu.
 const zones={
  rive:[[674,111,103,84,'ile'],[1140,141,136,157,'ile'],[1020,423,116,76,'tissu'],[1199,662,162,94,'herbe']],
  port:[[314,38,343,133,'rameau'],[1109,80,170,134,'ile'],[1031,338,68,101,'tissu']],
  vasque:[[178,543,245,159,'herbe'],[1156,605,190,170,'herbe'],[805,145,143,146,'rameau'],[487,112,97,128,'rameau']],
  auberge:[[1209,416,72,61,'flamme'],[136,212,90,116,'rameau'],[52,321,71,112,'herbe']],
  pres:[[894,104,241,160,'ile'],[264,80,361,148,'rameau'],[781,605,232,114,'herbe'],[1190,621,234,130,'herbe'],[555,468,144,63,'herbe']],
  passerelle:[[825,151,192,132,'ile'],[589,217,87,76,'ile'],[296,398,96,44,'tissu'],[618,457,64,43,'tissu'],[297,53,251,79,'rameau']],
  camp:[[480,464,48,55,'flamme'],[714,27,246,100,'rameau'],[1142,57,195,118,'rameau'],[1069,207,69,67,'ile'],[186,317,119,107,'tissu'],[677,612,161,78,'herbe']],
  crypte:[[177,173,124,167,'rameau'],[1129,619,11,19,'flamme'],[1092,473,10,15,'flamme']],
  veilleur:[[931,342,83,60,'souffle'],[1191,322,151,170,'rameau'],[306,87,188,115,'rameau'],[139,659,187,86,'herbe']]
 };
 let cache=[],nCache=-1;
 function zone([x,y,w,h,type]){
  const l=Math.max(0,x-w),r=Math.min(1280,x+w),u=Math.max(0,y-h),b=Math.min(720,y+h);
  const surface=document.createElement('canvas');surface.width=r-l;surface.height=b-u;
  const g=surface.getContext('2d');g.save();g.translate(x-l,y-u);g.scale(w,h);
  const masque=g.createRadialGradient(0,0,.37,0,0,1);
  masque.addColorStop(0,'#000');masque.addColorStop(1,'#0000');g.restore();
  return {x,y,w,h,type,l,r,u,b,surface,g,masque}
 }
 function souffle(out,t,n,vent,fade){
  if(nCache!==n){nCache=n;cache=(zones[pack.scenes[n].id]||[]).map(zone)}
  const im=source()||all('#pays img')[fg];if(!im.naturalWidth)return;
  const sx=im.naturalWidth/1280,sy=im.naturalHeight/720;
  const raccord=1-2*Math.min(jour,1-jour);
  const force=.57+vent*1.72,gust=force*(.78+.22*Math.sin(t*.89));
  out.save();out.globalAlpha=fade*raccord;
  for(const z of cache){
   const {x,y,w,h,l,r,u,b,type,surface,g,masque}=z;
   const move=type==='ile'||type==='souffle',fire=type==='flamme',grass=type==='herbe';
   const shift=type==='ile'?Math.sin(t*.55+x)*2.65:Math.cos(t*1.06)*1.58;
   const amp=fire?Math.min(3.2,w*.086):gust*(grass?2.75:1.75);
   const pas=move?b-u:fire?2:5;
   g.clearRect(0,0,r-l,b-u);g.globalCompositeOperation='source-over';
   for(let j=u;j<b;j+=pas){
    const len=Math.min(pas,b-j),p=(j-u)/(b-u),k=t*(fire?9.5:grass?2.75:1.63)+x;
    const dx=move?0:amp*(Math.sin(k+p*(fire?6:2))+.33*Math.sin(k*1.73-p*3))*(grass||fire?1-p:.68);
    const dy=move?shift:fire?(1-p)*amp*Math.sin(k*.81):Math.cos(k*.8+p)*.4*gust;
    g.drawImage(im,(l+dx)*sx,(j+dy)*sy,(r-l)*sx,len*sy,0,j-u,r-l,len)
   }
   g.save();g.globalCompositeOperation='destination-in';g.translate(x-l,y-u);g.scale(w,h);
   g.fillStyle=masque;g.fillRect(-1,-1,2,2);g.restore();
   out.drawImage(surface,l,u)
  }
  out.restore()
 }
 // Puits de lumière : point d'entrée, déport à la base, longueur, ouverture.
 const ouvertures=[[1005,0,-410,590,329],[1079,0,-338,547,285],null,[696,74,-62,446,192],[196,135,388,417,163],[602,0,325,566,339],[733,189,-155,435,307],[1054,148,-260,377,229],[159,58,87,381,95],[422,13,136,532,328]];
 function rayons(g,t,a,n){
  const [x,y,dx,h,w]=ouvertures[n],f=matins[n].val;
  const froid=(n===7&&!jour)||n===8||f[2]>.5;
  g.save();g.globalCompositeOperation='screen';
  const ton=froid?'184,224,255':f[1]>.33?'255,181,96':'255,235,173';
  const grad=g.createLinearGradient(0,y,0,y+h);
  for(const [p,alpha] of [[0,0],[.17,.91],[.63,.37],[1,0]])grad.addColorStop(p,'rgba('+ton+','+alpha+')');
  g.fillStyle=grad;
  for(let i=0;i<36;i++){
   const off=Math.sin(i*37.18+.027*t)*.95, largeur=(i%7===0?.146:.008+.026*(i%4))*w;
   const top=x+off*w*.28,bas=x+dx+off*w+Math.cos(i+.14*t)*13;
   g.globalAlpha=a*(.07+.043*Math.sin(i+t*.42));
   g.beginPath();g.moveTo(top,y);g.lineTo(top+largeur*.4,y);g.lineTo(bas+largeur,y+h);g.lineTo(bas,y+h);g.fill()
  }
  g.restore()
 }
 function rare(g,t,n,age){
  const v=matins[n].val;
  if(n===7&&jour<.23||[0,1,5,6].includes(n)&&v[2]>.52){
   const k=((age+62)%73)/1.36;if(k<=1){
    const cx=(n===7?989:903)-253*k,cy=16+k*113;
    g.save();g.globalAlpha=Math.sin(k*Math.PI)*.82;
    const trail=g.createLinearGradient(cx,cy,cx+106,cy-48);
    trail.addColorStop(0,'#fffae7');trail.addColorStop(1,'#a4ddff00');
    g.strokeStyle=trail;g.lineWidth=1.35;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+106,cy-48);g.stroke();
    light(cx,cy,6,'#ffe7a4',.47*Math.sin(k*Math.PI));g.restore()
   }
  }
  const bassins={0:[912,501],1:[808,519],3:[552,481],7:[929,461],8:[324,498],9:[983,539]};
  const q=bassins[n];if(!q)return;
  const p=(age+19)%47;
  if(p<3.6){g.save();for(let i=0;i<3;i++){const k=(p-i*.29)/2.9;if(k>0&&k<1)anneau(k,q[0],q[1],79-i*8)}g.restore()}
 }
 // Les gouttes n'ouvrent des cercles que dans les étendues d'eau libre.
 const plansEau={0:[895,487,75,25],1:[853,522,115,66],3:[674,486,224,74],7:[1013,467,135,58],8:[281,513,153,49],9:[870,566,245,63]};
 function gouttes(g,t,n,a){
  const q=plansEau[n];if(!q)return;
  g.save();g.strokeStyle='#d5efff';g.lineWidth=.85;
  for(let i=1;i<=38*a;i++){
   const k=(i*.397+t*(1+i%6*.12))%1;
   const u=q[0]+Math.sin(i*31.78)*q[2],v=q[1]+Math.cos(i*17.12)*q[3];
   g.globalAlpha=(1-k)*.49*a;g.beginPath();g.ellipse(u,v,1+k*12,.5+k*2,0,0,Math.PI*2);g.stroke()
  }
  g.restore()
 }
 function ombrage(g,t,n,a){
  if([4,8].includes(n))return;
  const f=(t*.024+n*.27)%1;
  g.save();g.translate(-810+2940*f,345+82*Math.sin(t*.38));g.rotate(-.29);g.scale(1,.51);
  const c=g.createRadialGradient(0,0,46,0,0,744);c.addColorStop(0,'#081530');c.addColorStop(1,'#08153000');
  g.globalAlpha=.27*a;g.fillStyle=c;g.fillRect(-748,-748,1496,1496);g.restore()
 }
 let signature=-5000,index=-1;
 function sceller(){signature=performance.now();index=active}
 function signe(g,t,i){
  g.save();
  const k=(performance.now()-signature)/1320;
  if(index===i&&k<1){
   for(let j=0;j<52;j++){
    const f=j/51,a=(k-f*.42)/.58;
    if(a<=0||a>=1)continue;
    const r=268+a*(52+j%5*7),angle=f*2*Math.PI+.16*a;
    const x=989+r*Math.cos(angle),y=278+r*Math.sin(angle);
    const v=Math.sin(a*Math.PI);
    light(x,y,15,'#ffb239',v*.33);light(x,y,3,'#fff6b8',v)
   }
  }
  // Particules latérales distinctes, jamais sur les textes ni sur les yeux.
  for(let j=0;j<14;j++){
   const p=(t*.046+j*.436)%1,angle=p*1.45-.8;
   const ox=976+(j%2?1:-1)*Math.cos(angle)*(237+j%4*11),oy=310+Math.sin(angle)*330;
   const a=Math.sin(p*Math.PI)**2*(.33+.18*Math.cos(t*1.53+j));
   const col=['#fbc876','#ffae55','#8ce9f7','#ffe3aa','#91fcbb'][i];
   light(ox,oy,12,col,a*.7);g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=1.45;
   g.translate(ox,oy);g.rotate(j+t*.27);g.beginPath();
   if(i===2)g.arc(0,0,2+j%5,0,Math.PI*2);
   else if(i===4){g.moveTo(0,-8);g.lineTo(4,0);g.lineTo(0,8);g.lineTo(-4,0);g.closePath()}
   else if(i===0){g.ellipse(-4,0,5,2,0,0,Math.PI*2);g.ellipse(4,0,5,2,0,0,Math.PI*2)}
   else {g.moveTo(0,-5);g.lineTo(0,5);if(i===3){g.moveTo(-4,0);g.lineTo(4,0)}}
   g.stroke();g.setTransform(1,0,0,1,0,0)
  }
  g.restore()
 }
 return {regler,tick,souffle,rayons,source,signe,rare,gouttes,ombrage,sceller,jour:()=>jour}
})();
