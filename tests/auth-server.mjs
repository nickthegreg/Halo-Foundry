// Server checks for accounts, sessions, Google sign-in, account saves and password reset: the real Worker against a
// real SQLite database (Node 22+ for node:sqlite). Run: node tests/auth-server.mjs
import {DatabaseSync} from 'node:sqlite';
import fs from 'fs';
const W=(await import(new URL('../server/worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(new URL('../server/schema.sql',import.meta.url),'utf8'));
const DB={prepare(sql){const st=db.prepare(sql);let args=[];const o={bind(...a){args=a;return o},first:async()=>st.get(...args)??null,run:async()=>st.run(...args),all:async()=>({results:st.all(...args)})};return o}};
// a fake Google: our own RSA key, served as Google's JWKS
const kp=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...(await crypto.subtle.exportKey('jwk',kp.publicKey)),kid:'k1',alg:'RS256',use:'sig'};
const realFetch=globalThis.fetch;globalThis.fetch=async u=>{if(String(u).includes('googleapis.com/oauth2/v3/certs'))return new Response(JSON.stringify({keys:[jwk]}));throw new Error('net '+u)};
const b64u=b=>Buffer.from(b).toString('base64url');
async function gtoken(p,key=kp.privateKey){const h=b64u(JSON.stringify({alg:'RS256',kid:'k1',typ:'JWT'})),pl=b64u(JSON.stringify({iss:'https://accounts.google.com',aud:'CID',exp:Math.floor(Date.now()/1000)+600,email_verified:true,...p}));
  const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,new TextEncoder().encode(h+'.'+pl));return h+'.'+pl+'.'+b64u(new Uint8Array(sig))}
const env={DB,GOOGLE_CLIENT_ID:'CID'};
let jar='';const O='https://halofoundry.io';
async function call(method,path,body,{hdr={},cookie=true,raw=false}={}){const h={Origin:O,'X-HF':'1','CF-Connecting-IP':'1.2.3.4',...hdr};if(cookie&&jar)h.Cookie=jar;if(body&&!raw)h['Content-Type']='application/json';
  const r=await W.fetch(new Request('https://api.halofoundry.io'+path,{method,headers:h,body:body?(raw?body:JSON.stringify(body)):undefined}),env);
  const sc=r.headers.get('Set-Cookie');if(sc&&cookie){const m=sc.match(/hf_s=([^;]*)/);jar=m&&m[1]?'hf_s='+m[1]:''}
  let d;try{d=await r.json()}catch{d=null}return {s:r.status,d,sc}}
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
// config + CSRF
ok((await call('GET','/auth/config')).d.google==='CID','config gives the Google client id');
ok((await call('POST','/auth/signup',{email:'a@b.co',password:'longenough'},{hdr:{'X-HF':''}})).s===403,'POST without X-HF is refused');
ok((await call('POST','/auth/signup',{email:'a@b.co',password:'longenough'},{hdr:{Origin:'https://evil.example'}})).s===403,'POST from another site is refused');
// sign up
ok((await call('POST','/auth/signup',{email:'a@b',password:'longenough'})).s===400,'bad email refused');
ok((await call('POST','/auth/signup',{email:'a@b.co',password:'short'})).s===400,'short password refused');
let r=await call('POST','/auth/signup',{email:' Ann@Example.com ',password:'correct horse'});ok(r.s===200&&r.d.user.email==='ann@example.com'&&/HttpOnly; Secure; SameSite=Lax/.test(r.sc),'sign up works, email normalised, cookie HttpOnly Secure SameSite');
const row=db.prepare('SELECT pw FROM users WHERE email=?').get('ann@example.com');ok(/^pbkdf2\$100000\$/.test(row.pw)&&!row.pw.includes('correct'),'password stored only as a PBKDF2 hash');
ok(db.prepare('SELECT h FROM sessions').all().every(x=>x.h.length===64&&!jar.includes(x.h)),'session stored hashed, not as the cookie value');
ok((await call('POST','/auth/signup',{email:'ann@example.com',password:'another one'})).s===409,'duplicate email refused');
r=await call('GET','/me');ok(r.s===200&&r.d.user.email==='ann@example.com'&&r.d.save===null,'GET /me with the session');
// saves
r=await call('PUT','/me/save','HF3:QUJD',{hdr:{'X-Dev':'DEVA','Content-Type':'text/plain'},raw:true});const at1=r.d.at;ok(r.s===200&&at1,'save to account');
r=await call('GET','/me/save');ok(r.d.data==='HF3:QUJD','load from account');
r=await call('PUT','/me/save','HF3:QUJE',{hdr:{'X-Dev':'DEVB','X-Prev':'1','Content-Type':'text/plain'},raw:true});ok(r.s===409,'another device with an old version gets a conflict');
r=await call('PUT','/me/save','HF3:QUJE',{hdr:{'X-Dev':'DEVB','X-Force':'1','Content-Type':'text/plain'},raw:true});ok(r.s===200,'forced save wins');
ok((await call('PUT','/me/save','<script>',{hdr:{'X-Dev':'DEVB','X-Force':'1','Content-Type':'text/plain'},raw:true})).s===400,'non-save body refused');
// logout, login
const jarA=jar;r=await call('POST','/auth/logout');ok(r.s===200&&jar==='','log out clears the cookie');
ok((await call('GET','/me',null,{hdr:{Cookie:jarA},cookie:false})).s===401,'old session no longer works after logout');
ok((await call('POST','/auth/login',{email:'ann@example.com',password:'wrong pass'})).s===401,'wrong password refused');
r=await call('POST','/auth/login',{email:'ANN@example.com',password:'correct horse'});ok(r.s===200,'right password signs in (email case-insensitive)');
// rate limit
jar='';let last;for(let i=0;i<11;i++)last=await call('POST','/auth/login',{email:'ann@example.com',password:'nope nope'});ok(last.s===429,'10 wrong passwords in 15 min locks out further tries');
db.exec('DELETE FROM attempts');
// password change kills other sessions
await call('POST','/auth/login',{email:'ann@example.com',password:'correct horse'});const jar1=jar;
await call('POST','/auth/login',{email:'ann@example.com',password:'correct horse'});const jar2=jar;
r=await call('POST','/me/password',{old:'correct horse',password:'new battery staple'});ok(r.s===200,'change password');
ok((await call('GET','/me',null,{hdr:{Cookie:jar1},cookie:false})).s===401&&(await call('GET','/me')).s===200,'other sessions signed out, this one kept');
// Google
jar='';r=await call('POST','/auth/google',{credential:await gtoken({sub:'G1',email:'gina@gmail.com'})});ok(r.s===200&&r.d.user.google,'Google sign-in creates an account');
const kp2=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
jar='';ok((await call('POST','/auth/google',{credential:await gtoken({sub:'G1',email:'gina@gmail.com'},kp2.privateKey)})).s===401,'forged Google token (wrong key) refused');
ok((await call('POST','/auth/google',{credential:await gtoken({sub:'G1',email:'gina@gmail.com',aud:'OTHER'})})).s===401,'Google token for another app refused');
ok((await call('POST','/auth/google',{credential:await gtoken({sub:'G1',email:'gina@gmail.com',exp:1})})).s===401,'expired Google token refused');
ok((await call('POST','/auth/google',{credential:await gtoken({sub:'G9',email:'ann@example.com'})})).s===409,'Google with the email of a password account does not take it over');
await call('POST','/auth/login',{email:'ann@example.com',password:'new battery staple'});r=await call('POST','/me/google',{credential:await gtoken({sub:'G9',email:'ann@example.com'})});ok(r.s===200&&r.d.user.google,'signed-in player links Google');
jar='';r=await call('POST','/auth/google',{credential:await gtoken({sub:'G9',email:'ann@example.com'})});ok(r.s===200&&r.d.user.email==='ann@example.com','then Google signs in to that same account');
// delete
r=await call('POST','/me/delete',{confirm:'DELETE'});ok(r.s===200&&!db.prepare('SELECT id FROM users WHERE email=?').get('ann@example.com')&&!db.prepare('SELECT * FROM user_saves').all().length,'delete account removes user and save');
// old routes still fine
r=await call('GET','/save/ABCDEFGHJKMNPQRSTVWX/meta');ok(r.s===404,'cloud-code route still answers');
// password reset by email (mock email service)
let mail=null;globalThis.fetch=async(u,o)=>{if(String(u).includes('api.resend.com')){mail=JSON.parse(o.body);return new Response('{}',{status:200})}if(String(u).includes('googleapis'))return new Response(JSON.stringify({keys:[jwk]}));throw new Error('net')};
env.RESEND_KEY='rk';jar='';await call('POST','/auth/signup',{email:'rita@x.io',password:'first password'});jar='';
r=await call('POST','/auth/forgot',{email:'nobody@x.io'});ok(r.s===200&&!mail,'unknown email: same answer, no email sent');
r=await call('POST','/auth/forgot',{email:'rita@x.io'});const tok=mail&&mail.text.match(/#reset=([A-Za-z0-9_-]+)/)[1];ok(r.s===200&&tok&&mail.to[0]==='rita@x.io','reset email sent with a link');
ok(db.prepare('SELECT h FROM resets').all().every(x=>x.h!==tok),'reset token stored hashed');
r=await call('POST','/auth/reset',{token:tok,password:'second password'});ok(r.s===200,'reset sets the new password and signs in');
ok((await call('POST','/auth/reset',{token:tok,password:'third password'})).s===400,'a reset link works only once');
jar='';ok((await call('POST','/auth/login',{email:'rita@x.io',password:'second password'})).s===200,'new password works');
