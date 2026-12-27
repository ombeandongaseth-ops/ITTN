const $=i=>document.getElementById(i),say=t=>$('msg').textContent=t,el=(t,p,props={})=>p.appendChild(Object.assign(document.createElement(t),props));
let looks=[{peau:'#8d5524',yeux:'#3b1f0e',haut:'#e63946',bas:'#1d3557',coiffure:'court',cheveux:'#111111',tenue:'tee-shirt'},{peau:'#6f4025',yeux:'#14532d',haut:'#2a9d8f',bas:'#333333',coiffure:'afro',cheveux:'#111111',tenue:'pagne'}],scenes=[];
const PLACES=['rue','maison','immeuble','école','marché','église','hôpital','gare','boutiques','plage'],EVENTS=['rien','taxi','pluie','fête','nuit'],ACTS=['marche','court','danse','debout'];
const CH={coiffure:['court','afro','tresses','chignon','casquette','chauve'],tenue:['tee-shirt','costume','pagne','robe']};
function opts(){const o=$('opts'),L=looks[$('who').value];o.textContent='';for(const k in L){const l=el('label',o,{textContent:k}),i=el(CH[k]?'select':'input',l);if(CH[k])CH[k].forEach(v=>el('option',i,{textContent:v}));else i.type='color';i.value=L[k];i.oninput=()=>{L[k]=i.value;show(cur)}}}
$('who').onchange=opts;
const guess=t=>{const s=t.toLowerCase();return{texte:t,lieu:PLACES.find(p=>s.includes(p))||(/élève|examen/.test(s)?'école':'rue'),event:EVENTS.find(e=>s.includes(e))||'rien',acte:/cour[st]|huss/.test(s)?'court':/dans(e|er|ent)\b/.test(s)?'danse':'marche'}};
function list(){const o=$('scenes');o.textContent='';scenes.forEach((s,n)=>{const li=el('li',o);el('input',li,{value:s.texte,oninput:e=>{s.texte=e.target.value;show(n)}});
for(const [k,v] of [['lieu',PLACES],['event',EVENTS],['acte',ACTS]]){const q=el('select',li);v.forEach(x=>el('option',q,{textContent:x}));q.value=s[k];q.onchange=()=>{s[k]=q.value;show(n)}}
const b=el('button',li,{textContent:s.voix?'Refaire ma voix':'Enregistrer ma voix'});b.onclick=()=>mic(s,b)})}
$('cut').onclick=()=>{scenes=$('text').value.split(/\n+/).filter(x=>x.trim()).slice(0,12).map(guess);list();show(0)};
let ac,dest,live;
const audio=()=>{if(!ac){ac=new AudioContext();dest=ac.createMediaStreamDestination()}ac.resume()};
async function mic(s,b){if(live){live.stop();return}try{audio();const st=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[];live=new MediaRecorder(st);live.ondataavailable=e=>parts.push(e.data);
live.onstop=async()=>{st.getTracks().forEach(t=>t.stop());live=null;try{s.voix=await ac.decodeAudioData(await new Blob(parts).arrayBuffer());b.textContent='Refaire ma voix'}catch{say('Enregistrement illisible, recommence.')}};live.start();b.textContent='Arrêter l’enregistrement'}catch{say('Micro refusé ou indisponible.')}}
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(540,960,false);
const out=$('c').getContext('2d'),cam=new THREE.PerspectiveCamera(50,9/16,.1,100);let sc,people,car,rain,cur=0,t0=0,playing=false,video,src;
function add(p,geo,c,x,y,z){const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m}
const box=(p,w,h,d,c,x,y,z)=>add(p,new THREE.BoxGeometry(w,h,d),c,x,y,z),ball=(p,r,c,x,y,z)=>add(p,new THREE.SphereGeometry(r,20,16),c,x,y,z),cyl=(p,a,b,h,c,x,y,z,n=16)=>add(p,new THREE.CylinderGeometry(a,b,h,n),c,x,y,z);
function person(L,x,z){const g=new THREE.Group(),H=L.cheveux;g.position.set(x,0,z);
box(g,.75,.9,.42,L.haut,0,1.35,0);ball(g,.38,L.peau,0,2.15,0);
[-.13,.13].forEach(e=>{ball(g,.085,'#fff',e,2.2,.33);ball(g,.048,L.yeux,e,2.2,.4)});g.mouth=box(g,.2,.05,.05,'#4a0d0d',0,1.98,.35);
if(L.coiffure!='chauve'){ball(g,L.coiffure=='afro'?.55:.4,H,0,L.coiffure=='afro'?2.45:2.3,-.12);if(L.coiffure=='tresses')[-.38,.38].forEach(a=>cyl(g,.07,.05,.8,H,a,1.9,-.05));if(L.coiffure=='chignon')ball(g,.19,H,0,2.73,-.1);if(L.coiffure=='casquette'){cyl(g,.36,.4,.2,L.haut,0,2.5,0);box(g,.45,.05,.35,L.haut,0,2.43,.4)}}
if(L.tenue=='costume'){box(g,.24,.7,.02,'#fff',0,1.43,.22);box(g,.08,.55,.02,'#b91c1c',0,1.43,.24)}if(L.tenue=='robe'||L.tenue=='pagne')cyl(g,.38,.62,L.tenue=='robe'?.8:.65,L.tenue=='robe'?L.haut:L.bas,0,.65,0);
g.limbs=[[-.2,.9,L.bas],[.2,.9,L.bas],[-.52,1.75,L.peau],[.52,1.75,L.peau]].map(([a,b,c])=>{const p=new THREE.Group();p.position.set(a,b,0);cyl(p,.13,.11,.88,c,0,-.44,0);g.add(p);return p});sc.add(g);return g}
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
function show(n){const s=scenes[cur=n];if(!s)return;sc=new THREE.Scene();car=rain=null;const night=s.event=='nuit'||s.event=='fête';
sc.background=new THREE.Color(night?'#1e1b4b':s.event=='pluie'?'#64748b':'#8ecdf7');sc.add(new THREE.HemisphereLight(0xffffff,0x443355,night?.6:.9));const d=new THREE.DirectionalLight(0xffffff,.5);d.position.set(3,8,6);sc.add(d);
box(sc,40,.2,40,s.lieu=='plage'?'#f1d18a':'#a8957a',0,-.1,0);place(s.lieu);
people=[person(looks[0],0,1.4),...[-1.5,1.5,-2.2].map((x,k)=>person(looks[1],x,-.5-k*.4))];
if(s.event=='taxi'){car=new THREE.Group();box(car,2.6,.7,1.3,'#ffd000',0,.65,0);box(car,1.4,.6,1.2,'#264653',0,1.3,0);[-.8,.8].forEach(x=>cyl(car,.33,.33,1.45,'#111',x,.33,0).rotation.x=Math.PI/2);car.position.z=-2.2;sc.add(car)}
if(s.event=='pluie')rain=Array.from({length:150},()=>box(sc,.02,.4,.02,'#dbeafe',Math.random()*10-5,Math.random()*7,Math.random()*8-4))}
function start(n){show(n);t0=performance.now();if(src){src.stop();src=null}const v=scenes[n].voix;if(v){src=ac.createBufferSource();src.buffer=v;src.connect(dest);src.connect(ac.destination);src.start()}playing=true}
function loop(t){requestAnimationFrame(loop);const s=scenes[cur];if(!s)return;const dt=(t-t0)/1000,T=t/1000;
if(playing&&dt>(s.voix?s.voix.duration+.4:3.5)){if(cur<scenes.length-1)return start(cur+1);playing=false;if(video?.state=='recording')video.stop()}
people.forEach((p,i)=>{const a=i&&s.acte!='danse'?'debout':s.acte,w=a=='marche'||a=='court'?Math.sin(T*(a=='court'?14:8))*.8:0;p.limbs.forEach((l,k)=>{l.rotation.x=k==0||k==3?w:-w;l.rotation.z=a=='danse'&&k>1?(k==2?-1:1)*(2.5+Math.sin(T*7)*.4):0});p.position.y=a=='danse'?Math.abs(Math.sin(T*7))*.3:0;p.mouth.scale.y=!i&&playing?1+Math.abs(Math.sin(T*15))*3:1});
if(car)car.position.x=(T*3)%14-7;rain?.forEach(r=>r.position.y=(r.position.y+6.8)%7);
cam.position.set(Math.sin(dt*.3)*1.4,3.4,9.6-Math.min(dt,6)*.3);cam.lookAt(0,1.8,-1.5);R.render(sc,cam);out.drawImage(R.domElement,0,0);
out.font='900 32px system-ui';out.textAlign='center';out.lineWidth=8;out.strokeStyle='#000';out.fillStyle='#fff';const lines=[''];s.texte.split(' ').forEach(w=>{const n=(lines.at(-1)+' '+w).trim();out.measureText(n).width>480&&lines.at(-1)?lines.push(w):lines[lines.length-1]=n});lines.forEach((l,k)=>{out.strokeText(l,270,740+k*42);out.fillText(l,270,740+k*42)})}
const stop=()=>{if(video?.state=='recording'){video.onstop=null;video.stop()}};
$('play').onclick=()=>{audio();stop();if(scenes.length)start(0)};
$('rec').onclick=()=>{if(!window.MediaRecorder||!scenes.length)return say('Export impossible sur ce navigateur.');audio();stop();const type=MediaRecorder.isTypeSupported('video/mp4')?'mp4':'webm',st=$('c').captureStream(30),parts=[];st.addTrack(dest.stream.getAudioTracks()[0].clone());
video=new MediaRecorder(st,{mimeType:'video/'+type});video.ondataavailable=e=>parts.push(e.data);video.onstop=()=>{const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(parts,{type:'video/'+type})),download:'dans-cette-ville.'+type});a.click();say('Vidéo téléchargée.')};start(0);video.start();say('Enregistrement… garde la page ouverte.')};
let token=localStorage.token;$('key').value=localStorage.claudeKey||'';$('key').onchange=e=>localStorage.claudeKey=e.target.value.trim();
async function api(path,method,body){const r=await fetch('/api/'+path,{method,headers:{'content-type':'application/json',authorization:'Bearer '+token,'x-claude-key':$('key').value.trim()},body:body&&JSON.stringify(body)}),j=await r.json();if(!r.ok)throw Error(j.error);return j}
const safe=f=>async()=>{try{await f()}catch(e){say(e.message)}};
async function load(){const d=await api('data','GET');if(d.looks)looks=d.looks;if(d.scenes?.length){scenes=d.scenes;$('text').value=d.scenes.map(s=>s.texte).join('\n');list();show(0)}opts()}
for(const m of ['login','register'])$(m).onclick=safe(async()=>{const j=await api(m,'POST',{name:$('name').value,pass:$('pass').value});token=localStorage.token=j.token;if(m=='login')await load();say('Bienvenue '+j.name)});
$('save').onclick=safe(async()=>{await api('data','PUT',{looks,scenes:scenes.map(({voix,...s})=>s)});say('Projet sauvegardé.')});
$('ai').onclick=safe(async()=>{say('Claude écrit…');$('text').value=(await api('story','POST',{idea:$('idea').value})).text;$('cut').click();say('Histoire prête.')});
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>['story','perso','account'].forEach(id=>{$(id).hidden=id!=b.dataset.t;document.querySelector(`[data-t=${id}]`).classList.toggle('on',id==b.dataset.t)}));
opts();$('cut').click();requestAnimationFrame(loop);if(token)load().catch(()=>{});
