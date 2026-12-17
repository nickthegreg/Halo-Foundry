// Saves beyond the single slot: a full backup holds everything this game keeps on the device (every save slot,
// account-wide data such as runes and challenge wins, blueprints and settings). Backups are written as "HF3:" codes,
// kept automatically in IndexedDB, saved to and loaded from files, and synced to the cloud through the Worker in
// server/worker.js. HF1/HF2 codes (one slot) are still read by main.js.
const PFX='halo-foundry';
export const CLOUD_KEY='halo-foundry-cloud',ACCT_KEY='halo-foundry-acct';
// Never carried in a backup: this device's link to the cloud and to an account
const SKIP=new Set([CLOUD_KEY,ACCT_KEY,'halo-foundry-api']);

export function gatherKeys(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PFX)&&!SKIP.has(k))o[k]=localStorage.getItem(k)}return o}
// Replace everything with a backup's keys (the cloud link stays)
export function writeAll(keys){
  const old=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PFX)&&!SKIP.has(k))old.push(k)}
  for(const k of old)localStorage.removeItem(k);
  for(const k in keys)if(k.startsWith(PFX)&&!SKIP.has(k)&&typeof keys[k]==='string')localStorage.setItem(k,keys[k]);
}

const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=s=>{const r=atob(s),u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u};
async function gz(str){const st=new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));return new Uint8Array(await new Response(st).arrayBuffer())}
async function gunzip(u){const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(st).text()}

export async function packAll(keys=gatherKeys()){
  const body=JSON.stringify({v:3,at:Date.now(),keys});
  if(window.CompressionStream){try{return 'HF3:'+b64(await gz(body))}catch(_){}}
  return 'HF3J:'+b64(new TextEncoder().encode(body));
}
export function isFull(code){return /^HF3J?:/.test((code||'').trim())}
export async function unpack(code){
  code=(code||'').trim().replace(/\s+/g,'');let txt;
  if(code.startsWith('HF3:'))txt=await gunzip(unb64(code.slice(4)));
  else if(code.startsWith('HF3J:'))txt=new TextDecoder().decode(unb64(code.slice(5)));
  else throw new Error('not a full backup');
  const d=JSON.parse(txt);if(!d||d.v!==3||!d.keys||typeof d.keys!=='object')throw new Error('bad backup');return d;
}
// A one-line description of what a backup holds, for lists
export function describe(keys){
  const out=[];
  const slot=(k,label)=>{const s=keys[k];if(!s)return;try{const d=JSON.parse(s),a=(d.asc&&d.asc.n)||0,v=(d.voy&&d.voy.n)||0,n=(d.sn&&d.sn.n)||0;
    out.push(label+(n?` · Supernova ${n}`:'')+(v?` · Voyage ${v}`:'')+` · Ascension ${a}`)}catch(_){}};
  slot(PFX+'-v2','Slot 1');slot(PFX+'-v2-s2','Slot 2');slot(PFX+'-v2-s3','Slot 3');
  return out.join(' · ')||'No saved games';
}
// Cheap fingerprint, to skip uploads when nothing changed
export function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+'.'+s.length}

// ---------- automatic backups (IndexedDB) ----------
let DBP=null;
function db(){if(DBP)return DBP;DBP=new Promise((res,rej)=>{const r=indexedDB.open(PFX,1);r.onupgradeneeded=()=>{r.result.createObjectStore('bak',{keyPath:'id',autoIncrement:true})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return DBP}
function tx(mode,fn){return db().then(d=>new Promise((res,rej)=>{const t=d.transaction('bak',mode),st=t.objectStore('bak');let out;Promise.resolve(fn(st)).then(v=>out=v);t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error)}))}
const req=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
export const BAK_KEEP=8;
export async function listBackups(){try{const all=await tx('readonly',st=>req(st.getAll()));return (all||[]).sort((a,b)=>b.at-a.at).map(({id,at,why,sum})=>({id,at,why,sum}))}catch(_){return[]}}
export async function getBackup(id){return tx('readonly',st=>req(st.get(id)))}
// why: 'auto' (rolling, the oldest are dropped) or a reason that's kept until it's among the oldest
export async function backupNow(why='auto'){
  try{const keys=gatherKeys(),code=await packAll(keys);
    await tx('readwrite',st=>req(st.add({at:Date.now(),why,sum:describe(keys),code})));
    const all=await listBackups();for(const b of all.slice(BAK_KEEP))await tx('readwrite',st=>req(st.delete(b.id)));
    return true}catch(_){return false}
}

// ---------- cloud saves ----------
// A cloud code is 20 characters (100 random bits) from an alphabet without look-alikes; it's the only key to the save.
const ALPH='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export function newKey(){const u=crypto.getRandomValues(new Uint8Array(20));let s='';for(const x of u)s+=ALPH[x&31];return s}
export function fmtKey(k){return (k||'').match(/.{1,5}/g).join('-')}
export function normKey(s){s=(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1').replace(/U/g,'V');return /^[0-9A-HJKMNP-TV-Z]{20}$/.test(s)?s:null}
export function cloudState(){try{return JSON.parse(localStorage.getItem(CLOUD_KEY)||'null')}catch(_){return null}}
export function setCloudState(st){try{if(st)localStorage.setItem(CLOUD_KEY,JSON.stringify(st));else localStorage.removeItem(CLOUD_KEY)}catch(_){}}
export function newDev(){let s='';const u=crypto.getRandomValues(new Uint8Array(10));for(const x of u)s+=ALPH[x&31];return s}
// Errors come back as {error, status}; 'old-server' means the Worker hasn't been updated for cloud saves yet
async function call(url,opt){
  let r;try{r=await fetch(url,opt)}catch(_){return {error:'offline',status:0}}
  let d=null;try{d=await r.json()}catch(_){}
  if(!r.ok){if(r.status===404&&d&&d.error==='Not found')return {error:'old-server',status:404};return {error:(d&&d.error)||'failed',status:r.status,...(d||{})}}
  return d||{};
}
export const cloudMeta=(base,k)=>call(`${base}/save/${k}/meta`);
export const cloudGet=(base,k)=>call(`${base}/save/${k}`);
export const cloudPut=(base,k,code,{dev,prev=0,force=false})=>call(`${base}/save/${k}`,{method:'PUT',headers:{'Content-Type':'text/plain','X-Dev':dev,'X-Prev':String(prev||0),...(force?{'X-Force':'1'}:{})},body:code});

// ---------- accounts (server/worker.js /auth and /me; the session is an HttpOnly cookie the page never sees) ----------
export function acctState(){try{return JSON.parse(localStorage.getItem(ACCT_KEY)||'null')}catch(_){return null}}
export function setAcctState(st){try{if(st)localStorage.setItem(ACCT_KEY,JSON.stringify(st));else localStorage.removeItem(ACCT_KEY)}catch(_){}}
async function acall(base,path,{method='GET',body,headers={}}={}){
  const json=body&&typeof body==='object';let r;
  try{r=await fetch(base+path,{method,credentials:'include',headers:{...(method!=='GET'?{'X-HF':'1'}:{}),...(json?{'Content-Type':'application/json'}:{}),...headers},body:json?JSON.stringify(body):body})}catch(_){return {error:'offline',status:0}}
  let d=null;try{d=await r.json()}catch(_){}
  if(!r.ok){if(r.status===404&&d&&d.error==='Not found')return {error:'old-server',status:404};return {error:(d&&d.error)||'failed',status:r.status,...(d||{})}}
  return d||{};
}
export const acct={
  config:b=>acall(b,'/auth/config'),me:b=>acall(b,'/me'),
  signup:(b,email,password)=>acall(b,'/auth/signup',{method:'POST',body:{email,password}}),
  login:(b,email,password)=>acall(b,'/auth/login',{method:'POST',body:{email,password}}),
  google:(b,credential)=>acall(b,'/auth/google',{method:'POST',body:{credential}}),
  logout:b=>acall(b,'/auth/logout',{method:'POST',body:{}}),
  forgot:(b,email)=>acall(b,'/auth/forgot',{method:'POST',body:{email}}),
  reset:(b,token,password)=>acall(b,'/auth/reset',{method:'POST',body:{token,password}}),
  password:(b,old,password)=>acall(b,'/me/password',{method:'POST',body:{old,password}}),
  linkGoogle:(b,credential)=>acall(b,'/me/google',{method:'POST',body:{credential}}),
  del:b=>acall(b,'/me/delete',{method:'POST',body:{confirm:'DELETE'}}),
  getSave:b=>acall(b,'/me/save'),
  putSave:(b,code,{dev,prev=0,force=false})=>acall(b,'/me/save',{method:'PUT',body:code,headers:{'Content-Type':'text/plain','X-Dev':dev,'X-Prev':String(prev||0),...(force?{'X-Force':'1'}:{})}})
};
