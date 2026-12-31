// Exercices tirés au hasard : calculs et vues. Chaque appel renvoie {q,o:[bonne, 3 fausses],e,k}
{
const rnd=a=>a[Math.random()*a.length|0],nf=(x,d)=>x.toLocaleString('fr-FR',{maximumFractionDigits:d}),
f=x=>{const a=Math.abs(x);return nf(x,a>=100?0:a>=10?1:a>=1?2:3)};
const mk=(q,v,w,u,e)=>{const o=[f(v)+' '+u];for(const x of[...w,v*1.5,v*.75,v*2.5,v*.3]){const t=f(x)+' '+u;if(o.length<4&&!o.includes(t)&&x>0)o.push(t)}return{q,o,e,k:'calculs'}};
const sg=n=>n<0?'−'+-n:n;const π=Math.PI,E=210000;
const G=[
()=>{const S=rnd([80,120,150,200,250]),F=rnd([6,12,15,24,30]),v=F*1e3/S;return mk(`Une barre de section ${S} mm² est tirée par ${F} kN. Quelle est la contrainte ?`,v,[v/10,v*10,S/F],'MPa',`σ = F/S = ${F} 000 / ${S} = ${f(v)} MPa.`)},
()=>{const L=rnd([500,800,1200,2000]),S=rnd([100,200,300]),F=rnd([10,20,30]),v=F*1e3*L/(E*S);return mk(`Un tirant en acier (E = 210 GPa) de ${nf(L)} mm et de section ${S} mm² reçoit ${F} kN. De combien s'allonge-t-il ?`,v,[v*10,v/10,v*3],'mm',`ΔL = F·L/(E·S) = ${F} 000 × ${nf(L)} / (210 000 × ${S}) = ${f(v)} mm.`)},
()=>{const F=rnd([5,10,20,30]),R=rnd([235,355]),s=rnd([2,3]),v=Math.sqrt(4*F*1e3*s/(π*R));return mk(`Quel diamètre minimal pour une tige en S${R} tirée par ${F} kN, avec un coefficient de sécurité de ${s} ?`,v,[v/2,Math.sqrt(4*F*1e3/(π*R)),v*v/4],'mm',`Contrainte admissible = ${R}/${s} = ${f(R/s)} MPa. Section mini = ${F} 000 / ${f(R/s)} = ${f(F*1e3*s/R)} mm². d = √(4S/π) = ${f(v)} mm.`)},
()=>{const F=rnd([1,2,3,4]),L=rnd([400,600,1000]),b=rnd([20,30]),h=rnd([40,50,60]),M=F*1e3*L/4,W=b*h*h/6,v=M/W;return mk(`Poutre sur deux appuis, portée ${nf(L)} mm, ${F} kN au milieu, section ${b} × ${h} mm (hauteur ${h}). Quelle est la contrainte maximale de flexion ?`,v,[v/2,v*4,v*h/b],'MPa',`M = F·L/4 = ${nf(M)} N·mm. W = b·h²/6 = ${nf(W,0)} mm³. σ = M/W = ${f(v)} MPa.`)},
()=>{const F=rnd([200,300,500]),L=rnd([200,300,400]),b=rnd([20,30]),h=rnd([10,15,20]),I=b*h**3/12,v=F*L**3/(3*E*I);return mk(`Console en acier de ${L} mm, ${F} N au bout, section ${b} × ${h} mm (hauteur ${h}). Quelle est la flèche en bout ?`,v,[v/16,v*3/8,v*h*h/b/b],'mm',`I = b·h³/12 = ${nf(I,0)} mm⁴. f = F·L³/(3·E·I) = ${f(v)} mm.`)},
()=>{const d=rnd([16,20,25,30,40]),C=rnd([50,100,150,300]),v=16*C*1e3/(π*d**3);return mk(`Arbre plein de ${d} mm, couple de ${C} N·m. Quelle est la contrainte de cisaillement maximale ?`,v,[v*2,v/2,v*4],'MPa',`τ = 16·C/(π·d³) = 16 × ${C} 000 / (π × ${nf(d**3)}) = ${f(v)} MPa.`)},
()=>{const s=rnd([60,80,100,120,150]),t=rnd([20,30,40,60]),v=Math.sqrt(s*s+3*t*t);return mk(`En un point, σ = ${s} MPa et τ = ${t} MPa. Quelle est la contrainte de von Mises ?`,v,[Math.hypot(s,t),s+t,s+Math.sqrt(3)*t],'MPa',`√(σ² + 3τ²) = √(${nf(s*s)} + ${nf(3*t*t)}) = ${f(v)} MPa.`)},
()=>{const d=rnd([10,15,20]),L=rnd([500,800,1000]),I=π*d**4/64,v=π*π*E*I/L/L/1e3;return mk(`Bielle en acier de ${d} mm de diamètre et de ${nf(L)} mm, articulée aux deux bouts. Quelle est sa charge critique de flambement ?`,v,[v*4,v/4,v*2],'kN',`I = π·d⁴/64 = ${nf(I,0)} mm⁴. F = π²·E·I/L² = ${f(v)} kN.`)},
()=>{const D=rnd([['20 H7/g6',21,0,-7,-20],['20 H7/f7',21,0,-20,-41],['40 H7/g6',25,0,-9,-25],['40 H7/h6',25,0,0,-16],['10 H7/g6',15,0,-5,-14]]),v=D[1]-D[4];return mk(`Ajustement Ø${D[0]} : alésage 0 / +${D[1]} µm, arbre ${sg(D[3])} / ${sg(D[4])} µm. Quel est le jeu maximal ?`,v,[D[2]-D[3]||v/2,D[1],-D[4],D[1]-D[3]],'µm',`Jeu maxi = alésage maxi − arbre mini = ${D[1]} − (${sg(D[4])}) = ${v} µm.`)},
()=>{const D=rnd([['20 H7/p6',21,35,22],['40 H7/p6',25,42,26],['20 H7/s6',21,48,35],['40 H7/s6',25,59,43]]),v=D[2];return mk(`Ajustement Ø${D[0]} : alésage 0 / +${D[1]} µm, arbre +${D[2]} / +${D[3]} µm. Quel est le serrage maximal ?`,v,[D[3]-D[1],D[2]-D[1],D[2]+D[1]],'µm',`Serrage maxi = arbre maxi − alésage mini = ${D[2]} − 0 = ${v} µm.`)},
()=>{const A=rnd([60,80,100]),B=rnd([25,30,40]),j=rnd([.5,.8,1]),a=rnd([.1,.2]),b=rnd([.05,.1]),v=j+a+2*b;return mk(`J = A − B − C avec A = ${A} ± ${nf(a,2)} ; B = ${B} ± ${nf(b,2)} ; C = ${nf(A-B-j,1)} ± ${nf(b,2)}. Quel est le jeu maximal ?`,v,[j,j+a,j+a-b*2,j+a+b],'mm',`J nominal = ${nf(j,1)}. Au pire des cas, les tolérances s'ajoutent : ${nf(a,2)} + ${nf(b,2)} + ${nf(b,2)}. J maxi = ${f(v)} mm.`)},
()=>{const a=rnd([17,18,20,25]),b=rnd([51,60,72,80]),n=rnd([1000,1450,1500,3000]),v=n*a/b;return mk(`Un pignon de ${a} dents à ${nf(n)} tr/min entraîne une roue de ${b} dents. À quelle vitesse tourne la roue ?`,v,[n*b/a,v/2,n*(b-a)/b],'tr/min',`N2 = N1·Z1/Z2 = ${nf(n)} × ${a}/${b} = ${f(v)} tr/min.`)},
()=>{const m=rnd([1.5,2,3,4]),a=rnd([18,20,24]),b=rnd([40,56,60]),v=m*(a+b)/2;return mk(`Deux roues droites de module ${nf(m,1)} ont ${a} et ${b} dents. Quel est l'entraxe ?`,v,[v*2,m*(b-a)/2,m*b],'mm',`a = m·(Z1 + Z2)/2 = ${nf(m,1)} × ${a+b} / 2 = ${f(v)} mm.`)},
()=>{const C=rnd([10,25,40,80]),n=rnd([750,1000,1500,3000]),v=C*2*π*n/60/1e3;return mk(`Un moteur délivre ${C} N·m à ${nf(n)} tr/min. Quelle est sa puissance ?`,v,[C*n/1e3,v/10,v*2],'kW',`ω = 2π·N/60 = ${f(2*π*n/60)} rad/s. P = C·ω = ${f(v)} kW.`)},
()=>{const P=rnd([1.5,2.2,4,7.5]),n=rnd([750,1000,1500]),v=P*1e3/(2*π*n/60);return mk(`Un moteur de ${nf(P,1)} kW tourne à ${nf(n)} tr/min. Quel couple fournit-il ?`,v,[P*1e3/n,v*2,v/10],'N·m',`C = P/ω = ${nf(P*1e3)} / ${f(2*π*n/60)} = ${f(v)} N·m.`)},
()=>{const d=rnd([6,8,10,12,16]),F=rnd([8,15,25,40]),v=.2*F*d;return mk(`Quel couple de serrage donne environ ${F} kN de précharge dans une vis M${d} (C ≈ 0,2·F·d) ?`,v,[v*10,v/10,v*2],'N·m',`C = 0,2 × ${F} 000 N × ${nf(d/1e3,3)} m = ${f(v)} N·m.`)},
()=>{const p=rnd([[24,8],[30,6],[20,5],[36,12],[28,7]]),v=(p[0]/p[1])**3;return mk(`Roulement à billes : C = ${p[0]} kN, charge équivalente P = ${p[1]} kN. Quelle est la durée L10 ?`,v,[p[0]/p[1],(p[0]/p[1])**2,p[0]*p[1]],'millions de tours',`L10 = (C/P)³ = ${f(p[0]/p[1])}³ = ${f(v)} millions de tours.`)},
()=>{const m=rnd([['acier',7.85],['aluminium',2.7],['titane',4.5]]),a=rnd([100,200]),b=rnd([50,80]),c=rnd([10,20]),v=a*b*c/1e6*m[1];return mk(`Quelle est la masse d'une plaque en ${m[0]} de ${a} × ${b} × ${c} mm (${nf(m[1],2)} kg/dm³) ?`,v,[v*10,v/10,v*2],'kg',`Volume = ${nf(a*b*c/1e6,3)} dm³. Masse = volume × ${nf(m[1],2)} = ${f(v)} kg.`)},
()=>{const m=rnd([['acier',12],['aluminium',23]]),L=rnd([300,500,1000]),T=rnd([40,60,100]),v=m[1]*1e-6*L*T;return mk(`Une barre en ${m[0]} de ${nf(L)} mm s'échauffe de ${T} °C (α = ${m[1]}·10⁻⁶ /°C). De combien s'allonge-t-elle ?`,v,[v*10,v/10,v/2],'mm',`ΔL = α·L·ΔT = ${m[1]}·10⁻⁶ × ${nf(L)} × ${T} = ${f(v)} mm.`)},
()=>{const p=rnd([.5,1,2]),D=rnd([400,600,800]),e=rnd([4,5,8]),v=p*D/2/e;return mk(`Virole mince : diamètre ${D} mm, épaisseur ${e} mm, pression ${nf(p,1)} MPa. Quelle est la contrainte circonférentielle ?`,v,[v/2,v*2,v*10],'MPa',`σ = p·D/(2e) = ${nf(p,1)} × ${D} / ${2*e} = ${f(v)} MPa.`)}
];
window.CALCS=n=>{const r=[];while(r.length<n){const g=G.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);r.push(...g.slice(0,n-r.length).map(x=>x()))}return r};
window.CALCGEN=G;

// ---- Vues : solide en cubes 4 × 3 × 3 (x vers la droite, y vers l'arrière, z vers le haut)
const N=[4,3,3];
const at=(s,x,y,z)=>x>=0&&y>=0&&z>=0&&x<4&&y<3&&z<3&&s[x+4*(y+3*z)];
// pièce lisible : faces tournées vers l'observateur bien visibles, et pas de contact par une seule arête
const lisible=s=>{let vus=0,tot=0;const S=[[1/3,2/3],[2/3,1/3]];
 for(let x=0;x<4;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++){
  for(const[a,b]of[[[1,0,0],[0,1,0]],[[1,0,0],[0,0,1]],[[0,1,0],[0,0,1]]])for(const q of[1,-1]){const A=at(s,x,y,z),B=at(s,x+a[0]+q*b[0],y+a[1]+q*b[1],z+a[2]+q*b[2]),C=at(s,x+a[0],y+a[1],z+a[2]),D=at(s,x+q*b[0],y+q*b[1],z+q*b[2]);if(A&&B&&!C&&!D)return false}
  if(!at(s,x,y,z))continue;
  for(const[n,p]of[[[0,0,1],(u,v)=>[x+u,y+v,z+1]],[[0,-1,0],(u,v)=>[x+u,y,z+1-v]],[[-1,0,0],(u,v)=>[x,y+u,z+v]]]){if(at(s,x+n[0],y+n[1],z+n[2]))continue;let k=0;
   for(const[u,v]of n[0]?[[.3,.3],[.7,.7]]:n[1]?[[.3,.3],[.7,.7]]:[[.3,.7],[.7,.3]]){const c=p(u,v);let ok=1;for(let t=.02;t<4;t+=.05)if(at(s,Math.floor(c[0]-t),Math.floor(c[1]-t),Math.floor(c[2]+t))){ok=0;break}k+=ok}
   if(!k)return false;tot+=2;vus+=k}}
 return vus/tot>.93};
const solide=()=>{for(;;){const s=Array(36).fill(true);const n=2+(Math.random()*3|0);
 for(let i=0;i<n;i++){const a=N.map(m=>{const l=1+(Math.random()*(m-1)|0),o=Math.random()*(m-l+1)|0;return[o,o+l]});for(let x=a[0][0];x<a[0][1];x++)for(let y=a[1][0];y<a[1][1];y++)for(let z=a[2][0];z<a[2][1];z++)s[x+4*(y+3*z)]=false}
 const v=s.filter(Boolean).length;if(v<13||v>31)continue;let ok=true;
 // tout évidement doit être visible dans la perspective (vue de l'avant, de la gauche et du dessus)
 for(let x=0;x<4&&ok;x++)for(let y=0;y<3&&ok;y++)for(let z=0;z<3&&ok;z++)if(!at(s,x,y,z))for(let t=1;t<4;t++)if(at(s,x-t,y-t,z+t))ok=false;
 if(!ok)continue;
 // encombrement complet, base posée, un seul bloc
 for(const[i,m]of N.entries())for(const e of[0,m-1]){let h=false;for(let c=0;c<36;c++){const p=[c%4,(c/4|0)%3,c/12|0];if(s[c]&&p[i]===e)h=true}if(!h)ok=false}
 const st=[s.indexOf(true)],seen=new Set(st);while(st.length){const c=st.pop(),x=c%4,y=(c/4|0)%3,z=c/12|0;for(const[a,b,d]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if(at(s,x+a,y+b,z+d)){const q=x+a+4*(y+b+3*(z+d));if(!seen.has(q)){seen.add(q);st.push(q)}}}
 if(ok&&seen.size===v&&lisible(s))return s}};
// projections : [largeur, hauteur, profondeur, (u,v,w)→case]. w croît en s'éloignant de l'observateur
const PR={face:[4,3,3,(u,v,w)=>[u,w,v]],gauche:[3,3,4,(u,v,w)=>[w,2-u,v]],dessus:[4,3,3,(u,v,w)=>[u,v,2-w]],droite:[3,3,4,(u,v,w)=>[3-w,u,v]],dessous:[4,3,3,(u,v,w)=>[u,2-v,w]]};
const vue=(s,n)=>{const[W,H,D,m]=PR[n],g=(u,v,w)=>u>=0&&v>=0&&u<W&&v<H&&w>=0&&w<D&&at(s,...m(u,v,w)),seg=[];
 const test=(a,b)=>{let t=0,bl=false;for(let k=0;k<=D;k++){const q=[g(...a,k-1),g(...b,k-1),g(...a,k),g(...b,k)],c=q.filter(Boolean).length;const edge=c===1||c===3||(c===2&&q[0]===q[3]);if(edge){if(!bl)return 1;t=2}if(q[2]&&q[3])bl=true}return t};
 for(let u=0;u<=W;u++)for(let v=0;v<H;v++){const t=test([u-1,v],[u,v]);if(t)seg.push(['v',u,v,t])}
 for(let v=0;v<=H;v++)for(let u=0;u<W;u++){const t=test([u,v-1],[u,v]);if(t)seg.push(['h',v,u,t])}
 return{W,H,seg}};
const cle=v=>v.W+'x'+v.H+v.seg.map(s=>s.join('')).sort().join('|');
const mir=v=>({...v,seg:v.seg.map(([d,a,b,t])=>d==='v'?['v',v.W-a,b,t]:['h',a,v.W-1-b,t])}),flip=v=>({...v,seg:v.seg.map(([d,a,b,t])=>d==='h'?['h',v.H-a,b,t]:['v',a,v.H-1-b,t])}),
inv=v=>{let l=v.seg.filter(([d,a])=>!(d==='v'?a===0||a===v.W:a===0||a===v.H));return{...v,seg:v.seg.map(s=>l.includes(s)?[s[0],s[1],s[2],3-s[3]]:s)}};
const dess=(v,c=26)=>{const p=8,h=v.H*c;let o='';// segments fusionnés pour un pointillé régulier
 const m={};v.seg.forEach(([d,a,b,t])=>(m[d+a+'_'+t]??=[]).push(b));
 for(const k in m){const d=k[0],[a,t]=k.slice(1).split('_').map(Number),b=m[k].sort((x,y)=>x-y);let i=0;while(i<b.length){let j=i;while(b[j+1]===b[j]+1)j++;const A=b[i]*c,B=(b[j]+1)*c;o+=`<path class="${t===1?'v':'c'}" d="${d==='v'?`M${p+a*c} ${p+h-A}V${p+h-B}`:`M${p+A} ${p+h-a*c}H${p+B}`}"/>`;i=j+1}}
 return`<svg class="dwg vu" viewBox="0 0 ${v.W*c+2*p} ${h+2*p}" style="width:${v.W*c+2*p}px" role="img" aria-label="Vue">${o}</svg>`};
const iso=(s,c=30,lab=true)=>{const co=.866*c,P=(x,y,z)=>[(x-y)*co+3*co+12,-(z*c)-(x+y)*c/2+6.5*c+14],o=[];const L=[];
 for(let x=0;x<4;x++)for(let y=0;y<3;y++)for(let z=0;z<3;z++)if(at(s,x,y,z))L.push([x+y-z,x,y,z]);
 L.sort((a,b)=>b[0]-a[0]);const pt=a=>a.map(q=>P(...q).map(n=>n.toFixed(1)).join(' ')).join('L');
 for(const[,x,y,z]of L){const F=[
  [[0,0,1],'#fff',[[[x,y,z+1],[x+1,y,z+1],[0,-1,0]],[[x+1,y,z+1],[x+1,y+1,z+1],[1,0,0]],[[x+1,y+1,z+1],[x,y+1,z+1],[0,1,0]],[[x,y+1,z+1],[x,y,z+1],[-1,0,0]]]],
  [[0,-1,0],'#cfdcf7',[[[x,y,z],[x+1,y,z],[0,0,-1]],[[x+1,y,z],[x+1,y,z+1],[1,0,0]],[[x+1,y,z+1],[x,y,z+1],[0,0,1]],[[x,y,z+1],[x,y,z],[-1,0,0]]]],
  [[-1,0,0],'#9db7ea',[[[x,y,z],[x,y,z+1],[0,-1,0]],[[x,y,z+1],[x,y+1,z+1],[0,0,1]],[[x,y+1,z+1],[x,y+1,z],[0,1,0]],[[x,y+1,z],[x,y,z],[0,0,-1]]]]];
  for(const[n,col,ed]of F){if(at(s,x+n[0],y+n[1],z+n[2]))continue;o.push(`<path style="fill:${col};stroke:${col};stroke-width:.8" d="M${pt(ed.map(e=>e[0]))}z"/>`);
   for(const[a,b,t]of ed){const cont=at(s,x+t[0],y+t[1],z+t[2])&&!at(s,x+t[0]+n[0],y+t[1]+n[1],z+t[2]+n[2]);if(!cont)o.push(`<path class="v" d="M${pt([a,b])}"/>`)}}}
 const w=7*co+24,h=6.5*c+28+(lab?18:0);
 return`<svg class="dwg vu" viewBox="0 0 ${w.toFixed(0)} ${h}" style="width:${w.toFixed(0)}px" role="img" aria-label="Pièce en perspective">${o.join('')}${lab?`<path class="a" transform="translate(${P(2.3,0,.0).map(n=>n.toFixed(1)).join(' ')}) rotate(-150) translate(-4 0)" d="M0 0L-12 5V-5zM-12 0H-26" style="fill:#c93a10;stroke:#c93a10;stroke-width:2"/><text x="${P(2.3,0,0)[0]+26}" y="${P(2.3,0,0)[1]+24}">face</text>`:''}</svg>`};
const NOM={gauche:'la vue de gauche',dessus:'la vue de dessus',face:'la vue de face',droite:'la vue de droite'};
const uniq=(b,c)=>{const o=[b],k=new Set([cle(b)]);for(const x of c)if(o.length<4&&!k.has(cle(x))){k.add(cle(x));o.push(x)}return o};
const varie=(s)=>{for(;;){const t=[...s];const c=Math.random()*36|0;t[c]=!t[c];return t}};
const q1=()=>{for(;;){const s=solide(),n=rnd(['gauche','gauche','dessus','dessus','face','droite']),b=vue(s,n),i=b.seg.filter(([d,a])=>!(d==='v'?a===0||a===b.W:a===0||a===b.H));if(i.length<3)continue;
 const c=[mir(b),inv(b),vue(s,n==='gauche'?'droite':n==='droite'?'gauche':n==='dessus'?'dessous':'face'),flip(b),mir(inv(b)),flip(mir(b))].sort(()=>Math.random()-.5),o=uniq(b,c);if(o.length<4)continue;
 const dash=b.seg.some(x=>x[3]===2);
 return{k:'vues',img:1,q:`Quelle est ${NOM[n]} de cette pièce ?`,h:iso(s),o:o.map(x=>dess(x)),e:{gauche:"Place-toi à gauche de la pièce : l'avant se retrouve à ta droite, l'arrière à ta gauche.",droite:"Place-toi à droite de la pièce : l'avant se retrouve à ta gauche, l'arrière à ta droite.",dessus:"Vue de dessus : la face avant est en bas du dessin, l'arrière est en haut.",face:"Vue de face : regarde dans le sens de la flèche. Chaque changement de profondeur donne un trait."}[n]+(dash?" Les arêtes cachées par de la matière sont en traits interrompus.":" Ici, aucune arête n'est cachée.")}}};
const trois=s=>['face','gauche','dessus'].map(n=>vue(s,n));
const q2=()=>{for(;;){const s=solide(),v=trois(s),K=v.map(cle).join('/');if(v.reduce((a,b)=>a+b.seg.length,0)<44)continue;const o=[s],k=new Set([K]),d=new Set([iso(s,22,false)]);let g=0;
 while(o.length<4&&g++<400){const t=solide.pres?solide.pres(s):null;if(!t)break;const c=trois(t).map(cle).join('/'),m=iso(t,22,false);if(!k.has(c)&&!d.has(m)){k.add(c);d.add(m);o.push(t)}}
 if(o.length<4)continue;
 return{k:'vues',img:1,q:'Quelle pièce correspond à ces trois vues ?',h:`<div class="tri"><div>${dess(v[0],24)}<small>Face</small></div><div>${dess(v[1],24)}<small>Gauche</small></div><div>${dess(v[2],24)}<small>Dessus</small></div></div>`,o:o.map(x=>iso(x,22,false)),e:"Commence par la vue qui a la forme la plus marquée et élimine les pièces qui ne collent pas. Puis vérifie un seul détail à la fois dans les autres vues : hauteur sur la face et la gauche, profondeur sur la gauche et le dessus."}}};
// pièce voisine : on enlève ou on ajoute un petit bloc, en gardant les règles de visibilité
solide.pres=s=>{for(let e=0;e<60;e++){const t=[...s],a=N.map(m=>{const l=1+(Math.random()*2|0),o=Math.random()*(m-l+1)|0;return[o,o+l]}),val=Math.random()<.5;for(let x=a[0][0];x<a[0][1];x++)for(let y=a[1][0];y<a[1][1];y++)for(let z=a[2][0];z<a[2][1];z++)t[x+4*(y+3*z)]=val;
 let ok=true;for(let x=0;x<4&&ok;x++)for(let y=0;y<3&&ok;y++)for(let z=0;z<3&&ok;z++)if(!at(t,x,y,z))for(let q=1;q<4;q++)if(at(t,x-q,y-q,z+q))ok=false;
 const n=t.filter(Boolean).length,d=t.filter((v,i)=>v!==s[i]).length;if(!ok||n<13||!d)continue;const i0=t.indexOf(true),st=[i0],seen=new Set(st);while(st.length){const c=st.pop(),x=c%4,y=(c/4|0)%3,z=c/12|0;for(const[a,b,c2]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if(at(t,x+a,y+b,z+c2)){const q=x+a+4*(y+b+3*(z+c2));if(!seen.has(q)){seen.add(q);st.push(q)}}}if(seen.size===n&&lisible(t))return t}return null};
window.VUES=n=>Array.from({length:n},(_,i)=>i%3===2?q2():q1());
window.VT={solide,vue,iso,dess,cle};
}
