const $=i=>document.getElementById(i),say=t=>$('msg').textContent=t,el=(t,p,props={})=>p.appendChild(Object.assign(document.createElement(t),props));
let looks=[{peau:'#8d5524',yeux:'#3b1f0e',haut:'#e63946',bas:'#1d3557',coiffure:'court',cheveux:'#111111',tenue:'tee-shirt'},{peau:'#6f4025',yeux:'#14532d',haut:'#2a9d8f',bas:'#333333',coiffure:'afro',cheveux:'#111111',tenue:'pagne'}],scenes=[];
const VOIX={'Femme 1':'fr_FR-siwis-medium','Femme 2':'fr_FR-upmc-medium','Homme 1':'fr_FR-tom-medium','Homme 2':'fr_FR-gilles-low'},TONS={'très grave':.82,'grave':.91,'normal':1,'aigu':1.12,'enfant':1.28};
let cast=[{nom:'Héros',voix:'Homme 1',ton:'normal'},{nom:'Tantine',voix:'Femme 1',ton:'normal'},{nom:'Élève',voix:'Femme 2',ton:'enfant'},{nom:'Chauffeur',voix:'Homme 2',ton:'grave'}];
const PLACES=['rue','maison','immeuble','école','marché','église','hôpital','gare','boutiques','plage'],EVENTS=['rien','taxi','pluie','fête','nuit'],ACTS=['marche','court','danse','debout'];
const CH={coiffure:['court','afro','tresses','chignon','casquette','chauve'],tenue:['tee-shirt','costume','pagne','robe']};
function complete(){looks=[0,1,2,3].map(k=>looks[k]||{...vary(looks[1],k-1),...(k==3?{tenue:'tee-shirt'}:{})})}
function opts(){complete();const w=$('who'),n=+w.value||0,o=$('opts'),L=looks[n],C=cast[n];w.textContent='';cast.forEach((c,k)=>el('option',w,{value:k,textContent:c.nom}));w.value=n;o.textContent='';
const field=(k,v,list,done,type)=>{const l=el('label',o,{textContent:k}),i=el(list?'select':'input',l);if(list)list.forEach(x=>el('option',i,{textContent:x}));else i.type=type;i.value=v;i[type=='text'?'onchange':'oninput']=()=>done(i.value)};
field('nom',C.nom,null,v=>{C.nom=v.trim()||C.nom;opts();list()},'text');field('voix',C.voix,Object.keys(VOIX),v=>C.voix=v);field('ton',C.ton,Object.keys(TONS),v=>C.ton=v);
for(const k in L)field(k,L[k],CH[k],v=>{L[k]=v;show(cur)},CH[k]?null:'color')}
$('who').onchange=opts;
const guess=line=>{const m=line.match(/^\s*([^:]{1,20}?)\s*:\s*(.+)$/),k=m?cast.findIndex(c=>c.nom.toLowerCase()==m[1].toLowerCase()):-1,t=k<0?line:m[2],s=t.toLowerCase();return{qui:Math.max(k,0),texte:t,lieu:PLACES.find(p=>s.includes(p))||(/élève|examen/.test(s)?'école':'rue'),event:EVENTS.find(e=>s.includes(e))||'rien',acte:/cour[st]|huss/.test(s)?'court':/dans(e|er|ent)\b/.test(s)?'danse':'marche'}};
function list(){const o=$('scenes');o.textContent='';scenes.forEach((s,n)=>{const li=el('li',o);const who=el('select',li);cast.forEach((c,k)=>el('option',who,{value:k,textContent:c.nom+' dit :'}));who.value=s.qui||0;who.onchange=()=>{s.qui=+who.value;show(n)};
el('input',li,{value:s.texte,oninput:e=>{s.texte=e.target.value;show(n)}});
for(const [k,v] of [['lieu',PLACES],['event',EVENTS],['acte',ACTS]]){const q=el('select',li);v.forEach(x=>el('option',q,{textContent:x}));q.value=s[k];q.onchange=()=>{s[k]=q.value;show(n)}}
const b=el('button',li,{textContent:s.voix?'Refaire ma voix':'Enregistrer ma voix'});b.onclick=()=>mic(s,b)})}
$('cut').onclick=()=>{scenes=$('text').value.split(/\n+/).filter(x=>x.trim()).slice(0,12).map(guess);list();show(0)};
let tts;
function loadTts(){if(!tts){const m=el('script',document.head,{type:'importmap'});m.textContent=JSON.stringify({imports:{'onnxruntime-web':'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/esm/ort.min.js'}});
tts=import('https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/dist/vits-web.js')}return tts}
const key=s=>VOIX[cast[s.qui||0].voix]+'|'+s.texte,sound=s=>s.voix||(s.gen?.key==key(s)?s.gen.buf:null),rate=s=>TONS[cast[s.qui||0].ton];
const gen=el('button',$('scenes').parentNode,{textContent:'Générer les voix gratuites',className:'go'});
gen.onclick=async()=>{const todo=scenes.filter(s=>!sound(s));if(!todo.length)return say('Toutes les scènes ont déjà une voix.');audio();gen.disabled=true;
try{const lib=await loadTts();for(const [n,s] of todo.entries()){const k=key(s);say(`Voix ${n+1}/${todo.length}… (la première fois, chaque voix se télécharge)`);
const wav=await lib.predict({text:s.texte,voiceId:k.split('|')[0]});s.gen={key:k,buf:await ac.decodeAudioData(await wav.arrayBuffer())}}say('Voix prêtes. Clique sur « Voir la vidéo ».')}
catch(e){console.error(e);say('Impossible de générer les voix. Vérifie la connexion, ou enregistre ta voix.')}gen.disabled=false};
let ac,dest,live;
const audio=()=>{if(!ac){ac=new AudioContext();dest=ac.createMediaStreamDestination()}ac.resume()};
async function mic(s,b){if(live){live.stop();return}try{audio();const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];live=new MediaRecorder(st);live.ondataavailable=e=>parts.push(e.data);
live.onstop=async()=>{st.getTracks().forEach(t=>t.stop());live=null;try{s.voix=await ac.decodeAudioData(await new Blob(parts).arrayBuffer());b.textContent='Refaire ma voix'}catch{say('Enregistrement illisible, recommence.')}};live.start();b.textContent='Arrêter l’enregistrement'}catch{say('Micro refusé ou indisponible.')}}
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
const h=new THREE.Group();h.position.set(0,2.36,0);g.add(h);soft(h,1,.9,.84,.3,S,0,0,0);[-1,1].forEach(a=>{ball(h,.11,S,a*.5,-.03,0);
const e=ball(h,.13,'#ffffff',a*.21,.04,.39);e.scale.set(1,1.15,.45);const i=ball(h,.08,L.yeux,a*.2,.03,.44);i.scale.z=.45;ball(h,.04,'#050505',a*.2,.03,.475).scale.z=.4;ball(h,.022,'#ffffff',a*.2+.03,.07,.49);
const b=soft(h,.22,.055,.05,.02,L.coiffure=='chauve'?shade(S,.5):H,a*.22,.24,.43);b.rotation.z=a*-.08;const j=ball(h,.07,'#e5737f',a*.34,-.14,.385);j.scale.set(1.2,.7,.25)});
ball(h,.05,shade(S,.88),0,-.09,.43);g.mouth=soft(h,.2,.055,.05,.02,'#5c0f16',0,-.25,.42);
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
people.forEach((p,i)=>{const a=i&&s.acte!='danse'?'debout':s.acte,w=a=='marche'||a=='court'?Math.sin(T*(a=='court'?14:8))*.8:0;p.limbs.forEach((l,k)=>{l.rotation.x=k==0||k==3?w:-w;l.rotation.z=a=='danse'&&k>1?(k==2?-1:1)*(2.5+Math.sin(T*7)*.4):0});p.position.y=a=='danse'?Math.abs(Math.sin(T*7))*.3:0;p.mouth.scale.y=!i&&playing?1+Math.abs(Math.sin(T*15))*3:1});
if(car)car.position.x=(T*3)%14-7;rain?.forEach(r=>r.position.y=(r.position.y+6.8)%7);
cam.position.set(Math.sin(dt*.3)*1.1,3,8.8-Math.min(dt,6)*.25);cam.lookAt(0,1.75,-.8);R.render(sc,cam);out.drawImage(R.domElement,0,0);
out.font='900 40px system-ui';out.textAlign='center';out.lineWidth=10;out.lineJoin='round';out.strokeStyle='#000';out.fillStyle='#ffe814';out.font='800 26px system-ui';const nom=cast[s.qui||0].nom;out.strokeText(nom,270,700);out.fillStyle='#fff';out.fillText(nom,270,700);out.font='900 40px system-ui';out.fillStyle='#ffe814';const lines=[''];s.texte.split(' ').forEach(w=>{const n=(lines.at(-1)+' '+w).trim();out.measureText(n).width>480&&lines.at(-1)?lines.push(w):lines[lines.length-1]=n});lines.forEach((l,k)=>{out.strokeText(l,270,750+k*50);out.fillText(l,270,750+k*50)})}
const stop=()=>{if(video?.state=='recording'){video.onstop=null;video.stop()}};
$('play').onclick=()=>{audio();stop();if(scenes.length)start(0)};
$('rec').onclick=()=>{if(!window.MediaRecorder||!scenes.length)return say('Export impossible sur ce navigateur.');audio();stop();const type=MediaRecorder.isTypeSupported('video/mp4')?'mp4':'webm',st=$('c').captureStream(30),parts=[];st.addTrack(dest.stream.getAudioTracks()[0].clone());
video=new MediaRecorder(st,{mimeType:'video/'+type});video.ondataavailable=e=>parts.push(e.data);video.onstop=()=>{const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(parts,{type:'video/'+type})),download:'dans-cette-ville.'+type});a.click();say('Vidéo téléchargée.')};start(0);video.start();say('Enregistrement… garde la page ouverte.')};
let token=localStorage.token;$('key').value=localStorage.claudeKey||'';$('key').onchange=e=>localStorage.claudeKey=e.target.value.trim();
async function api(path,method,body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json',authorization:'Bearer '+token,'x-claude-key':$('key').value.trim()},body:body&&JSON.stringify(body)}),j=await r.json();if(!r.ok)throw Error(j.error);return j}
const safe=f=>async()=>{try{await f()}catch(e){say(e.message)}};
async function load(){const d=await api('data','GET');if(d.looks)looks=d.looks;if(d.cast)cast=d.cast;if(d.scenes?.length){scenes=d.scenes;$('text').value=d.scenes.map(s=>s.texte).join('\n');list();show(0)}opts()}
for(const m of ['login','register'])$(m).onclick=safe(async()=>{const j=await api(m,'POST',{name:$('name').value,pass:$('pass').value});token=localStorage.token=j.token;if(m=='login')await load();say('Bienvenue '+j.name)});
$('save').onclick=safe(async()=>{await api('data','PUT',{looks,cast,scenes:scenes.map(({voix,gen,...s})=>s)});say('Projet sauvegardé.')});
$('ai').onclick=safe(async()=>{say('Claude écrit…');$('text').value=(await api('story','POST',{idea:$('idea').value})).text;$('cut').click();say('Histoire prête.')});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>['story','perso','account'].forEach(id=>{$(id).hidden=id!=b.dataset.t;document.querySelector(`[data-t=${id}]`).classList.toggle('on',id==b.dataset.t)}));
opts();$('cut').click();requestAnimationFrame(loop);if(token)load().catch(()=>{});
