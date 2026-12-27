import express from 'express';
import crypto from 'node:crypto';
import {promisify} from 'node:util';
import pg from 'pg';
const {DATABASE_URL,JWT_SECRET,PORT=3000,CLAUDE_MODEL='claude-haiku-5-5',NODE_ENV}=process.env;
// Tolère les erreurs de copier-coller (espaces, guillemets, préfixe « psql ») et fixe le mode SSL
const url=DATABASE_URL?.trim().replace(/^psql\s+/,'').replace(/^['"]+|['"]+$/g,'').replace(/sslmode=(prefer|require|verify-ca)\b/,'sslmode=verify-full');
if(NODE_ENV==='production'&&(!url||!JWT_SECRET))throw new Error('DATABASE_URL et JWT_SECRET sont obligatoires');
const secret=JWT_SECRET||crypto.randomBytes(32).toString('hex'),scrypt=promisify(crypto.scrypt);
const db=url?new pg.Pool({connectionString:url,ssl:url.includes('localhost')?false:{rejectUnauthorized:true}}):null,mem=new Map();
if(db)try{await db.query('create table if not exists users(name text primary key,pass text not null,data jsonb not null default \'{}\')')}
catch(e){if(e.code!=='28P01')throw e;console.error('Neon refuse le mot de passe : recopie la chaîne de connexion dans DATABASE_URL (Render > Environment).');process.exit(1)}
const get=async n=>db?(await db.query('select * from users where name=$1',[n])).rows[0]:mem.get(n);
const sign=s=>crypto.createHmac('sha256',secret).update(s).digest('base64url');
const token=n=>{const p=Buffer.from(JSON.stringify([n,Date.now()+6048e5])).toString('base64url');return p+'.'+sign(p)};
const app=express();app.use(express.json({limit:'100kb'}));app.use(express.static('public'));
// Fichiers déposés à la racine du dépôt (sans dossier public) : seuls ces trois-là sont servis
for(const [route,file] of [['/','index.html'],['/index.html','index.html'],['/app.js','app.js'],['/style.css','style.css']])app.get(route,(q,r,next)=>r.sendFile(file,{root:import.meta.dirname},e=>e&&next()));
const wrap=f=>(q,r)=>f(q,r).catch(e=>{console.error(e);r.status(500).json({error:'Erreur du serveur'})});
const hits=new Map();setInterval(()=>hits.clear(),6e5).unref();
app.post('/api/:mode(login|register)',wrap(async(q,r)=>{const n=String(q.body.name||'').trim().toLowerCase(),p=String(q.body.pass||'');
const k=(hits.get(q.ip)||0)+1;hits.set(q.ip,k);if(k>30)return r.status(429).json({error:'Trop d’essais, patiente 10 minutes'});
if(!/^[a-z0-9_-]{3,20}$/.test(n)||p.length<8)return r.status(400).json({error:'Pseudo : 3 à 20 lettres ou chiffres. Mot de passe : 8 caractères minimum'});
let u=await get(n);
if(q.params.mode==='register'){if(u)return r.status(409).json({error:'Ce pseudo est pris'});const salt=crypto.randomBytes(16).toString('hex'),pass=salt+':'+(await scrypt(p,salt,32)).toString('hex');
db?await db.query('insert into users(name,pass) values($1,$2)',[n,pass]):mem.set(n,{name:n,pass,data:{}})}
else{const [salt,h]=(u?.pass||'x:00').split(':'),t=await scrypt(p,salt,32),b=Buffer.from(h,'hex');if(b.length!==32||!crypto.timingSafeEqual(t,b))return r.status(401).json({error:'Pseudo ou mot de passe incorrect'})}
r.json({token:token(n),name:n})}));
const auth=(q,r,next)=>{const [p,s]=(q.headers.authorization||'').replace('Bearer ','').split('.');if(p&&s===sign(p)){const [n,exp]=JSON.parse(Buffer.from(p,'base64url'));if(exp>Date.now()){q.user=n;return next()}}r.status(401).json({error:'Connecte-toi'})};
app.get('/api/data',auth,wrap(async(q,r)=>r.json((await get(q.user))?.data||{})));
app.put('/api/data',auth,wrap(async(q,r)=>{if(db)await db.query('update users set data=$2 where name=$1',[q.user,q.body]);else if(mem.has(q.user))mem.get(q.user).data=q.body;r.json({ok:true})}));
app.post('/api/story',auth,wrap(async(q,r)=>{const key=q.headers['x-claude-key'];if(!key)return r.status(400).json({error:'Ajoute ta clé API Claude'});
const a=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:CLAUDE_MODEL,max_tokens:1500,messages:[{role:'user',content:'Écris une histoire drôle en français pour TikTok, format « Dans cette ville, tout le monde… sauf moi ». 6 à 10 phrases courtes, une par ligne, sans titre ni numéro. Idée : '+String(q.body.idea||'libre').slice(0,500)}]})});
const j=await a.json();if(!a.ok)return r.status(400).json({error:'Claude a refusé la demande : '+(j.error?.message||a.status)});
r.json({text:j.content.map(c=>c.text||'').join('').trim()})}));
app.listen(PORT,()=>console.log('Port '+PORT));
