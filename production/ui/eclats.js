// Pochoirs adoucis en coordonnées locales du triptyque. Les PNG restent intacts.
const theatre=(()=>{
const paths=[
'M0 510 Q36 388 178 372 L110 327 Q-20 354 57 211 Q91 104 212 66 L280 55 Q360 -21 490 16 Q590 68 575 213 L519 427 L592 554',
'M0 294 Q42 225 128 232 L154 140 Q220 5 355 47 Q456 82 462 215 Q489 260 454 293 L592 391',
'M0 581 L57 520 L117 520 Q-7 416 99 393 L175 395 Q41 367 79 246 Q132 7 342 23 Q564 31 581 232 L525 444 L586 542',
'M0 534 L72 505 L84 449 L178 408 L97 368 L28 328 Q120 55 246 49 L454 11 Q588 77 553 308 L476 470 L592 627',
'M0 449 L90 385 L208 419 L140 299 Q78 142 267 15 Q457 -23 546 138 Q610 228 557 418 L551 528 L592 591'];
const lights=['#cf8e45a8','#d59351b8','#a7d6cdb0','#f0c16da8','#abdd8f98'];
const masks=paths.map(d=>{
 const c=document.createElement('canvas');c.width=592;c.height=887;
 const g=c.getContext('2d');g.fillStyle='white';g.filter='blur(17px)';g.fill(new Path2D(d+' L620 920 L-40 920 Z'));return 'url('+c.toDataURL()+')';
});
const tools=[
 'M11 50 Q50 7 89 50 Q50 90 11 50 M50 36 Q30 51 50 65 Q70 51 50 36 M50 12V24 M22 22L30 31 M78 22L70 31 M50 75V88',
 'M20 74Q41 41 80 17 M25 66Q14 21 80 17 Q79 44 66 50 L49 53 L62 55 Q47 71 25 66 M18 83 Q53 70 78 75',
 'M19 18 Q12 46 36 51 L43 78 L57 78 L64 51 Q88 46 81 18 Q65 58 50 34 Q35 58 19 18 M32 55L20 50 M68 55L80 50 M50 45V63',
 'M20 36 L50 12 L80 36 L50 60 Z M50 12 V60 M20 36 H80 M15 55 L28 72 L50 85 L72 72 L85 55',
 'M12 42 Q26 33 37 43 T62 43 T88 43 M12 56 Q26 47 37 57 T62 57 T88 57 M24 70 Q37 63 48 71 T73 71 M42 30 Q55 12 70 28',
 'M12 54 Q25 83 63 70 L85 54 Z M46 46 L46 17 L71 46 Z M38 45 L38 29 L23 45 Z M58 82 H27',
 'M16 82 L43 54 L51 31 L83 16 L72 50 L48 60 L16 82 M43 54 L83 16 M23 22 Q14 39 28 44 Q44 36 23 22',
 'M19 31 L47 15 L81 31 L81 67 L49 85 L19 67 Z M19 31 L49 48 L81 31 M49 48 V85 M32 40 L32 61 L49 70 M31 23 L64 41 V58',
 'M50 14 L76 51 L50 85 L24 51 Z M50 14 L40 51 L50 85 L60 51 Z M24 51 H76 M12 41 V61 M88 41 V61',
 'M50 50 C17 6 9 54 50 50 C93 45 74 5 50 50 C12 49 24 96 50 50 C80 94 94 44 50 50 M50 12V32 M50 68V88'];
function emblem(c,i){
 c.width=c.height=160;c.setAttribute('aria-hidden','true');
 const g=c.getContext('2d');g.scale(1.6,1.6);g.lineJoin=g.lineCap='round';
 g.strokeStyle='#e7c58388';g.fillStyle='#06161888';g.beginPath();g.arc(50,50,45,0,Math.PI*2);g.stroke();g.fill();
 g.strokeStyle='#f8dca6';g.lineWidth=3.1;g.stroke(new Path2D(tools[i]));
 for(let j=0;j<4;j++){g.fillStyle='#ffdc9f';g.fill(new Path2D('M46 6L50 0L54 6L50 10Z'));g.translate(100,0);g.rotate(Math.PI/2)}
}
function zodiac(){
 const g=document.querySelector('#dial').getContext('2d');g.translate(520,520);
 for(const r of [412,421,476]){g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.lineWidth=r===421?1.8:1;g.strokeStyle=r===421?'#eed391b8':'#f1cd848c';g.stroke()}
 for(let j=0;j<120;j++){
  g.rotate(Math.PI/60);g.strokeStyle='#ffe0a2b3';g.beginPath();g.moveTo(0,426);g.lineTo(0,j%5?433:448);g.stroke();
  if(j%10===0){g.fillStyle='#ffda91df';g.fill(new Path2D('M0 462L6 476L0 490L-6 476Z'));g.stroke(new Path2D('M0 450L14 476L0 502L-14 476Z'))}
 }
}
zodiac();
return {emblem,masks,lights}
})();
