// Dessins techniques en SVG et leurs questions. Coordonnées en pixels, échelle s (px par mm) propre à chaque plan.
{
const L=(a,b,c,d,k='v')=>`<path class="${k}" d="M${a} ${b}L${c} ${d}"/>`,P=(d,k='v')=>`<path class="${k}" d="${d}"/>`,
C=(x,y,r,k='v')=>`<circle class="${k}" cx="${x}" cy="${y}" r="${r}"/>`,R=(x,y,w,h,k='v')=>`<rect class="${k}" x="${x}" y="${y}" width="${w}" height="${h}"/>`,
X=(x,y,t,a='middle',r=0,k='')=>`<text class="${k}" x="${x}" y="${y}" text-anchor="${a}"${r?` transform="rotate(${r} ${x} ${y})"`:''}>${t}</text>`,
ar=(x,y,a)=>`<path class="a" transform="translate(${x} ${y}) rotate(${a})" d="M0 0L-10 3.2V-3.2z"/>`;
// cotes : horizontale, verticale, repère fléché
const dh=(x1,x2,y,t,a,b=a)=>{const s=x2-x1<34;return L(x1,a,x1,y+(y>a?5:-5),'t')+L(x2,b,x2,y+(y>b?5:-5),'t')+(s?L(x1-14,y,x2+14,y,'t')+ar(x1,y,0)+ar(x2,y,180):L(x1,y,x2,y,'t')+ar(x1,y,180)+ar(x2,y,0))+X((x1+x2)/2,y-5,t)};
const dv=(y1,y2,x,t,a,b=a)=>{const s=y2-y1<34;return L(a,y1,x+(x>a?5:-5),y1,'t')+L(b,y2,x+(x>b?5:-5),y2,'t')+(s?L(x,y1-14,x,y2+14,'t')+ar(x,y1,90)+ar(x,y2,-90):L(x,y1,x,y2,'t')+ar(x,y1,-90)+ar(x,y2,90))+X(x-5,(y1+y2)/2,t,'middle',-90)};
const ld=(x,y,x2,y2,t,w=0)=>{const g=x2<x?-1:1,n=w||t.replace(/<[^>]+>/g,'').length*7.4+6;return L(x,y,x2,y2,'t')+L(x2,y2,x2+g*n,y2,'t')+ar(x,y,Math.atan2(y-y2,x-x2)*180/Math.PI)+X(x2+g*n/2,y2-5,t)};
const SY={
planeite:'M-9 6L-4-6H9L4 6z',rectitude:'M-9 0H9',circularite:'M-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0',cylindricite:'M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-10 8L-3-9M3 9L10-8',
parallelisme:'M-6 8L1-8M-1 8L6-8',perpendicularite:'M-9 7H9M0 7V-8',inclinaison:'M9 7H-9L7-6',localisation:'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0M-10 0H10M0-10V10',
coaxialite:'M-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',symetrie:'M-9 0H9M-5-5H5M-5 5H5',battement:'M-7 8L6-7M6-7l-2 7M6-7l-7 2',battementtotal:'M-10 7L0-6M-1 7L9-6M-10 7H-1M0-6l-1 6M0-6l-6 2M9-6l-1 6M9-6l-6 2',
ligne:'M-8 5a8 8 0 0 1 16 0',surface:'M-8 5a8 8 0 0 1 16 0z',lamage:'M-8-6V6H8V-6',fraisure:'M-8-6L0 6L8-6',profondeur:'M-7-7H7M0-7V7M-4 2L0 8L4 2'};
const sy=(n,x,y,z=1,k='s')=>`<path class="${k}" transform="translate(${x} ${y}) scale(${z})" d="${SY[n]}"/>`;
const gt=(x,y,n,...c)=>{let o=R(x,y,28,22,'s w')+sy(n,x+14,y+11,.9),p=x+28;for(const t of c){const w=Math.max(22,t.length*7.6+10);o+=R(p,y,w,22,'s w')+X(p+w/2,y+16,t);p+=w}return o};
const dat=(x,y,t,h=16)=>`<path class="a" d="M${x-6} ${y}h12l-6 9z"/>`+L(x,y+8,x,y+h,'t')+R(x-10,y+h,20,20,'s w')+X(x,y+h+15,t,'middle',0,'b');
const ra=(x,y,t)=>P(`M${x-6} ${y-11}L${x} ${y}L${x+12} ${y-22}h34M${x-6} ${y-11}h12`,'s')+X(x+30,y-26+14,t,'middle',0,'p');
const hz=(d,k='')=>`<path class="h${k}" d="${d}"/>`;
const cart=(W,H,t,m,e,n)=>{const y=H-62;return R(8,8,W-16,H-16,'s')+R(8,y,W-16,54,'s w')+[.36,.62,.76].map(f=>L(8+(W-16)*f,y,8+(W-16)*f,H-8,'s')).join('')+X(18,y+18,'Désignation','start',0,'p')+X(18,y+40,t,'start',0,'b')+X(18+(W-16)*.36,y+18,'Matière','start',0,'p')+X(18+(W-16)*.36,y+40,m,'start')+X(18+(W-16)*.62,y+18,'Échelle','start',0,'p')+X(18+(W-16)*.62,y+40,e,'start')+X(18+(W-16)*.76,y+18,'Tolérances générales','start',0,'p')+X(18+(W-16)*.76,y+40,n,'start')+eu(W-44,y+36,.42)};
const eu=(x,y,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})">`+P('M-62-10V10L-18 20V-20z','s')+L(-70,0,-10,0,'x')+C(26,0,20,'s')+C(26,0,10,'s')+L(0,0,52,0,'x')+L(26,-26,26,26,'x')+'</g>';
const sheet=(W,H,b)=>`<svg class="dwg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Plan technique">${b}</svg>`;

const arbre=()=>{const s=4,o=60,y=190,x=m=>o+m*s,W=780,H=600;let b='';
 b+=P(`M${x(1)} ${y-50}H${x(20)}V${y-76}H${x(28)}V${y-60}H${x(68)}V${y-50}H${x(86)}V${y-40}H${x(116)}V${y-26}H${x(119)}V${y-32}H${x(139)}L${x(140)} ${y-28}V${y+28}L${x(139)} ${y+32}H${x(119)}V${y+26}H${x(116)}V${y+40}H${x(86)}V${y+50}H${x(68)}V${y+60}H${x(28)}V${y+76}H${x(20)}V${y+50}H${x(1)}L${x(0)} ${y+46}V${y-46}z`);
 b+=[[1,50],[20,50],[28,60],[68,50],[86,40],[116,26],[119,26],[139,32]].map(([m,r])=>L(x(m),y-r,x(m),y+r)).join('');
 b+=L(x(119),y-27,x(140),y-27,'t')+L(x(119),y+27,x(140),y+27,'t');
 b+=P(`M${x(38)} ${y-16}H${x(58)}a16 16 0 0 1 0 32H${x(38)}a16 16 0 0 1 0-32z`);
 b+=L(x(-5),y,x(145),y,'x');
 // plan de coupe
 b+=L(x(48),y-92,x(48),y-70,'g')+L(x(48),y+70,x(48),y+92,'g')+L(x(48),y-88,x(48)+24,y-88,'t')+ar(x(48)+26,y-88,0)+L(x(48),y+88,x(48)+24,y+88,'t')+ar(x(48)+26,y+88,0)+X(x(48)-11,y-82,'C','middle',0,'b')+X(x(48)-11,y+92,'C','middle',0,'b');
 // longueurs
 [[0,20,'20',50,76],[20,28,'8',76,76],[28,68,'40',76,60],[68,86,'18',60,50],[86,116,'30',50,40]].forEach(([a,c,t,p,q])=>b+=dh(x(a),x(c),y+122,t,y+p+2,y+q+2));
 b+=dh(x(0),x(140),y+152,'140',y+48,y+34);
 return{W,H,b,x,y,s}};
const planArbre=()=>{const{x,y,W,H,b:b0}=arbre();let b=b0;
 b+=ld(x(9),y-50,x(5),84,'Ø25 k6',62)+dat(x(5)-31,84,'A',12)+ld(x(24),y-76,x(26),38,'Ø38',38);
 b+=ld(x(62),y-60,x(57),62,'Ø30 h6',62)+gt(x(57),66,'battement','0,02','A-B')+ld(x(78),y-50,x(100),52,'Ø25 k6',150)+dat(x(100)+36,52,'B',10)+ra(x(100)+100,52,'Ra 0,8');
 b=b.replace(/(<text class="" x=")[\d.]+(" y="47" text-anchor="middle">Ø25 k6)/,`$1${x(100)+34}$2`);
 b+=ld(x(108),y-40,x(121),118,'Ø20 g6',62)+ld(x(134),y-32,x(142),140,'M16',36)+ld(x(140),y+30,x(145),y+62,'1 × 45°',56);
 b+=ld(x(117.5),y+26,x(111),y+78,'gorge 3 × Ø13',96);
 // section C-C
 const cx=190,cy=440,r=60;b+=`<path class="h" d="M${cx+44} ${cy-16}H${cx+57.8}A60 60 0 1 0 ${cx+57.8} ${cy+16}H${cx+44}z"/>`+P(`M${cx+44} ${cy-16}H${cx+57.8}A60 60 0 1 0 ${cx+57.8} ${cy+16}H${cx+44}z`)+L(cx-72,cy,cx+76,cy,'x')+L(cx,cy-70,cx,cy+64,'x')+X(cx-104,cy-48,'C-C','middle',0,'b');
 b+=dv(cy-16,cy+16,cx+104,'8 P9',cx+60)+dh(cx-60,cx+44,cy+84,'26',cy,cy+16);
 b+=[['Cote','Écarts (µm)'],['Ø25 k6','+15 / +2'],['Ø30 h6','0 / −13'],['Ø20 g6','−7 / −20'],['8 P9','−15 / −51']].map((q,i)=>R(410,382+i*24,110,24,'s')+R(520,382+i*24,130,24,'s')+X(420,399+i*24,q[0],'start',0,i?'':'b')+X(530,399+i*24,q[1],'start',0,i?'':'b')).join('')+X(410,522,'Portées Ø25 : Ra 0,8. Ailleurs : Ra 3,2.','start');
 return sheet(W,H,b+cart(W,H,'Arbre de sortie','42CrMo4','1:1','ISO 2768-mK'))};

const planSupport=()=>{const s=2.6,W=780,H=640;let b='';const fx=m=>90+m*s,fz=m=>262-m*s,ty=m=>520-m*s,lx=m=>470+(60-m)*s;
 // face
 b+=P(`M${fx(0)} ${fz(0)}V${fz(50)}A52 52 0 0 1 ${fx(20)} ${fz(70)}H${fx(80)}A52 52 0 0 1 ${fx(100)} ${fz(50)}V${fz(0)}z`)+L(fx(0),fz(12),fx(100),fz(12))+C(fx(50),fz(45),12.5*s);
 b+=L(fx(50)-46,fz(45),fx(50)+46,fz(45),'x')+L(fx(50),fz(76),fx(50),fz(-4),'x');
 [20,80].forEach(c=>{b+=P(`M${fx(c-9)} ${fz(12)}V${fz(6)}H${fx(c+9)}V${fz(12)}M${fx(c-5.5)} ${fz(6)}V${fz(0)}M${fx(c+5.5)} ${fz(6)}V${fz(0)}`,'c')+L(fx(c),fz(17),fx(c),fz(-4),'x')});
 // dessus : arrière en haut
 b+=R(fx(0),ty(60),100*s,60*s)+L(fx(0),ty(46),fx(100),ty(46))+P(`M${fx(37.5)} ${ty(60)}V${ty(46)}M${fx(62.5)} ${ty(60)}V${ty(46)}`,'c')+L(fx(50),ty(64),fx(50),ty(42),'x');
 [20,80].forEach(c=>{b+=C(fx(c),ty(22),9*s)+C(fx(c),ty(22),5.5*s)+L(fx(c)-32,ty(22),fx(c)+32,ty(22),'x')+L(fx(c),ty(22)-32,fx(c),ty(22)+32,'x')});
 // gauche : arrière à gauche
 b+=P(`M${lx(60)} ${fz(0)}V${fz(70)}H${lx(46)}V${fz(12)}H${lx(0)}V${fz(0)}z`)+P(`M${lx(60)} ${fz(57.5)}H${lx(46)}M${lx(60)} ${fz(32.5)}H${lx(46)}`,'c')+L(lx(64),fz(45),lx(42),fz(45),'x');
 b+=P(`M${lx(31)} ${fz(12)}V${fz(6)}H${lx(13)}V${fz(12)}M${lx(27.5)} ${fz(6)}V${fz(0)}M${lx(16.5)} ${fz(6)}V${fz(0)}`,'c')+L(lx(22),fz(17),lx(22),fz(-4),'x');
 // cotes
 b+=dv(fz(45),fz(0),58,'45',fx(50)-48,fx(0)-2)+dv(fz(70),fz(0),32,'70',fx(20)-4,fx(0)-2);
 b+=ld(fx(50)+23,fz(45)-23,fx(50)+58,42,'Ø25 H7',62)+gt(fx(50)+60,46,'parallelisme','0,05','A')+ld(fx(6),fz(64.2),fx(-6),48,'2 × R20',56);
 b+=dh(fx(0),fx(100),582-24,'100',ty(0)+2)+dh(fx(20),fx(80),ty(60)-22,'60',ty(22)-34);
 b+=dv(ty(22),ty(0),fx(0)-30,'22',fx(20)-34,fx(0)-2);
 b+=dh(lx(60),lx(46),52,'14',fz(70)-2)+dh(lx(60),lx(0),fz(0)+34,'60',fz(0)+2)+dv(fz(12),fz(0),lx(0)+34,'12',lx(0)+2);
 b+=dat(lx(52),fz(0),'A',44)+gt(lx(0)+22,fz(0)+42,'planeite','0,03')+P(`M${lx(0)+22} ${fz(0)+53}H${lx(12)}V${fz(0)+1}`,'t')+ar(lx(12),fz(0)+1,-90);
 b+=ld(fx(80)+17,ty(22)+17,fx(100)+66,ty(0)+16,'2 × Ø11 débouchant',142)+sy('lamage',fx(100)+76,ty(0)+34,.7)+X(fx(100)+90,ty(0)+39,'Ø18','start')+sy('profondeur',fx(100)+128,ty(0)+34,.7)+X(fx(100)+140,ty(0)+39,'6','start');
 return sheet(W,H,b+cart(W,H,'Support de palier','EN AW-6082','1:2','ISO 2768-mK'))};

const planFlasque=()=>{const s=2.9,W=780,H=590,y=250,o=110,x=m=>o+m*s,r=d=>d/2*s;let b='';
 // demi-coupes haute et basse ; perçage Ø9 sur Ø96
 [-1,1].forEach(g=>{const Y=d=>y+g*r(d),d=`M${x(0)} ${Y(52)}V${Y(87)}H${x(12)}V${Y(70)}H${x(40)}V${Y(40)}H${x(15)}V${Y(52)}z`,e=`M${x(0)} ${Y(105)}V${Y(120)}H${x(12)}V${Y(105)}z`;b+=hz(d)+hz(e)+P(d)+P(e)+L(x(-4),Y(96),x(16),Y(96),'x')});
 b+=[[0,52],[15,52],[40,40]].map(([m,d])=>L(x(m),y-r(d),x(m),y+r(d))).join('')+L(x(-6),y,x(46),y,'x');
 // vue de gauche (à droite)
 const cx=520;b+=C(cx,y,r(120))+C(cx,y,r(52))+C(cx,y,r(40))+C(cx,y,r(70),'c')+C(cx,y,r(96),'x');
 for(let i=0;i<6;i++){const a=Math.PI/2+i*Math.PI/3,X0=cx+r(96)*Math.cos(a),Y0=y-r(96)*Math.sin(a);b+=C(X0,Y0,r(9))+L(X0-Math.cos(a)*20,Y0+Math.sin(a)*20,X0+Math.cos(a)*20,Y0-Math.sin(a)*20,'x')}
 b+=L(cx-r(120)-10,y,cx+r(120)+10,y,'x')+L(cx,y-r(120)-16,cx,y+r(120)+16,'x')+L(cx,y-r(120)-30,cx,y-r(120)-10,'g')+L(cx,y+r(120)+10,cx,y+r(120)+30,'g')+L(cx,y-r(120)-28,cx-22,y-r(120)-28,'t')+ar(cx-24,y-r(120)-28,180)+L(cx,y+r(120)+28,cx-22,y+r(120)+28,'t')+ar(cx-24,y+r(120)+28,180)+X(cx+12,y-r(120)-20,'C','middle',0,'b')+X(cx+12,y+r(120)+32,'C','middle',0,'b')+X(x(20),36,'C-C','middle',0,'b');
 b+=dh(x(0),x(12),y+r(120)+24,'12',y+r(120)+2)+dh(x(0),x(40),y+r(120)+50,'40',y+r(120)+2,y+r(70)+2);
 b+=dh(x(0),x(15),y-6,'15',y-r(52)+4);
 b+=dv(y-r(120),y+r(120),34,'Ø120',x(0)-2)+dv(y-r(52),y+r(52),x(0)-26,'Ø52 H7',x(0)-2)+dv(y-r(40),y+r(40),x(40)+28,'Ø40',x(40)+2)+dv(y-r(70),y+r(70),x(40)+62,'Ø70 h7',x(40)+2);
 b+=dat(x(40)+100,y+r(70)+14,'B',12)+P(`M${x(40)+62} ${y+r(70)}V${y+r(70)+14}H${x(40)+112}`,'t');
 b+=P(`M${x(12)} ${y-r(112)}H${x(12)+26}`,'t')+`<g transform="translate(${x(12)} ${y-r(112)}) rotate(-90)"><path class="a" d="M-6 0h12l-6 9z"/></g>`+R(x(12)+26,y-r(112)-10,20,20,'s w')+X(x(12)+36,y-r(112)+5,'A','middle',0,'b');
 b+=L(652,168,690,82,'t')+ar(652,168,Math.atan2(86,-38)*180/Math.PI)+gt(638,60,'localisation','Ø0,2','A','B')+X(676,53,'6 × Ø9 équirépartis sur Ø96','middle');
 b+=gt(150,y+r(120)+66,'coaxialite','Ø0,03','B')+X(272,y+r(120)+82,'sur Ø52 H7','start');
 b+=X(420,500,'Ø52 H7 : 0 / +30 µm','start')+X(590,500,'Ø70 h7 : 0 / −30 µm','start');
 return sheet(W,H,b+cart(W,H,'Flasque porte-roulement','EN-GJS-400-15','1:1,5','ISO 2768-mK'))};

const planEnsemble=()=>{const s=4.6,W=780,H=684,y=235,o=215,x=m=>o+m*s,r=d=>d/2*s;let b='';
 // hachures galet, support, roulements ; demi-vues symétriques
 [-1,1].forEach(g=>{const Y=d=>y+g*r(d);
  const ga=`M${x(20)} ${Y(47)}V${Y(86)}H${x(62)}V${Y(47)}H${x(48)}V${Y(40)}H${x(34)}V${Y(47)}z`;b+=hz(ga)+P(ga);
  const su=`M${x(0)} ${Y(16)}V${Y(70)}H${x(14)}V${Y(16)}z`;b+=hz(su,'g')+P(su);
  [20,48].forEach(m=>{const e=`M${x(m)} ${Y(47)}H${x(m+14)}V${Y(38.5)}H${x(m)}z`,i=`M${x(m)} ${Y(28.5)}H${x(m+14)}V${Y(20)}H${x(m)}z`;b+=hz(e,'f')+hz(i,'f')+P(e)+P(i)+`<circle class="v w" cx="${x(m+7)}" cy="${Y(33.5)}" r="${4*s}"/>`+L(x(m),Y(38.5),x(m),Y(28.5))+L(x(m+14),Y(38.5),x(m+14),Y(28.5))});
  const an=`M${x(62.2)} ${Y(19)}V${Y(26)}H${x(63.4)}V${Y(19)}z`;b+=`<path class="v k" d="${an}"/>`;
  const ro=`M${x(-3)} ${Y(17)}V${Y(30)}H${x(0)}V${Y(17)}z`;b+=hz(ro)+P(ro);
 });
 // axe plein, écrou
 b+=`<path class="v w" d="M${x(-22)} ${y-r(14)}L${x(-21)} ${y-r(16)}H${x(14)}V${y-r(28)}H${x(20)}V${y-r(20)}H${x(67)}L${x(68)} ${y-r(18)}V${y+r(18)}L${x(67)} ${y+r(20)}H${x(20)}V${y+r(28)}H${x(14)}V${y+r(16)}H${x(-21)}L${x(-22)} ${y+r(14)}z"/>`;
 b+=L(x(14),y-r(16),x(14),y+r(16))+L(x(20),y-r(20),x(20),y+r(20))+L(x(67),y-r(20),x(67),y+r(20))+L(x(62.2),y-r(20),x(62.2),y+r(20))+L(x(63.4),y-r(20),x(63.4),y+r(20))+L(x(-22),y-r(13.5),x(-4),y-r(13.5),'t')+L(x(-22),y+r(13.5),x(-4),y+r(13.5),'t');
 b+=`<path class="v w" d="M${x(-16)} ${y-r(26)}H${x(-3)}V${y+r(26)}H${x(-16)}z"/>`+L(x(-16),y-r(13),x(-3),y-r(13))+L(x(-16),y+r(13),x(-3),y+r(13));
 b+=L(x(-27),y,x(73),y,'x');
 // repères
 const bu=(n,px,py,X0,Y0)=>L(px,py,X0,Y0,'t')+`<circle class="k" cx="${px}" cy="${py}" r="2.6"/>`+`<circle class="s w" cx="${X0}" cy="${Y0}" r="14"/>`+X(X0,Y0+5,n,'middle',0,'b');
 b+=bu(1,x(7),y-r(60),x(4),36)+bu(2,x(40),y+20,x(82),y+30)+bu(3,x(41),y-r(64),x(80),y-150)+bu(4,x(58),y-r(43),x(86),y-90)+bu(5,x(62.8),y-r(24),x(90),y-38)+bu(6,x(-10),y+r(18),x(-30),y+118)+bu(7,x(-1.5),y+r(28),x(-20),y+160);
 b+=X(x(24),y+r(86)+26,'4 : Ø47 N7 dans 3, Ø20 sur axe Ø20 g6','start');
 const rows=[['Rep','Nb','Désignation','Matière'],[7,1,'Rondelle plate M16','Acier'],[6,1,'Écrou H M16','Acier, classe 8'],[5,1,'Anneau élastique pour arbre Ø20','C60'],[4,2,'Roulement à billes 6204 (20 × 47 × 14)',''],[3,1,'Galet Ø86','EN AW-2017'],[2,1,'Axe','C45'],[1,1,'Support','S235']],ws=[44,36,330,150];
 rows.forEach((q,i)=>{let p=110;const Y=i?618-(8-i)*17:618-8*17;q.forEach((t,j)=>{b+=R(p,Y,ws[j],17,'s')+X(p+6,Y+13,t,'start',0,i?'p':'b p');p+=ws[j]})});
 return sheet(W,H,b+cart(W,H,'Galet tendeur (coupe)','Voir nomenclature','1:1','Ensemble'))};

const planSoude=()=>{const s=3,W=780,H=520;let b='';const fx=m=>100+m*s,fz=m=>300-m*s,lx=m=>520+m*s*.95;
 b+=R(fx(0),fz(10),120*s,10*s)+R(fx(30),fz(70),10*s,60*s)+R(fx(80),fz(70),10*s,60*s);
 b+=[[30,-1],[40,1],[80,-1],[90,1]].map(([m,g])=>`<path class="k" d="M${fx(m)} ${fz(10)}h${g*17}L${fx(m)} ${fz(10)-17}z"/>`).join('');
 b+=[30,80].map(m=>P(`M${fx(m)} ${fz(53)}h${10*s}M${fx(m)} ${fz(37)}h${10*s}`,'c')+L(fx(m)-10,fz(45),fx(m)+10*s+10,fz(45),'x')).join('')+L(fx(60),fz(78),fx(60),fz(-5),'x');
 const l=m=>540+m*2.6,z=m=>300-m*3;
 // vue de gauche : même échelle verticale et horizontale (3 px/mm)
 const q=m=>520+m*3;b=b+R(q(0),z(10),80*3,30)+P(`M${q(15)} ${z(10)}V${z(45)}A75 75 0 0 1 ${q(65)} ${z(45)}V${z(10)}`)+C(q(40),z(45),24)+L(q(40)-36,z(45),q(40)+36,z(45),'x')+L(q(40),z(75),q(40),z(-5),'x');
 b+=L(q(15),z(10)-17,q(65),z(10)-17,'t');for(let i=0;i<24;i++)b+=P(`M${q(16+i*2)} ${z(10)}q4-8 0-17`,'t');
 b+=dh(fx(0),fx(120),fz(0)+58,'120',fz(0)+2)+dh(fx(40),fx(80),fz(0)-240,'40',fz(70)-2)+dh(fx(30),fx(40),fz(0)-266,'10',fz(70)-2)+dv(fz(45),fz(0),fx(0)-34,'45',fx(30)-12,fx(0)-2)+dv(fz(10),fz(0),fx(120)+26,'10',fx(120)+2);
 b+=dh(q(0),q(80),z(0)+58,'80',z(0)+2)+dh(q(15),q(65),z(0)+30,'50',z(10)+2)+ld(q(40)+17,z(45)-17,q(55),62,'2 × Ø16 H8',78)+ld(q(40)-53,z(45)-53,q(8),62,'R25',36);
 // symbole de soudure ISO 2553 : double cordon d'angle
 const wx=fx(90)+4,wy=fz(10)-10,u=fx(90)+62,v=fz(10)-86;b+=L(wx,wy,u,v,'t')+ar(wx,wy,Math.atan2(wy-v,wx-u)*180/Math.PI)+L(u,v,u+104,v,'s')+P(`M${u+48} ${v}v-18l18 18zM${u+48} ${v}v18l18-18z`,'s')+X(u+36,v-5,'a4','middle')+X(u+36,v+16,'a4','middle');
 b+=X(100,400,'Ébavurer. Contrôle visuel à 100 % des cordons. Procédé 135.','start')+X(100,424,'Perçage Ø16 H8 réalisé après soudage.','start');
 return sheet(W,H,b+cart(W,H,'Chape mécano-soudée','S235JR','1:1,5','ISO 13920-B'))};

// questions : même format que la banque
window.BANK.plan={nom:'Lecture de plans',ex:'meca',plans:[
['Arbre de sortie','arbre',planArbre,[
["Quelle est la longueur de la partie filetée, gorge comprise ?",["24 mm","22 mm","30 mm","34 mm"],"Elle n'est pas cotée, il faut la déduire : 140 − (20 + 8 + 40 + 18 + 30) = 24 mm. Laisser un maillon non coté évite une double tolérance."],
["Entre quelles cotes doivent se trouver les portées Ø25 k6 ?",["25,002 et 25,015 mm","24,985 et 24,998 mm","25,000 et 25,021 mm","25,02 et 25,15 mm"],"Le tableau donne +15 et +2 µm, donc 25 + 0,002 et 25 + 0,015. Attention : 15 µm, c'est 0,015 mm, pas 0,15."],
["Quelle est la profondeur de la rainure de clavette ?",["4 mm","8 mm","26 mm","2 mm"],"La section C-C cote 26 mm du fond de rainure au côté opposé. Profondeur = 30 − 26 = 4 mm. Le 8 est la largeur."],
["Que montre la section C-C ?",["La forme de la rainure de clavette dans la portée Ø30","L'intérieur du filetage","La gorge de dégagement","Un trou qui traverse tout l'arbre"],"Le plan de coupe C-C passe dans la portée Ø30, au milieu de la rainure. Les hachures montrent la matière coupée."],
["Que demande le cadre placé sous Ø30 h6 ?",["Un battement circulaire de 0,02 mm maximum par rapport à l'axe commun A-B","Une localisation de 0,02 mm par rapport à A","Un parallélisme de 0,02 mm entre A et B","Une rugosité de 0,02 µm sur les portées A et B"],"Une flèche simple = battement circulaire. A-B est l'axe commun des deux portées de roulement : on tourne l'arbre dessus et le comparateur ne doit pas varier de plus de 0,02 mm."],
["Quel est le rôle de l'épaulement Ø38 ?",["Servir d'arrêt axial au roulement et à la pièce montée sur Ø30","Transmettre le couple","Recevoir un joint à lèvre","Alléger l'arbre"],"D'un côté il arrête le roulement monté sur Ø25, de l'autre la pièce montée sur Ø30. Le couple passe par la clavette."],
["À quoi sert la gorge 3 × Ø13 ?",["À dégager l'outil en fin de filetage","À loger un anneau élastique","À graisser le roulement","À recevoir la clavette"],"L'outil a besoin d'un espace pour sortir. Sans gorge, l'écrou ne pourrait pas venir plaquer contre l'épaulement."],
["Pourquoi les portées de roulement ont-elles un Ra de 0,8 ?",["Parce que l'ajustement serait dégradé par une surface rugueuse","Parce que l'acier 42CrMo4 l'impose","Pour réduire le poids","Pour mieux accrocher la peinture"],"Au montage, les crêtes d'une surface rugueuse s'écrasent et le serrage se perd. Le reste de l'arbre est à Ra 3,2."],
["Quelle tolérance s'applique à la longueur de 40 mm ?",["Celle de la norme générale ISO 2768-m","Aucune, elle est donc exacte","Celle de k6","0,02 mm"],"Une cote sans tolérance suit la tolérance générale du cartouche, ici la classe moyenne (± 0,3 mm entre 30 et 120 mm)."],
["Dans quelle barre ronde peut-on tourner cet arbre avec le moins de perte ?",["Ø40","Ø30","Ø36","Ø60"],"Le plus grand diamètre est 38 mm : il faut un brut un peu supérieur. Ø60 marche aussi, mais on enlève beaucoup plus de matière."]]],
['Support de palier','support',planSupport,[
["Comment s'appelle la vue placée à droite de la vue principale ?",["La vue de gauche","La vue de droite","La vue arrière","Une coupe"],"Méthode européenne : on dessine à droite ce qu'on voit depuis la gauche. Le symbole du cône tronqué dans le cartouche confirme la méthode."],
["Que représentent les traits interrompus en bas de la vue de face ?",["Les deux perçages lamés, cachés","Deux rainures visibles","Des axes de symétrie","Un filetage"],"Les perçages sont vus par la tranche, derrière la face avant de la semelle, donc en traits interrompus."],
["Quelle épaisseur de matière reste-t-il sous les lamages ?",["6 mm","12 mm","18 mm","4 mm"],"Semelle de 12 mm, lamage profond de 6 mm : 12 − 6 = 6 mm."],
["Quelle distance sépare l'axe de l'alésage et le dessus de la semelle ?",["33 mm","45 mm","57 mm","25 mm"],"45 mm depuis le dessous, moins 12 mm de semelle = 33 mm."],
["Quelle épaisseur de matière reste-t-il au-dessus de l'alésage Ø25 ?",["12,5 mm","25 mm","20 mm","10 mm"],"70 − 45 − 25/2 = 12,5 mm. Pense au rayon, pas au diamètre."],
["Quelles vis sont prévues pour fixer ce support ?",["Des vis M10 à tête cylindrique","Des vis M12 à tête hexagonale","Des vis M8 à tête fraisée","Des vis M16"],"Trou de passage Ø11 = vis M10. La tête cylindrique à six pans creux d'une M10 fait Ø16 : elle se loge dans le lamage Ø18."],
["Que demande la tolérance de planéité 0,03 sur la surface A ?",["Que toute la surface tienne entre deux plans distants de 0,03 mm","Qu'elle soit parallèle à l'alésage à 0,03 mm près","Que son Ra soit de 0,03 µm","Que la semelle fasse 12 ± 0,03 mm"],"La planéité est une tolérance de forme : aucune référence. Elle est utile ici car A est la surface d'appui et la référence du reste."],
["À quoi se rapporte le cadre de parallélisme 0,05 A ?",["À l'axe de l'alésage Ø25, par rapport à la surface A","À la surface A, par rapport à la face avant","Aux deux perçages, l'un par rapport à l'autre","Au dessus de la semelle"],"Le cadre est accroché à la cote Ø25 H7 : il concerne donc l'axe de l'alésage. La lettre A est la référence."],
["Quelle distance sépare l'axe des perçages et la face avant du montant ?",["24 mm","22 mm","38 mm","46 mm"],"Profondeur totale 60, montant 14, perçages à 22 du bord avant : 60 − 14 − 22 = 24 mm. Il faut vérifier qu'une clé passe."],
["Une pièce est mesurée : alésage à 25,024 mm. L'IT7 vaut 21 µm. Que décides-tu ?",["Elle est refusée : l'alésage est trop grand","Elle est acceptée","Elle est refusée : l'alésage est trop petit","Elle est acceptée si la planéité est bonne"],"Ø25 H7 va de 25,000 à 25,021. À 25,024 il est trop grand, et on ne peut pas remettre de matière. Trop petit, il aurait pu être repris."]]],
['Flasque porte-roulement','flasque',planFlasque,[
["Que montre le dessin repéré C-C, à gauche du plan ?",["Une coupe par le plan vertical C-C","Une vue extérieure simple","Une section sortie","Une vue en perspective"],"Les hachures et le repère C-C indiquent une coupe. Le trait de coupe est placé sur l'autre vue, avec les flèches qui donnent le sens du regard."],
["Quel angle sépare deux perçages Ø9 voisins ?",["60°","45°","72°","30°"],"Six perçages équirépartis : 360/6 = 60°."],
["De combien le moyeu Ø70 dépasse-t-il de la collerette ?",["28 mm","40 mm","25 mm","12 mm"],"Longueur totale 40, collerette 12 : 40 − 12 = 28 mm."],
["Quelle est l'épaisseur de la paroi autour du logement de roulement, dans le moyeu ?",["9 mm","18 mm","15 mm","6 mm"],"(70 − 52)/2 = 9 mm. L'oubli de la division par 2 est le piège classique sur les diamètres."],
["Quel roulement peut se loger dans l'alésage Ø52 sur toute la profondeur ?",["Un 6205 (25 × 52 × 15)","Un 6204 (20 × 47 × 14)","Un 6305 (25 × 62 × 17)","Un 6206 (30 × 62 × 16)"],"Il faut un diamètre extérieur de 52 et une largeur proche de 15. Les dimensions se lisent d × D × B."],
["Quelle est la hauteur radiale de l'épaulement qui arrête le roulement ?",["6 mm","12 mm","25 mm","9 mm"],"(52 − 40)/2 = 6 mm. Il doit toucher la bague extérieure sans gêner la bague intérieure."],
["À quoi sert le diamètre Ø70 h7 ?",["À centrer le flasque dans le bâti","À passer les vis","À guider l'arbre","À recevoir un joint d'arbre"],"C'est un diamètre tolérancé, choisi comme référence B : il centre le flasque. Les vis ne font que serrer."],
["De combien l'axe d'un perçage peut-il s'écarter de sa position théorique ?",["0,1 mm","0,2 mm","0,4 mm","0,03 mm"],"La zone est un cylindre de Ø0,2 centré sur la position théorique : écart maximal = rayon = 0,1 mm."],
["Que demande la coaxialité Ø0,03 B sur Ø52 H7 ?",["Que l'axe du logement reste dans un cylindre de Ø0,03 centré sur l'axe du Ø70","Que Ø52 soit tenu à ± 0,03 mm","Que le logement soit circulaire à 0,03 mm près","Que les deux diamètres aient la même longueur"],"Elle garantit que l'arbre porté par le roulement sera bien aligné avec le bâti, qui centre le Ø70."],
["Quelle épaisseur de matière reste-t-il entre un perçage Ø9 et le bord extérieur ?",["7,5 mm","12 mm","16,5 mm","3 mm"],"(120 − 96)/2 = 12 mm de l'axe au bord, moins le rayon 4,5 = 7,5 mm."]]],
['Galet tendeur','ensemble',planEnsemble,[
["Combien de roulements ce mécanisme contient-il ?",["2","1","4","7"],"La nomenclature donne la quantité dans la colonne Nb : 2 roulements 6204. Le 4 est le repère, pas la quantité."],
["Quelles pièces tournent quand la courroie entraîne le galet ?",["Le galet 3 et les bagues extérieures des roulements 4","L'axe 2 et le galet 3","L'axe 2 et les bagues intérieures","Toutes les pièces sauf le support"],"L'axe est bloqué sur le support par l'écrou 6. Le galet tourne autour, avec les bagues extérieures."],
["Pourquoi les bagues extérieures sont-elles montées serrées (N7) ?",["Parce qu'elles tournent par rapport à la direction de la charge","Parce qu'elles sont plus grandes","Parce que l'aluminium l'impose","Pour bloquer l'axe"],"La tension de courroie garde une direction fixe et c'est la bague extérieure qui tourne : c'est donc elle qu'on serre. Sur un arbre tournant, ce serait la bague intérieure."],
["Quelle pièce empêche le galet de partir vers la droite ?",["L'anneau élastique 5","L'écrou 6","La rondelle 7","Le support 1"],"L'effort passe par l'épaulement intérieur du galet, le roulement de droite, puis l'anneau élastique 5 logé dans une gorge de l'axe."],
["Que serre l'écrou 6 ?",["Le support 1, entre l'épaulement de l'axe et la rondelle 7","Les bagues intérieures des roulements","Le galet 3 contre le support","Les roulements contre l'anneau élastique"],"Suis le chemin de l'effort : écrou, rondelle, support, épaulement de l'axe. Les roulements ne sont pas dans la boucle, donc pas écrasés."],
["Pour changer les roulements, quelle pièce démonter en premier, côté droit ?",["L'anneau élastique 5","L'écrou 6","Le support 1","L'axe 2"],"On ôte l'anneau, puis galet et roulements coulissent ensemble vers la droite, car le montage sur l'axe est glissant (g6)."],
["Pourquoi l'axe 2 n'est-il pas hachuré ?",["Un axe plein ne se coupe pas dans le sens de la longueur","Il est en plastique","Il est devant le plan de coupe","C'est un oubli du dessinateur"],"Convention de dessin : arbres pleins, vis, écrous, billes et clavettes restent entiers dans une coupe longitudinale."],
["Quelle liaison ce mécanisme réalise-t-il entre le galet et le support ?",["Une pivot","Une pivot glissant","Une rotule","Un encastrement"],"Il reste une seule rotation : la translation est bloquée à gauche par l'épaulement de l'axe et à droite par l'anneau élastique."],
["Quel est le diamètre d'alésage d'un roulement 6204 ?",["20 mm","4 mm","62 mm","47 mm"],"À partir de 04, les deux derniers chiffres × 5 donnent l'alésage : 04 × 5 = 20 mm. Un 6206 a donc un alésage de 30 mm."],
["L'épaulement intérieur du galet mesure 14 mm de large. Quelle distance minimale faut-il entre l'épaulement de l'axe et la gorge de l'anneau ?",["42 mm, plus un petit jeu","28 mm, plus un petit jeu","42 mm, moins un petit jeu","14 mm"],"Deux roulements de 14 et l'épaulement de 14 : 42 mm. Il faut un peu plus, sinon l'anneau n'entre pas dans sa gorge. C'est une chaîne de cotes."]]],
['Chape mécano-soudée','soude',planSoude,[
["Que signifie « a4 » sur le symbole de soudure ?",["Une gorge de 4 mm","Un côté de cordon de 4 mm","Quatre cordons","Une longueur de 4 mm"],"a = gorge (hauteur du triangle), z = côté du cordon. Pour un cordon à 45°, z = a × √2 ≈ 5,7 mm."],
["Que signifient les deux triangles, de part et d'autre de la ligne ?",["Un cordon d'angle de chaque côté de la tôle","Deux passes sur le même cordon","Une soudure par points","Un chanfrein double"],"Le triangle est le symbole du cordon d'angle. Répété des deux côtés de la ligne, il demande un cordon de chaque côté de l'assemblage."],
["Que signifierait un petit cercle ajouté au coude de la ligne de repère ?",["Soudure sur tout le pourtour","Soudure faite sur chantier","Soudure à meuler","Contrôle par ressuage"],"Le cercle = périphérique. Un petit drapeau au même endroit indiquerait une soudure sur chantier."],
["Quelle est la hauteur totale de la chape ?",["70 mm","45 mm","80 mm","60 mm"],"L'arrondi R25 est centré sur l'axe du trou, à 45 mm du dessous : 45 + 25 = 70 mm."],
["Quelle est la largeur hors tout des deux oreilles ?",["60 mm","40 mm","50 mm","120 mm"],"40 mm entre les oreilles, plus deux épaisseurs de 10 = 60 mm."],
["Pourquoi perce-t-on le Ø16 H8 après le soudage ?",["Parce que le soudage déforme les tôles et désalignerait les trous","Parce que l'acier est plus dur après soudage","Pour économiser un forage","Parce que H8 est interdit avant soudage"],"La chaleur crée du retrait et des déformations angulaires. On usine donc les surfaces précises après soudage."],
["Combien de cordons de 50 mm y a-t-il en tout ?",["4","2","8","1"],"Deux oreilles, avec un cordon de chaque côté : 2 × 2 = 4 cordons, chacun long de 50 mm."],
["Quelle distance sépare le dessus de la semelle et l'axe des trous ?",["35 mm","45 mm","25 mm","55 mm"],"45 mm depuis le dessous, moins 10 mm de semelle = 35 mm."],
["Que veut dire S235JR ?",["Un acier de construction soudable, de limite d'élasticité 235 MPa","Un acier inoxydable à 23,5 % de chrome","Un acier trempé à 235 HV","Un aluminium de fonderie"],"JR précise l'énergie de choc garantie à 20 °C. Son faible taux de carbone le rend facile à souder."],
["Les trous Ø16 H8 reçoivent un axe Ø16 f7. Quel type de montage est-ce ?",["Un montage avec jeu","Un montage serré","Un montage incertain","Un montage soudé"],"H commence à zéro vers le haut, f est au-dessous de zéro : toujours du jeu. C'est un choix courant pour une articulation."]]]
]};
const box=(d,w=150)=>`<svg class="dwg sm" viewBox="0 0 ${w} 90" role="img" aria-label="Symbole">${d}</svg>`,one=n=>()=>box(R(47,17,56,56,'s')+sy(n,75,45,2.1)),
raf=k=>()=>box(P('M52 44L64 66L92 16h30'+(k===1?'M52 44h24':''),'s')+(k===2?C(64,48,8,'s'):''));
const ax='M10 45H140';
window.BANK.sym={nom:'Symboles et conventions',ex:'meca',q:[
["Quelle tolérance ce symbole désigne-t-il ?",["La planéité","Le parallélisme","L'inclinaison","Un profil de surface"],"Un parallélogramme = un plan vu en perspective. Tolérance de forme, donc sans référence.",one('planeite')],
["Quelle tolérance ce symbole désigne-t-il ?",["La cylindricité","La circularité","La coaxialité","Le battement total"],"Un cercle entre deux génératrices. Elle contrôle tout le cylindre, alors que la circularité contrôle une seule section à la fois.",one('cylindricite')],
["Quelle tolérance ce symbole désigne-t-il ?",["La perpendicularité","La symétrie","La rectitude","La localisation"],"Tolérance d'orientation : il faut toujours une référence.",one('perpendicularite')],
["Quelle tolérance ce symbole désigne-t-il ?",["Le parallélisme","L'inclinaison","Le battement total","La planéité"],"Deux traits obliques parallèles. Référence obligatoire.",one('parallelisme')],
["Quelle tolérance ce symbole désigne-t-il ?",["La coaxialité (ou concentricité)","La localisation","La circularité","La cylindricité"],"Deux cercles de même centre. À ne pas confondre avec la localisation, qui a un cercle et une croix.",one('coaxialite')],
["Quelle tolérance ce symbole désigne-t-il ?",["La symétrie","Le parallélisme","La rectitude","Un profil de ligne"],"Trois traits, celui du milieu plus long. Très utilisée pour centrer une rainure de clavette.",one('symetrie')],
["Quelle tolérance ce symbole désigne-t-il ?",["Le battement circulaire","Le battement total","L'inclinaison","La rectitude"],"Une flèche : on mesure section par section. Deux flèches : battement total, sur toute la surface.",one('battement')],
["Quelle tolérance ce symbole désigne-t-il ?",["Le battement total","Le battement circulaire","Le parallélisme","Un profil de surface"],"Deux flèches : le comparateur se déplace le long de la pièce pendant qu'elle tourne.",one('battementtotal')],
["Quelle tolérance ce symbole désigne-t-il ?",["Un profil de surface quelconque","Un profil de ligne quelconque","La circularité","La planéité"],"Le demi-cercle fermé désigne une surface, le demi-cercle ouvert une ligne.",one('surface')],
["Que signifie ce symbole placé devant un diamètre ?",["Un lamage","Une fraisure","Une profondeur","Un taraudage"],"Un lamage loge une tête de vis cylindrique. La fraisure, en V, loge une tête conique.",one('lamage')],
["Que signifie ce symbole placé devant une cote ?",["Une profondeur","Une référence","Un lamage","Un usinage interdit"],"La flèche descend depuis la surface. Exemple : Ø10 suivi de ce symbole et de 20 = trou borgne de 20 mm.",one('profondeur')],
["Que demande ce symbole d'état de surface ?",["Une surface obtenue par enlèvement de matière","Une surface laissée brute","Une surface peinte","N'importe quel procédé"],"La barre qui ferme le triangle impose un enlèvement de matière (tournage, fraisage, rectification).",raf(1)],
["Que demande ce symbole d'état de surface ?",["Une surface laissée sans enlèvement de matière","Une surface rectifiée","Une surface polie","Une surface à contrôler à 100 %"],"Le rond interdit l'enlèvement de matière : la surface reste brute de fonderie ou de laminage.",raf(2)],
["Que signifie ce symbole dans un cartouche ?",["Projection européenne (premier dièdre)","Projection américaine (troisième dièdre)","Pièce conique","Échelle non respectée"],"Le cône est à gauche et sa vue de gauche, avec les deux cercles, est à droite. En méthode américaine, les cercles sont à gauche.",()=>box(eu(80,45,1.05))],
["Que représentent les deux diagonales en trait fin ?",["Une surface plane (méplat) sur l'arbre","Un trou débouchant","Une zone à ne pas usiner","Une soudure"],"Les diagonales fines signalent une face plane usinée sur une pièce ronde, par exemple pour y mettre une clé.",()=>box(R(15,22,70,46)+R(85,30,48,30)+P('M85 30L133 60M85 60L133 30','t')+L(8,45,142,45,'x'))],
["Que représente ce dessin ?",["Une tige filetée","Un trou taraudé","Un arbre à deux étages","Un arbre cannelé"],"Vis : trait fort à l'extérieur (sommet du filet), trait fin à l'intérieur (fond du filet).",()=>box(P('M20 25H120L130 32V58L120 65H20z')+L(120,25,120,65)+P('M20 32H130M20 58H130','t')+L(10,45,140,45,'x'))],
["En coupe, que représente ce dessin ?",["Un trou taraudé débouchant","Une tige filetée","Un alésage lisse avec un joint","Un perçage lamé"],"Trou taraudé : trait fort à l'intérieur (perçage), trait fin à l'extérieur, et les hachures vont jusqu'au trait fort.",()=>`<svg class="dwg sm" viewBox="0 0 150 90" role="img" aria-label="Coupe"><path fill="url(#hs)" d="M20 8h110v22H20zM20 60h110v22H20z"/>${P('M20 8h110v74H20zM20 30h110M20 60h110')+P('M20 24h110M20 66h110','t')+L(10,45,140,45,'x')}</svg>`],
["Que signifie la lettre A encadrée, reliée à un triangle noir ?",["Une référence pour les tolérances géométriques","Un plan de coupe","Un repère de nomenclature","Une classe de soudure"],"C'est la surface ou l'axe à partir duquel on mesure. Placée dans l'alignement d'une cote de diamètre, elle désigne l'axe.",()=>box(L(15,28,135,28)+dat(75,28,'A',18))]
]};
window.FIGS={cart,sheet};
}
