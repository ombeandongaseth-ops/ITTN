const $=i=>document.getElementById(i),say=t=>{const m=$('msg');m.textContent=t;m.hidden=!t;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,8000)},el=(t,p,props={})=>p.appendChild(Object.assign(document.createElement(t),props));
const TEINTS={'clair':'#f1c9a5','beige':'#e0ac69','métis':'#c68642','brun':'#8d5524','foncé':'#5c3a21'};
let looks=[{peau:'#8d5524',yeux:'#3b1f0e',haut:'#e63946',bas:'#1d3557',coiffure:'court',cheveux:'#111111',tenue:'tee-shirt'},{peau:'#f1c9a5',yeux:'#14532d',haut:'#2a9d8f',bas:'#333333',coiffure:'afro',cheveux:'#111111',tenue:'pagne'}],scenes=[];
const VOIX={'Légère · homme':'srv:homme','Légère · femme':'srv:femme','Légère · grave':'srv:grave','Légère · enfant':'srv:enfant','Naturelle · femme 1':'fr_FR-siwis-medium','Naturelle · femme 2':'fr_FR-upmc-medium','Naturelle · homme 1':'fr_FR-tom-medium','Naturelle · homme 2':'fr_FR-gilles-low'},
EXPR=['auto','neutre','joyeux','triste','surpris','fâché'],TONS={'très grave':.82,'grave':.91,'normal':1,'aigu':1.12,'enfant':1.28};
let cast=[{nom:'Héros',voix:'Légère · homme',ton:'normal'},{nom:'Tantine',voix:'Légère · femme',ton:'normal'},{nom:'Élève',voix:'Légère · enfant',ton:'normal'},{nom:'Chauffeur',voix:'Légère · grave',ton:'normal'}];
const fix=()=>cast.forEach((c,k)=>{if(!VOIX[c.voix])c.voix=Object.keys(VOIX)[k%4]});
const mood=t=>/fâch|colère|énerv|vite|arrête|sinon/i.test(t)?'fâché':/triste|pleur|hélas|seul|non\.\.\.|dommage/i.test(t)?'triste':/\?|quoi|hein|incroyable|oh\b/i.test(t)?'surpris':/!|bien|content|joie|super|haha|rire/i.test(t)?'joyeux':'neutre';
const PLACES=['rue','maison','immeuble','école','marché','église','hôpital','gare','boutiques','plage'],EVENTS=['rien','taxi','pluie','fête','nuit'],ACTS=['marche','court','danse','debout'];
const CH={coiffure:['court','afro','tresses','chignon','casquette','chauve'],tenue:['tee-shirt','costume','pagne','robe']};
function complete(){looks=[0,1,2,3].map(k=>looks[k]||{...vary(looks[1],k-1),peau:[,,'#c68642','#5c3a21'][k],...(k==3?{tenue:'tee-shirt'}:{})})}
function opts(){complete();const w=$('who'),n=+w.value||0,o=$('opts'),L=looks[n],C=cast[n];w.textContent='';cast.forEach((c,k)=>el('option',w,{value:k,textContent:c.nom}));w.value=n;o.textContent='';
const field=(k,v,list,done,type)=>{const l=el('label',o,{textContent:k}),i=el(list?'select':'input',l);if(list)list.forEach(x=>el('option',i,{textContent:x}));else i.type=type;i.value=v;i[type=='text'?'onchange':'oninput']=()=>done(i.value)};
field('nom',C.nom,null,v=>{C.nom=v.trim()||C.nom;opts();list()},'text');field('voix',C.voix,Object.keys(VOIX),v=>{C.voix=v;revoice(n)});field('ton',C.ton,Object.keys(TONS),v=>{C.ton=v;preview(n)});
field('teint',Object.keys(TEINTS).find(t=>TEINTS[t]==L.peau)||'personnalisé',[...Object.keys(TEINTS),'personnalisé'],v=>{if(TEINTS[v]){L.peau=TEINTS[v];opts();show(cur)}});
for(const k in L)field(k,L[k],CH[k],v=>{L[k]=v;show(cur)},CH[k]?null:'color')}
$('who').onchange=opts;
const guess=line=>{const m=line.match(/^\s*([^:]{1,20}?)\s*:\s*(.+)$/),k=m?cast.findIndex(c=>c.nom.toLowerCase()==m[1].toLowerCase()):-1,t=k<0?line:m[2],s=t.toLowerCase();return{qui:Math.max(k,0),humeur:'auto',texte:t,lieu:PLACES.find(p=>s.includes(p))||(/élève|examen/.test(s)?'école':'rue'),event:EVENTS.find(e=>s.includes(e))||'rien',acte:/cour[st]|huss/.test(s)?'court':/dans(e|er|ent)\b/.test(s)?'danse':'marche'}};
function list(){const o=$('scenes');o.textContent='';scenes.forEach((s,n)=>{const li=el('li',o);const who=el('select',li);cast.forEach((c,k)=>el('option',who,{value:k,textContent:c.nom+' dit :'}));who.value=s.qui||0;who.onchange=()=>{s.qui=+who.value;show(n)};
el('input',li,{value:s.texte,oninput:e=>{s.texte=e.target.value;show(n)}});
for(const [k,v,t] of [['humeur',EXPR,'Expression'],['lieu',PLACES,'Lieu'],['event',EVENTS,'Événement'],['acte',ACTS,'Action']]){const q=el('select',el('label',li,{textContent:t}));v.forEach(x=>el('option',q,{textContent:x}));q.value=s[k]||'auto';q.onchange=()=>{s[k]=q.value;show(n)}}
const b=el('button',li,{textContent:s.voix?'Refaire ma voix':'Enregistrer ma voix'});b.onclick=()=>mic(s,b);if(s.voix)el('button',li,{textContent:'🗑 Supprimer mon enregistrement',onclick:()=>{delete s.voix;list();say('Enregistrement supprimé. Appuie sur « Générer les voix ».')}})})}
$('cut').onclick=()=>{scenes=$('text').value.split(/\n+/).filter(x=>x.trim()).slice(0,12).map(guess);list();show(0)};
let tts;
function loadTts(){if(!tts){const m=el('script',document.head,{type:'importmap'});m.textContent=JSON.stringify({imports:{'onnxruntime-web':'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/esm/ort.min.js'}});
tts=import('https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/dist/vits-web.js')}return tts}
const vid=s=>VOIX[cast[s.qui||0].voix],key=s=>vid(s)+'|'+s.texte,sound=s=>s.voix||(s.gen?.key==key(s)?s.gen.buf:null),rate=s=>TONS[cast[s.qui||0].ton];
const spoken=t=>t.replace(/[\p{Extended_Pictographic}]/gu,'');
async function light(s,voice){const r=await fetch('/api/tts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:spoken(s.texte),voice})});
if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'le serveur de voix ne répond pas ('+r.status+')');return r.arrayBuffer()}
async function natural(s,id,n){const lib=await loadTts();
await lib.download(id,p=>{if(p.total)say(`Scène ${n} : téléchargement de la voix naturelle ${Math.round(p.loaded*100/p.total)} %`)});
return (await lib.predict({text:spoken(s.texte),voiceId:id})).arrayBuffer()}
const has=async id=>(await (await loadTts()).stored().catch(()=>[])).includes(id);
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
else try{data=await ((await has(id))?(await loadTts()).predict({text:spoken(s.texte),voiceId:id}).then(b=>b.arrayBuffer()):natural(s,id,n))}
catch(e){console.error(e);why=e.message;spare++;backup=true;try{await (await loadTts()).remove(id)}catch{}data=await light(s,/femme/.test(cast[s.qui||0].voix)?'femme':'homme')}
s.gen={key:k,spare:backup,buf:await ac.decodeAudioData(data)}}catch(e){console.error(e);why=e.message;fail++}}
$('gen').disabled=false;list();
say(fail?`${fail} voix en échec : ${why}`:spare?`Voix prêtes. ${spare} en voix légère, car la naturelle a échoué : ${why}`:'Voix prêtes. Appuie sur « Voir la vidéo ».')}
let ac,dest,live;
const audio=()=>{if(!ac){ac=new AudioContext();dest=ac.createMediaStreamDestination()}ac.resume()};
async function mic(s,b){if(live){live.stop();return}try{audio();const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];live=new MediaRecorder(st);live.ondataavailable=e=>parts.push(e.data);
live.onstop=async()=>{st.getTracks().forEach(t=>t.stop());live=null;try{s.voix=await ac.decodeAudioData(await new Blob(parts).arrayBuffer());list()}catch{say('Enregistrement illisible, recommence.')}};live.start();b.textContent='Arrêter l’enregistrement'}catch{say('Micro refusé ou indisponible.')}}
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(540,960,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const out=$('c').getContext('2d'),cam=new THREE.PerspectiveCamera(50,9/16,.1,100);let sc,people,car,rain,cur=0,t0=0,playing=false,video,src;
const mats=new Map(),mat=c=>mats.get(c)||mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.6})).get(c);
function add(p,geo,c,x,y,z){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const box=(p,w,h,d,c,x,y,z)=>add(p,new THREE.BoxGeometry(w,h,d),c,x,y,z),ball=(p,r,c,x,y,z)=>add(p,new THREE.SphereGeometry(r,20,16),c,x,y,z),cyl=(p,a,b,h,c,x,y,z,n=20)=>add(p,new THREE.CylinderGeometry(a,b,h,n),c,x,y,z);
// Boîte aux coins arrondis : le look « figurine »
function soft(p,w,h,d,r,c,x,y,z){const geo=new THREE.BoxGeometry(w,h,d,10,10,10),a=geo.attributes.position,v=new THREE.Vector3(),q=new THREE.Vector3(),n=geo.attributes.normal;
for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);q.set(Math.max(r-w/2,Math.min(w/2-r,v.x)),Math.max(r-h/2,Math.min(h/2-r,v.y)),Math.max(r-d/2,Math.min(d/2-r,v.z)));v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(q);a.setXYZ(i,v.x,v.y,v.z)}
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
[[-4,7.5],[1,8.6],[5,7]].forEach(([x,y])=>[[0,0,.8],[.8,-.1,.6],[-.8,-.15,.55]].forEach(([a,b,r])=>ball(sc,r,night?'#3b3670':'#ffffff',x+a,y+b,-11)))}
// Expression (humeur), bouche (o : 0 fermée, 1 grande ouverte) et clignement
function face(p,m,o,T){const f=p.face,blink=(T+f.seed)%3.4<.12,sur=m=='surpris';
f.eyes.forEach(e=>e.scale.set(sur?1.18:1,blink?.1:sur?1.2:m=='joyeux'?.82:m=='fâché'?.75:1,1));
f.brows.forEach((b,k)=>{const a=k?1:-1;b.rotation.z=a*(m=='fâché'?.42:m=='triste'?-.38:-.06);b.position.y=m=='surpris'?.33:m=='fâché'?.2:.25});
const talk=o>.07;f.open.visible=talk||sur;const h=talk?.2+o*.85:.6;f.open.scale.set(sur&&!talk?.6:1-o*.15+(m=='joyeux'?.15:0),h,1);
f.teeth.visible=o>.25;f.tongue.visible=o>.4;f.smile.visible=!f.open.visible&&m=='joyeux';f.frown.visible=!f.open.visible&&(m=='triste'||m=='fâché');f.flat.visible=!f.open.visible&&m=='neutre'}
function mouth(s,dt){if(!playing)return 0;const b=sound(s);
if(b){const d=b.getChannelData(0),i=Math.floor(dt*rate(s)*b.sampleRate);if(i>=d.length)return 0;let sum=0,n=0;for(let j=i;j<Math.min(d.length,i+1100);j+=4){sum+=d[j]*d[j];n++}return Math.min(1,Math.sqrt(sum/n)*6)}
return dt<Math.min(3,s.texte.length/14)?Math.abs(Math.sin(dt*13))*(.6+.4*Math.sin(dt*5)):0}
function house(x,w,h,c,roof,floors){box(sc,w,h,2,c,x,h/2,-6);if(roof=='cone'){const r=cyl(sc,0,w*.8,1.2,'#9d0208',x,h+.6,-6,4);r.rotation.y=Math.PI/4}else box(sc,w+.3,.25,2.3,roof,x,h+.1,-6);
for(let f=0;f<floors;f++)[-1,1].forEach(a=>box(sc,.55,.6,.1,'#bde0fe',x+a*w/4,1.9+f*1.2,-4.95));box(sc,.7,1.3,.1,'#5a3825',x,.65,-4.95)}
function place(l){if(l=='plage'){box(sc,40,.1,18,'#1d8fc4',0,.02,-14);[-4,4].forEach(x=>{cyl(sc,.15,.25,3,'#6f4e37',x,1.5,-4);[-1,0,1].forEach(a=>ball(sc,.6,'#2d8a47',x+a*.7,3.1-Math.abs(a)*.3,-4))})}
else if(l=='marché')[-3.2,0,3.2].forEach((x,k)=>{box(sc,2.4,1,1,'#8a5a3b',x,.5,-4);cyl(sc,0,1.8,.9,['#e63946','#2a9d8f','#ffb703'][k],x,3,-4,8);cyl(sc,.06,.06,2.6,'#555',x,1.3,-4.4);[-.6,0,.6].forEach(a=>ball(sc,.22,'#f77f00',x+a,1.2,-3.7))});
else if(l=='église'){house(0,3.4,3.5,'#f1e3c6','cone',1);box(sc,1.2,6,1,'#e6d3a8',-2.5,3,-6);box(sc,.12,1,.12,'#333',-2.5,6.6,-6);box(sc,.6,.12,.12,'#333',-2.5,6.8,-6)}
else if(l=='hôpital'){house(0,8,4,'#f8fafc','#94a3b8',2);box(sc,1.1,.3,.1,'#dc2626',0,4.6,-4.9);box(sc,.3,1.1,.1,'#dc2626',0,4.6,-4.9)}
else if(l=='école'){house(0,9,3.6,'#f4d35e','#9d0208',1);cyl(sc,.05,.05,4,'#ccc',5,2,-4);box(sc,1,.6,.05,'#15803d',5.5,3.7,-4)}
else if(l=='gare'){house(0,7,3.2,'#e8c39e','#7f1d1d',1);cyl(sc,.7,.7,.2,'#fff',0,4,-5).rotation.x=Math.PI/2;box(sc,40,.1,.15,'#444',0,.05,-3.6)}
else if(l=='immeuble')[[-3.6,6],[0,8],[3.6,5]].forEach(([x,h],k)=>house(x,3,h,['#64748b','#a5b4fc','#f9a8d4'][k],'#334155',Math.floor(h/1.4)-1));
else if(l=='boutiques')[-3.4,0,3.4].forEach((x,k)=>{house(x,3,2.8,['#fb7185','#34d399','#60a5fa'][k],'#1f2937',0);box(sc,3,.2,1,'#fde047',x,1.9,-4.5)});
else [-4,0,4].forEach((x,k)=>house(x,3,[2.8,3.4,3][k],['#e07a5f','#f2e9e4','#81b29a'][k],k==1?'#6b705c':'cone',1))}
function show(n){const s=scenes[cur=n];if(!s)return;sc?.traverse(o=>o.geometry?.dispose());sc=new THREE.Scene();car=rain=null;const night=s.event=='nuit'||s.event=='fête';
sc.background=new THREE.Color(night?'#1e1b4b':s.event=='pluie'?'#64748b':'#8ecdf7');sc.add(new THREE.HemisphereLight(0xffffff,0x443355,night?.4:.65));const d=new THREE.DirectionalLight(0xfff1dd,night?.4:.75);d.position.set(3,8,6);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.bias=-.001;Object.assign(d.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sc.add(d);
box(sc,40,.2,40,s.lieu=='plage'?'#f1d18a':'#a8957a',0,-.1,0);place(s.lieu);decor(s.lieu,night);
complete();const q=s.qui||0;people=[q,...[0,1,2,3].filter(k=>k!=q)].map((k,i)=>person(looks[k],[0,-1.55,1.55,-.9][i],[1.4,-.2,-.5,-1.7][i]));
if(s.event=='taxi'){car=new THREE.Group();box(car,2.6,.7,1.3,'#ffd000',0,.65,0);box(car,1.4,.6,1.2,'#264653',0,1.3,0);[-.8,.8].forEach(x=>cyl(car,.33,.33,1.45,'#111',x,.33,0).rotation.x=Math.PI/2);car.position.z=-2.2;sc.add(car)}
if(s.event=='pluie')rain=Array.from({length:150},()=>box(sc,.02,.4,.02,'#dbeafe',Math.random()*10-5,Math.random()*7,Math.random()*8-4))}
function start(n){show(n);t0=performance.now();if(src){src.stop();src=null}const v=sound(scenes[n]);if(v){src=ac.createBufferSource();src.buffer=v;src.playbackRate.value=rate(scenes[n]);src.connect(dest);src.connect(ac.destination);src.start()}playing=true}
function loop(t){requestAnimationFrame(loop);const s=scenes[cur];if(!s)return;const dt=(t-t0)/1000,T=t/1000;
if(playing&&dt>(sound(s)?sound(s).duration/rate(s)+.4:3.5)){if(cur<scenes.length-1)return start(cur+1);playing=false;if(video?.state=='recording')video.stop()}
const hum=s.humeur&&s.humeur!='auto'?s.humeur:mood(s.texte),o=mouth(s,dt);
people.forEach((p,i)=>{const talker=!i,a=i&&s.acte!='danse'?'debout':s.acte,w=a=='marche'||a=='court'?Math.sin(T*(a=='court'?14:8))*.8:0,h=p.face.h;
p.limbs.forEach((l,k)=>{l.rotation.x=k==0||k==3?w:-w;l.rotation.z=a=='danse'&&k>1?(k==2?-1:1)*(2.5+Math.sin(T*7)*.4):0});
// Gestes et tête de celui qui parle
if(talker&&playing&&!w&&a!='danse'){const arm=p.limbs[2],arm2=p.limbs[3],g=Math.sin(T*5);
if(hum=='joyeux'){arm.rotation.z=-.7-g*.25;arm2.rotation.z=.7+g*.25}else if(hum=='surpris'){arm.rotation.z=-1.2;arm2.rotation.z=1.2}else if(hum=='fâché'){arm2.rotation.x=-1.4+Math.sin(T*14)*.25}else if(hum!='triste'){arm2.rotation.x=-.5-g*.3}}
h.rotation.set(talker?(hum=='triste'?.18:0)+o*.07:0,talker?0:p.position.x<0?.45:-.45,talker&&playing?Math.sin(T*3)*.05:0);
p.position.y=a=='danse'?Math.abs(Math.sin(T*7))*.3:talker&&playing&&hum=='joyeux'?Math.abs(Math.sin(T*6))*.08:0;
face(p,talker?hum:hum=='joyeux'?'joyeux':hum=='fâché'?'surpris':'neutre',talker?o:0,T)});
if(car)car.position.x=(T*3)%14-7;rain?.forEach(r=>r.position.y=(r.position.y+6.8)%7);
cam.position.set(Math.sin(dt*.3)*.6,2.8,7.4-Math.min(dt,5)*.2);cam.lookAt(0,1.75,-.2);R.render(sc,cam);out.drawImage(R.domElement,0,0);
out.font='900 40px system-ui';out.textAlign='center';out.lineWidth=10;out.lineJoin='round';out.strokeStyle='#000';out.fillStyle='#ffe814';out.font='800 26px system-ui';const nom=cast[s.qui||0].nom;out.strokeText(nom,270,710);out.fillStyle='#fff';out.fillText(nom,270,710);out.font='900 40px system-ui';out.fillStyle='#ffe814';const lines=[''];s.texte.split(' ').forEach(w=>{const n=(lines.at(-1)+' '+w).trim();out.measureText(n).width>480&&lines.at(-1)?lines.push(w):lines[lines.length-1]=n});lines.forEach((l,k)=>{out.strokeText(l,270,760+k*50);out.fillText(l,270,760+k*50)})}
const stop=()=>{if(video?.state=='recording'){video.onstop=null;video.stop()}};
$('play').onclick=()=>{audio();stop();if(scenes.length)start(0)};
$('rec').onclick=()=>{if(!window.MediaRecorder||!scenes.length)return say('Export impossible sur ce navigateur.');audio();stop();const type=MediaRecorder.isTypeSupported('video/mp4')?'mp4':'webm',st=$('c').captureStream(30),parts=[];st.addTrack(dest.stream.getAudioTracks()[0].clone());
video=new MediaRecorder(st,{mimeType:'video/'+type});video.ondataavailable=e=>parts.push(e.data);video.onstop=()=>{const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(parts,{type:'video/'+type})),download:'dans-cette-ville.'+type});a.click();say('Vidéo téléchargée.')};start(0);video.start();say('Enregistrement… garde la page ouverte.')};
const store={get:k=>{try{return localStorage.getItem(k)||''}catch{return ''}},set:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}};
let token=store.get('token');$('key').value=store.get('claudeKey');$('key').oninput=e=>store.set('claudeKey',e.target.value.trim());
function session(name){$('out').hidden=!!token;$('in').hidden=!token;$('user').textContent=name||store.get('user')}
function logout(){token='';store.set('token');store.set('user');session()}
async function api(path,method,body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json',authorization:'Bearer '+token,'x-claude-key':$('key').value.trim()},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('Pas de connexion au serveur. Il se réveille peut-être : attends 1 minute et réessaie.')});
const j=await r.json().catch(()=>({error:'Le serveur ne répond pas correctement ('+r.status+')'}));if(!r.ok){if(r.status==401&&path=='data')logout();throw Error(j.error)}return j}
// Affiche le résultat près du bouton et en bas de l'écran
const act=(btn,msg,wait,f)=>$(btn).onclick=async()=>{const show=t=>{if(msg)$(msg).textContent=t;say(t)};$(btn).disabled=true;show(wait);try{show(await f())}catch(e){show(e.message)}$(btn).disabled=false};
const project=()=>({looks,cast,scenes:scenes.map(({voix,gen,...s})=>s)});
async function load(){const d=await api('data','GET');if(d.looks)looks=d.looks;if(d.cast)cast=d.cast;fix();if(d.scenes?.length){scenes=d.scenes;$('text').value=d.scenes.map(s=>cast[s.qui||0].nom+' : '+s.texte).join('\n');list();show(0)}opts()}
for(const [m,btn] of [['login','login'],['register','register']])act(btn,'accMsg','Un instant…',async()=>{const j=await api(m,'POST',{name:$('name').value,pass:$('pass').value});
token=j.token;store.set('token',token);store.set('user',j.name);$('pass').value='';session(j.name);
if(m=='login')await load();else await api('data','PUT',project());return m=='login'?'Connecté. Ton projet est chargé.':'Compte créé. Tu es connecté.'});
act('save','accMsg','Sauvegarde…',async()=>{await api('data','PUT',project());return 'Projet sauvegardé.'});
$('logout').onclick=()=>{logout();$('accMsg').textContent='Déconnecté.'};
$('see').onchange=e=>$('pass').type=e.target.checked?'text':'password';
$('pass').onkeydown=e=>{if(e.key=='Enter')$('login').click()};
const prompt_=()=>`Écris une histoire drôle en français pour TikTok, format « Dans cette ville, tout le monde… sauf moi ». 6 à 10 répliques courtes, une par ligne, au format « Nom : phrase ». Les seuls noms autorisés : ${cast.map(c=>c.nom).join(', ')}. Pas de titre, pas de numéro. Idée : ${$('idea').value.slice(0,500)||'libre'}`;
act('ai',null,'Claude écrit…',async()=>{$('text').value=(await api('story','POST',{prompt:prompt_()})).text;$('cut').click();return 'Histoire prête.'});
act('test','keyMsg','Test de la clé…',async()=>{await api('check-key','POST',{});return 'Claude est bien relié ✔'});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(prompt_());say('Consigne copiée. Colle-la sur claude.ai, puis colle la réponse dans l’histoire.')}catch{$('text').value=prompt_();say('Copie ce texte, puis colle-le sur claude.ai.')}};
session();
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>['story','perso','account'].forEach(id=>{$(id).hidden=id!=b.dataset.t;document.querySelector(`[data-t=${id}]`).classList.toggle('on',id==b.dataset.t)}));
fix();opts();$('cut').click();say('');requestAnimationFrame(loop);if(token)load().catch(e=>say(e.message));
