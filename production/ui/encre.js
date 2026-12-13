/* Motifs générés une fois, puis composités par le navigateur. Les plans
   n'ont ni boucle de rendu ni travail de peinture à chaque image. */
const Encre=(()=>{
 const cache=new Map();
 function peindre(type){
  if(cache.has(type))return cache.get(type);
  const c=document.createElement('canvas'),x=c.getContext('2d');
  const bande=type==='bande';
  c.width=1600;c.height=bande?400:900;
  let graine=type==='or'?227:817;
  const r=()=>((graine=Math.imul(1664525,graine)+1013904223>>>0)/4294967296);
  function tache(u,v,rayon,etire,angle){
   x.save();x.translate(u,v);x.rotate(angle);x.scale(1,etire);
   x.beginPath();
   for(let i=0;i<34;i++){
    const a=2*Math.PI*i/34,d=rayon*(.83+.24*r()+(r()>.88?r()*.51:0));
    x.lineTo(d*Math.cos(a),d*Math.sin(a))
   }
   x.closePath();x.fill();x.restore()
  }
  function brosse(u,v,taille,h,angle,couleur){
   x.save();x.translate(u,v);x.rotate(angle);x.fillStyle=couleur;
   for(let i=0;i<185;i++){
    const t=r()*2-1,w=taille*(.89-.17*t*t+r()*.115),y=t*h*(1+.13*r());
    x.globalAlpha=.2+r()*.69;
    x.beginPath();x.moveTo(r()*taille*.095,y);
    x.quadraticCurveTo(w*.5,y+h*.1,w,y+h*t*.23);
    x.lineTo(w*.83,y+h*t*.21+r()*h*.12);x.lineTo(taille*.03,y+1+h*r()*.11);x.fill()
   }
   x.restore()
  }
  function jet(u,v,a,longueur,n,taille,teinte){
   x.fillStyle=teinte;
   for(let i=0;i<n;i++){
    const t=r(),angle=a+(r()-.5)*(.45+r()*.77),d=t*longueur;
    const px=u+d*Math.cos(angle),py=v+d*Math.sin(angle);
    const rayon=(.65+Math.pow(r(),5)*taille)*(1-.83*t);
    x.globalAlpha=.56+r()*.44;
    tache(px,py,rayon,.52+r()*.56,angle);
    if(rayon>4)for(let k=0;k<6;k++)tache(px+(r()-.5)*5*rayon,py+(r()-.5)*5*rayon,rayon*(.03+.16*r()),.74,angle)
   }
   x.globalAlpha=1
  }
  if(bande){
   brosse(0,214,1580,152,-.024,'#051415');
   brosse(30,194,1510,158,.007,'#071312');
   jet(1290,184,-.14,297,95,20,'#081312');
   jet(68,230,-1.02,215,65,16,'#071312')
  }else if(type==='or'){
   jet(24,38,.22,569,118,10,'#edc473');
   jet(1544,840,-2.81,655,156,15,'#ffd680');
   jet(1590,785,-1.86,518,86,9,'#d58c3c');
   jet(63,802,-.16,402,90,8,'#e5ad5d');
   brosse(1630,805,495,4,-2.98,'#da9a46')
  }else{
   brosse(-80,122,755,76,-.238,'#030d0e');
   brosse(1670,762,935,98,2.88,'#050e10');
   brosse(1610,823,743,38,-2.98,'#071011');
   jet(-42,37,.11,620,242,46,'#050c0d');
   jet(1612,882,-2.72,732,305,58,'#060d0e');
   jet(1620,856,-1.87,596,180,51,'#050e0f');
   jet(-33,860,-.34,445,170,41,'#040c0d')
  }
  cache.set(type,c);return c
 }
 function couche(parent,type,cls){
  const source=peindre(type),c=document.createElement('canvas');
  c.width=source.width;c.height=source.height;c.className=cls;c.setAttribute('aria-hidden','true');
  c.getContext('2d').drawImage(source,0,0);parent.append(c)
 }
 // Anticiper le premier choc sans ralentir la première peinture de l’accueil.
 if('requestIdleCallback' in window)window.requestIdleCallback(()=>['noir','or','bande'].forEach(peindre));
 return {couche}
})();
