const express=require('express'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const app=express();app.use(express.json());
const ADMIN=process.env.ADMIN_KEY;if(!ADMIN){console.error('ADMIN_KEY manquant');process.exit(1)}
const SECRET=process.env.SESSION_SECRET||ADMIN;
const DB=process.env.DATA_FILE||path.join(__dirname,'data','agents.json');
fs.mkdirSync(path.dirname(DB),{recursive:true});
const load=()=>{try{return JSON.parse(fs.readFileSync(DB))}catch{return[]}};
const save=a=>fs.writeFileSync(DB,JSON.stringify(a,null,1));
const hash=(c,s)=>crypto.scryptSync(c,s,32).toString('hex');
const eq=(a,b)=>a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const sign=p=>{const b=Buffer.from(JSON.stringify(p)).toString('base64url');return b+'.'+crypto.createHmac('sha256',SECRET).update(b).digest('base64url')};
const verify=t=>{if(!t)return;const[b,s]=t.split('.');if(!s)return;const e=crypto.createHmac('sha256',SECRET).update(b).digest('base64url');if(!eq(s,e))return;const p=JSON.parse(Buffer.from(b,'base64url'));return p.exp>Date.now()?p:undefined};
const sess=r=>verify(((r.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('s='))||'').slice(2));
const isAdmin=r=>{const s=sess(r);return (s&&s.role==='admin')||eq(String(r.headers['x-admin-key']||''),ADMIN)};
app.post('/api/login',(q,r)=>{
  const{id='',code=''}=q.body||{};let role;
  if(id==='admin'&&eq(String(code),ADMIN))role='admin';
  else{const a=load().find(x=>x.id===id&&x.active);if(a&&eq(hash(String(code),a.salt),a.hash))role='agent'}
  if(!role)return r.status(401).json({error:'Identifiants invalides'});
  r.setHeader('Set-Cookie','s='+sign({id,role,exp:Date.now()+12*3600e3})+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=43200');
  r.json({ok:true,role});
});
app.post('/api/logout',(q,r)=>{r.setHeader('Set-Cookie','s=; Max-Age=0; Path=/');r.json({ok:true})});
app.get('/api/me',(q,r)=>{const s=sess(q);s?r.json(s):r.status(401).json({})});
const adm=(q,r,n)=>isAdmin(q)?n():r.status(403).json({error:'Réservé à l’administrateur'});
app.get('/api/agents',adm,(q,r)=>r.json(load().map(({salt,hash,...a})=>a)));
app.post('/api/agents',adm,(q,r)=>{
  const{name,id,site=''}=q.body||{};if(!name||!/^[a-z0-9._-]{3,30}$/i.test(id||''))return r.status(400).json({error:'Nom et identifiant (3-30 car.) requis'});
  const L=load();if(id==='admin'||L.some(x=>x.id===id))return r.status(409).json({error:'Identifiant déjà pris'});
  const code=crypto.randomBytes(5).toString('hex').toUpperCase(),salt=crypto.randomBytes(8).toString('hex');
  L.push({id,name,site,active:true,salt,hash:hash(code,salt),created:new Date().toISOString()});save(L);
  r.json({id,code,note:'Ce code ne sera plus affiché.'});
});
app.patch('/api/agents/:id',adm,(q,r)=>{const L=load(),a=L.find(x=>x.id===q.params.id);if(!a)return r.sendStatus(404);
  if(typeof q.body.active==='boolean')a.active=q.body.active;
  if(q.body.resetCode){const c=crypto.randomBytes(5).toString('hex').toUpperCase();a.salt=crypto.randomBytes(8).toString('hex');a.hash=hash(c,a.salt);save(L);return r.json({code:c})}
  save(L);r.json({ok:true})});
app.delete('/api/agents/:id',adm,(q,r)=>{save(load().filter(x=>x.id!==q.params.id));r.json({ok:true})});
const open=['/login.html','/manifest.webmanifest','/icon.svg'];
app.use((q,r,n)=>open.includes(q.path)||sess(q)?n():(q.path.startsWith('/api/')?r.sendStatus(401):r.redirect('/login.html')));
app.use((q,r,n)=>q.path==='/admin.html'&&sess(q)?.role!=='admin'?r.redirect('/login.html'):n());
const ORIGIN=process.env.APP_ORIGIN||'https://animuk-gestion.github.io/IMC_ISTM/';
app.get(['/','/index.html'],async(q,r,n)=>{try{
  const t=await (await fetch(ORIGIN)).text();if(!/<html/i.test(t))return n();
  const inj='<base href="'+ORIGIN+'"><link rel="manifest" href="/manifest.webmanifest"><script defer src="/shortcuts.js"></script>';
  r.type('html').send(/<head[^>]*>/i.test(t)?t.replace(/<head[^>]*>/i,m=>m+inj):inj+t);
}catch(e){n()}});
app.use(express.static(path.join(__dirname,'public')));
app.listen(process.env.PORT||3000,()=>console.log('JOMATOPFE prêt'));
