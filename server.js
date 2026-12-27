import express from 'express';
import crypto from 'node:crypto';
import {promisify} from 'node:util';
import pg from 'pg';
import text2wav from 'text2wav';
const {DATABASE_URL,JWT_SECRET,PORT=3000,CLAUDE_MODEL='claude-haiku-5-5',NODE_ENV}=process.env;
// Tolère les erreurs de copier-coller (espaces, guillemets, préfixe « psql ») et fixe le mode SSL
const url=DATABASE_URL?.trim().replace(/^psql\s+/,'').replace(/^['"]+|['"]+$/g,'').replace(/sslmode=(prefer|require|verify-ca)\b/,'sslmode=verify-full');
if(NODE_ENV==='production'&&(!url||!JWT_SECRET))throw new Error('DATABASE_URL et JWT_SECRET sont obligatoires');
const secret=JWT_SECRET||crypto.randomBytes(32).toString('hex'),scrypt=promisify(crypto.scrypt);
const db=url?new pg.Pool({connectionString:url,ssl:url.includes('localhost')?false:{rejectUnauthorized:true}}):null,mem=new Map();
// Neon coupe les connexions inactives : sans ceci, le serveur s'arrête
db?.on('error',e=>console.error('Base :',e.message));
if(db)try{await db.query('create table if not exists users(name text primary key,pass text not null,data jsonb not null default \'{}\')')}
catch(e){if(e.code!=='28P01')throw e;console.error('Neon refuse le mot de passe : recopie la chaîne de connexion dans DATABASE_URL (Render > Environment).');process.exit(1)}
const get=async n=>db?(await db.query('select * from users where name=$1',[n])).rows[0]:mem.get(n);
const sign=s=>crypto.createHmac('sha256',secret).update(s).digest('base64url');
const token=n=>{const p=Buffer.from(JSON.stringify([n,Date.now()+6048e5])).toString('base64url');return p+'.'+sign(p)};
const app=express();app.set('trust proxy',1);app.use(express.json({limit:'200kb'}));app.use(express.static('public'));
// Fichiers déposés à la racine du dépôt (sans dossier public) : seuls ceux-là sont servis
for(const [route,file] of [['/','index.html'],['/index.html','index.html'],['/app.js','app.js'],['/style.css','style.css']])app.get(route,(q,r,next)=>r.sendFile(file,{root:import.meta.dirname},e=>e&&next()));
const wrap=f=>(q,r)=>f(q,r).catch(e=>{console.error(e);r.status(500).json({error:'Erreur du serveur, réessaie dans un instant'})});
const hits=new Map();setInterval(()=>hits.clear(),6e5).unref();
const limit=(name,max)=>(q,r,next)=>{const id=name+q.ip,k=(hits.get(id)||0)+1;hits.set(id,k);k>max?r.status(429).json({error:'Trop d’essais, patiente 10 minutes'}):next()};

// Comptes
app.post('/api/:mode(login|register)',limit('auth',40),wrap(async(q,r)=>{const n=String(q.body.name||'').trim().toLowerCase(),p=String(q.body.pass||'');
if(!/^[a-z0-9_-]{3,20}$/.test(n))return r.status(400).json({error:'Pseudo : 3 à 20 lettres sans accent, chiffres, - ou _ (pas d’espace)'});
if(p.length<8)return r.status(400).json({error:'Mot de passe : 8 caractères minimum'});
const u=await get(n);
if(q.params.mode==='register'){if(u)return r.status(409).json({error:'Ce pseudo est pris. Choisis-en un autre ou connecte-toi.'});
const salt=crypto.randomBytes(16).toString('hex'),pass=salt+':'+(await scrypt(p,salt,32)).toString('hex');
if(db){const x=await db.query('insert into users(name,pass) values($1,$2) on conflict do nothing',[n,pass]);if(!x.rowCount)return r.status(409).json({error:'Ce pseudo est pris'})}else mem.set(n,{name:n,pass,data:{}})}
else{const [salt,h]=(u?.pass||'x:00').split(':'),t=await scrypt(p,salt,32),b=Buffer.from(h,'hex');if(b.length!==32||!crypto.timingSafeEqual(t,b))return r.status(401).json({error:'Pseudo ou mot de passe incorrect'})}
r.json({token:token(n),name:n})}));
const auth=(q,r,next)=>{const [p,s]=(q.headers.authorization||'').replace('Bearer ','').split('.');if(p&&s===sign(p)){const [n,exp]=JSON.parse(Buffer.from(p,'base64url'));if(exp>Date.now()){q.user=n;return next()}}r.status(401).json({error:'Connecte-toi à ton compte'})};
app.get('/api/data',auth,wrap(async(q,r)=>r.json((await get(q.user))?.data||{})));
app.put('/api/data',auth,wrap(async(q,r)=>{if(db)await db.query('update users set data=$2 where name=$1',[q.user,q.body]);else if(mem.has(q.user))mem.get(q.user).data=q.body;r.json({ok:true})}));

// Claude : la clé de l'utilisateur suffit, pas besoin de compte sur le site
async function claude(key,content,max_tokens){const a=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:CLAUDE_MODEL,max_tokens,messages:[{role:'user',content}]})});
const j=await a.json().catch(()=>({}));if(a.ok)return j;const m=j.error?.message||'';
throw Object.assign(Error(a.status===401?'Clé refusée. Vérifie qu’elle commence par sk-ant- et qu’elle est complète.':/credit/i.test(m)?'La clé est bonne, mais ton compte API n’a pas de crédit (console.anthropic.com, rubrique Billing).':a.status===429?'Trop de demandes, réessaie dans une minute.':'Claude a répondu : '+(m||a.status)),{client:true})}
const withKey=f=>wrap(async(q,r)=>{const key=String(q.headers['x-claude-key']||'').trim();if(!/^sk-ant-[\w-]+$/.test(key))return r.status(400).json({error:'Colle d’abord ta clé API Claude (elle commence par sk-ant-) dans l’onglet Compte.'});
try{await f(q,r,key)}catch(e){if(!e.client)throw e;r.status(400).json({error:e.message})}});
app.post('/api/check-key',limit('claude',40),withKey(async(q,r,key)=>{await claude(key,'ok',1);r.json({ok:true})}));
app.post('/api/story',limit('claude',40),withKey(async(q,r,key)=>{const j=await claude(key,String(q.body.prompt||'').slice(0,1500),1500);r.json({text:j.content.map(c=>c.text||'').join('').trim()})}));

// Voix légères (eSpeak) : fabriquées ici, rien à télécharger pour l'utilisateur
const VOICES={homme:['fr+m3',45],femme:['fr+f3',62],grave:['fr+m7',28],enfant:['fr+f4',82]};
let queue=Promise.resolve();
app.post('/api/tts',limit('tts',300),wrap(async(q,r)=>{const text=String(q.body.text||'').trim().slice(0,300),[voice,pitch]=VOICES[q.body.voice]||VOICES.homme;
if(!text)return r.status(400).json({error:'Phrase vide'});
const job=queue.then(()=>text2wav(' '+text,{voice,pitch,speed:155}));queue=job.catch(()=>{});
r.type('audio/wav').send(Buffer.from(await job))}));
app.listen(PORT,()=>console.log('Port '+PORT));
