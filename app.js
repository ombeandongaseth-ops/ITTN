const $=i=>document.getElementById(i),say=t=>{const m=$('msg');m.textContent=t;m.hidden=!t;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,8000)},el=(t,p,props={})=>p.appendChild(Object.assign(document.createElement(t),props));
const TEINTS={'clair':'#f1c9a5','beige':'#e0ac69','métis':'#c68642','brun':'#8d5524','foncé':'#5c3a21'};
let looks=[{peau:'#8d5524',yeux:'#3b1f0e',haut:'#e63946',bas:'#1d3557',coiffure:'court',cheveux:'#111111',tenue:'tee-shirt'},{peau:'#f1c9a5',yeux:'#14532d',haut:'#2a9d8f',bas:'#333333',coiffure:'afro',cheveux:'#111111',tenue:'pagne'}],scenes=[];
const VOIX={'Henri (homme)':'fr-FR-HenriNeural','Denise (femme)':'fr-FR-DeniseNeural','Éloïse (enfant)':'fr-FR-EloiseNeural','Rémy (homme)':'fr-FR-RemyMultilingualNeural','Vivienne (femme)':'fr-FR-VivienneMultilingualNeural','Robot · homme':'srv:homme','Robot · femme':'srv:femme'},TONS={'très grave':.82,'grave':.91,'normal':1,'aigu':1.12,'enfant':1.28},
EXPR=['auto','neutre','joyeux','triste','surpris','fâché'];
let cast=[{nom:'Héros',voix:'Henri (homme)',ton:'normal'},{nom:'Tantine',voix:'Denise (femme)',ton:'normal'},{nom:'Élève',voix:'Éloïse (enfant)',ton:'normal'},{nom:'Chauffeur',voix:'Rémy (homme)',ton:'normal'}],narr='';
const fix=()=>cast.forEach((c,k)=>{if(!VOIX[c.voix])c.voix=Object.keys(VOIX)[k%4]});
const mood=t=>/fâch|colère|énerv|vite|arrête|sinon/i.test(t)?'fâché':/triste|pleur|hélas|seul|non\.\.\.|dommage/i.test(t)?'triste':/\?|quoi|hein|incroyable|oh\b/i.test(t)?'surpris':/!|bien|content|joie|super|haha|rire/i.test(t)?'joyeux':'neutre';
const PLACES=['rue','restaurant','salon','classe','cuisine','maison','immeuble','école','marché','église','hôpital','gare','boutiques','plage'],EVENTS=['rien','taxi','pluie','fête','nuit','foule'],ACTS=['debout','marche','court','danse','travaille'];
const CH={coiffure:['court','afro','tresses','chignon','casquette','chauve'],tenue:['tee-shirt','costume','pagne','robe']};
function complete(){looks=[0,1,2,3].map(k=>looks[k]||{...vary(looks[1],k-1),peau:[,,'#c68642','#5c3a21'][k],...(k==3?{tenue:'tee-shirt'}:{})})}
function opts(){complete();const w=$('who'),n=+w.value||0,o=$('opts'),L=looks[n],C=cast[n];w.textContent='';cast.forEach((c,k)=>el('option',w,{value:k,textContent:c.nom}));w.value=n;o.textContent='';
const field=(k,v,list,done,type)=>{const l=el('label',o,{textContent:k}),i=el(list?'select':'input',l);if(list)list.forEach(x=>el('option',i,{textContent:x}));else i.type=type;i.value=v;i[type=='text'?'onchange':'oninput']=()=>done(i.value)};
field('nom',C.nom,null,v=>{C.nom=v.trim()||C.nom;opts();list()},'text');field('voix',C.voix,Object.keys(VOIX),v=>{C.voix=v;revoice(n)});field('ton',C.ton,Object.keys(TONS),v=>{C.ton=v;preview(n)});
field('teint',Object.keys(TEINTS).find(t=>TEINTS[t]==L.peau)||'personnalisé',[...Object.keys(TEINTS),'personnalisé'],v=>{if(TEINTS[v]){L.peau=TEINTS[v];opts();show(cur)}});
for(const k in L)field(k,L[k],CH[k],v=>{L[k]=v;show(cur)},CH[k]?null:'color')}
$('who').onchange=opts;
const guess=line=>{const m=line.match(/^\s*([^:]{1,20}?)\s*:\s*(.+)$/),k=m?cast.findIndex(c=>c.nom.toLowerCase()==m[1].toLowerCase()):-1,t=k<0?line:m[2],s=t.toLowerCase();return{qui:Math.max(k,0),humeur:'auto',texte:t,lieu:PLACES.find(p=>s.includes(p))||(/burger|pizza|serveur|menu|client/.test(s)?'restaurant':/prof|leçon|devoir|cours de/.test(s)?'classe':/élève|examen/.test(s)?'école':/télé|canapé|chez moi/.test(s)?'salon':/manger|repas|petit-déj|gâteau|cuisine/.test(s)?'cuisine':'rue'),event:EVENTS.find(e=>s.includes(e))||'rien',acte:/je cours|courir|il court|elle court|courons|cours vite/.test(s)?'court':/(^|\s)(danse|danser|dansent)(\s|$|[.!?,])/.test(s)?'danse':/emball|prépare|travaille/.test(s)?'travaille':/je marche|marcher|à pied|j'arrive|viens|j'entre/.test(s)?'marche':'debout'}};
function list(){const o=$('scenes');o.textContent='';scenes.forEach((s,n)=>{const li=el('li',o);const who=el('select',li);cast.forEach((c,k)=>el('option',who,{value:k,textContent:c.nom+' dit :'}));who.value=s.qui||0;who.onchange=()=>{s.qui=+who.value;show(n)};
el('input',li,{value:s.texte,oninput:e=>{s.texte=e.target.value;show(n)}});
for(const [k,v,t] of [['humeur',EXPR,'Expression'],['lieu',PLACES,'Lieu'],['event',EVENTS,'Événement'],['acte',ACTS,'Action']]){const q=el('select',el('label',li,{textContent:t}));v.forEach(x=>el('option',q,{textContent:x}));q.value=s[k]||'auto';q.onchange=()=>{s[k]=q.value;show(n)}}
const b=el('button',li,{textContent:s.voix?'Refaire ma voix':'Enregistrer ma voix'});b.onclick=()=>mic(s,b);if(s.voix)el('button',li,{textContent:'🗑 Supprimer mon enregistrement',onclick:()=>{delete s.voix;list();say('Enregistrement supprimé. Appuie sur « Générer les voix ».')}})})}
$('cut').onclick=()=>{scenes=$('text').value.split(/\n+/).filter(x=>x.trim()).slice(0,12).map(guess);list();show(0)};
const vid=s=>VOIX[narr||cast[s.qui||0].voix],key=s=>vid(s)+'|'+s.texte,sound=s=>s.voix||(s.gen?.key==key(s)?s.gen.buf:null),rate=s=>narr?1:TONS[cast[s.qui||0].ton];
const spoken=t=>t.replace(/[\p{Extended_Pictographic}]/gu,'');
async function light(s,voice,url='tts'){const r=await fetch('/api/'+url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:spoken(s.texte),voice})});
if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'le serveur de voix ne répond pas ('+r.status+')');return r.arrayBuffer()}
let sample;
function preview(n){const i=scenes.findIndex(s=>(s.qui||0)==n&&sound(s));if(i<0)return;audio();playing=false;if(src){src.stop();src=null}sample?.stop();show(i);
sample=ac.createBufferSource();sample.buffer=sound(scenes[i]);sample.playbackRate.value=rate(scenes[i]);sample.connect(ac.destination);sample.start()}
async function revoice(n){const mine=scenes.filter(s=>(s.qui||0)==n);mine.forEach(s=>delete s.gen);if(!mine.length)return;
if(mine.every(s=>s.voix))return say('Ces scènes utilisent ton enregistrement. Supprime-le dans « Histoire » pour entendre la nouvelle voix.');
await make(mine.filter(s=>!s.voix));preview(n)}
$('gen').onclick=()=>make(scenes.filter(s=>!sound(s)||(!s.voix&&s.gen.spare)));
async function make(todo){if(!todo.length)return say('Toutes les scènes ont déjà une voix.');audio();$('gen').disabled=true;let spare=0,fail=0,why='';
for(const s of todo){const n=scenes.indexOf(s)+1,k=key(s),id=vid(s);say(`Voix de la scène ${n}…`);
try{let data,backup=false;if(id.startsWith('srv:'))data=await light(s,id.slice(4));
else try{data=await light(s,id,'voice')}catch(e){console.error(e);why=e.message;spare++;backup=true;data=await light(s,/femme|enfant/.test(narr||cast[s.qui||0].voix)?'femme':'homme')}
s.gen={key:k,spare:backup,buf:trim(await ac.decodeAudioData(data))}}catch(e){console.error(e);why=e.message;fail++}}
$('gen').disabled=false;list();
say(fail?`${fail} voix en échec : ${why}`:spare?`Voix prêtes, mais ${spare} en voix robot : ${why}. Réappuie sur « Générer les voix » pour réessayer.`:'Voix prêtes. Appuie sur « Voir la vidéo ».')}
let ac,dest,live;
function trim(b){const d=b.getChannelData(0),r=b.sampleRate;let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<.012)a++;while(z>a&&Math.abs(d[z])<.012)z--;
a=Math.max(0,a-Math.floor(r*.04));z=Math.min(d.length,z+Math.floor(r*.08));const o=ac.createBuffer(1,Math.max(1,z-a),r);o.copyToChannel(d.subarray(a,z),0);return o}
const audio=()=>{if(!ac){ac=new AudioContext();dest=ac.createMediaStreamDestination()}ac.resume()};
async function mic(s,b){if(live){live.stop();return}try{audio();const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];live=new MediaRecorder(st);live.ondataavailable=e=>parts.push(e.data);
live.onstop=async()=>{st.getTracks().forEach(t=>t.stop());live=null;try{s.voix=trim(await ac.decodeAudioData(await new Blob(parts).arrayBuffer()));list()}catch{say('Enregistrement illisible, recommence.')}};live.start();b.textContent='Arrêter l’enregistrement'}catch{say('Micro refusé ou indisponible.')}}
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(540,960,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const out=$('c').getContext('2d'),cam=new THREE.PerspectiveCamera(50,9/16,.1,100);let sc,people,car,rain,cur=0,t0=0,playing=false,video,src;
const mats=new Map(),mat=c=>mats.get(c)||mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.6})).get(c);
function add(p,geo,c,x,y,z){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const geos=new Map(),shape=(k,f)=>geos.get(k)||geos.set(k,f()).get(k);
const box=(p,w,h,d,c,x,y,z)=>add(p,shape('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),c,x,y,z),ball=(p,r,c,x,y,z)=>add(p,shape('s'+r,()=>new THREE.SphereGeometry(r,16,12)),c,x,y,z),cyl=(p,a,b,h,c,x,y,z,n=16)=>add(p,shape('c'+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n)),c,x,y,z);
// Boîte aux coins arrondis : le look « figurine »
function soft(p,w,h,d,r,c,x,y,z){const geo=shape('r'+[w,h,d,r],()=>{const geo=new THREE.BoxGeometry(w,h,d,6,6,6),a=geo.attributes.position,v=new THREE.Vector3(),q=new THREE.Vector3(),n=geo.attributes.normal;
for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);q.set(Math.max(r-w/2,Math.min(w/2-r,v.x)),Math.max(r-h/2,Math.min(h/2-r,v.y)),Math.max(r-d/2,Math.min(d/2-r,v.z)));v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(q);a.setXYZ(i,v.x,v.y,v.z)}
return geo});
return add(p,geo,c,x,y,z)}
const shade=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
function person(L,x,z){const g=new THREE.Group(),H=L.cheveux,S=L.peau,T=L.tenue;g.position.set(x,0,z);
// Buste
const top=T=='pagne'||T=='robe'||T=='tee-shirt'?L.haut:shade(L.haut,.85);
soft(g,.82,.9,.48,.14,top,0,1.38,0);cyl(g,.13,.13,.14,S,0,1.88,0);
if(T=='tee-shirt'){const col=add(g,new THREE.TorusGeometry(.15,.035,8,24),'#ffffff',0,1.82,.02);col.rotation.x=Math.PI/2;const logo=cyl(g,.14,.14,.02,'#ffd60a',0,1.45,.245);logo.rotation.x=Math.PI/2;soft(g,.78,.14,.5,.05,L.bas,0,.96,0)}
if(T=='costume'){soft(g,.28,.62,.04,.01,'#ffffff',0,1.5,.235);box(g,.09,.5,.03,'#b91c1c',0,1.47,.265);[-1,1].forEach(a=>{const r=box(g,.11,.6,.03,shade(L.haut,.6),a*.17,1.52,.265);r.rotation.z=a*.22;ball(g,.03,'#ffd60a',a*.06,1.08,.25)})}
if(T=='pagne'){cyl(g,.45,.56,.72,L.bas,0,.68,0);[.92,.68,.44].forEach((y,k)=>cyl(g,.475+k*.04,.485+k*.04,.07,k==1?'#ffffff':'#ffb703',0,y,0));ball(g,.1,'#ffb703',.34,1,.3)}
if(T=='robe'){cyl(g,.42,.72,.86,L.haut,0,.66,0);cyl(g,.73,.75,.08,'#ffffff',0,.25,0);soft(g,.86,.12,.52,.05,'#ffd60a',0,1.04,0)}
// Tête
const h=new THREE.Group();h.position.set(0,2.36,0);g.add(h);soft(h,1,.9,.84,.3,S,0,0,0);const eyes=[],brows=[];[-1,1].forEach(a=>{ball(h,.11,S,a*.5,-.03,0);
const eye=new THREE.Group();eye.position.set(a*.21,.04,.4);h.add(eye);eyes.push(eye);
ball(eye,.13,'#ffffff',0,0,0).scale.set(1,1.15,.45);ball(eye,.08,L.yeux,-a*.01,-.01,.045).scale.z=.45;ball(eye,.042,'#050505',-a*.01,-.01,.075).scale.z=.4;ball(eye,.022,'#ffffff',.025,.035,.095);
brows.push(soft(h,.24,.065,.06,.025,L.coiffure=='chauve'?shade(S,.45):H,a*.22,.25,.45));
const j=ball(h,.07,'#e5737f',a*.34,-.14,.385);j.scale.set(1.2,.7,.25)});
ball(h,.05,shade(S,.88),0,-.09,.43);
// Bouche : ouverte (intérieur, dents, langue, lèvres) ou fermée (sourire, moue, trait)
const open=new THREE.Group();open.position.set(0,-.25,.43);h.add(open);
ball(open,.14,'#3b0a10',0,0,-.02).scale.set(1,1,.25);const teeth=soft(open,.17,.04,.03,.012,'#ffffff',0,.09,.022),tongue=ball(open,.075,'#e05a6d',0,-.07,.005);tongue.scale.set(1.1,.55,.3);
add(open,new THREE.TorusGeometry(.14,.026,10,32),'#9b2c3a',0,0,.012);
const arc=(y,turn)=>{const m=add(h,new THREE.TorusGeometry(.12,.028,10,24,Math.PI*.8),'#8c2232',0,y,.43);m.rotation.z=turn;return m};
const smile=arc(-.17,Math.PI*1.1),frown=arc(-.34,Math.PI*.1),flat=soft(h,.2,.04,.04,.018,'#8c2232',0,-.25,.43);
g.face={h,eyes,brows,open,teeth,tongue,smile,frown,flat,seed:Math.abs(x*7+z*3)};
// Coiffures
const cap=()=>{soft(h,1.07,.32,.92,.15,H,0,.4,-.02);soft(h,1.05,.7,.24,.11,H,0,.08,-.38)},c=L.coiffure;
if(c=='court'){cap();[-.3,-.1,.1,.3].forEach((a,k)=>ball(h,.14,H,a,.5,.3-(k%2)*.06))}
if(c=='afro'){ball(h,.58,H,0,.4,-.16);for(let k=0;k<14;k++){const u=k/14*Math.PI*2;ball(h,.2,H,Math.cos(u)*.5,.34+Math.sin(u)*.42,-.1)}}
if(c=='tresses'){cap();[-1,1].forEach(a=>{for(let k=0;k<7;k++)ball(h,.11-k*.006,H,a*(.54+k*.008),.18-k*.16,-.05);ball(h,.08,'#ffd60a',a*.59,-.92,-.05)})}
if(c=='chignon'){cap();ball(h,.27,H,0,.76,-.14);const r=add(h,new THREE.TorusGeometry(.18,.045,8,24),'#ffd60a',0,.6,-.12);r.rotation.x=Math.PI/2}
if(c=='casquette'){soft(h,1.08,.4,.94,.18,L.haut,0,.43,-.02);soft(h,.7,.07,.45,.03,shade(L.haut,.7),0,.3,.6);ball(h,.07,'#ffffff',0,.66,0);soft(h,1.04,.3,.2,.08,H,0,0,-.37)}
// Jambes et bras
g.limbs=[-.22,.22,-.54,.54].map((a,k)=>{const p=new THREE.Group(),arm=k>1;p.position.set(a,arm?1.72:.95,0);
if(arm){ball(p,.15,top,0,0,0);cyl(p,.135,.12,.34,top,0,-.15,0);cyl(p,.1,.085,.45,T=='costume'?top:S,0,-.53,0);ball(p,.13,S,0,-.8,0)}
else{soft(p,.32,.85,.34,.1,T=='robe'?S:L.bas,0,-.4,0);soft(p,.36,.2,.52,.08,'#f8fafc',0,-.82,.08);box(p,.37,.05,.53,L.haut,0,-.9,.08)}g.add(p);return p});sc.add(g);return g}
// Habitants : la tenue choisie, avec des couleurs et coiffures variées
const vary=(L,k)=>k?{...L,haut:['#8338ec','#fb8500'][k-1],bas:['#023047','#6a040f'][k-1],coiffure:L.coiffure=='chauve'?'chauve':CH.coiffure[(CH.coiffure.indexOf(L.coiffure)+k+1)%5]}:L;
// Décor commun : trottoir, arbres, lampadaires, nuages
function decor(l,night){if(l!='plage'){box(sc,40,.06,2.6,'#6b7280',0,.01,-2.6);for(let x=-9;x<=9;x+=1.5)box(sc,.7,.02,.12,'#ffffff',x,.05,-2.6);box(sc,40,.14,.5,'#d6d3d1',0,.05,-1.1)}
[-3.1,3.1].forEach(x=>{cyl(sc,.13,.18,1.5,'#7f5539',x,.75,-3.7);[[0,2,.7],[-.45,1.7,.45],[.45,1.75,.5]].forEach(([a,y,r])=>ball(sc,r,'#2f9e44',x+a,y,-3.7))});
[-2.2,2.2].forEach(x=>{cyl(sc,.05,.07,2.8,'#334155',x,1.4,-1.3);ball(sc,.18,night?'#fff3a3':'#e2e8f0',x,2.85,-1.3)});
[[-4,7.5],[1,8.6],[5,7]].forEach(([x,y])=>night||[[0,0,.8],[.8,-.1,.6],[-.8,-.15,.55]].forEach(([a,b,r])=>ball(sc,r,night?'#3b3670':'#ffffff',x+a,y+b,-11)))}
// Expression (humeur), bouche (o : 0 fermée, 1 grande ouverte) et clignement
function face(p,m,o,T){const f=p.face,blink=(T+f.seed)%3.4<.12,sur=m=='surpris';
f.eyes.forEach(e=>e.scale.set(sur?1.18:1,blink?.1:sur?1.2:m=='joyeux'?.82:m=='fâché'?.75:1,1));
f.brows.forEach((b,k)=>{const a=k?1:-1;b.rotation.z=a*(m=='fâché'?.42:m=='triste'?-.38:-.06);b.position.y=m=='surpris'?.33:m=='fâché'?.2:.25});
const talk=o>.07;f.open.visible=talk||sur;const h=talk?.2+o*.85:.6;f.open.scale.set(sur&&!talk?.6:1-o*.15+(m=='joyeux'?.15:0),h,1);
f.teeth.visible=o>.25;f.tongue.visible=o>.4;f.smile.visible=!f.open.visible&&m=='joyeux';f.frown.visible=!f.open.visible&&(m=='triste'||m=='fâché');f.flat.visible=!f.open.visible&&m=='neutre'}
function mouth(s,dt){if(!playing||(narr&&!s.voix))return 0;const b=sound(s);
if(b){const d=b.getChannelData(0),i=Math.floor(dt*rate(s)*b.sampleRate);if(i>=d.length)return 0;let sum=0,n=0;for(let j=i;j<Math.min(d.length,i+1100);j+=4){sum+=d[j]*d[j];n++}return Math.min(1,Math.sqrt(sum/n)*6)}
return dt<Math.min(3,s.texte.length/14)?Math.abs(Math.sin(dt*13))*(.6+.4*Math.sin(dt*5)):0}
const glow=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);sc.add(m);return m};
function sign(lines,w,h,bg,fg,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
lines.forEach((l,k)=>{let px=Math.min(46,c.height/(lines.length+.6));do g.font=`900 ${px--}px system-ui`;while(g.measureText(l).width>236);g.fillText(l,128,c.height*(k+1)/(lines.length+1))});
return glow(new THREE.PlaneGeometry(w,h),'#ffffff',x,y,z).material.map=new THREE.CanvasTexture(c)}
const burger=(x,y,z,k=1)=>{const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(k);cyl(g,.27,.25,.09,'#e09f3e',0,.05,0);cyl(g,.29,.29,.08,'#5c2e14',0,.13,0);soft(g,.56,.035,.56,.015,'#ffd60a',0,.19,0);cyl(g,.31,.31,.04,'#55a630',0,.23,0);const top=ball(g,.28,'#e8a04c',0,.25,0);top.scale.y=.65;sc.add(g)};
const lamp=(x,c)=>{cyl(sc,.015,.015,5,'#222222',x,6.9,-.5);cyl(sc,.1,.42,.32,c,x,4.3,-.5);glow(new THREE.SphereGeometry(.13,12,8),'#fff3b0',x,4.13,-.5);const l=new THREE.PointLight(0xffc46b,.35,7);l.position.set(x,3.9,-.2);sc.add(l)};
const windowAt=(x,y,night)=>{box(sc,2,1.7,.08,'#f8fafc',x,y,-3.86);glow(new THREE.PlaneGeometry(1.8,1.5),night?'#1d2a6b':'#8fd3ff',x,y,-3.8);if(night)for(let k=0;k<14;k++)glow(new THREE.PlaneGeometry(.13,.17),'#ffd97a',x-.75+(k%7)*.25,y-.55+Math.floor(k/7)*.35,-3.79);box(sc,.07,1.5,.05,'#f8fafc',x,y,-3.76);box(sc,1.8,.07,.05,'#f8fafc',x,y,-3.76)};
const INSIDE=['restaurant','salon','classe','cuisine'];
function room(l,night){const wall={restaurant:'#f3d9a4',salon:'#e9c8b0',classe:'#cfe3d4',cuisine:'#f6e7c1'}[l];box(sc,16,8,.2,wall,0,4,-4);box(sc,16,1.3,.05,l=='classe'?'#6a994e':'#2a7f86',0,.65,-3.87);
for(let x=-7;x<=7;x+=1)box(sc,.04,.01,14,'#8b6b4a',x,.01,1);[-4.6,4.6].forEach(x=>{box(sc,.2,8,9,wall,x,4,0)});
if(l=='restaurant'){sign(['BURGER VILLE','Menu 2000 F'],3,1,'#14532d','#ffd60a',0,4.2,-3.85);windowAt(-2.2,2.6,night);sign(['ON RECRUTE','Emballeur','de burgers'],1.3,1.7,'#fff7e6','#b91c1c',2.3,2.7,-3.85);
box(sc,7,.95,.8,'#b45309',0,.48,2.3);box(sc,7.2,.12,.95,'#fde8c4',0,1.01,2.3);for(let k=0;k<6;k++){burger(2.05,1.07+k*.3,2.1,.85);burger(-2.05,1.07+(k%4)*.3,2.1,.85)}burger(.75,1.07,2.4);[-1.8,1.8].forEach(x=>lamp(x,'#e76f51'))}
if(l=='salon'){windowAt(0,2.9,night);box(sc,3.4,.95,1,'#c1121f',-2.2,.475,-2.9);box(sc,3.4,1,.3,'#a4161a',-2.2,1.3,-3.4);box(sc,1.9,1.15,.12,'#111111',2.4,2.1,-3.8);glow(new THREE.PlaneGeometry(1.7,.95),'#4cc9f0',2.4,2.1,-3.72);box(sc,2.1,.9,.6,'#7f5539',2.4,.45,-3.4);
cyl(sc,.25,.18,.4,'#bc6c25',4,.2,-2.6);ball(sc,.5,'#2f9e44',4,.82,-2.6);sign(['♥ FAMILLE ♥'],1.2,.7,'#ffffff','#9d0208',-2.3,3,-3.85);lamp(0,'#ffb703')}
if(l=='classe'){box(sc,4.4,2,.1,'#7f5539',0,3,-3.85);sign(['Leçon du jour','2 + 2 = 4'],4.1,1.75,'#14532d','#ffffff',0,3,-3.77);windowAt(-3.5,2.8,night);
[-2.6,0,2.6].forEach(x=>{box(sc,1.5,.1,.8,'#a47148',x,.95,-2);[-.6,.6].forEach(a=>box(sc,.1,.9,.1,'#5a3825',x+a,.45,-2));box(sc,.45,.12,.35,'#1d4ed8',x-.3,1.07,-2);box(sc,.45,.1,.35,'#dc2626',x-.28,1.18,-2)});box(sc,3,.12,.8,'#a47148',0,.9,2.4);[-1.35,1.35].forEach(x=>box(sc,.14,.84,.6,'#7f5539',x,.42,2.4));box(sc,.5,.14,.4,'#15803d',.9,1.03,2.4);ball(sc,.15,'#e63946',-.8,1.1,2.4)}
if(l=='cuisine'){windowAt(0,2.9,night);[-3,3].forEach(x=>{box(sc,1.9,1.2,.6,'#e07a5f',x,3.5,-3.6);box(sc,1.9,1.1,.9,'#e07a5f',x,.55,-3.4)});box(sc,1.2,2.6,.8,'#e5e7eb',-4,1.3,-2.6);
box(sc,4.6,.14,1.1,'#d4a373',0,1,2.3);[-2,2].forEach(x=>box(sc,.18,1,.18,'#7f5539',x,.5,2.3));for(let k=0;k<7;k++)cyl(sc,.34,.34,.07,k%2?'#e9a23b':'#d98c2b',1.3,1.11+k*.075,2.3);cyl(sc,.13,.11,.3,'#2563eb',-1,1.22,2.4);cyl(sc,.34,.3,.06,'#ffffff',-1.7,1.1,2.2);ball(sc,.17,'#f77f00',-1.7,1.26,2.2);[-2,2].forEach(x=>lamp(x,'#2a9d8f'))}}
// Accessoires cités dans la phrase
function props(t,lieu){const s=t.toLowerCase();if(/gâteau|burger|cadeau/.test(s)&&!['restaurant','cuisine','classe'].includes(lieu)){box(sc,3,.12,.8,'#a47148',0,1,2.3);[-1.35,1.35].forEach(x=>box(sc,.14,.94,.6,'#7f5539',x,.47,2.3))}if(s.includes('gâteau')){cyl(sc,.5,.5,.3,'#ffafcc',-.8,1.22,2.3);cyl(sc,.34,.34,.25,'#ffffff',-.8,1.49,2.3);cyl(sc,.02,.02,.2,'#e63946',-.8,1.7,2.3)}
if(s.includes('burger'))for(let k=0;k<3;k++)burger(-.85,1.07+k*.3,2.35,.8);if(s.includes('cadeau')){box(sc,.6,.5,.5,'#8338ec',1,1.3,2.3);box(sc,.12,.52,.52,'#ffd60a',1,1.3,2.3)}}
// Fête de nuit : façades éclairées, guirlandes, feux d'artifice, confettis, ballons
let fun=[];const COL=['#ff595e','#ffca3a','#8ac926','#1982c4','#f72585','#ffffff'];
function festive(l,ev,night){fun=[];const inside=INSIDE.includes(l);
if(night&&!inside&&l!='plage')[-7,-3.5,0,3.5,7].forEach((x,k)=>{const h=5+(k%3);box(sc,3.2,h,1,['#3d405b','#51557e','#2d3250'][k%3],x,h/2,-9);for(let a=-1;a<=1;a++)for(let f=1;f<h-.5;f+=.9)glow(new THREE.PlaneGeometry(.4,.5),(a+k+Math.round(f))%3?'#ffd97a':'#4a5180',x+a*.9,f,-8.48)});
if(ev!='fête')return;
const end=inside?4.45:3.1;if(!inside)[-end,end].forEach(x=>cyl(sc,.05,.07,4.6,'#334155',x,2.3,-2.5));
box(sc,end*2,.02,.02,'#222222',0,4.6,-2.5);for(let k=0;k<=20;k++)glow(new THREE.SphereGeometry(.08,8,6),COL[k%6],-end+k*end/10,4.5,-2.5);
for(let k=0;k<60;k++){const m=glow(new THREE.PlaneGeometry(.09,.14),COL[k%6],Math.random()*9-4.5,Math.random()*6,Math.random()*5-2);m.material.side=THREE.DoubleSide;fun.push({m,type:'confetti',y:m.position.y,k})}
if(!inside)[[-2.5,7],[2.2,8],[0,9.2]].forEach(([x,y],n)=>{for(let k=0;k<28;k++){const u=k/28*Math.PI*2,r=k%2?1:.65;fun.push({m:glow(new THREE.SphereGeometry(.06,6,5),COL[(n*2)%6],x,y,-8),type:'spark',x,y,u,r,k:n})}})}
function animateFun(T){for(const f of fun){if(f.type=='balloon')f.m.position.y=f.y+Math.sin(T*1.5+f.k)*.15;else if(f.type=='confetti'){f.m.position.y=((f.y-T*.8)%6+6)%6;f.m.rotation.set(T*3+f.k,T*2,f.k)}else{const g=(T*.6+f.k*.33)%1;f.m.position.set(f.x+Math.cos(f.u)*f.r*g*1.8,f.y+Math.sin(f.u)*f.r*g*1.8-g*g*.5,-8);f.m.scale.setScalar(1.6-g*1.4)}}}
const hat=(p,k)=>{cyl(p.face.h,0,.24,.55,COL[k%5],.12,.78,.05);ball(p.face.h,.08,'#ffffff',.12,1.08,.05)};
function house(x,w,h,c,roof,floors){box(sc,w,h,2,c,x,h/2,-6);if(roof=='cone'){const r=cyl(sc,0,w*.8,1.2,'#9d0208',x,h+.6,-6,4);r.rotation.y=Math.PI/4}else box(sc,w+.3,.25,2.3,roof,x,h+.1,-6);
for(let f=0;f<floors;f++)[-1,1].forEach(a=>box(sc,.55,.6,.1,'#bde0fe',x+a*w/4,1.9+f*1.2,-4.95));box(sc,.7,1.3,.1,'#5a3825',x,.65,-4.95)}
function place(l){if(l=='plage'){box(sc,40,.1,18,'#1d8fc4',0,.02,-14);[-4,4].forEach(x=>{cyl(sc,.15,.25,3,'#6f4e37',x,1.5,-4);[-1,0,1].forEach(a=>ball(sc,.6,'#2d8a47',x+a*.7,3.1-Math.abs(a)*.3,-4))})}
else if(l=='marché')[-3.2,0,3.2].forEach((x,k)=>{box(sc,2.4,1,1,'#8a5a3b',x,.5,-4);cyl(sc,0,1.8,.9,['#e63946','#2a9d8f','#ffb703'][k],x,3,-4,8);cyl(sc,.06,.06,2.6,'#555',x,1.3,-4.4);[-.6,0,.6].forEach(a=>ball(sc,.22,'#f77f00',x+a,1.2,-3.7))});
else if(l=='église'){house(0,3.4,3.5,'#f1e3c6','cone',1);box(sc,1.2,6,1,'#e6d3a8',-2.5,3,-6);box(sc,.12,1,.12,'#333',-2.5,6.45,-6);box(sc,.6,.12,.12,'#333',-2.5,6.65,-6)}
else if(l=='hôpital'){house(0,8,4,'#f8fafc','#94a3b8',2);box(sc,1.1,.3,.1,'#dc2626',0,3.3,-4.9);box(sc,.3,1.1,.1,'#dc2626',0,3.3,-4.9)}
else if(l=='école'){house(0,9,3.6,'#f4d35e','#9d0208',1);cyl(sc,.05,.05,4,'#ccc',5,2,-4);box(sc,1,.6,.05,'#15803d',5.5,3.7,-4)}
else if(l=='gare'){house(0,7,3.2,'#e8c39e','#7f1d1d',1);cyl(sc,.5,.5,.2,'#fff',0,2.55,-4.95).rotation.x=Math.PI/2;box(sc,40,.1,.15,'#444',0,.05,-3.6)}
else if(l=='immeuble')[[-3.6,6],[0,8],[3.6,5]].forEach(([x,h],k)=>house(x,3,h,['#64748b','#a5b4fc','#f9a8d4'][k],'#334155',Math.floor(h/1.4)-1));
else if(l=='boutiques')[-3.4,0,3.4].forEach((x,k)=>{house(x,3,2.8,['#fb7185','#34d399','#60a5fa'][k],'#1f2937',0);box(sc,3,.2,1,'#fde047',x,1.9,-4.5)});
else [-4,0,4].forEach((x,k)=>house(x,3,[2.8,3.4,3][k],['#e07a5f','#f2e9e4','#81b29a'][k],k==1?'#6b705c':'cone',1))}
const cache=new Map();
function show(n){const s=scenes[cur=n];if(!s)return;complete();const id=JSON.stringify([s.texte,s.qui,s.lieu,s.event,looks]);let c=cache.get(id);
if(!c){if(cache.size>30){cache.forEach(v=>v.sc.traverse(o=>o.material?.map?.dispose()));cache.clear()}build(s);R.compile(sc,cam);cache.set(id,c={sc,people,car,rain,fun})}({sc,people,car,rain,fun}=c)}
function build(s){sc=new THREE.Scene();car=rain=null;const night=s.event=='nuit'||s.event=='fête';
sc.background=new THREE.Color(night?'#1e1b4b':s.event=='pluie'?'#64748b':'#8ecdf7');sc.add(new THREE.HemisphereLight(0xffffff,0x443355,night?.4:.65));const d=new THREE.DirectionalLight(0xfff1dd,night?.4:.75);d.position.set(3,8,6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.bias=-.001;Object.assign(d.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sc.add(d);
const inside=INSIDE.includes(s.lieu);box(sc,40,.2,40,s.lieu=='plage'?'#f1d18a':inside?'#b08968':'#a8957a',0,-.1,0);if(inside)room(s.lieu,night);else{place(s.lieu);decor(s.lieu,night)}festive(s.lieu,s.event,night);props(s.texte,s.lieu);
complete();const q=s.qui||0;people=[q,...[0,1,2,3].filter(k=>k!=q)].map((k,i)=>{const x=[0,-1.55,1.55,-.9][i],z=[1.4,-.2,-.5,-1.7][i],p=person(looks[k],x,z);p.base={x,z};return p});
if(s.event=='fête'||s.event=='foule')for(let k=0;k<6;k++){const e=person({...looks[k%4],haut:COL[k%5],peau:Object.values(TEINTS)[(k*2)%5],coiffure:CH.coiffure[k%5]},-3+k*1.2,inside?-2.9-(k%2)*.4:-3.2-(k%3)*.8);e.traverse(o=>o.castShadow=false);fun.push({m:e,type:'crowd',k});if(s.event=='fête')hat(e,k)}
if(s.event=='fête')people.forEach(hat);
if(s.event=='taxi'){car=new THREE.Group();box(car,2.6,.7,1.3,'#ffd000',0,.65,0);box(car,1.4,.6,1.2,'#264653',0,1.3,0);[-.8,.8].forEach(x=>cyl(car,.33,.33,1.45,'#111',x,.33,0).rotation.x=Math.PI/2);car.position.z=-2.2;sc.add(car)}
if(s.event=='pluie')rain=Array.from({length:150},()=>box(sc,.02,.4,.02,'#dbeafe',Math.random()*10-5,Math.random()*7,Math.random()*8-4))}
function start(n){show(n);t0=performance.now();if(src){src.stop();src=null}const v=sound(scenes[n]);if(v){src=ac.createBufferSource();src.buffer=v;src.playbackRate.value=rate(scenes[n]);src.connect(dest);src.connect(ac.destination);src.start()}playing=true}
function loop(t){requestAnimationFrame(loop);const s=scenes[cur];if(!s)return;const dt=(t-t0)/1000,T=t/1000;
if(playing&&dt>(sound(s)?sound(s).duration/rate(s)+.06:Math.max(2.5,s.texte.length/13))){if(cur<scenes.length-1)return start(cur+1);playing=false;if(video?.state=='recording')video.stop()}
const hum=s.humeur&&s.humeur!='auto'?s.humeur:mood(s.texte),o=mouth(s,dt);
const len=sound(s)?sound(s).duration/rate(s):Math.max(2.5,s.texte.length/13),prev=scenes[cur-1],enter=!prev||prev.lieu!=s.lieu||(prev.qui||0)!=(s.qui||0),ease=Math.min(1,dt*3);
// Marche : le personnage avance vraiment puis s'arrête. Course : il traverse le champ.
const walk=playing&&s.acte=='marche'&&enter?Math.min(1,dt/1.3):1,run=playing&&s.acte=='court'?Math.min(1,dt/len):-1,span=INSIDE.includes(s.lieu)?1:2;
people.forEach((p,i)=>{const talker=!i,h=p.face.h,a=p.limbs[2],b=p.limbs[3];p.limbs.forEach(l=>l.rotation.set(0,0,0));
let x=p.base.x,z=p.base.z,y=Math.sin(T*2+i)*.012,turn=talker?0:x<0?.3:-.3,step=0;
if(talker&&walk<1){z-=2.6*Math.pow(1-walk,2);step=Math.sin(dt*9)*.6*Math.min(1,(1-walk)*3)}
if(talker&&run>=0){x=-span+2*span*run;turn=.9;step=Math.sin(dt*13)*.9}
if(step){p.limbs[0].rotation.x=step;p.limbs[1].rotation.x=-step;a.rotation.x=-step*.8;b.rotation.x=step*.8;y=Math.abs(step)*.07}
else if(s.acte=='danse'){const g=Math.sin(T*7);a.rotation.z=-2.5-g*.4;b.rotation.z=2.5-g*.4;y=Math.abs(g)*.25;turn=g*.25}
else if(talker&&playing){const g=Math.sin(T*4);
if(s.acte=='travaille'){a.rotation.x=(-1.15+Math.sin(T*11)*.3)*ease;b.rotation.x=(-1.15-Math.sin(T*11)*.3)*ease}
else if(hum=='joyeux'){a.rotation.z=(-.55-g*.2)*ease;b.rotation.z=(.55+g*.2)*ease}
else if(hum=='surpris'){a.rotation.z=-1*ease;b.rotation.z=1*ease}
else if(hum=='fâché'){b.rotation.x=(-1.3+Math.sin(T*12)*.2)*ease}
else if(hum!='triste'){b.rotation.x=(-.45-g*.2)*ease}}
p.position.set(x,y,z);p.rotation.y=turn;p.mouthOpen=(p.mouthOpen||0)*.4+(talker?o:0)*.6;
h.rotation.set(talker?(hum=='triste'?.18:0)+p.mouthOpen*.06:0,talker?0:turn,talker&&playing?Math.sin(T*2.5)*.04:0);
face(p,talker?hum:hum=='joyeux'?'joyeux':hum=='fâché'?'surpris':'neutre',p.mouthOpen,T)});
animateFun(T);fun.forEach(f=>{if(f.type=='crowd'){const h=Math.abs(Math.sin(T*6+f.k));f.m.position.y=s.event=='fête'?h*.22:0;face(f.m,s.event=='fête'?'joyeux':'neutre',0,T);if(s.event=='fête'){f.m.limbs[2].rotation.z=-2.4-h*.3;f.m.limbs[3].rotation.z=2.4+h*.3}}});
if(car)car.position.x=(T*3)%14-7;rain?.forEach(r=>r.position.y=(r.position.y+6.8)%7);
let shot=playing?[0,1,2,1][cur%4]:1;if(walk<1||s.acte=='danse')shot=1;else if(shot!=2&&len>4.5&&dt>len*.55)shot=2;
const z=Math.min(dt,5)*.1,side=cur%2?1:-1,follow=run>=0?people[0].position.x*.7:0;if(run>=0)shot=1;
if(shot==2){cam.position.set(side*.4,2.5,4.9-z);cam.lookAt(0,2.05,1.4)}else if(shot==1){cam.position.set(follow+side*.2,2.8,7-z);cam.lookAt(follow,1.95,.4)}else{cam.position.set(side*1.1,3.2,8.6-z);cam.lookAt(0,1.9,-.6)}
R.render(sc,cam);out.drawImage(R.domElement,0,0);
const vg=out.createRadialGradient(270,430,230,270,480,640);vg.addColorStop(0,'rgba(255,170,60,.05)');vg.addColorStop(1,'rgba(20,5,0,.5)');out.fillStyle=vg;out.fillRect(0,0,540,960);
out.textAlign='center';out.lineJoin='round';out.strokeStyle='#000';
// Compteur ou chronomètre si la phrase contient « 90 / 200 » ou « 4 secondes »
const n=s.texte.match(/\d+\s*\/\s*\d+|\d+\s*(secondes?|minutes?|burgers?|fois|francs?)/i);
if(n){out.font='900 46px system-ui';const w=out.measureText(n[0]).width+60;out.fillStyle='rgba(15,15,25,.85)';out.fillRect(270-w/2,70,w,80);out.strokeStyle='#ffd60a';out.lineWidth=5;out.strokeRect(270-w/2,70,w,80);out.fillStyle='#ffd60a';out.fillText(n[0],270,127);out.strokeStyle='#000'}
// Un mot à la fois, au rythme de la voix
const words=s.texte.split(/\s+/).reduce((a,w)=>{/^[!?:;»…]+$/.test(w)&&a.length?a[a.length-1]+=' '+w:a.push(w);return a},[]),total=words.reduce((a,w)=>a+w.length+2,0);
let at=playing?Math.min(dt/len,.999)*total:0,word=words[0]||'';for(const w of words){word=w;at-=w.length+2;if(at<0)break}
if(!playing)word=s.texte.length>30?s.texte.slice(0,28)+'…':s.texte;
let px=playing?64:36;do out.font=`900 ${px--}px system-ui`;while(out.measureText(word).width>500&&px>18);
out.lineWidth=11;out.strokeText(word,270,790);out.fillStyle=/[!]/.test(word)?'#ffe814':'#fff';out.fillText(word,270,790)}
const stop=()=>{if(video?.state=='recording'){video.onstop=null;video.stop()}};
let busy=false;
async function prepare(){playing=false;if(src){src.stop();src=null}for(let i=0;i<scenes.length;i++){say(`Préparation ${i+1}/${scenes.length}…`);await new Promise(r=>setTimeout(r,20));show(i);R.render(sc,cam)}say('')}
const launch=async record=>{if(busy||!scenes.length)return;busy=true;audio();stop();await prepare();if(record)record();start(0);busy=false};
$('play').onclick=()=>launch();
$('rec').onclick=()=>{if(!window.MediaRecorder||!scenes.length)return say('Export impossible sur ce navigateur.');launch(()=>{const type=MediaRecorder.isTypeSupported('video/mp4')?'mp4':'webm',st=$('c').captureStream(30),parts=[];st.addTrack(dest.stream.getAudioTracks()[0].clone());
video=new MediaRecorder(st,{mimeType:'video/'+type});video.ondataavailable=e=>parts.push(e.data);video.onstop=()=>{const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(parts,{type:'video/'+type})),download:'dans-cette-ville.'+type});a.click();say('Vidéo téléchargée.')};start(0);video.start();say('Enregistrement… garde la page ouverte.')})};
const store={get:k=>{try{return localStorage.getItem(k)||''}catch{return ''}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}};
let token=store.get('token');$('key').value=store.get('claudeKey');$('key').oninput=e=>store.set('claudeKey',e.target.value.trim());
function session(name){$('out').hidden=!!token;$('in').hidden=!token;$('user').textContent=name||store.get('user')}
function logout(){token='';store.set('token');store.set('user');session()}
async function api(path,method,body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json',authorization:'Bearer '+token,'x-claude-key':$('key').value.trim()},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('Pas de connexion au serveur. Il se réveille peut-être : attends 1 minute et réessaie.')});
const j=await r.json().catch(()=>({error:'Le serveur ne répond pas correctement ('+r.status+')'}));if(!r.ok){if(r.status==401&&path=='data')logout();throw Error(j.error)}return j}
// Affiche le résultat près du bouton et en bas de l'écran
const act=(btn,msg,wait,f)=>$(btn).onclick=async()=>{const show=t=>{if(msg)$(msg).textContent=t;say(t)};$(btn).disabled=true;show(wait);try{show(await f())}catch(e){show(e.message)}$(btn).disabled=false};
const project=()=>({looks,cast,narr,scenes:scenes.map(({voix,gen,...s})=>s)});
async function load(){const d=await api('data','GET');if(d.looks)looks=d.looks;if(d.cast)cast=d.cast;narr=VOIX[d.narr]?d.narr:'';$('narr').value=narr;fix();if(d.scenes?.length){scenes=d.scenes;$('text').value=d.scenes.map(s=>cast[s.qui||0].nom+' : '+s.texte).join('\n');list();show(0)}opts()}
for(const [m,btn] of [['login','login'],['register','register']])act(btn,'accMsg','Un instant…',async()=>{const j=await api(m,'POST',{name:$('name').value,pass:$('pass').value});
token=j.token;store.set('token',token);store.set('user',j.name);$('pass').value='';session(j.name);
if(m=='login')await load();else await api('data','PUT',project());return m=='login'?'Connecté. Ton projet est chargé.':'Compte créé. Tu es connecté.'});
act('save','accMsg','Sauvegarde…',async()=>{await api('data','PUT',project());return 'Projet sauvegardé.'});
$('logout').onclick=()=>{logout();$('accMsg').textContent='Déconnecté.'};
$('see').onchange=e=>$('pass').type=e.target.checked?'text':'password';
$('pass').onkeydown=e=>{if(e.key=='Enter')$('login').click()};
const prompt_=()=>`Écris une histoire drôle en français pour TikTok, format « Dans cette ville, tout le monde… sauf moi ». 6 à 10 répliques courtes, une par ligne, au format « Nom : phrase ». Les seuls noms autorisés : ${cast.map(c=>c.nom).join(', ')}. Pas de titre, pas de numéro. Idée : ${$('idea').value.slice(0,500)||'libre'}`;
// Sans IA disponible, un modèle tout fait permet quand même d'avoir une histoire
const local=()=>{const i=$('idea').value.trim()||'court au lieu de prendre le taxi',[a,b,c]=cast.map(x=>x.nom);return `${a} : Dans cette ville, tout le monde fait la fête. Sauf moi !
${b} : Viens au salon, on a préparé un énorme gâteau !
${a} : Non, moi mon histoire c'est : ${i}.
${c} : Hein ? Tu es sérieux ?
${a} : Oui ! Au restaurant, j'emballe 200 burgers par jour.
${b} : Quoi ?! 200 burgers ?
${a} : HUSS ! En 4 secondes chacun !`};
act('ai',null,'L’IA écrit…',async()=>{try{$('text').value=(await api('story','POST',{prompt:prompt_()})).text;$('cut').click();return 'Histoire prête.'}catch(e){$('text').value=local();$('cut').click();return e.message+' Voici un modèle à modifier.'}});
for(const v of Object.keys(VOIX))el('option',$('narr'),{value:v,textContent:'Narrateur : '+v});$('narr').onchange=()=>{narr=$('narr').value;scenes.forEach(x=>delete x.gen);say('Appuie sur « Générer les voix ».')};
act('test','keyMsg','Test de la clé…',async()=>{await api('check-key','POST',{});return 'Claude est bien relié ✔'});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(prompt_());say('Consigne copiée. Colle-la sur claude.ai, puis colle la réponse dans l’histoire.')}catch{$('text').value=prompt_();say('Copie ce texte, puis colle-le sur claude.ai.')}};
session();
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>['story','perso','account'].forEach(id=>{$(id).hidden=id!=b.dataset.t;document.querySelector(`[data-t=${id}]`).classList.toggle('on',id==b.dataset.t)}));
fix();opts();$('cut').click();say('');requestAnimationFrame(loop);if(token)load().catch(e=>say(e.message));
