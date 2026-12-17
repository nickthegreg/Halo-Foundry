import {seedG,MEGA,BORE_OUT,STARLIGHT,DENSE_OF,PACK_OF,CRYS_OF,BASE_OF,ORB,ORB_REP,ROCKET,ROCKET_T,MISSIONS,RING_MS,LATE_T,CROWN,crownReq,EVERY_ITEMS,EVERY_N,RARITY,FX_TEXT,relicText,MODS,CHALLENGES,SS,TRICKLE,RELICS,NUP,CMD,FRUNGS,constReq,frung,TECH,REPEAT,B,BELT_V,BOLT,CORE_GEN,CX,CY,DAY_LEN,DIRS,H,ITEMS,ITEM_ORDER,MS,ORE_COL,ORE_KEYS,ORE_P,PET_GOAL,RECIPES,RUNGS,SAVE_KEY,SMELT,SMELT_T,SP,TOOLS,TUT,W,fmtW,fmtN,opp,rung} from './data/game.js';
import {BIOMES,BIOME_KEYS} from './data/biomes.js';
import {genGalaxy,moonSeedMul,QUADS,BANDS,bandOf,SPECIALS,BIAS,GAL_RINGS} from './data/galaxy.js';
import {FIRST_STEPS,HOWTO,FAQ,COACH as CT} from './data/guide.js';
import {STARS,PATHS,VOY_THIN,HELM,AST_KINDS,IRID_PER_CHART,DOCK_UP,REMNANT,SN_VOY,SN_CHARTS,SN_DIV} from './data/voyage.js';
import {LB_URL} from './data/leaderboard.js';
import {packAll,unpack,isFull,writeAll,describe,listBackups,getBackup,backupNow,newKey,fmtKey,normKey,cloudState,setCloudState,newDev,cloudMeta,cloudGet,cloudPut,hash,gatherKeys,acct,acctState,setAcctState} from './backup.js';
import {RUNES,RUNE_LBL,RUNE_FAM} from './data/runes.js';
import {CLIENTS,TIMED_SIZES,OBJECTIVES,OBJ_BONUS,OBJ_ALL,BANES,ACH} from './data/goals.js';
import {EV,CANDY_UP} from './data/event.js';
import {makeDefense} from './defense.js';
import {ART,loadArt,onArt} from './art.js';
import {CHANGELOG,LATEST} from './data/changelog.js';
import {AEO,DOR,HMIN,ION,LANE_V,PCN,PHR,QUAL,TUNES,bassRoot,chordOf,genMelBar,nearestTone,scaleNotes,voice} from './data/music.js';
(()=>{
'use strict';
// If an older copy of this script is still running in the same window (a live update), stop it first.
if(window.__haloStop)try{window.__haloStop()}catch(_){}
let STOPPED=false;window.__haloStop=()=>{STOPPED=true;try{window.__haloCtx&&window.__haloCtx.close()}catch(_){}};
// ================= constants & data =================
let BV=1.75;const STEP_DT=1/30;
function mapLim(){let m=modOn('frontier')?96:64;for(let i=0;i<Math.min(S.gt,RUNGS.length);i++)if(RUNGS[i].map)m=Math.max(m,RUNGS[i].map);return m}
function inLim(x,y){const L=mapLim();return x>=192-L&&y>=192-L&&x<192+L&&y<192+L}
// ore per Aether: 1,000 on the home moons, 3,000 after the first Voyage and 1,000 more for each Voyage after that
function refRatio(){const vn=voyN(),vb=vn?vn+2:1;return Math.max(50*vb,Math.round((1000*vb-Math.floor((S.refined||0)/1000))*(1-Math.min(.5,relStat('refine')/100+.05*crownLv('distill')))*(1-.05*nupLv('still'))*(orbDone('stelref')?.75:1)*bm('refine',1.08)))}

// ================= rng =================
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ================= state =================
let S=null, ORE=null, RES=null, RES0=null, starPat=null;
let dirty=true, tool='inspect', rot=1, sel=null, speed=1;
const cam={x:CX,y:CY,z:44};
let PW={gen:0,demand:0,sat:1,cap:CORE_GEN,day:1};
const PARTS=[];
// Particles are decoration, so they have a budget: trails and sparkles stop spawning past PART_SOFT, and nothing
// spawns past PART_HARD. Launch Rings only send up a visible petal when it's on screen and fewer than LAUNCH_VIS are flying.
const PART_SOFT=2400,PART_HARD=4000,LAUNCH_VIS=240,TRAIL_N=1700;let PCNT=0,PCNT0=0;
// Settings → Performance: Light effects (fewer sparkles, no trails or halo reflections) and a frame-rate readout
let FXLITE=false,SHOWFPS=false;try{FXLITE=localStorage.getItem('halo-foundry-fx')==='lite';SHOWFPS=localStorage.getItem('halo-foundry-fps')==='1'}catch(_){}
// Photo mode (testers, Settings): lifts every effect budget, draws belt items in full at any zoom, renders at the
// screen's full pixel density and can hide the HUD, so clips and screenshots look their best. It ends on its timer.
let PHOTO=null,SHOT=0,PHOTO_CLEAN=true;
function partRoom(soft){return PARTS.length<(PHOTO?(soft?9000:14000):FXLITE?(soft?500:1500):(soft?PART_SOFT:PART_HARD))}
function launchVis(){return PHOTO?1500:FXLITE?50:LAUNCH_VIS}
let FONTF='';function fontF(){return FONTF||(FONTF=getComputedStyle(document.body).fontFamily||'system-ui,sans-serif')}
function onScr(x,y,m){const M=(m||2)*cam.z,sx=w2sx(x),sy=w2sy(y);return sx>-M&&sy>-M&&sx<VW+M&&sy<VH+M}
let hover=null, tapFx=null;

function fresh(seed){
  return {v:1,landed:[],seed,inv:{iron:160,copper:80},ms:0,prog:{},petals:0,time:0,flags:{del:0},unl:['belt','junction','drill','smelter'],rec:[],bs:new Map(),gt:0,gavg:0,ft:0,favg:0,cmd:{},cmdBank:0,cmdSpent:0,asc:{n:0,seeds:0,total:0},ss:{},nup:{},relics:[],relicPick:null,trk:{},res:{done:{},cur:null,p:{},lv:{}},charge:0,up:{belt:0,vein:0,night:0,haul:0},pulses:[],pq:[],rail:new Set(),orb:orbFresh(),free:{},grid:new Int32Array(W*H),nid:1,cnt:{},seen:{},speed:1,newT:[]};
}

// ================= helpers =================
const $=s=>document.querySelector(s);
function at(x,y){if(x<0||y<0||x>=W||y>=H)return null;const id=S.grid[y*W+x];return id?S.bs.get(id):null}
function oreAt(x,y){if(x<0||y<0||x>=W||y>=H)return null;return ORE_KEYS[ORE[y*W+x]]}
function canAfford(c){for(const k in c)if((S.inv[k]||0)<c[k])return false;return true}
function pay(c,sg){for(const k in c)S.inv[k]=(S.inv[k]||0)+sg*c[k]}
function missing(c){const m=[];for(const k in c){const h=S.inv[k]||0;if(h<c[k])m.push((c[k]-h)+' '+ITEMS[k].s)}return m.join(', ')}
// Building counts by type. place() and removeB() keep them current; if the map changes any other way (a new moon,
// a save migration), the size check notices and they're counted again.
let TCNT={},TCNT_M=null,TCNT_N=-1;
function countOf(t){if(TCNT_M!==S.bs||TCNT_N!==S.bs.size){TCNT={};for(const b of S.bs.values())TCNT[b.t]=(TCNT[b.t]||0)+1;TCNT_M=S.bs;TCNT_N=S.bs.size}return TCNT[t]||0}
function cntMove(t,d){if(TCNT_M===S.bs&&TCNT_N===S.bs.size-d){TCNT[t]=(TCNT[t]||0)+d;TCNT_N+=d}}
// Anything priced in Ember shards climbs Fibonacci-style with each one you own: 1, 1, 2, 3, 5, 8…
function costOf(t,n){const c0=costOf0(t,n),bc=bm('cost',1.06)*(t!=='wreck'?Math.pow(1+.5*roadPen(),roadLv('heavy')):1);if(t==='wreck'){const m=1+.5*Math.max(0,((S.moon&&S.moon.r)||1)-1);for(const k in c0)c0[k]=Math.round(c0[k]*m)}if(bc!==1)for(const k in c0)if(k!=='ember')c0[k]=Math.ceil(c0[k]*bc);return c0}
function costOf0(t,n){if(ssLv('lfit')&&(t==='splitter'||t==='sorter'||t==='junction'))return {};const c=Object.assign({},B[t].cost||{});if((t==='rail'||t==='railterm'||t==='pylon')&&ssLv('rails'))for(const q in c)c[q]=Math.max(1,Math.ceil(c[q]*(1-.25*ssLv('rails'))));if(c.ember){let a=c.ember,b=c.ember;const k=n==null?countOf(t):n;for(let i=0;i<k;i++){const q=a+b;a=b;b=q}c.ember=a;if(t==='deepdrill'&&k<nupLv('grant'))delete c.ember}const off=Math.min(.5,.05*cmdLv('architect')+relStat('cost')/100);if(off)for(const q in c)c[q]=Math.max(1,Math.ceil(c[q]*(1-off)));return c}
// Upgrade costs: hand-set early levels, then each further level costs the last one times `grow`
function tierCost(T,grow,L){if(L<T.length)return T[L];const c={},m=Math.pow(grow,L-T.length+1),last=T[T.length-1];for(const k in last)c[k]=Math.round(last[k]*m/10)*10;return c}
const BELT_COST=[{ember:5},{ember:50},{ember:500},{ember:5000},{aether:10},{aether:40,husk:40,ember:20000},{aether:200,husk:200,ember:80000,servo:2000}];
const VEIN_COST=[{iron:150,copper:150},{iron:1500,copper:1500},{circuit:5000,glass:3000},{motor:5000,lens:3000,steel:4000},{wire:1000000},{servo:4000,aether:2000,lens:20000,photonic:2000}];
const NIGHT_COST=[{circuit:500,glass:500},{motor:300,lens:300,steel:500},{processor:200,film:500,frame:200},{photonic:200,composite:300,coil:500},{lattice:50,servo:200,wafer:1000},{aether:500,lattice:150},{lattice:400,photonic:2000},{lattice:1000,aether:3000}];
const HAUL_COST=[{steel:500,copper:1000},{frame:300,coil:200},{servo:100,composite:200},{photonic:300,film:1000},{lattice:100,aether:200}];
const UPG={
  belt:{n:'Conveyor speed',d:'Conveyors and Crossings move items 20% faster per level.',cost:L=>tierCost(BELT_COST,6,L),eff:L=>`+${L*20}% now, +${(L+1)*20}% next`},
  night:{n:'Night shift',max:8,d:'Your factory earns more while you’re away: +10% offline output per level, up to 100%. Offline-output Relics and runes add on top, so they can take it past 100%.',cost:L=>NIGHT_COST[Math.min(L,NIGHT_COST.length-1)],eff:L=>`${Math.min(100,20+L*10)}% now${L<8?`, ${20+(L+1)*10}% next`:''}`},
  haul:{n:'Long haul',max:10,d:'Offline time counts longer: +4 hours per level, from 8 hours up to 48.',cost:L=>tierCost(HAUL_COST,4,L),eff:L=>`${8+4*L} h now${L<10?`, ${12+4*L} h next`:''}`},
  vein:{n:'Deep veins',d:'Drills pull more from every tile, so ferrite, cuprite and silica patches last 1.5× longer per level. Carbon isn’t affected.',cost:L=>tierCost(VEIN_COST,7,L),eff:L=>`×${Math.pow(1.5,L).toFixed(2)} now, ×${Math.pow(1.5,L+1).toFixed(2)} next`}
};
function ssLv(k){const v=(S&&S.ss&&S.ss[k])||0;return k==='dense'&&S&&S.voy&&isCamp()&&roadLv('float')?Math.max(v,Math.min(3,roadLv('float'))):v}
function minDn(){return Math.min(3,roadLv('float'))}
let ROADFIX=null,HELMREF=0;
// hold and machine modes you can pick: never below the Low-gravity minimum, and up to what Compression allows
// (a road that forces Packed makes it available even without the Starseed upgrade)
function dnOpts(){const lo=minDn(),hi=Math.max(lo,ssLv('dense'));const o=[];for(let v=lo;v<=hi;v++)o.push(v);return o}
function dnNote(){const m=minDn();return m?` Your Low-gravity road${roadLv('float')>1?'s keep':' keeps'} everything at ${DN_NAME[m]} or above.`:''}
// Low-gravity Road mastery makes its forced Dense cheaper; everywhere else Dense costs 5 inputs in 1.5× the time
function applyGrav(){const f=roadLv('float'),L=f?hl('mastery'):0;TIN[1]=5-[0,0,0,1,1,1][L];TT[1]=1.5-.05*L;const L2=f>=2?L:0;TIN[2]=20-[0,2,3,5,6,8][L2];TT[2]=2.25-.15*L2;const L3=f>=3?L:0;TIN[3]=64-[0,6,10,16,20,26][L3];TT[3]=3.4-.2*L3}
function nupLv(k){return (S&&S.nup&&S.nup[k])||0}
function relN(k){let n=0;for(const r of (S&&S.relics)||[])if(r===k)n++;return n}
// ---------- late game (main game, from ascension 2) ----------
function late(){return isCamp()&&ascGate()>=2}
function orbFresh(){return{mods:0,kits:{},cur:null,p:{},done:{},lv:{},ring:0}}
function orbDone(k){return !!(S&&S.orb&&S.orb.done&&S.orb.done[k])}
function orbLv(k){return (S&&S.orb&&S.orb.lv&&S.orb.lv[k])||0}
function ringN(){return (S&&S.orb&&S.orb.ring)||0}
function batForms(k){return [k,DENSE_OF[k],PACK_OF[k],CRYS_OF[k]].filter(Boolean)}
function batUnits(b,k){let u=0;for(const f of batForms(k))u+=(b.st[f]||0)*worth(f);return u}
function batCap(){return 50*Math.pow(2,ssLv('bins'))*(orbDone('bulk')?2:1)}
// ---------- account-wide profile (challenge results, challenge relics, daily bests) ----------
const META_KEY='halo-foundry-meta';
// Set while a backup is being written in, so nothing saves over it before the page reloads
let RESTORING=false;
const SLOT_KEYS=[SAVE_KEY,SAVE_KEY+'-s2',SAVE_KEY+'-s3'],DAILY_KEY=SAVE_KEY+'-daily',CH_KEY=SAVE_KEY+'-ch';
let META=(()=>{try{return JSON.parse(localStorage.getItem(META_KEY)||'{}')||{}}catch(_){return{}}})();
META.ch=META.ch||{};META.crelics=META.crelics||[];META.daily=META.daily||{};
let CUR=[...SLOT_KEYS,DAILY_KEY,CH_KEY].includes(META.last)?META.last:SAVE_KEY;
function saveMeta(){if(RESTORING)return;try{localStorage.setItem(META_KEY,JSON.stringify(META))}catch(_){}}
function mode(){return (S&&S.mode)||'campaign'}
function isCamp(){return mode()==='campaign'}
function modList(){return S&&S.mods&&S.mods.length?S.mods:S&&S.mod?[S.mod]:[]}
function modOn(k){return !!S&&(S.mod===k||(!!S.mods&&S.mods.includes(k)))}
function moonSp(k){return !!S&&isCamp()&&!!S.moon&&S.moon.sp===k}
function chal(){return S&&S.ch?CHALLENGES[S.ch]:null}
// Sum of one relic stat over this game's relics, plus challenge relics (main game only).
// Machines ask for these many times a tick, so each total is worked out once and cached; the cache is cleared every
// simulation step, every frame and on every tap, so a new Relic, rune or shop level counts straight away.
let RSC=Object.create(null);function relFresh(){RSC=Object.create(null)}
document.addEventListener('pointerdown',relFresh,true);document.addEventListener('click',relFresh,true);
function relStat(k){const c=RSC[k];if(c!==undefined)return c;return RSC[k]=relStat0(k)}
function relStat0(k){let v=0;const add=r=>{const f=RELICS[r]&&RELICS[r].fx;if(f&&f[k])v+=f[k]};if(S&&isCamp()&&runeAge()){for(const id of runeEq())v+=runeFx(id,k);v+=famStat(k)}for(const r of (S&&S.relics)||[])add(r);if(S&&S.ss)for(const q in S.ss){const f=SS[q]&&SS[q].fx;if(f&&f[k])v+=f[k]*(S.ss[q]||0)}if(isCamp()){for(const r of META.crelics)add(r);const cu=META.cup||{};if(k==='spd')v+=5*(cu.sugar||0);if(k==='solar')v+=10*(cu.moon||0)}return v}
function rp(k){return 1+relStat(k)/100}
// ---------- Runes: chosen trade-offs, from your first Voyage on. Kept per save slot in META.runes ----------
function runeData(){META.runes=META.runes||{};return META.runes[CUR]=META.runes[CUR]||{own:{},eq:[]}}
function runeSlots(){return !runeAge()?0:Math.min(6,1+Math.max(voyN(),(S&&S.sn&&S.sn.rv)||0)+helmLv('glyph'))}
const RUNE_RANK=[1,1.5,2],RUP={c:'r',r:'e',e:'l',l:'l'};
// a Gilded rune ('g:id') is three copies fused: one rarity higher, upside ×3, same price
function getR(id){if(!id)return null;if(id.startsWith('g:')){const b=RUNES[id.slice(2)];return b?Object.assign({},b,{n:'Gilded '+b.n,r:RUP[b.r],gild:1}):null}return RUNES[id]||null}
function runeRank(id){return id.startsWith('g:')?1:Math.max(1,Math.min(3,runeData().own[id]||0))}
function runeFx(id,k){const R0=getR(id),f=R0&&R0.fx;if(!f||!f[k])return 0;return f[k]>0?f[k]*(R0.gild?3:RUNE_RANK[runeRank(id)-1]):f[k]}
function runeEq(){const R0=runeData(),n=runeSlots();return R0.eq.filter(id=>getR(id)&&R0.own[id]).slice(0,n)}
function runeOn(id){if(!S||!isCamp()||!runeAge())return false;const e=runeEq();return e.includes(id)||e.includes('g:'+id)}
function famN(f){let n=0;for(const id of runeEq()){const R0=getR(id);if(R0&&R0.fam===f)n++}return n}
function famStat(k){let v=0;for(const f in RUNE_FAM){const n=famN(f),F=RUNE_FAM[f];if(n>=2&&F.two[k])v+=F.two[k];if(n>=3&&F.three[k])v+=F.three[k]}return v}
function runeGrant(minR){const ord='crel',lo=ord.indexOf(minR||'c'),pool=Object.keys(RUNES).filter(id=>ord.indexOf(RUNES[id].r)>=lo);let tot=0;for(const id of pool)tot+=RARITY[RUNES[id].r].w;let x=Math.random()*tot,pick=pool[0];
  for(const id of pool){x-=RARITY[RUNES[id].r].w;if(x<=0){pick=id;break}}const R0=runeData();R0.own[pick]=(R0.own[pick]||0)+1;saveMeta();return pick}
function runeLine(id,full){const f=getR(id).fx;const parts=Object.keys(f).map(k=>{const v=full?runeFx(id,k):f[k],a=Math.abs(Math.round(v*10)/10);return `<span style="color:${v>0?'#72e3b2':'#ff9a9a'}">${v>0?'+':'−'}${a}${k==='haul'?' h':'%'} ${RUNE_LBL[k]||k}</span>`});return parts.join(' · ')}
function runeName(id){const R0=getR(id);return `<span style="color:${RARITY[R0.r].col}">${R0.n}</span>`}
// Your loadout is picked at the start of each moon: from the moment you first see the picker there, you have
// 5 minutes (or until you lock it in) to change it. Until you've seen it, nothing is locked.
function runeLocked(){const R0=runeData();return R0.moon===S.seed&&R0.seen===S.seed&&(R0.locked||(S.time||0)>=(R0.lockAt||0))}
function runeSeen(){const R0=runeData();if(!isCamp()||!runeAge()||R0.seen===S.seed)return;R0.moon=S.seed;R0.seen=S.seed;R0.locked=0;R0.lockAt=(S.time||0)+300;saveMeta()}
function runeTab(){runeSeen();const R0=runeData(),n=runeSlots(),eq=runeEq(),lk=runeLocked(),own=Object.keys(R0.own).filter(id=>getR(id)&&R0.own[id]>0).sort((a,b)=>'lerc'.indexOf(getR(a).r)-'lerc'.indexOf(getR(b).r)||getR(a).n.localeCompare(getR(b).n));
  const card=id=>{const on=eq.includes(id),c=R0.own[id],X=getR(id);return `<div class="ms${on?' cur':''}"><div class="ms-top"><h4>${runeName(id)}${c>1&&!X.gild?` · rank ${runeRank(id)}`:''}</h4><span class="st">${X.fam?`<span style="color:${RUNE_FAM[X.fam].col}">${RUNE_FAM[X.fam].n}</span> · `:''}${RARITY[X.r].n}${c>1?' ×'+c:''}</span></div><div class="ms-unl">${runeLine(id,true)}${X.sp?(Object.keys(X.fx).length?' · ':'')+X.d:''}<br><i>${X.sp?'':X.d}</i></div>
    <div class="actions">${lk?'':`<button class="btn${on?'':' primary'}" data-rune="${id}"${!on&&eq.length>=n?' disabled':''}>${on?'Take off':'Wear'}</button>`}${!X.gild&&c>=3?`<button class="btn" data-rfuse="${id}">Fuse 3 into Gilded ${X.n}</button>`:''}</div></div>`};
  const fams=Object.keys(RUNE_FAM).map(f=>{const k=famN(f),F=RUNE_FAM[f];return k>=2?`<span style="color:${F.col}">${F.n} ${k}: ${F.d2}${k>=3&&F.d3?' · '+F.d3:''}</span>`:''}).filter(Boolean).join('<br>');
  const left=Math.max(0,Math.ceil(((R0.lockAt||0)-(S.time||0))/60));
  return `<p class="guide">Wear up to <strong>${n}</strong> runes. Two or three from one family add a set bonus; extra copies strengthen a rune, and three fuse into a Gilded one.</p>
  ${lk?'<p class="guide"><strong>Set for this moon.</strong> You can change your runes again after you Ascend.</p>':`<p class="guide"><strong>Choose your runes for this moon.</strong> You have ${left} minute${left===1?'':'s'} to change them, or press Lock in when you’re happy.</p><div class="actions"><button class="btn primary" data-rlock>Lock in</button></div>`}
  ${fams?`<div class="sec-label">Family bonuses</div><p class="guide">${fams}</p>`:''}
  <div class="sec-label">Worn · ${eq.length} of ${n}</div><div class="ms-list">${eq.length?eq.map(card).join(''):'<p class="guide">None worn.</p>'}</div>
  <div class="sec-label">Your runes · ${own.length}</div><div class="ms-list">${own.filter(id=>!eq.includes(id)).map(card).join('')||'<p class="guide">No more runes yet.</p>'}</div>`}
function runeMoonStart(){if(!isCamp()||!runeAge())return;const R0=runeData();if(!R0.init||R0.moon===S.seed)return;R0.moon=S.seed;R0.locked=0;R0.lockAt=0;saveMeta();
  // wait out the welcome cards a new moon opens with (a Voyage's arrives a moment late), then show the picker
  if(Object.keys(R0.own).length)setTimeout(()=>whenIdle(()=>{if(runeData().seen!==S.seed){TAB.asc='runes';showAscension()}}),1600)}
// rule-changers
function momK(b){return runeOn('momentum')?1+Math.min(.3,(b.mom||0)/60*.005):1}
function runePw(){return (runeOn('momentum')?1.2:1)*(runeOn('echorune')?1.2:1)}
function runeStarter(){if(!isCamp()||!runeAge())return;const R0=runeData();if(R0.init)return;R0.init=1;const got=[runeGrant('c'),runeGrant('c'),runeGrant('r'),runeGrant('e')];
  whenIdle(()=>openModal(`<span class="eyebrow">New: Runes</span><h1>Runes</h1><p>Voyagers find runes: trade-offs you choose to wear. Each gives a strong bonus and asks something back.</p><p>To start you off: ${got.map(runeName).join(', ')}.</p><p>Wear them from <strong>Ascension → Runes</strong>. You have ${runeSlots()} slot${runeSlots()===1?'':'s'}.</p><button class="btn primary" data-asctab="runes">See my runes</button>`))}
function banned(t){const c=chal();return !!((c&&c.ban&&c.ban.includes(t))||(t==='combustor'&&modOn('eternal')))}
function ascN(){return (S&&S.asc&&S.asc.n)||0}
// The Ascension count that unlocks things. Once you've made a Voyage (or gone Supernova), one Ascension on the new
// run opens everything that would otherwise wait for a higher count (deep space, shop items, late ores).
function ascGate(){const a=ascN();return a>=1&&(voyN()>=1||snN()>0)?99:a}
function lifeSeeds(){return (S&&S.asc&&S.asc.total)||0}
// Every Starseed ever earned: +1% ore per tile, +1% duplication for Fabricators and Uplinks (capped at 100%)
function seedOreB(){const T=lifeSeeds();return Math.max(T/(T+100),.917*Math.sqrt(T/1100))}
function seedDupB(){const T=lifeSeeds();return Math.max(.25*T/(T+25),.244*Math.sqrt(T/1100))}
// Starseed duplication and Relic duplication multiply: (1+a)(1+b)−1
function dupP(){return (1+seedDupB())*(1+relStat('dup')/100)-1}
// Duplication past 100% gives that many guaranteed extra batches, plus a chance at one more
const NO_DUP=['nova','ember'];
function dupN(){const d=dupP();return Math.floor(d)+(Math.random()<d%1?1:0)}
function coreKW(){return CORE_GEN*(1+.2*ascN())*rp('core')}
function drillR(t){return B[t].r+(t==='deepdrill'?nupLv('reach'):0)}
function drillMult(b){return snFire('kindling')*Math.pow(1-.4*roadPen(),roadLv('heavy'))*(B[b.t].mult||1)*(b.t==='deepdrill'?1+.2*nupLv('bore'):1)*rp('drill')*(modOn('thin')?1.5:1)*(b.ore==='voidstone'&&ssLv('vsight')?1.5:1)*(b.ore==='voidstone'&&b.t==='deepdrill'&&nupLv('lens')?1.5:1)*(1+.1*orbLv('harvest'))*bm('drill',.95)*(1+mkB('drill'))}
function oreUse(b){return (b.t==='deepdrill'?.5*Math.pow(.85,nupLv('thrift')):1)*(modOn('thin')?2:1)}
// Deep veins doesn't apply to carbon
function veinMul(o){const ck='v:'+o,c=RSC[ck];if(c!==undefined)return c;return RSC[ck]=veinMul0(o)}
function veinMul0(o){return Math.pow(1.5,o==='carbon'?0:(S.up&&S.up.vein)||0)*(1+seedOreB())*rp('ore')*((o==='voidstone'||o==='starsand')&&orbDone('survey')?1.5:1)*(orbDone('surv2')?1.25:1)*bm('ore',.92)*(1+galPerk('ore'))*(1+.5*hl('bounty'))}
// Every Menu upgrade level compounds the halo: ×1.01 per level
function upTotal(){let n=0;for(const k in (S.up||{}))n+=S.up[k]||0;return n}
function haloMul(){return Math.pow(1.01,upTotal())}
function latticeKW(){return 1000*(1+.25*crownLv('resonance'))*haloMul()*(orbDone('weave')?1.25:1)}
function petalKW(){return (orbDone('sails3')?32:S.res&&S.res.done.mirrors?24:8)*haloMul()*rp('petal')*(orbDone('weave')?1.25:1)}
// Constellations and Commander points
function constN(p){let i=0;while(p>=constReq(i))i++;return i}
function cmdLv(k){return (S&&S.cmd&&S.cmd[k])||0}
function cmdLevels(c){let n=0;for(const k in (c||{}))n+=c[k]||0;return n}
// Points: banked from earlier moons plus Constellations on this one, minus what's been spent. Each level of a path costs more.
function cmdPts(){return Math.max(0,(S.cmdBank||0)+ascN()+constN(S.petals)-(S.cmdSpent||0))}
function cmdCost(k){return 1+Math.floor(cmdLv(k)/2)}
function crownN(){let i=0;while((S.lat||0)>=crownReq(i))i++;return i}
function crownLv(k){return (S&&S.crown&&S.crown[k])||0}
function crownPts(){return Math.max(0,(S.crownBank||0)+crownN()-(S.crownSpent||0))}
function crownCost(k){return 1+Math.floor(crownLv(k)/2)}
function roman(n){const T=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let s='';for(const [v,c] of T)while(n>=v){s+=c;n-=v}return s}
function stellarMul(){return (1+.1*cmdLv('stellar'))*(1+.1*crownLv('weave'))*rp('solar')}
// Furnace ladder perks, summed over every tier reached
function fPerk(k){let v=0;for(let i=0;i<(S.ft||0);i++)v+=frung(i)[k]||0;return v}
function burnPow(){return (1+fPerk('pow'))*(1+.1*crownLv('forge'))*rp('burn')}
// Hotter burners: more power and they burn fuel proportionally faster (more Ember shards and husks per minute)
function fuelMul(){return (1+fPerk('fuel'))*(1+.1*cmdLv('ember'))*rp('fuel')}
function emberChance(){return .02*bm('shard',.9)*(1+fPerk('ember'))*rp('ember')*(modOn('embermoon')?3:1)}
function toolTip(t){const d=B[t];if(t==='deepdrill'&&S)return `<b>${d.n}</b> <span class="cost">${costStr(costOf(t))} · ${fmtW(ddPw(countOf(t)))}</span><br>${d.d}`;return `<b>${d.n}</b> <span class="cost">${S&&S.free&&S.free[t]>0?S.free[t]+' free from your Starter crate · ':''}${costStr(costOf(t))}${d.pw?' · '+fmtW(d.pw*(t==='incinerator'?1:ocPw())):''}${d.gen?' · +'+fmtW(d.gen):''}</span><br>${d.d}`}
function costStr(c){return Object.keys(c).map(k=>c[k]+' '+ITEMS[k].s).join(' · ')}
// Compression tiers: [inputs per batch, worth of one item, time ×]
// Compression tiers: plain, Dense ×2, Packed ×4, Crystal ×8. TIN is the inputs per item, TT how much slower a batch runs.
const TIN=[1,5,20,64],TT=[1,1.5,2.25,3.4],DW=[1,2,4,8],DN_COL=[null,'#8a6bff','#f3c25a','#8fe9ff'],DN_NAME=['Normal','Dense','Packed','Crystal'];
function formOf(k,t){return t===3?CRYS_OF[k]:t===2?PACK_OF[k]:t===1?DENSE_OF[k]:k}
function worth(t){const q=ITEMS[t];return q&&q.tier?DW[q.tier]:1}
function addInv(t,n){if(BASE_OF[t]){addInv(BASE_OF[t],worth(t)*(n||1));return}S.inv[t]=(S.inv[t]||0)+(n||1);S.seen[t]=1}
const DM=['drill','deepdrill','smelter','foundry','fab','fab2','assembler'];
// What a machine in Dense mode takes (base name) from an incoming item, or null
function dIn(b,t){return b.dn?(BASE_OF[t]||null):(BASE_OF[t]?null:t)}
// ore used by one dig: 1, or the dense/packed amount (less for Deep Drills with Nova press)
function digOre(b){const m=b.dn|0;return m&&b.t==='deepdrill'?Math.ceil(TIN[m]*(1-.15*nupLv('press'))):TIN[m]}
// A machine's effective mode: Dense or Packed only counts if its product has that form (kits never compress)
function fabDn(b){const m=b.dn|0;return m&&formOf(b.rec,m)?m:0}
function dOut(b,t){return (b.dn&&formOf(t,b.dn))||t}
// Switching mode sends whatever the machine holds to storage, then it starts clean
function setDense(b,v){v=Math.max(v|0,minDn());if(b.t==='dock'){b.dn=v;return}for(const t of contents(b))addInv(t);
  if(b.t==='drill'||b.t==='deepdrill')b.out=0;
  else if(b.t==='smelter'||b.t==='foundry')Object.assign(b,{inT:null,inN:0,outT:null,outN:0,run:false,prog:0});
  else Object.assign(b,{buf:{},outN:0,run:false,prog:0});
  b.dn=v}

function init(t){
  switch(t){
    case 'belt':return{items:[],vin:0};
    case 'drill':case 'deepdrill':return{prog:0,out:0,ang:0,dep:false};
    case 'junction':return{lanes:[[],[],[],[]]};
    case 'smelter':case 'foundry':return{inT:null,inN:0,outT:null,outN:0,prog:0,run:false,cur:null,heat:0};
    case 'fab':case 'fab2':case 'assembler':return{rec:null,buf:{},outN:0,prog:0,run:false,ang:0};
    case 'refinery':return{n:0,run:false,prog:0,outN:0,ang:0};
    case 'reactor':return{fuel:0,energy:0,load:0,heat:0,ang:0,husk:0};
    case 'fusion':return{fuel:0,energy:0,load:0,heat:0,ang:0,ign:0};
    case 'splitter':return{hold:null,rr:0,pri:null};
    case 'sorter':return{hold:null,filter:null,rr:0,sd:0};
    case 'batcher':return{st:{},ratio:{},q:[[],[]],rr:0,alt:0};
    case 'combustor':return{fuel:0,energy:0,load:0,heat:0,ember:0};
    case 'turbine':return{fuel:0,energy:0,load:0,heat:0,ang:0};
    case 'uplink':return{q:[],prog:0,ph:0};
    case 'ring':return{n:0,l:0,prog:0,ang:0};
    case 'market':return{ang:0};
    case 'bore':return{ang:0,ob:{},oa:{}};
    case 'stock':return{it:null,n:0};
    case 'artillery':return{n:0,ang:0};
    case 'remains':return{acc:0};
    case 'dock':return{fuel:0,ob:{},bar:[],tg:null,rr:0};
    case 'compressor':return{inT:null,inN:0,outT:null,outN:0,run:false,prog:0,mode:0,ang:0};
    case 'separator':return{n:0,run:false,prog:0,oq:{},nx:null,ang:0};
    case 'incinerator':return{heat:0,ang:0};
    case 'spaceport':return{m:null,h:{},st:0,p:0,go:false,ang:0};
    case 'railterm':return{q:[],role:0,sh:{ph:0,d:0,load:[],route:null},idle:0,rr:0,route:null,routes:[],lab:null,dest:null,flt:[]};
    default:return{ang:0};
  }
}
// true if a w×w footprint at x,y touches (or sits beside) the Tarrasque remains: drills there mine the corpse, no ore needed
function nearRemains(x,y,w){if(!S||!S.bs)return false;for(const b of S.bs.values())if(b.t==='remains'&&x+w>=b.x&&x<=b.x+5&&y+w>=b.y&&y<=b.y+5&&!(x+w<=b.x&&y+w<=b.y))return true;return false}
function drillType(x,y,r,w){
  w=w||1;const own=oreAt(x,y);if(own)return own;
  for(let yy=y-r;yy<=y+w-1+r;yy++)for(let xx=x-r;xx<=x+w-1+r;xx++){const o=oreAt(xx,yy);if(o)return o}
  return null;
}
function place(t,x,y,d,free,oreForce){
  const w=B[t].w||1;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const xx=x+i,yy=y+j;if(t==='dock'&&(xx<0||yy<0||xx>=W||yy>=H))continue;if(xx<0||yy<0||xx>=W||yy>=H||S.grid[yy*W+xx])return 'blocked';if(!free&&!inLim(xx,yy)&&t!=='dock')return 'frontier';if(!free&&SEEDT&&SEEDT[yy*W+xx])return 'seed'}
  if(!free&&banned(t))return 'banned';
  if(ONE_OF.includes(t)&&countOf(t)>=1)return 'one';
  if(t==='dock'){const r=dockSpot(x,y);if(r==='blocked'||(r&&!free))return r;const di=dockIn(x,y);if(di!=null)d=di}
  if(!free&&chal()&&chal().cap&&t!=='belt'&&t!=='junction'&&bCount()>=chal().cap)return 'cap';
  let ore=null,rm=false;if(B[t].r){ore=oreForce||drillType(x,y,drillR(t),w);if(!oreForce&&(!ore||(ORE_P[ore].deep&&t!=='deepdrill'))&&nearRemains(x,y,w)){rm=true;ore='ferrite'}if(!ore)return 'ore';if(!rm&&!oreForce&&ORE_P[ore].deep&&t!=='deepdrill')return 'deep'}
  let fr=false;if(!free&&B[t].cost){if(S.free&&S.free[t]>0){S.free[t]--;fr=true}else{const c=costOf(t);if(!canAfford(c))return 'cost';pay(c,-1)}}
  const b=Object.assign({id:S.nid++,t,x,y,d:d|0,w},init(t));if(fr)b.fr=1;if(minDn()&&(DM.includes(t)||t==='dock'))b.dn=minDn();
  if(ore)b.ore=ore;if(rm)b.rm=1;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){const xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<W&&yy<H)S.grid[yy*W+xx]=b.id}
  S.bs.set(b.id,b);cntMove(t,1);
  const conv=t==='belt'||t==='junction'||t==='pylon';
  if(!free&&(S.ms>=TUT||!conv)){b.bp=true;if(conv&&G.stroke)G.stroke.push(b.id);else S.pq.push([b.id])}
  dirty=true;return b;
}
function contents(b){
  const o=[];const add=(t,n)=>{for(let i=0;i<n;i++)o.push(t)};
  switch(b.t){
    case 'belt':b.items.forEach(it=>o.push(it.t));break;
    case 'drill':case 'deepdrill':add(dOut(b,b.ore),b.out);if(b.op&&PACK_OF[b.ore])add(PACK_OF[b.ore],b.op);break;
    case 'compressor':if(b.inT)add(b.inT,b.inN);if(b.outT)add(b.outT,b.outN);break;
    case 'junction':b.lanes.forEach(l=>l.forEach(i=>o.push(i.t)));break;
    case 'smelter':case 'foundry':if(b.inT)add(b.inT,b.inN);if(b.outT)add(dOut(b,b.outT),b.outN);if(b.run&&b.cur)add(Object.keys(SMELT).find(k=>SMELT[k]===b.cur),TIN[b.dn|0]);break;
    case 'fab':case 'fab2':case 'assembler':for(const k in b.buf)add(k,b.buf[k]);if(b.rec)add(dOut(b,b.rec),b.outN);break;
    case 'refinery':add('aether',b.outN);break;
    case 'fusion':add('fusion',b.fuel);break;
    case 'reactor':add('aether',b.fuel);add('husk',b.husk||0);add('nova',b.nova||0);break;
    case 'splitter':case 'sorter':if(b.hold)o.push(b.hold);break;
    case 'batcher':for(const k in b.st)add(k,b.st[k]);(b.q||[]).forEach(a=>o.push(...a));break;
    case 'combustor':add('carbon',b.fuel);add('ember',b.ember);break;
    case 'turbine':add('carbon',b.fuel);break;
    case 'uplink':o.push(...b.q);break;
    case 'ring':add('petal',b.n);add('lattice',b.l||0);break;
    case 'separator':add('starsand',b.n);for(const k in b.oq)add(k,b.oq[k]);break;
    case 'spaceport':for(const k in b.h)add(k,b.h[k]);break;
    case 'bore':break;
    case 'stock':if(b.it)add(b.it,b.n);break;
    case 'artillery':add('shell',b.n);break;
    case 'dock':add('carbon',b.fuel|0);for(const k in b.ob)add(k,Math.floor(b.ob[k]));break;
    case 'railterm':o.push(...b.q,...(b.sh.load||[]));break;
  }
  return o;
}
function removeB(b){
  if(!b||b.t==='core')return false;if(b.t==='wreck')S.flags.salv=1;
  if(b.t==='pylon'&&S.rail&&S.rail.has(b.y*W+b.x)){showToast('Remove the Mag-rail above this Pylon first');return false}
  for(let j=0;j<b.w;j++)for(let i=0;i<b.w;i++){const xx=b.x+i,yy=b.y+j;if(xx>=0&&yy>=0&&xx<W&&yy<H)S.grid[yy*W+xx]=0}
  S.bs.delete(b.id);cntMove(b.t,-1);const ref=b.fr?{}:costOf(b.t);pay(ref,1);const got=Object.assign({},ref);contents(b).forEach(t=>{addInv(t);got[t]=(got[t]||0)+1});
  refundFloat(b.x+b.w/2,b.y,got);
  if(sel===b)closeSheet();dirty=true;return true;
}
// A little popup that rises from whatever you removed, showing what came back to storage
const FLOATS=[];
function refundFloat(x,y,got){const items=ITEM_ORDER.filter(k=>got[k]>0).map(k=>[k,got[k]]);if(!items.length)return;
  const near=FLOATS.find(f=>Math.abs(f.x-x)<1.5&&Math.abs(f.y0-y)<1.5&&f.t<.25);if(near){for(const [k,n] of items){const e=near.items.find(q=>q[0]===k);if(e)e[1]+=n;else near.items.push([k,n])}return}
  FLOATS.push({x,y0:y,t:0,items});if(FLOATS.length>24)FLOATS.shift()}
function drawFloats(g,dt){const z=cam.z,sz=Math.max(13,Math.min(20,z*.55));g.font=`600 ${sz*.8}px ${fontF()}`;g.textBaseline='middle';
  for(let i=FLOATS.length-1;i>=0;i--){const f=FLOATS[i];f.t+=dt;if(f.t>1.8){FLOATS.splice(i,1);continue}
    const a=f.t<.15?f.t/.15:f.t>1.3?1-(f.t-1.3)/.5:1,sx=w2sx(f.x),sy=w2sy(f.y0)-z*.3-f.t*z*.9,parts=f.items.slice(0,4).map(([k,n])=>['+'+n,k]),w=parts.reduce((a2,[t])=>a2+sz+4+g.measureText(t).width+8,0)+6;
    g.globalAlpha=a;g.fillStyle='rgba(20,18,36,.85)';rr(g,sx-w/2,sy-sz*.7,w,sz*1.4,sz*.5);g.fill();g.strokeStyle='rgba(114,227,178,.6)';g.lineWidth=1;g.stroke();
    let cx=sx-w/2+7;for(const [t,k] of parts){g.drawImage(SPR[k],cx,sy-sz/2,sz,sz);cx+=sz+3;g.fillStyle='#72e3b2';g.fillText(t,cx,sy+1);cx+=g.measureText(t).width+9}
    g.globalAlpha=1}}

// which tiles a building pushes into
// Output leaves from the edge tile nearest the centre (top/left one on even sizes)
function outTile(b,d){const w=b.w||1,m=Math.floor((w-1)/2);return d===1?[b.x+w,b.y+m]:d===3?[b.x-1,b.y+m]:d===0?[b.x+m,b.y-1]:[b.x+m,b.y+w]}
function outputsTo(nb,x,y){
  if(!nb||nb.bp)return false;
  if(nb.t==='junction')return Math.abs(nb.x-x)+Math.abs(nb.y-y)===1;
  if(nb.t==='splitter'||nb.t==='sorter'){for(const d of [nb.d,(nb.d+1)&3,(nb.d+3)&3]){const v=DIRS[d];if(nb.x+v[0]===x&&nb.y+v[1]===y)return true}return false}
  if(nb.t==='batcher'){for(let i=0;i<2;i++){const o=batOut(nb,i);if(o[0]===x&&o[1]===y)return true}return false}
  if(B[nb.t].dir){const o=outTile(nb,nb.d);return o[0]===x&&o[1]===y}
  return false;
}
function fib(k){let a=1,b=1;for(let i=0;i<k;i++){const q=a+b;a=b;b=q}return a}
// Deep Drills: the n-th one draws 40 kW × the n-th Fibonacci number (Nova cooling still cuts it)
function ddPw(k){let q=Math.max(0,k-nupLv('resonance'));if(orbDone('deepcore'))q=Math.floor(q/2);return B.deepdrill.pw*fib(q)*(1-.25*nupLv('cool'))}
// Aether Reactors: +25% for each reactor lined up against one of its sides
// Ground solar: +25% per grid tier, +20% per touching solar building (up to +200%), +1% per Lattice core in orbit
const SOLAR_T=['solar','filmarray','collector'];
function solarMul(b){return (1+.25*(S.gt||0))*(1+Math.min(2,.2*(b.snb||0)))*(1+.01*(S.lat||0))}
function solarWhy(b){return `×${solarMul(b).toFixed(2)}${b.snb?`, ${b.snb} touching`:''}`}
// the grid-wide multipliers solar also gets (generator bonuses, sun banes, star)
function solarG(){return (PW&&PW.solarG)||1}
function solarNb(b){const w=b.w||1,seen=new Set();for(let i=-1;i<=w;i++)for(const [x,y] of [[b.x+i,b.y-1],[b.x+i,b.y+w],[b.x-1,b.y+i],[b.x+w,b.y+i]]){const q=at(x,y);if(q&&q!==b&&!q.bp&&SOLAR_T.includes(q.t))seen.add(q.id)}return seen.size}
function reactorMul(b){return (1+.25*(b.nb||0))*(1+.1*nupLv('reactor'))*(orbDone('condense')?1.25:1)}
function recalc(){
  for(const b of S.bs.values())if(SOLAR_T.includes(b.t))b.snb=solarNb(b);
  const cnt={};for(const b of S.bs.values())if(b.t==='reactor'){let n=0;for(const [x,y] of [[b.x+1,b.y-1],[b.x+3,b.y+1],[b.x+1,b.y+3],[b.x-1,b.y+1]]){const q=at(x,y);if(q&&q.t==='reactor'&&!q.bp)n++}b.nb=n}{let k=0;for(const b of [...S.bs.values()].filter(q=>q.t==='deepdrill').sort((p,q)=>p.id-q.id))b.ord=k++}
  for(const b of S.bs.values()){
    cnt[b.t]=(cnt[b.t]||0)+1;
    if(b.t!=='belt')continue;
    const back=opp(b.d),bv=DIRS[back];
    if(outputsTo(at(b.x+bv[0],b.y+bv[1]),b.x,b.y)){b.vin=back;continue}
    const L=(b.d+3)&3,R=(b.d+1)&3,lv=DIRS[L],rv=DIRS[R];
    const l=outputsTo(at(b.x+lv[0],b.y+lv[1]),b.x,b.y),r=outputsTo(at(b.x+rv[0],b.y+rv[1]),b.x,b.y);
    b.vin=(l&&!r)?L:(r&&!l)?R:back;
  }
  S.cnt=cnt;
  if(cnt.railterm){const used=new Set();for(const b of S.bs.values())if(b.t==='railterm'&&b.lab!=null)used.add(b.lab);for(const b of S.bs.values())if(b.t==='railterm'&&b.lab==null){let k=0;while(used.has(k))k++;b.lab=k;used.add(k)}railRoutes()}
}

// ================= transfer =================
function accept(nb,t,side,p0){
  if(nb.bp)return false;
  switch(nb.t){
    case 'belt':{
      if(side===nb.d)return false;
      const L=nb.items[nb.items.length-1];
      // A machine handing an item on (no p0) may slot it in up to one tick's travel behind the start, keeping exact
      // spacing; otherwise outputs round down to every other tick and fast conveyors run at about half speed.
      if(p0==null){if(L&&L.p<SP-BV*STEP_DT)return false;nb.items.push({t,p:L?Math.min(0,L.p-SP):0,f:side});return true}
      if(L&&L.p<SP)return false;
      // an empty belt that has already moved this tick lets an item carry straight on
      const run=nb._tk===TK;nb.items.push({t,p:Math.max(0,Math.min(p0,L?L.p-SP:run?p0:1)),f:side});if(run&&!L&&p0>=1)beltFlush(nb);return true;}
    case 'junction':{const lane=nb.lanes[side],L=lane[lane.length-1];
      if(p0==null){if(L&&L.p<SP-BV*STEP_DT)return false;lane.push({t,p:L?Math.min(0,L.p-SP):0,d:opp(side)});return true}
      if(L&&L.p<SP)return false;const run=nb._tk===TK;lane.push({t,p:Math.max(0,Math.min(p0,L?L.p-SP:run?p0:1)),d:opp(side)});if(run&&!L&&p0>=1)laneFlush(nb,lane);return true;}
    case 'smelter':case 'foundry':{
      const u=worth(t);t=BASE_OF[t]||t;
      if(!SMELT[t]||(t==='voidstone'&&nb.t!=='foundry')||nb.inN+u>Math.max((nb.t==='foundry'?30:6)*TIN[nb.dn|0],2*TIN[nb.dn|0]+4)||(nb.inN>0&&nb.inT!==t))return false;
      nb.inT=t;nb.inN+=u;return true;}
    case 'fab':case 'fab2':case 'assembler':{
      if(!nb.rec)return false;const u=worth(t);t=BASE_OF[t]||t;const k=TIN[nb.dn|0],need=(recIn(nb.rec)[t]||0)*k;if(!need)return false;
      const c=nb.buf[t]||0;if(c+u>Math.max(need*2,4*k)+3)return false;nb.buf[t]=c+u;return true;}
    case 'splitter':case 'sorter':if(nb.hold){splitOut(nb);if(nb.hold)return false}nb.hold=t;nb.hf=side;splitOut(nb);return true;
    case 'batcher':{
      if(side===nb.d)return false;const has=Object.keys(nb.ratio).length;
      if(has&&!nb.ratio[BASE_OF[t]||t])return false;
      if(!has&&!nb.st[t]&&Object.keys(nb.st).filter(k=>nb.st[k]>0).length>=6)return false;
      if((nb.st[t]||0)>=batCap())return false;nb.st[t]=(nb.st[t]||0)+1;return true;}
    case 'combustor':case 'turbine':{const u=worth(t);if((BASE_OF[t]||t)!=='carbon'||nb.fuel+u>(nb.t==='combustor'?8:20))return false;nb.fuel+=u;return true;}
    case 'reactor':if(t!=='aether'||nb.fuel>=10)return false;nb.fuel++;return true;
    case 'fusion':{const u=worth(t);if((BASE_OF[t]||t)!=='fusion'||nb.fuel+u>6)return false;nb.fuel+=u;return true}
    case 'refinery':{const u=worth(t);t=BASE_OF[t]||t;if(!ORE_P[t]||nb.n>=refRatio()+200)return false;nb.n+=u;stat('c',t,u);return true;}
    case 'uplink':if(t==='husk'||nb.q.length>=6)return false;nb.q.push(t);return true;
    case 'ring':{const bt=BASE_OF[t]||t;if(bt!=='petal'&&bt!=='lattice')return false;ringQ(nb);if(nb.pq.length+nb.lq.length>=4)return false;
      const u=worth(t);if(bt==='lattice'){nb.lq.push(u);nb.l=(nb.l||0)+u}else{nb.pq.push(u);nb.n+=u}return true}
    case 'compressor':{
      if(nb.mode===2){if(!BASE_OF[t]||(nb.inN>0&&nb.inT!==t)||nb.inN>=4)return false;nb.inT=t;nb.inN++;return true}
      const bt=BASE_OF[t]||t,tg=nb.mode?2:1,need=TIN[tg],u=worth(t);
      if(!(nb.mode?PACK_OF[bt]:DENSE_OF[bt])||(ITEMS[t].tier||0)>=tg||(nb.inN>0&&nb.inT!==bt)||nb.inN+u>need*2)return false;nb.inT=bt;nb.inN+=u;return true}
    case 'separator':{const u=worth(t);if((BASE_OF[t]||t)!=='starsand'||nb.n+u>1200)return false;nb.n+=u;return true;}
    case 'incinerator':stat('c',t);nb.heat=1;return true;
    case 'spaceport':if(BASE_OF[t]){if(nb.m==='kits'&&KITS.includes(BASE_OF[t]))return padAccept(nb,t);const bt=BASE_OF[t],u=worth(t),n=padNeed(nb.m||'lab')[bt];if(!nb.m||nb.st||!n||(nb.h[bt]||0)>=n)return nb.m==='ark'&&padAccept(nb,t);nb.h[bt]=Math.min(n,(nb.h[bt]||0)+u);return true}return padAccept(nb,t);
    case 'railterm':if(nb.role||nb.q.length>=termCap(0))return false;nb.q.push(t);return true;
    case 'market':return isCamp()&&!!S.mk&&mkAccept(t);
    case 'elevator':return late()&&megaAccept('elevator',t);
    case 'matrioshka':return late()&&megaAccept('matrioshka',t);
    case 'starship':return isCamp()&&megaAccept('starship',t);
    case 'lance':return isCamp()&&megaAccept('lance',t);
    case 'dock':{const u=worth(t);if(side===nb.d||(BASE_OF[t]||t)!=='carbon'||nb.fuel+u>dockTank(nb))return false;nb.fuel+=u;return true}
    case 'bore':return late()&&side!==nb.d&&megaAccept('bore',t);
    case 'artillery':{const u=worth(t);if((BASE_OF[t]||t)!=='shell'||nb.n+u>100)return false;nb.n+=u;return true}
    case 'stock':if(side===nb.d||(nb.it&&nb.it!==t)||nb.n>=STOCK_CAP)return false;nb.it=t;nb.n++;return true;
    case 'core':deliver(t);return true;
  }
  return false;
}
// Batcher: two output slots side by side on its bright edge
function batOut(b,i){const d=b.d;return d===1?[b.x+2,b.y+i]:d===3?[b.x-1,b.y+i]:d===0?[b.x+i,b.y-1]:[b.x+i,b.y+2]}
function batPush(b,t,i){const o=batOut(b,i),nb=at(o[0],o[1]);if(!nb||nb===b)return false;return accept(nb,t,opp(b.d))}
// Several output slots: ports are [side, slot along that side]; tries them in turn, starting after the last one used
function edgeTile(b,d,i){const w=b.w||1;return d===1?[b.x+w,b.y+i]:d===3?[b.x-1,b.y+i]:d===0?[b.x+i,b.y-1]:[b.x+i,b.y+w]}
function pushPorts(b,t,ports){const n=ports.length,s=(b.rr||0)%n;for(let k=0;k<n;k++){const i=(s+k)%n,[d,j]=ports[i],o=edgeTile(b,d,j),nb=at(o[0],o[1]);if(nb&&nb!==b&&accept(nb,t,opp(d))){b.rr=(i+1)%n;return true}}return false}
function outPorts(b){return b.t==='deepdrill'?[[b.d,0],[opp(b.d),0],[b.d,1],[opp(b.d),1]]:(b.t==='foundry'||b.t==='separator'||b.t==='railterm')?[[b.d,0],[b.d,1],[b.d,2]]:null}
function bCount(){let n=0;for(const b of S.bs.values())if(b.t!=='belt'&&b.t!=='junction'&&b.t!=='core')n++;return n}
// A drill holds what it digs in a tick (more for a fast drill) until it's handed on
function drillCap(b){return Math.max(b.t==='deepdrill'?8:1,b._rc||0)}
// Deep Drills never run dry: with nothing left in reach they dig bedrock at this share of their speed
const BEDROCK=.2;
function bedrockK(){return famN('earth')>=3?.4:BEDROCK}
function drillHasOut(b){const ts=b.t==='deepdrill'?outPorts(b).map(([d,j])=>edgeTile(b,d,j)):[outTile(b,b.d)];return ts.some(([x,y])=>{const q=at(x,y);return q&&q!==b&&!q.bp})}
function pushDir(b,t,d,p0){const o=outTile(b,d);const nb=at(o[0],o[1]);if(!nb||nb===b)return false;return accept(nb,t,opp(d),p0)}

// Main-game goals can be held, so their parts go to storage instead (useful for spending them early)
function msHeld(){return !!(S.msHold&&S.ms>=TUT&&S.ms<MS.length)}
function deliver(t,quiet){
  if(BASE_OF[t]){S.seen[t]=1;const n=worth(t);for(let i=0;i<n;i++)deliver(BASE_OF[t],quiet||i>0);return}
  stat('d',t);S.flags.del++;S.seen[t]=1;if(!quiet)sfx('core',CX,CY);
  if(t==='iridium'&&isCamp())S.irid=(S.irid||0)+1;
  if(t==='nova')novaFound();
  dAdd(dVal(t),'d');
  if(S.ch==='handfed'&&EVERY_ITEMS.includes(t)){S.chd=S.chd||{};S.chd[t]=(S.chd[t]||0)+1}
  const m=MS[S.ms];
  if(m&&!m.launch&&!msHeld()&&m.req[t]&&(S.prog[t]||0)<m.req[t]){S.prog[t]=(S.prog[t]||0)+1;checkMs()}
  else addInv(t);
}
function msDone(m){for(const k in m.req)if((S.prog[k]||0)<m.req[k])return false;return true}
function checkMs(){
  const m=MS[S.ms];if(!m||!msDone(m))return;
  m.unl.forEach(t=>{if(!S.unl.includes(t)){S.unl.push(t);S.newT.push(t)}});
  m.rec.forEach(r=>{if(!S.rec.includes(r))S.rec.push(r)});
  S.ms++;S.prog={};
  if(S.ms<MS.length&&MS[S.ms].launch)S.prog.petal=Math.min(S.petals,PET_GOAL);
  burst(CX,CY,'#f3c25a',40);sfx('fanfare');
  const names=[...m.unl.map(t=>B[t].n),...m.rec.map(r=>ITEMS[r].n)];
  if(isCamp()&&!ascN()&&(S.ms===1||S.ms===TUT))signNudge(S.ms===TUT);
  if(S.ms===TUT){setTimeout(showFinale,900)}
  else if(S.ms>=MS.length)showBanner('Grid Charter signed','Generators now run flat out and spare power fills your Charge bank. Tap the top bar to start research.');
  else showBanner('Milestone complete · '+m.n,names.length?('Unlocked: '+names.join(', ')+'.'):'Keep going. The next step is in the top bar.');
  buildDock();save();
}
// Launch Ring queues: the worth of each loaded item (1, or 2 and 4 for dense and packed); rebuilt from counts on old saves
function ringQ(b){if(!b.pq)b.pq=Array(b.n|0).fill(1);if(!b.lq)b.lq=Array(b.l|0).fill(1)}
function launchLattice(b){
  const c0=crownN();S.lat=(S.lat||0)+1;LAUNCHED_L++;dAdd(2*dVal('lattice'),'l');sfx('launch',b.x+1.5,b.y+1.5);
  if(PCNT<launchVis()&&partRoom()&&onScr(b.x+1.5,b.y+1.5,3)){PCNT++;PARTS.push({k:'lattice',x:b.x+1.5,y:b.y+1.5,vx:(Math.random()-.5)*.4,vy:-1.2,life:3.2,max:3.2})}
  if(crownN()>c0){const n=crownN();burst(CX,CY,'#c99bff',50);sfx('fanfare');showBanner('Crown '+roman(n)+' complete',`${S.lat} Lattice cores in orbit. +1 Crown point: spend it in Menu → Powers. Next Crown at ${crownReq(n)}.`);save()}
}
function launch(b){
  const c0=constN(S.petals);S.petals++;LAUNCHED++;dAdd(2*dVal('petal'),'l');sfx('launch',b.x+1.5,b.y+1.5);
  if(constN(S.petals)>c0){const n=constN(S.petals);burst(CX,CY,'#d8b4ff',40);sfx('fanfare');showBanner('Constellation '+roman(n)+' complete',`${S.petals} petals in orbit. +1 Commander point: spend it in Menu → Powers. Next constellation at ${constReq(n)}.`);save()}
  if(PCNT<launchVis()&&partRoom()&&onScr(b.x+1.5,b.y+1.5,3)){PCNT++;PARTS.push({k:'petal',x:b.x+1.5,y:b.y+1.5,vx:(Math.random()-.5)*.4,vy:-1.2,life:3.2,max:3.2})}
  const m=MS[S.ms];
  if(m&&m.launch){S.prog.petal=Math.min(PET_GOAL,(S.prog.petal||0)+1);checkMs()}
}

// ================= simulation =================
function dayPhase(){return (S.time/(DAY_LEN*starP('day'))+0.18)%1}
function daylight(){if(modOn('eternal'))return 1;return Math.max(0,Math.min(1,Math.sin(dayPhase()*Math.PI*2)*1.3+(modOn('longnight')?-.15:.5)))}

function sim(dt){relFresh();
  S.time+=dt;statTick(dt);BV=BELT_V*snFire('kindling')*(1+.2*((S.up&&S.up.belt)||0))*rp('belt')*(modOn('lowg')?1.5:1)*(1+rungSum('belt'))*(1+.05*orbLv('flow'))*bm('belt',.95)*(1+mkB('belt'))*Math.pow(1-.4*roadPen(),roadLv('heavy'))*(1+.15*hl('current'));
  const day=daylight();
  const sday=orbDone('tether')?Math.max(day,.5):day;
  let demand=0,solar=S.petals*petalKW()+(S.lat||0)*latticeKW(),cap=0,capN=0,mkN=0;const comb=[];
  for(const b of S.bs.values()){
    if(b.bp)continue;
    if(b.t==='capacitor')capN++;else if(b.t==='market')mkN++;
    if(b.t==='relay'||b.t==='market'||b.t==='elevator'||b.t==='bore'||b.t==='matrioshka')b.active=true;
    if(b.t==='spaceport')demand+=b.st?1e7:1e6;
    else if(b.active&&B[b.t].pw)demand+=b.t==='uplink'?uplinkPw(b)*ocPw():b.t==='deepdrill'?ddPw(b.ord||0):b.t==='incinerator'?B[b.t].pw:B[b.t].pw*ocPw();
    if(b.t==='solar')solar+=45*sday*solarMul(b);
    else if(b.t==='collector')solar+=400*(.25+.75*sday)*solarMul(b);
    else if(b.t==='filmarray')solar+=300*(.4+.6*sday)*solarMul(b);
    else if(b.t==='fusion'){const fed=b.energy>0||b.fuel>0;b.ign=b.ign||0;
      // lighting it: 200 MW for 20 s (slower if the grid can't cover it); dry, it cools in 5 s and must be lit again
      if(fed&&b.ign<1){demand+=200000;b.ign=Math.min(1,b.ign+dt/20*Math.min(1,PW.sat||0))}else if(!fed)b.ign=Math.max(0,b.ign-dt/5);
      if(fed&&b.ign>=1){cap+=B.fusion.gen;comb.push(b)}}
    else if(B[b.t].burn&&(b.energy>0||b.fuel>0)&&!(b.t==='reactor'&&(b.husk||0)>=4)){cap+=B[b.t].gen*(b.t==='reactor'?reactorMul(b):1);comb.push(b)}
  }
  demand*=bm('pow',1.08);solar*=bm('sun',.94);
  const gridOn=S.ms>=MS.length,gmul=snFire('hearthfire')*(1+.5*hl('dynamo'))*(1+.05*swarmN())*(1+.25*slLv('sun'))*(1+galPerk('pow'))*(1+mkB('pow'))*(1+.1*repLv('harmonics'))*(modOn('embermoon')?.8:1)*(1+.1*ringN())*(1+.1*orbLv('yield'));const solarG=gmul*stellarMul()*(moonSp('storm')?.7:1)*starP('solar')*bm('sun',.94);solar*=gmul*stellarMul()*(moonSp('storm')?.7:1)*starP('solar');cap*=gmul*burnPow()*fuelMul();const base=coreKW()*gmul*(modOn('unstable')?day:1)+solar;
  const need=Math.max(0,demand-base),load=cap?(gridOn?1:Math.min(1,need/cap)):0,gen=base+cap*load;
  const sat0=demand>0?Math.min(1,gen/demand):1;
  PW={gen,demand,sat:sat0,cap:base+cap,day,solar,burn:cap*load,solarG};
  const sat=sat0*gridMul();
  for(const b of S.bs.values()){if(B[b.t].burn){b.load=comb.includes(b)?load:0;b.heat+=(b.load-b.heat)*Math.min(1,dt*2);if(b.t!=='combustor')b.ang+=dt*(b.t==='fusion'?.3+2.2*b.heat:b.heat*(b.t==='reactor'?1.2:4))}}
  for(const c of comb){c.energy-=dt*load*fuelMul();if(c.energy<=0&&c.fuel>0){c.fuel--;stat('c',c.t==='reactor'?'aether':c.t==='fusion'?'fusion':'carbon');if(c.t==='reactor'){S.aburn=(S.aburn||0)+1;c.husk=(c.husk||0)+1;stat('p','husk')}c.energy+=B[c.t].burn;if(c.t!=='reactor'&&c.t!=='fusion'&&Math.random()<emberChance()){stat('p','ember');if(c.t==='turbine')addInv('ember');else if(c.ember<5)c.ember++}else if(c.t==='reactor'&&Math.random()<NOVA_P*rp('nova')*(1+.25*nupLv('sparks'))*bm('shard',.9)){stat('p','nova');addInv('nova');novaFound()}}if(c.energy<0)c.energy=0}
  if(gridOn){const k=Math.min(1,dt/20);S.gavg+=(solar-S.gavg)*k;S.favg=(S.favg||0)+(cap*load-(S.favg||0))*k;if(S.gavg>=rung(S.gt).kw)climbRung();if(S.favg>=frung(S.ft||0).kw)climbFurnace();S.charge=Math.min(chargeCapN(capN),(S.charge||0)+Math.max(0,gen-demand)*dt/1000);researchTick();orbTick(dt);mkTick(dt,mkN)}if(gridOn||astOn())astTick(dt);
  goalTick(dt);
  stepPulses(dt);seedTick(dt);trickleTick(dt);

  const MOM=runeOn('momentum');
  for(const b of S.bs.values()){
    if(b.bp)continue;
    if(MOM){if(b.active)b.mom=(b.mom||0)+dt;else b.mom=0}
    switch(b.t){
      case 'drill':case 'deepdrill':{
        if(b.rm){b.active=sat>0;b.ang+=dt*sat*3;break}
        const P=ORE_P[b.ore];
        b.active=b.out<drillCap(b)&&!b.dep&&!b.wait&&drillHasOut(b);
        const deep=b.t==='deepdrill';
        {const k=dt*sat*P.rate*drillMult(b)*momK(b);b._rc=k>1?Math.ceil(k)+1:0}
        if(b.active){b.prog+=dt*sat*P.rate*drillMult(b)*momK(b)*(b.bed?bedrockK():1);b.ang+=dt*sat*(3+P.rate*3)*(b.bed?.4:1);
          // no per-tick limit beyond a generous safety cap: fast drills dig as often as their speed allows
          for(let n=0;n<(deep?128:64)&&b.prog>=1&&b.out<drillCap(b);n++){let mo=mineOne(b);
            if(mo>0&&b.bed)b.bed=false;
            if(mo<=0&&deep){if(!b.bed){b.bed=true;b.prog=Math.min(b.prog,1)}mo=2}
            if(mo<0){b.prog=1;b.wait=true;b.active=false;break}
            if(!mo){b.dep=true;b.prog=0;b.active=false;break}
            if(b.dn&&mo===1){const nd=digOre(b);if(nd>1)mineMulti(b,nd-1)}
            b.prog-=1;if(deep&&b.dn===1&&Math.random()<.06*nupLv('overpack'))b.op=(b.op||0)+1;else b.out++;stat('p',dOut(b,b.ore));if(deep&&Math.random()<.1*nupLv('echo')){b.out++;stat('p',dOut(b,b.ore))}if(!n)sfx('drill',b.x+.5,b.y+.5,b.ore)}
          if(deep&&b.prog>4)b.prog=4}
        if(b.op>0&&PACK_OF[b.ore]&&pushPorts(b,PACK_OF[b.ore],outPorts(b)))b.op--;
        if(deep){for(let n=0;n<128&&b.out>0;n++){if(pushPorts(b,dOut(b,b.ore),outPorts(b)))b.out--;else break}}
        else for(let n=0;n<64&&b.out>0;n++){if(pushDir(b,dOut(b,b.ore),b.d))b.out--;else break}
        break;}
      case 'junction':break;   // moved in beltsTick with the conveyors
      case 'combustor':for(let n=0;n<64&&b.ember>0;n++){if(pushDir(b,'ember',b.d))b.ember--;else break}break;
      case 'reactor':if(b.nova>0){addInv('nova',b.nova);b.nova=0;novaFound()}for(let n=0;n<64&&b.husk>0;n++){if(pushDir(b,'husk',b.d))b.husk--;else break}break;
      case 'smelter':case 'foundry':{const F=b.t==='foundry';let carry=0;
        // several batches can finish in one tick on a fast moon (a Foundry fills all three of its slots)
        for(let n=0;n<(F?24:8);n++){
          if(!b.run&&b.inN>=TIN[b.dn|0]&&b.outN<(F?24:4)&&(b.outN===0||b.outT===SMELT[b.inT])){b.run=true;b.prog=n?carry:0;b.cur=SMELT[b.inT];b.ct=voyTime()*TT[b.dn|0]*SMELT_T[b.inT]*(b.inT==='voidstone'?(orbDone('zerog')?.5:1)*(orbDone('temper')?1/1.5:1):1);stat('c',b.inT,TIN[b.dn|0]);b.inN-=TIN[b.dn|0];if(!b.inN)b.inT=null}
          if(!n)b.active=b.run;if(!b.run)break;
          if(!n)b.prog+=dt*sat*momK(b)*(B[b.t].mult||1)*rp('smelt')*(F?1+.1*nupLv('crucible'):1)/(b.ct||1);
          if(b.prog>=1){b.run=false;carry=b.prog-1;b.outT=b.cur;b.outN++;stat('p',dOut(b,b.cur));if(!n)sfx('smelt',b.x+.5,b.y+.5)}else break}
        b.heat+=((b.run?sat:0)-b.heat)*Math.min(1,dt*2.5);
        for(let n=0;n<64&&b.outN>0;n++){if(F?pushPorts(b,dOut(b,b.outT),outPorts(b)):pushDir(b,dOut(b,b.outT),b.d)){b.outN--;if(!b.outN)b.outT=null}else break}}
        break;
      case 'fab':case 'fab2':case 'assembler':{
        const r=b.rec&&RECIPES[b.rec];
        if(r&&!b.run&&b.outN+r.out<=Math.max(4,r.out*2)){
          const m=TIN[fabDn(b)],ri=recIn(b.rec);let ok=true;for(const k in ri)if((b.buf[k]||0)<ri[k]*m){ok=false;break}
          if(ok){for(const k in ri){b.buf[k]-=ri[k]*m;stat('c',k,ri[k]*m)}b.run=true;b.prog=0}
        }
        b.active=b.run;
        if(b.run){b.prog+=dt*sat*momK(b)*(B[b.t].mult||1)*rp('fab')*recSpd(b.rec)/(r.t*TT[fabDn(b)]*voyTime());b.ang+=dt*sat*2;if(b.prog>=1){b.run=false;const ro=recOut(b.rec);b.outN+=ro;if(runeOn('echorune')&&(b.ec=(b.ec||0)+1)%10===0){b.outN+=ro;stat('p',dOut(b,b.rec),ro)}stat('p',dOut(b,b.rec),ro);{const x=dupN();b._dx=x;if(x){b.outN+=ro*x;stat('p',dOut(b,b.rec),ro*x)}}if(b.rec==='lattice'&&orbLv('reclaim')){const made=ro*(1+(b._dx||0))*worth(dOut(b,'lattice')),e=made*Math.min(1,.1*orbLv('reclaim')),n=Math.floor(e)+(Math.random()<e%1?1:0);if(n){addInv('husk',n);stat('p','husk',n)}}sfx('craft',b.x+b.w/2,b.y+b.w/2)}}
        if(r)for(let n=0;n<64&&b.outN>0;n++){if(pushDir(b,dOut(b,b.rec),b.d))b.outN--;else break}
        break;}
      case 'batcher':{
        // two output slots run at once, each with its own queue of whole sets
        if(!b.q)b.q=[[],[]];const Rt=b.ratio,ks=Object.keys(Rt);b.alt^=1;
        for(let j=0;j<2;j++){const i=(b.alt+j)%2;
          if(ks.length){
            b.cr=b.cr||{};
            if(!b.q[i].length&&ks.every(k=>batUnits(b,k)+(b.cr[k]||0)>=Rt[k])){
              // dense and packed items count as 2 and 4; any overshoot is credited to the next set
              const order=[];ks.forEach(k=>{const its=[];let need=Rt[k]-(b.cr[k]||0);const fs=batForms(k);
                while(need>0){let f=fs.filter(x=>(b.st[x]||0)>0&&worth(x)<=need).sort((a,c)=>worth(c)-worth(a))[0]||fs.filter(x=>(b.st[x]||0)>0).sort((a,c)=>worth(a)-worth(c))[0];if(!f)break;b.st[f]--;need-=worth(f);its.push(f)}
                b.cr[k]=Math.max(0,-need);its.forEach((f,n)=>order.push([(n+.5)/its.length,f]))});
              order.sort((a,c)=>a[0]-c[0]);b.q[i]=order.map(o=>o[1]);
            }
            if(b.q[i].length&&batPush(b,b.q[i][0],i))b.q[i].shift();
          }else{
            const have=Object.keys(b.st).filter(k=>b.st[k]>0);
            if(have.length){const k=have[b.rr%have.length];if(batPush(b,k,i)){b.st[k]--;b.rr++}}
          }
        }
        break;}
      case 'splitter':case 'sorter':splitOut(b);break;
      case 'uplink':
        b.active=b.q.length>0;b.ph+=dt*(b.active?sat*3:0.6);
        if(b.active){b.prog+=dt*sat*uplinkRate(b);while(b.prog>=1&&b.q.length){const t=b.q.shift();deliver(t);if(!NO_DUP.includes(t))for(let k=dupN();k>0;k--)deliver(t,true);b.prog-=1}if(!b.q.length)b.prog=0}
        break;
      case 'ring':
        {ringQ(b);const need=modOn('lowg')?2:1,lat=(b.l||0)>=need;b.active=lat||b.n>=need;b.ang+=dt*(b.active?sat*1.2:0.15);
        if(b.active){b.prog+=dt*sat*(orbDone('cadence')?2:1)/(lat?5:2.5);if(b.prog>=1){b.prog=0;
          // a dense or packed bundle goes up whole: 2 or 4 at once
          const q=lat?b.lq:b.pq;let u=0;while(q.length&&u<need)u+=q.shift();
          if(lat){b.l-=u;stat('c','lattice',u);for(let i=0;i<u;i+=need)launchLattice(b)}else{b.n-=u;stat('c','petal',u);for(let i=0;i<u;i+=need)launch(b)}}}}
        break;
      case 'refinery':{
        const ratio=refRatio();b.active=b.n>0||b.run;
        if(!b.run&&b.n>=ratio&&b.outN<2){b.n-=ratio;b.run=true;b.prog=0}
        b.ang+=dt*(b.active?sat*2.5:0);
        if(b.run){b.prog+=dt*sat/3;if(b.prog>=1){b.run=false;b.outN++;stat('p','aether');S.refined=(S.refined||0)+1}}
        for(let n=0;n<64&&b.outN>0;n++){if(pushDir(b,'aether',b.d))b.outN--;else break}
        break;}
      case 'core':b.ang+=dt*0.35;break;
      case 'separator':{
        if(!b.run&&b.n>=1000&&sepTot(b)<500){b.n-=1000;stat('c','starsand',1000);b.run=true;b.prog=0}
        b.active=b.run;b.ang+=dt*(b.run?sat*2:.1);
        if(b.run){b.prog+=dt*sat*(orbDone('sieve')?2:1)/20;if(b.prog>=1){b.run=false;sepBatch(b);sfx('smelt',b.x+1.5,b.y+1.5)}}
        for(let k=0;k<64;k++){if(!b.nx){b.nx=sepPick(b);if(!b.nx)break}if(pushPorts(b,b.nx,outPorts(b))){b.oq[b.nx]--;if(b.oq[b.nx]<=0)delete b.oq[b.nx];b.nx=null}else break}
        break;}
      case 'compressor':{
        if(!b.run&&!b.outN&&b.inN>=(b.mode===2?1:TIN[b.mode+1])){b.run=true;b.prog=0;b.cur=b.inT;b.inN-=b.mode===2?1:TIN[b.mode+1];if(!b.inN)b.inT=null}
        b.active=b.run;if(b.run){b.prog+=dt*sat/.5;b.ang+=dt*sat*3;if(b.prog>=1){b.run=false;if(b.mode===2){b.outT=BASE_OF[b.cur];b.outN=worth(b.cur)}else{b.outT=b.mode?PACK_OF[b.cur]:DENSE_OF[b.cur];b.outN=1;stat('p',b.outT)}}}
        if(b.outN>0&&pushDir(b,b.outT,b.d)){b.outN--;if(!b.outN)b.outT=null}
        break;}
      case 'incinerator':b.heat=Math.max(0,b.heat-dt*1.5);b.active=b.heat>.01;b.ang+=dt*(.3+b.heat*4);break;
      case 'spaceport':padTick(b,dt,sat0);break;
      case 'bore':boreTick(b,dt,sat0);break;
      case 'dock':dockTick(b,dt,sat0);break;
      case 'remains':remainsTick(b,dt);break;
      case 'artillery':b.ang+=dt*.15;break;
      case 'stock':for(let k=0;k<64&&b.n>0;k++){if(pushDir(b,b.it,b.d)){b.n--;if(!b.n)b.it=null}else break}break;
      case 'railterm':railTick(b,dt,sat);break;
      case 'belt':break;   // moved in beltsTick, downstream first
    }
  }
  beltsTick(dt);
}
// ---------- conveyors ----------
// Conveyors have no speed limit. Each tick they're moved downstream first (the belt an item is heading for has
// already moved), every item that reaches the end is handed on, not just one, and an item that crosses an edge keeps
// its extra distance; if it lands on an empty belt that has already moved this tick it carries straight on. So items
// can cross several tiles a tick, and the work done follows how many items flow, not how fast belts are.
let TK=0;const BO={list:[],n:-1,t:0};
function beltOrder(){
  // Conveyors and crossings, each ordered after everything it feeds (longest path to the end of its line), so a tile
  // always moves after the tile its items go to. Loops are broken anywhere.
  const list=[],st=new Map(),dist=new Map();
  for(const b of S.bs.values())if((b.t==='belt'||b.t==='junction')&&!b.bp)list.push(b);
  const node=(x,y)=>{const q=at(x,y);return q&&(q.t==='belt'||q.t==='junction')&&!q.bp?q:null};
  const succ=b=>{if(b.t==='belt'){const o=outTile(b,b.d),q=node(o[0],o[1]);return q&&q!==b?[q]:[]}
    const out=[];for(let d=0;d<4;d++){const o=outTile(b,d),q=node(o[0],o[1]);if(!q||q===b)continue;if(q.t==='belt'){const back=outTile(q,q.d);if(back[0]===b.x&&back[1]===b.y)continue}out.push(q)}return out};
  for(const b0 of list){if(st.has(b0))continue;const stk=[[b0,succ(b0),0]];st.set(b0,1);
    while(stk.length){const f=stk[stk.length-1],[b,ss]=f;
      if(f[2]<ss.length){const q=ss[f[2]++];const sq=st.get(q);if(!sq){st.set(q,1);stk.push([q,succ(q),0])}continue}
      let d=0;for(const q of ss)if(st.get(q)===2)d=Math.max(d,dist.get(q)+1);dist.set(b,d);st.set(b,2);stk.pop()}}
  list.sort((a,c)=>dist.get(a)-dist.get(c));BO.list=list;BO.n=S.bs.size;BO.t=S.time}
function laneFlush(b,lane){while(lane.length&&lane[0].p>=1){if(pushDir(b,lane[0].t,lane[0].d,lane[0].p-1))lane.shift();else{lane[0].p=1;for(let i=1;i<lane.length;i++)lane[i].p=Math.min(lane[i].p,lane[i-1].p-SP);break}}}
function beltFlush(b){const its=b.items;
  while(its.length&&its[0].p>=1){if(pushDir(b,its[0].t,b.d,its[0].p-1)){its.shift();b.fc=(b.fc||0)+1}else{its[0].p=1;for(let i=1;i<its.length;i++)its[i].p=Math.min(its[i].p,its[i-1].p-SP);break}}}
function moveRun(its,mv){for(let i=0;i<its.length;i++){const it=its[i];it.p=i===0?it.p+mv:Math.min(it.p+mv,Math.max(its[i-1].p-SP,it.p))}}
function beltsTick(dt){TK++;if(BO.n!==S.bs.size||S.time-BO.t>1)beltOrder();const mv=BV*dt;
  for(const b of BO.list){if(b.bp)continue;
    if(b.t==='junction'){for(const lane of b.lanes){moveRun(lane,mv)}b._tk=TK;for(const lane of b.lanes)laneFlush(b,lane);continue}
    moveRun(b.items,mv);b._tk=TK;beltFlush(b)}}
function splitOut(b){if(!b.hold||b._busy)return;const h=b.hold;b._busy=true;
  try{if(b.t==='splitter'){const ds=[b.d,(b.d+3)&3,(b.d+1)&3],bk=b.hf;if(b.pri!=null&&ds[b.pri]!==bk&&pushDir(b,h,ds[b.pri]))b.hold=null;else for(let k=0;k<3;k++){const i=(b.rr+k)%3;if(i===b.pri||ds[i]===bk)continue;if(pushDir(b,h,ds[i])){b.hold=null;b.rr=(i+1)%3;break}}}
    else{const all=[b.d,(b.d+3)&3,(b.d+1)&3],sd=b.sd||0,pick=all[sd],rest=all.filter((_,i)=>i!==sd);
      if(!b.filter||(BASE_OF[h]||h)===b.filter){if(pushDir(b,h,pick))b.hold=null}
      else{for(let k=0;k<2;k++){const i=(b.rr+k)%2;if(rest[i]===b.hf&&rest[1-i]!==b.hf)continue;if(pushDir(b,h,rest[i])){b.hold=null;b.rr=(i+1)%2;break}}}}}
  finally{b._busy=false}}
// ================= late game: Separator, Spaceport, orbital labs, Halo Ring, Mag-rail =================
// ---------- Separator ----------
function sepTot(b){let n=0;for(const k in b.oq)n+=b.oq[k];return n}
function rareShare(){return Math.min(.75,.1*(1+.25*ssLv('richsand'))*(ringN()>=6?1.5:1)+(orbDone('sieve2')?.1:0))}
function sepBatch(b){
  const rare=Math.round(1000*rareShare()),fixed={ferrite:250,cuprite:200,silica:200},o={rare};let used=rare;
  for(const k in fixed){o[k]=fixed[k];used+=fixed[k]}o.slag=Math.max(0,1000-used);
  for(const k in o)if(o[k]>0){b.oq[k]=(b.oq[k]||0)+o[k];stat('p',k,o[k])}
}
function sepPick(b){const tot=sepTot(b);if(tot<=0)return null;let x=Math.random()*tot;for(const k in b.oq){x-=b.oq[k];if(x<=0)return k}return Object.keys(b.oq)[0]||null}
// ---------- Spaceport ----------
function padFuel(m){const M=MISSIONS[m];return Math.max(1,Math.round((1-.06*megaLv('elevator'))*M.fuel*(m==='ring'?Math.pow(M.grow,ringN()):1)*(1-.2*ssLv('padcrew'))*bm('fuel',1.1)))}
function missionN(m){return m==='ring'?ringN():m==='array'?arrayLv():m==='ark'?(S.arkN||0):m==='swarm'?swarmN():0}
const NO_CARGO=['aether','husk','ember','nova','hull','guidance'];
function cargoN(b){if(b.m!=='ark')return 0;const n=padNeed('ark');let c=0;for(const k in b.h)c+=Math.max(0,(b.h[k]||0)-(n[k]||0));return c}
// Seed Ark: pick cargo straight out of Core storage instead of belting it in
function arkPicker(b){const room=arkCap()-cargoN(b),ks=ITEM_ORDER.filter(k=>(S.inv[k]||0)>=1&&!NO_CARGO.includes(k)).sort((p,q)=>S.inv[q]-S.inv[p]).slice(0,18);
  if(!ks.length)return '';
  return `<div class="sec-label">Load cargo from storage · room for ${fmtN(room)}</div><div class="ms-list">${ks.map(k=>`<div class="flow" style="justify-content:space-between">${chip(k,fmtN(S.inv[k]))}<span><button class="btn" data-arkload="${k}" data-n="1000">+1k</button> <button class="btn" data-arkload="${k}" data-n="0">All that fits</button></span></div>`).join('')}</div>`}
function cargoOf(b){const n=padNeed('ark'),o={};for(const k in b.h){const v=(b.h[k]||0)-(n[k]||0);if(v>0)o[k]=v}return o}
function padPay(m){const M=MISSIONS[m];if(!M.pay)return{};const k=(M.grow?Math.pow(M.grow,missionN(m)):1)*(m==='ring'&&orbDone('ringeff')?.8:1),o={};for(const i in M.pay)o[i]=Math.round(M.pay[i]*k);return o}
function rocketParts(){return {hull:orbDone('hulls')?20:ROCKET.hull,guidance:ROCKET.guidance}}
function padNeed(m){const o=Object.assign({},rocketParts(),padPay(m));o.aether=padFuel(m);return o}
function kitCap(){return orbDone('logistics')?1000:500}
const KITS=['kitf','kitv','kits'];
function kitN(h){let n=0;for(const k of KITS)n+=h[k]||0;return n}
function labMax(){return 1+['lab2','lab3','lab4'].filter(orbDone).length}
// Why a mission can't be picked right now
function missionWhy(m){const M=MISSIONS[m];
  if(m==='ring'){if(!orbDone('ringdesign'))return 'Needs the orbital research Ring design (3,000 each of Field, Void and Stellar kits). Orbital research starts over on every moon.';return 'The Halo Ring is closed on this moon.'}
  if(m==='swarm')return swarmSeen()?'All 24 swarm nodes are up on this moon.':'Close a Halo Ring first, on this moon or any other.';
  if(m==='lab')return 'All lab modules are in orbit. Orbital research can raise the limit.';
  return `All ${M.max||''} ${M.n.toLowerCase()}s are done${m==='array'?'':' on this moon'}.`}
function padOpen(m){if(m==='lab')return (S.orb.mods||0)<labMax();if(m==='array')return arrayLv()<MISSIONS.array.max;if(m==='ark')return (S.arkN||0)<MISSIONS.ark.max;if(m==='swarm')return swarmOpen();if(m==='ring')return orbDone('ringdesign')&&ringN()<MISSIONS.ring.max;return !!MISSIONS[m]}
function padAccept(b,t){const m=b.m;if(!m||b.st)return false;
  {const bt=BASE_OF[t]||t;if(m==='kits'&&KITS.includes(bt)){if(kitN(b.h)>=kitCap())return false;b.h[bt]=(b.h[bt]||0)+worth(t);return true}}
  const n=padNeed(m)[t];if(!n||(b.h[t]||0)>=n){if(m==='ark'&&!NO_CARGO.includes(BASE_OF[t]||t)&&cargoN(b)<arkCap()){b.h[t]=(b.h[t]||0)+1;return true}return false}b.h[t]=(b.h[t]||0)+1;return true}
function padReady(b){const m=b.m;if(!m||!padOpen(m))return false;const n=padNeed(m);for(const k in n)if((b.h[k]||0)<n[k])return false;return m==='ark'?(cargoN(b)>=arkCap()||b.go):m!=='kits'||kitN(b.h)>=kitCap()||(b.go&&kitN(b.h)>0)}
function padLoad(b){const m=b.m;if(!m||b.st)return 0;let moved=0;const n=padNeed(m);
  for(const k in n){const take=Math.min(n[k]-(b.h[k]||0),Math.floor(S.inv[k]||0));if(take>0){S.inv[k]-=take;b.h[k]=(b.h[k]||0)+take;moved+=take}}
  if(m==='kits')for(const k of KITS){const take=Math.min(kitCap()-kitN(b.h),Math.floor(S.inv[k]||0));if(take>0){S.inv[k]-=take;b.h[k]=(b.h[k]||0)+take;moved+=take}}
  return moved}
function padUnload(b){for(const k in b.h)if(b.h[k]>0)addInv(k,b.h[k]);b.h={};b.go=false}
// sat here is the plain power share: machine speed bonuses don't touch rockets
function padTick(b,dt,sat){
  if(!b.st&&padReady(b)){b.st=1;b.p=0}
  b.active=!!b.st;
  if(b.st){b.p+=dt*sat*(orbDone('logistics')?2:1)/(ROCKET_T*(1-.1*nupLv('silo')));b.ang+=dt;if(b.p>=1)padLaunch(b)}
}
function padLaunch(b){
  const m=b.m,h=b.h;for(const k in h)stat('c',k,h[k]);b.h={};b.st=0;b.p=0;b.go=false;
  sfx('launch',b.x+3.5,b.y+3.5);PARTS.push({k:'rocket',x:b.x+3.5,y:b.y+3.5,vx:0,vy:-.2,life:6,max:6});burst(b.x+3.5,b.y+5,'#ffb070',60);
  for(let k=0;k<24;k++){const a=Math.random()*3.1416;PARTS.push({k:'smoke',x:b.x+3.5,y:b.y+5,vx:Math.cos(a)*(1+Math.random()*3),vy:-Math.sin(a)*Math.random()*1.2,life:2+Math.random()*2,max:4,r:.5})}
  const O=S.orb;
  if(m==='lab'){O.mods=(O.mods||0)+1;showBanner('Lab module '+O.mods+' in orbit',`Your orbital labs study ${fmtRate(labRate())} kits a second (room for ${labMax()}). Choose orbital research in the Research panel, then send kits up with Kit runs.`);if(!padOpen('lab'))b.m=null}
  else if(m==='kits'){O.kits=O.kits||{};let n=0;for(const k of KITS)if(h[k]){O.kits[k]=(O.kits[k]||0)+h[k];LAUNCHED_K[k]=(LAUNCHED_K[k]||0)+h[k];n+=h[k]}showToast(`${fmtN(n)} Experiment kits reached orbit`)}
  else if(m==='ring'){ringUp();if(!padOpen('ring'))b.m=null}
  else if(m==='array'){S.arrLv=(S.arrLv||0)+1;burst(CX,CY,'#7fd7ff',50);sfx('fanfare');showBanner(`Deep Array · dish ${S.arrLv} of ${MISSIONS.array.max}`,`You can now see ${galSight()} links out from every moon you’ve visited on the galaxy map. The dish stays up through every ascension.`);if(!padOpen('array'))b.m=null}
  else if(m==='ark'){const n=padNeed('ark'),c={};let tot=0;for(const k in h){const v=(h[k]||0)-(n[k]||0);if(v>0){c[k]=v;tot+=v}}S.ark=S.ark||{};for(const k in c)S.ark[k]=(S.ark[k]||0)+c[k];S.arkN=(S.arkN||0)+1;
    showBanner(`Seed Ark · module ${S.arkN} of ${MISSIONS.ark.max}`,`${fmtN(tot)} items of cargo wait in orbit. They land at your Core on the next moon.`);if(!padOpen('ark'))b.m=null}
  else if(m==='swarm')swarmUp();
  save();
}
// ---------- orbital labs ----------
function labRate(){return (S.orb.mods||0)*(1+.25*ssLv('dlabs'))*(1+.2*megaLv('matrioshka'))*gridMul()}
function isORep(id){return id.startsWith('rep:')}
function orbCost(id){if(isORep(id)){const k=id.slice(4),R=ORB_REP[k],m=Math.pow(R.grow,orbLv(k)),o={};for(const i in R.kits)o[i]=Math.round(R.kits[i]*m);return o}return ORB[id].kits}
function orbName(id){if(isORep(id)){const k=id.slice(4);return `${ORB_REP[k].n} ${orbLv(k)+1}`}return ORB[id].n}
function orbReady(id){return isORep(id)?!!ORB_REP[id.slice(4)]&&!(ORB_REP[id.slice(4)].max&&orbLv(id.slice(4))>=ORB_REP[id.slice(4)].max):!!ORB[id]&&!orbDone(id)&&(ORB[id].req||[]).every(orbDone)}
function orbTick(dt){
  const O=S.orb,id=O.cur;if(!id||!O.mods)return;if(!orbReady(id)){O.cur=null;return}
  const C=orbCost(id),p=O.p[id]||(O.p[id]={}),ks=Object.keys(C).filter(k=>(p[k]||0)<C[k]);
  if(ks.length){const share=labRate()*dt/ks.length;for(const k of ks){const take=Math.min(share,C[k]-(p[k]||0),O.kits[k]||0);if(take>0){p[k]=(p[k]||0)+take;O.kits[k]-=take}}}
  if(Object.keys(C).every(k=>(p[k]||0)>=C[k]-1e-6))orbComplete(id);
}
function orbComplete(id){
  const O=S.orb;delete O.p[id];
  if(isORep(id)){const k=id.slice(4);O.lv[k]=orbLv(k)+1;sfx('build');showToast(`${ORB_REP[k].n} reached level ${O.lv[k]}. Level ${O.lv[k]+1} has started.`);if(RES_OPEN&&!elModal.hidden)showResearch();return}
  const N=ORB[id];O.done[id]=1;O.cur=null;(N.unl||[]).forEach(t=>{if(!S.unl.includes(t)){S.unl.push(t);S.newT.push(t)}});
  if(id==='deeptap')refreshSeeds();if(id==='survey'||id==='deeptap')for(const q of S.bs.values())if(q.dep)q.dep=false;
  burst(CX,CY,'#9fe8ff',40);sfx('fanfare');showBanner('Orbital research complete · '+N.n,N.d);buildDock();save();if(RES_OPEN&&!elModal.hidden)showResearch();
}
// ---------- Halo Ring ----------
function ringSeedMul(){const r=ringN();return (1+.1*r)*(r>=9?2:1)}
function ringUp(){
  const O=S.orb;O.ring=(O.ring||0)+1;const r=O.ring,ms=RING_MS.find(q=>q[0]===r);
  burst(CX,CY,'#fff4c4',70);sfx('fanfare');
  showBanner(`Halo Ring · segment ${r} of 12`,(ms?ms[1]+' ':'')+(r<12?`Each segment: +10% power, +2% machine speed, +10% Starseeds.`:''));
  if(r>=12)ringClosed();
}
function newPick(rare){S.relicPick=relicOffer(null,null,rare);S.relicRR=ssLv('reroll')}
// next queued Relic choice: rare-or-better ones first
function nextPick(){if(S.relicExtraR>0){S.relicExtraR--;newPick(true)}else if(S.relicExtra>0){S.relicExtra--;newPick()}}
function swarmN(){return (S.orb&&S.orb.swarm)||0}
function swarmSeen(){return (S.ringWins||0)>0||swarmN()>0}
function swarmOpen(){return swarmSeen()&&swarmN()<MISSIONS.swarm.max}
function slLv(k){return isCamp()&&S.sl?(S.sl[k]||0):0}
function arkCap(){return MISSIONS.ark.cargo+5000*slLv('hold')}
function swarmUp(){const O=S.orb;O.swarm=(O.swarm||0)+1;const n=O.swarm;burst(CX,CY,'#fff4c4',60);sfx('fanfare');
  if(n%8===0){S.starlight=(S.starlight||0)+1;showBanner(`Dyson swarm · shell ${n/8} closed`,`+1 Starlight (${S.starlight} to spend in the Ascension panel). Swarm: +${5*n}% power, +${4*n}% Starseeds on this moon.`)}
  else showBanner(`Dyson swarm · node ${n} of ${MISSIONS.swarm.max}`,`+${5*n}% power and +${4*n}% Starseeds on this moon. ${8-n%8} more to close the next shell.`)}
function starMenu(){const have=S.starlight||0;if(!have&&!Object.keys(S.sl||{}).length&&!swarmN())return '';
  return `<div class="sec-label">Starlight · ${have} to spend</div><p style="font-size:14px">Earn one for every shell of 8 Dyson swarm nodes. Perks are permanent.</p><div class="ms-list">${Object.keys(STARLIGHT).map(k=>{const u=STARLIGHT[k],L=(S.sl&&S.sl[k])||0,mx=L>=u.max,c=L+1,ok=!mx&&have>=c;
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n} · level ${L}</h4><span class="st">${mx?'Maxed':c+' Starlight'}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${u.d}</div>${mx?'':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-sl="${k}">+1</button>`}</div></div>`}).join('')}</div>`}
function heartReached(){if(isCamp()){tqStart(tqState()===0?1:2);return}heartReward()}
function heartReward(){S.relics=S.relics||[];S.boreWins=(S.boreWins||0)+1;
  if(!S.relics.includes('moonheart')){S.relics.push('moonheart');save();
    openModal(`<span class="eyebrow">Deep Core Bore</span><h1>The heart of the moon</h1><p>The Bore has reached the core. For getting there the first time, you earn a Relic no one else can give you:</p><div class="ms-list">${relicCard('moonheart','')}</div><p>Reaching the heart again on a later moon gives a Relic choice.</p><button class="btn primary" data-close>Wonderful</button>`)}
  else{if(S.relicPick)S.relicExtra=(S.relicExtra||0)+1;else newPick();save();whenIdle(()=>{if(S.relicPick)showRelicPick()})}}
function ringClosed(){
  S.ringWins=(S.ringWins||0)+1;S.relics=S.relics||[];
  if(!S.relics.includes('ringforged')){S.relics.push('ringforged');save();
    setTimeout(()=>openModal(`<span class="eyebrow">Halo Ring closed</span><h1>The ring is whole</h1><p>All twelve segments circle the star. For closing it the first time, you earn a Relic no one else can give you:</p><div class="ms-list">${relicCard('ringforged','')}</div><p>Ascending from this moon now gives twice the Starseeds. Close the ring again on a later moon for a Relic choice.</p><button class="btn primary" data-close>Wonderful</button>`),1400)}
  else{if(S.relicPick)S.relicExtra=(S.relicExtra||0)+1;else newPick();save();whenIdle(()=>{if(S.relicPick)showRelicPick()})}
}
// ---------- Mag-rail: an elevated layer above the ground (S.rail holds tile indices). It passes over buildings,
// but Pylons on open ground must hold it up: never more than RAIL_GAP tiles in a row without one.
const RAIL_GAP=4;
let RROUTE=null;
function railTile(x,y){return x>=0&&y>=0&&x<W&&y<H&&!!S.rail&&S.rail.has(y*W+x)}
function isTerm(q){return !!q&&q.t==='railterm'}
function railSupported(x,y){const q=at(x,y);if(q&&q.t==='pylon')return true;for(const [dx,dy] of DIRS)if(isTerm(at(x+dx,y+dy)))return true;return false}
function pylonOK(x,y){return !at(x,y)&&inLim(x,y)&&!(SEEDT&&SEEDT[y*W+x])}
function railBlocked(x,y){return x<0||y<0||x>=W||y>=H||!inLim(x,y)||isTerm(at(x,y))}
// Pylons for an ordered run of tiles, each placed as late as the gap rule allows. n = tiles that can be laid.
function planRail(tiles){
  const py=new Set();let run=[],n=0,why=null;
  for(let k=0;k<tiles.length;k++){const [x,y]=tiles[k];
    if(railBlocked(x,y)){why='blocked';break}
    if(railSupported(x,y)){run=[];n=k+1;continue}
    run.push(k);
    if(run.length>RAIL_GAP){let j=-1;for(let q=run.length-1;q>=0;q--){const [px,qy]=tiles[run[q]];if(pylonOK(px,qy)){j=q;break}}
      if(j<0){why='gap';break}py.add(run[j]);run=run.slice(j+1)}
    n=k+1}
  return {n,py,why};
}
function railCostOf(tiles,plan){const c={},nr=tiles.slice(0,plan.n).filter(([x,y])=>!railTile(x,y)).length,rc=costOf('rail'),pc=costOf('pylon');
  for(const k in rc)c[k]=(c[k]||0)+rc[k]*nr;for(const k in pc)c[k]=(c[k]||0)+pc[k]*plan.py.size;return {c,nr}}
function layRail(tiles,plan){
  plan=plan||planRail(tiles);
  if(!plan.n){showToast(plan.why==='blocked'?'Mag-rail can’t start on a Rail Terminal or beyond the frontier':'No open ground for a Pylon there');sfx('err');return 0}
  const {c,nr}=railCostOf(tiles,plan);if(!canAfford(c)){showToast('Need '+missing(c)+' more');sfx('err');return 0}
  const rc=costOf('rail');for(const k in rc)S.inv[k]=(S.inv[k]||0)-rc[k]*nr;
  G.stroke=[];for(const k of plan.py){const [x,y]=tiles[k];place('pylon',x,y,0)}flushStroke();
  for(let k=0;k<plan.n;k++){const [x,y]=tiles[k];S.rail.add(y*W+x)}
  dirty=true;sfx('place');
  if(plan.n<tiles.length)showToast(plan.why==='gap'?`Laid ${plan.n} of ${tiles.length}: no open ground for a Pylon within ${RAIL_GAP+1} tiles`:`Laid ${plan.n} of ${tiles.length}: Mag-rail can’t pass over a Rail Terminal or the frontier`);
  return plan.n;
}
function removeRail(x,y){const k=y*W+x;if(!S.rail.has(k))return false;S.rail.delete(k);const ref=costOf('rail');pay(ref,1);refundFloat(x+.5,y,Object.assign({},ref));dirty=true;return true}
// Route: shortest path that keeps a Pylon within reach, over anything except Rail Terminals
function routeRail(a,b){
  const pad=16,x0=Math.max(0,Math.min(a[0],b[0])-pad),y0=Math.max(0,Math.min(a[1],b[1])-pad),x1=Math.min(W-1,Math.max(a[0],b[0])+pad),y1=Math.min(H-1,Math.max(a[1],b[1])+pad);
  const w=x1-x0+1,h=y1-y0+1,G5=RAIL_GAP+1,N=w*h*G5;if(N>2e6)return null;
  const dist=new Float32Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),pyl=new Uint8Array(N),id=(x,y,g)=>((y-y0)*w+(x-x0))*G5+g;
  const hp=[],push=(d,s)=>{hp.push([d,s]);let i=hp.length-1;while(i>0){const p=(i-1)>>1;if(hp[p][0]<=hp[i][0])break;[hp[p],hp[i]]=[hp[i],hp[p]];i=p}},
    pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let i=0;for(;;){const L=2*i+1,R=L+1;let m=i;if(L<hp.length&&hp[L][0]<hp[m][0])m=L;if(R<hp.length&&hp[R][0]<hp[m][0])m=R;if(m===i)break;[hp[m],hp[i]]=[hp[i],hp[m]];i=m}}return t};
  const opts=(x,y,g,base,from)=>{if(railBlocked(x,y))return;
    const go=(ng,c,p)=>{const s=id(x,y,ng);if(c<dist[s]){dist[s]=c;prev[s]=from;pyl[s]=p;push(c,s)}};
    if(railSupported(x,y))go(0,base+1,0);else{if(g+1<=RAIL_GAP)go(g+1,base+1,0);if(pylonOK(x,y))go(0,base+1.3,1)}};
  opts(a[0],a[1],0,0,-1);
  let end=-1;
  while(hp.length){const [d,s]=pop();if(d>dist[s])continue;const g=s%G5,t=(s-g)/G5,x=x0+t%w,y=y0+((t/w)|0);
    if(x===b[0]&&y===b[1]){end=s;break}
    for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy;if(nx<x0||ny<y0||nx>x1||ny>y1)continue;opts(nx,ny,g,d,s)}}
  if(end<0)return null;
  const tiles=[],py=new Set(),seq=[];for(let s=end;s>=0;s=prev[s])seq.unshift(s);
  seq.forEach((s,i)=>{const g=s%G5,t=(s-g)/G5;tiles.push([x0+t%w,y0+((t/w)|0)]);if(pyl[s])py.add(i)});
  return {tiles,plan:{n:tiles.length,py,why:null}};
}
function railTap(x,y){
  if(beltMode!=='route'){layRail([[x,y]]);return}
  if(!RROUTE){if(railBlocked(x,y)){showToast('Start next to a Rail Terminal or on open ground');sfx('err');return}RROUTE={a:[x,y]};tipOverride='Now tap where the Mag-rail should end. Tap the start again to cancel.';tipUntil=performance.now()+9000;sfx('tick');hudTick(true);return}
  const a=RROUTE.a;RROUTE=null;tipUntil=0;hudTick(true);if(a[0]===x&&a[1]===y){showToast('Route cancelled');return}
  const r=routeRail(a,[x,y]);if(!r){showToast('No route: too far, or no ground for Pylons along the way');sfx('err');return}
  layRail(r.tiles,r.plan);
}
function railCon(x,y){const o=[];for(let d=0;d<4;d++){const [dx,dy]=DIRS[d];if(railTile(x+dx,y+dy)||isTerm(at(x+dx,y+dy)))o.push(d)}return o}
// Track drawn above everything on the ground, with a soft shadow to read as raised
function drawRails(g,z,x0,y0,x1,y1){
  if(!S.rail||!S.rail.size)return;const hw=z*.3,sh=z*.22,vis=[];
  for(const i of S.rail){const x=i%W,y=(i/W)|0;if(x>=x0&&x<=x1&&y>=y0&&y<=y1)vis.push([x,y,railCon(x,y)])}
  const deck=(cx,cy,con)=>{g.beginPath();g.rect(cx-hw,cy-hw,hw*2,hw*2);for(const d of con){const [dx,dy]=DIRS[d];if(dx)g.rect(cx+(dx>0?0:-z*.5),cy-hw,z*.5,hw*2);else g.rect(cx-hw,cy+(dy>0?0:-z*.5),hw*2,z*.5)}};
  g.fillStyle='rgba(0,0,0,.38)';for(const [x,y,con] of vis){deck(w2sx(x+.5)+sh*.5,w2sy(y+.5)+sh,con);g.fill()}
  for(const [x,y,con] of vis){deck(w2sx(x+.5),w2sy(y+.5),con);g.fillStyle='#7d75b4';g.fill()}
  {const o=Math.max(1,z*.05);for(const [x,y,con] of vis){const cx=w2sx(x+.5),cy=w2sy(y+.5);g.beginPath();g.rect(cx-hw+o,cy-hw+o,hw*2-o*2,hw*2-o*2);for(const d of con){const [dx,dy]=DIRS[d];if(dx)g.rect(cx+(dx>0?0:-z*.5),cy-hw+o,z*.5,hw*2-o*2);else g.rect(cx-hw+o,cy+(dy>0?0:-z*.5),hw*2-o*2,z*.5)}g.fillStyle='#34305a';g.fill()}}
  g.strokeStyle='#5d5790';g.lineWidth=Math.max(1,z*.05);
  for(const [x,y,con] of vis){const cx=w2sx(x+.5),cy=w2sy(y+.5),hz=con.some(d=>d===1||d===3),vt=con.some(d=>d===0||d===2);g.beginPath();
    for(const o of [-.25,.25]){if(hz||!vt){g.moveTo(cx+o*z,cy-hw);g.lineTo(cx+o*z,cy+hw)}if(vt){g.moveTo(cx-hw,cy+o*z);g.lineTo(cx+hw,cy+o*z)}}g.stroke()}
  g.strokeStyle='#9fe8ff';g.lineWidth=Math.max(1.2,z*.07);g.lineCap='round';g.beginPath();
  for(const [x,y,con] of vis){const cx=w2sx(x+.5),cy=w2sy(y+.5);if(!con.length){g.moveTo(cx-z*.2,cy);g.lineTo(cx+z*.2,cy)}for(const d of con){const [dx,dy]=DIRS[d];g.moveTo(cx,cy);g.lineTo(cx+dx*z*.5,cy+dy*z*.5)}}g.stroke();
  for(const [x,y] of vis){const q=at(x,y);if(q&&q.t==='pylon'&&!q.bp){g.fillStyle='#f3c25a';g.beginPath();g.arc(w2sx(x+.5),w2sy(y+.5),Math.max(1.5,z*.07),0,7);g.fill()}}
}
function drawRailPlan(g,z,tiles,plan){
  for(let k=0;k<tiles.length;k++){const [x,y]=tiles[k],ok=k<plan.n;g.fillStyle=ok?'rgba(159,232,255,.28)':'rgba(255,115,120,.3)';g.fillRect(w2sx(x)+1,w2sy(y)+1,z-2,z-2);
    if(plan.py.has(k)){g.strokeStyle='#f3c25a';g.lineWidth=2;g.strokeRect(w2sx(x)+z*.2,w2sy(y)+z*.2,z*.6,z*.6)}}
  const e=tiles[tiles.length-1],{c}=railCostOf(tiles,plan);g.font='600 13px '+fontF();g.fillStyle='#ece9f7';
  g.fillText(`${plan.n} tiles · ${plan.py.size} pylon${plan.py.size===1?'':'s'}`,w2sx(e[0])+z+4,w2sy(e[1])+z*.5+4);
  g.fillStyle=canAfford(c)?'#b5b0d4':'#ff7378';g.fillText(costStr(c),w2sx(e[0])+z+4,w2sy(e[1])+z*.5+20);
}
// Each sending terminal finds the nearest receiving terminal along joined rail (4-way)
const TLAB='ABCDEFGHIJKL';
function shCap(){return Math.round(200*(orbDone('railcap')?1.5:1)*(1+.1*nupLv('haul')))}
function shSpd(){return 8*(orbDone('railexp')?1.5:1)*(1+.1*nupLv('haul'))}
function termCap(recv){return (recv?800:400)*(orbDone('bigterm')?2:1)}
// Each sending terminal maps every receiving terminal it can reach along joined rail, nearest first
function railRoutes(){
  for(const b of S.bs.values())if(b.t==='railterm'){b.route=null;b.routes=[]}
  if(!S.rail||!S.rail.size)return;
  for(const b of S.bs.values()){
    if(b.t!=='railterm'||b.bp||b.role)continue;
    const prev=new Map(),q=[],seen=new Set();
    for(let i=0;i<3;i++)for(const [x,y] of [[b.x+i,b.y-1],[b.x+i,b.y+3],[b.x-1,b.y+i],[b.x+3,b.y+i]])if(railTile(x,y)){const k=y*W+x;if(!prev.has(k)){prev.set(k,-1);q.push(k)}}
    for(let h=0;h<q.length;h++){const k=q[h],x=k%W,y=(k/W)|0;
      for(const [dx,dy] of DIRS){const nx=x+dx,ny=y+dy,n=at(nx,ny);
        if(n&&n.t==='railterm'&&n!==b&&!n.bp&&n.role&&!seen.has(n.id)){seen.add(n.id);
          const tiles=[];for(let t=k;t>=0;t=prev.get(t))tiles.unshift(t);
          const pts=[[b.x+1.5,b.y+1.5],...tiles.map(t=>[t%W+.5,((t/W)|0)+.5]),[n.x+1.5,n.y+1.5]],cum=[0];
          for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
          b.routes.push({to:n.id,pts,cum,len:cum[cum.length-1],n:tiles.length})}
        if(railTile(nx,ny)){const kk=ny*W+nx;if(!prev.has(kk)){prev.set(kk,k);q.push(kk)}}}}
    b.route=b.routes[0]||null;
  }
}
function termAccepts(t,it){return !t.flt||!t.flt.length||t.flt.includes(BASE_OF[it]||it)}
// Pick where the next load goes: the first queued item some allowed receiver takes decides it
function pickRoute(b){
  const rs=(b.routes||[]).filter(r=>{const t=S.bs.get(r.to);return t&&!t.bp&&t.role&&(b.dest==null||t.lab===b.dest)&&t.q.length<termCap(1)});
  if(!rs.length)return null;
  for(const it of b.q)for(const r of rs)if(termAccepts(S.bs.get(r.to),it))return r;
  return null;
}
function railTick(b,dt,sat){
  if(b.role){for(let k=0;k<3&&b.q.length;k++){if(pushPorts(b,b.q[0],outPorts(b)))b.q.shift();else break}b.active=b.q.length>0;b.ang+=dt*(b.active?2:.1);return}
  const sh=b.sh,v=shSpd()*sat,cap=shCap();
  if(!sh.ph){
    if(b.q.length&&b.routes&&b.routes.length){b.idle+=dt;
      if(b.q.length>=cap||b.idle>6){const r=pickRoute(b);
        if(r){const to=S.bs.get(r.to),keep=[],load=[];for(const it of b.q){if(load.length<cap&&termAccepts(to,it))load.push(it);else keep.push(it)}
          b.q=keep;sh.load=load;sh.route=r;sh.ph=1;sh.d=0;b.idle=0}
        else b.idle=3}}
    else b.idle=0;
  }else if(sh.ph===1){
    const r=sh.route;if(!r){sh.ph=2}
    else{sh.d=Math.min(r.len,sh.d+v*dt);
      if(sh.d>=r.len){const to=S.bs.get(r.to);if(to&&!to.bp&&to.role){const room=termCap(1)-to.q.length;if(room>0)to.q.push(...sh.load.splice(0,room))}else sh.ph=2;if(!sh.load.length)sh.ph=2}}
  }else{sh.d-=v*dt;if(sh.d<=0){sh.d=0;sh.ph=0;if(sh.load.length){b.q.unshift(...sh.load);sh.load=[]}}}
  b.active=sh.ph>0;b.ang+=dt*(b.active?2:.1);
}
// ================= goals: banes, Market contracts, Moon objectives, achievements =================
function baneN(k){let n=0;for(const b of ((S&&S.banes)||[]).slice(S?hl('absolve'):0))if(b===k)n++;return n}
function bm(k,p){const ck='b:'+k+p,c=RSC[ck];if(c!==undefined)return c;return RSC[ck]=Math.pow(p,baneN(k))}
// Recipe inputs and outputs after banes
function recIn(k){const r=RECIPES[k].in,g=k==='gear'?baneN('gear'):k==='circuit'?baneN('circuit'):k==='steel'?baneN('steel'):0;if(!g)return r;const o=Object.assign({},r);if(k==='gear')o.iron+=g;else if(k==='circuit')o.wire+=g;else o.carbon+=g;return o}
// ---------- banes ----------
function baneOffer(){const ks=Object.keys(BANES).filter(k=>!BANES[k].max||baneN(k)<BANES[k].max),o=[];while(o.length<3&&o.length<ks.length){const k=ks[Math.floor(Math.random()*ks.length)];if(!o.includes(k))o.push(k)}return o}
function showBanePick(){
  const P=S.banePick;if(!P||!P.length)return;
  const card=k=>`<div class="ms cur"><div class="ms-top"><h4>${BANES[k].n}${baneN(k)?` · you have ${baneN(k)}`:''}</h4></div><div class="ms-unl">${BANES[k].d}</div><button class="btn" data-bane="${k}">Accept this bane</button></div>`;
  openModal(`<span class="eyebrow">Ascension ${ascN()} · Bane</span><h1>Choose a bane</h1><p>Every new moon asks for something. Banes are permanent and they stack, so pick the one that hurts you least.</p><div class="ms-list">${P.map(card).join('')}</div>`);
}
// ---------- Market Uplink ----------
function mkFresh(){return{open:[],timed:null,tNext:null,wait:0,id:1,done:0}}
function mkOn(){if(!isCamp()||!countOf('market'))return false;for(const b of S.bs.values())if(b.t==='market'&&!b.bp)return true;return false}
function itemVal(k){return VAL[k]||(BASE_OF[k]?VAL[BASE_OF[k]]*worth(k):1)}
const MK_SKIP=['aether','ember','nova','kitf','kitv','kits'];
function clientPool(c){const C=CLIENTS[c];
  if(C.pool==='any')return ITEM_ORDER.filter(k=>S.seen[k]&&!BASE_OF[k]&&!MK_SKIP.includes(k)).map(k=>[k,1]);
  return C.pool.filter(([k])=>S.seen[k]||(BASE_OF[k]&&S.seen[BASE_OF[k]]&&ssLv('dense')))}
function pickW(list){let t=0;for(const [,w] of list)t+=w;let x=Math.random()*t;for(const [k,w] of list){x-=w;if(x<=0)return k}return list[0]&&list[0][0]}
function niceN(n,odd){if(odd)return Math.max(1,Math.round(n*(.8+Math.random()*.4)));const m=n<50?5:n<500?10:n<5000?50:500;return Math.max(m,Math.round(n/m)*m)}
function newContract(sizeMul,timedSize){
  const cs=Object.keys(CLIENTS).filter(c=>clientPool(c).length);if(!cs.length)return null;
  const c=cs[Math.floor(Math.random()*cs.length)],C=CLIENTS[c],L=(S.mkRep&&S.mkRep[c])||0,pool=clientPool(c);
  const V=300*Math.pow(1.5,L)*(1+.6*ascN())*bm('market',1.1)*(sizeMul||1);
  const kinds=Math.min(pool.length,C.odd?2+(Math.random()<.5?1:0):1+(Math.random()<.5?1:0)+(L>=4&&Math.random()<.4?1:0)),need={};
  while(Object.keys(need).length<kinds){const k=pickW(pool.filter(([q])=>!need[q]));if(!k)break;need[k]=0}
  const ks=Object.keys(need);for(const k of ks)need[k]=niceN(V/ks.length/itemVal(k),C.odd);
  return {id:S.mk.id++,t0:S.time,c,need,have:{},V,rw:rollReward(V,L,timedSize),line:C.lines[Math.floor(Math.random()*C.lines.length)]};
}
// Commissions: the only Market contracts that pay a Relic. Offered after every 12 contracts. They want about a million
// ore's worth of top-tier parts, often dense or packed.
const COMM_EVERY=12;
function newCommission(){
  const done=S.mkComm||0,V=1e6*(1+.5*done)*bm('market',1.1);
  let top=Object.keys(RECIPES).filter(k=>S.seen[k]&&!MK_SKIP.includes(k));top.sort((a,b)=>itemVal(b)-itemVal(a));top=top.slice(0,Math.max(3,Math.ceil(top.length*.3)));
  const kinds=Math.min(top.length,2+(Math.random()<.5?1:0)),need={},d=ssLv('dense');
  while(Object.keys(need).length<kinds){const k=top[Math.floor(Math.random()*top.length)];if(Object.keys(need).some(q=>(BASE_OF[q]||q)===k))continue;
    const r=Math.random(),key=d>=3&&r<.12&&CRYS_OF[k]?CRYS_OF[k]:d>=2&&r<.3&&PACK_OF[k]?PACK_OF[k]:d&&r<.75&&DENSE_OF[k]?DENSE_OF[k]:k;need[key]=0}
  const ks=Object.keys(need);for(const k of ks)need[k]=niceN(V/ks.length/itemVal(k),false);
  const seeds=Math.round(Math.sqrt(V)/2.5);
  return {id:S.mk.id++,t0:S.time,c:'patron',comm:1,need,have:{},V,rw:[{k:'seeds',n:seeds},{k:'nova',n:3},{k:'relic'}],line:CLIENTS.patron.lines[Math.floor(Math.random()*CLIENTS.patron.lines.length)]};
}
const BOOSTS={spd:'machine speed',belt:'conveyor speed',pow:'power',drill:'drill speed'};
function bestGood(){const ks=Object.keys(RECIPES).filter(k=>S.seen[k]&&!MK_SKIP.includes(k));ks.sort((a,b)=>itemVal(b)-itemVal(a));return ks[Math.min(ks.length-1,Math.floor(Math.random()*3))]||'iron'}
function rollReward(V,L,ts){
  const m=(ts?ts[2]:1)*(moonSp('bazaar')?2:1),seeds=Math.max(1,Math.round(Math.sqrt(V)/5*m)),rw=[{k:'seeds',n:seeds}];
  const r=Math.random();
  if(r<.25){const b=Object.keys(BOOSTS)[Math.floor(Math.random()*4)];rw.push({k:'boost',b,n:Math.round(2*m)})}
  else if(r<.45)rw.push({k:'seedpct',n:Math.round(2*m)});
  else if(r<.65)rw.push({k:'ember',n:Math.round((3+V/120)*m)});
  else{const g=bestGood();rw.push({k:'goods',t:g,n:Math.max(1,Math.round(V*1.5*m/itemVal(g)))})}
  if((L>=3&&Math.random()<.2)||(ts&&ts[0]==='Large'))rw.push({k:'nova',n:1});
  if(ts&&ts[0]==='Huge')rw.push({k:'nova',n:2});
  return rw;
}
function rwText(rw){return rw.map(q=>q.k==='seeds'?`+${q.n} Starseeds`:q.k==='boost'?`+${q.n}% ${BOOSTS[q.b]} on this moon`:q.k==='seedpct'?`+${q.n}% Starseeds when you Ascend from this moon`:q.k==='ember'?`${q.n} Ember shards`:q.k==='goods'?`${fmtN(q.n)} ${ITEMS[q.t].n}`:q.k==='nova'?`${q.n} Nova shard${q.n===1?'':'s'}`:'a Relic choice').join(' · ')}
function grantReward(rw){
  for(const q of rw){
    if(q.k==='seeds'){S.asc.seeds=(S.asc.seeds||0)+q.n;S.asc.total=(S.asc.total||0)+q.n}
    else if(q.k==='boost'){S.mkB=S.mkB||{};S.mkB[q.b]=(S.mkB[q.b]||0)+q.n/100}
    else if(q.k==='seedpct')S.mkSeed=(S.mkSeed||0)+q.n;
    else if(q.k==='ember')addInv('ember',q.n);
    else if(q.k==='nova'){addInv('nova',q.n);S.flags.nova=1}
    else if(q.k==='goods')addInv(q.t,q.n);
    else if(q.k==='relic'){if(S.relicPick)S.relicExtra=(S.relicExtra||0)+1;else{newPick();whenIdle(()=>{if(S.relicPick)showRelicPick()})}}
  }
}
function mkB(k){return (S&&S.mkB&&S.mkB[k])||0}
function cDone(c){for(const k in c.need)if((c.have[k]||0)<c.need[k])return false;return true}
// An item fills an ask for the same good at its own compression or lower: a packed item counts as 2 dense or 4 plain,
// a dense one as 2 plain. Contracts are served in order (timed, commission, then the rest), an exact match first.
function mkAccept(t){
  const M=S.mk,list=[...(M.timed&&M.timed.on?[M.timed]:[]),...(M.comm?[M.comm]:[]),...M.open],bt=BASE_OF[t]||t,u=worth(t);
  for(const c of list){
    if(c.need[t]!=null&&(c.have[t]||0)<c.need[t]){c.have[t]=(c.have[t]||0)+1;if(cDone(c))mkComplete(c);return true}
    for(const q in c.need){if(q===t||(BASE_OF[q]||q)!==bt)continue;const wq=worth(q);if(wq>u||(c.have[q]||0)>=c.need[q])continue;
      c.have[q]=Math.min(c.need[q],(c.have[q]||0)+u/wq);if(cDone(c))mkComplete(c);return true}
  }
  // surplus goes on to the Core so a finished contract never jams the belt
  addInv(t);return true;
}
function mkComplete(c){
  const M=S.mk,timed=M.timed===c;
  // hidden extras: a quick fill earns a rush bonus, odd clients sometimes tip, and regulars send a gift every 5 contracts
  const ex=[],lv=((S.mkRep&&S.mkRep[c.c])||0)+1,sd=c.rw.find(q=>q.k==='seeds');
  if(!c.comm&&!timed&&c.t0!=null&&S.time-c.t0<600&&sd)ex.push({k:'seeds',n:Math.max(1,Math.round(sd.n/2)),why:'rush'});
  if(CLIENTS[c.c].odd&&Math.random()<.3)ex.push({k:'nova',n:1,why:'tip'});
  if(!c.comm&&lv%5===0){const g=bestGood();ex.push({k:'goods',t:g,n:Math.max(1,Math.round(c.V*2/itemVal(g))),why:'gift'})}
  grantReward(c.rw);if(ex.length)grantReward(ex);
  S.mkRep=S.mkRep||{};S.mkRep[c.c]=lv;S.mkTot=(S.mkTot||0)+1;M.done=(M.done||0)+1;
  if(c.comm){M.comm=null;S.mkComm=(S.mkComm||0)+1}
  else if(timed){M.timed=null;S.mkTimed=(S.mkTimed||0)+1;if(c.size==='Huge')S.mkHuge=(S.mkHuge||0)+1}else{M.open=M.open.filter(q=>q!==c);M.wait=150}
  const why={rush:'Rush bonus',tip:'A tip',gift:`Level ${lv} thank-you`};
  burst(CX,CY,'#f3c25a',40);sfx('fanfare');showBanner(`${CLIENTS[c.c].n} · ${c.comm?'commission':'contract'} complete`,rwText(c.rw)+ex.map(q=>`. ${why[q.why]}: ${rwText([q])}`).join(''));save();
}
function mkTick(dt,n){
  if(!S.mk)S.mk=mkFresh();const M=S.mk;
  if(n!=null?!(n>0&&isCamp()):!mkOn())return;
  const tot=Object.values(S.mkRep||{}).reduce((a,b)=>a+b,0),slots=Math.min(5,2+Math.floor(tot/4))+(moonSp('bazaar')?1:0);
  M.wait=Math.max(0,(M.wait||0)-dt);
  if(M.open.length<slots&&M.wait<=0){const c=newContract();if(c){M.open.push(c);M.wait=75}}
  if(!M.comm&&(S.mkTot||0)>=COMM_EVERY*((S.mkComm||0)+1)+(S.mkCommSkip||0)){M.comm=newCommission();showToast('A commission is on offer at the Market Uplink')}
  if(M.tNext==null)M.tNext=S.time+300;
  if(M.timed&&!M.timed.on&&S.time>M.timed.exp)M.timed=null;
  if(M.timed&&M.timed.on&&S.time>M.timed.due){showBanner(`${CLIENTS[M.timed.c].n} · timed contract missed`,'The hour ran out. Another timed contract will turn up within the hour.');M.timed=null}
  if(S.time>=M.tNext){M.tNext=S.time+3600;if(!M.timed){const ts=TIMED_SIZES[Math.floor(Math.random()*TIMED_SIZES.length)],c=newContract(ts[1],ts);if(c){c.size=ts[0];c.exp=S.time+3600;M.timed=c;showToast(`A ${ts[0].toLowerCase()} timed contract is on offer at the Market Uplink`)}}}
}
function mkCard(c,timed){
  const chips=Object.keys(c.need).map(k=>{const h=c.have[k]||0,n=c.need[k];return `<span class="req${h>=n?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(h)}/${fmtN(n)}<i style="width:${Math.min(100,h/n*100)}%"></i></span>`}).join('');
  const lv=(S.mkRep&&S.mkRep[c.c])||0,mins=t=>Math.max(0,Math.ceil(t/60));
  if(c.comm)return `<div class="ms cur"><div class="ms-top"><h4>${CLIENTS[c.c].n}</h4><span class="st">Commission</span></div><div class="ms-unl"><i>“${c.line}”</i></div><div class="ms-req">${chips}</div><div class="ms-unl"><b>Reward:</b> ${rwText(c.rw)}</div><button class="btn" data-mkdrop="${c.id}">Decline</button></div>`;
  const head=timed?(c.on?`${c.size} · ${mins(c.due-S.time)} min left`:`${c.size} timed offer · ${mins(c.exp-S.time)} min to accept`):`Level ${lv+1} client`;
  const btn=timed?(c.on?'':`<button class="btn primary" data-mkacc>Accept · 1 hour to fill</button>`):`<button class="btn" data-mkdrop="${c.id}">Decline</button>`;
  return `<div class="ms ${timed?'cur':''}"><div class="ms-top"><h4>${CLIENTS[c.c].n}</h4><span class="st">${head}</span></div><div class="ms-unl"><i>“${c.line}”</i></div><div class="ms-req">${chips}</div><div class="ms-unl"><b>Reward:</b> ${rwText(c.rw)}</div>${btn}</div>`;
}
function mkPanel(){
  const M=S.mk||mkFresh();let h='';
  h+=`<div class="sec-label">Timed contract</div>`+(M.timed?mkCard(M.timed,true):`<p class="desc">A new timed contract turns up every hour${M.tNext!=null?`, the next in about ${Math.max(1,Math.ceil((M.tNext-S.time)/60))} min`:''}.</p>`);
  if(M.comm)h+=`<div class="sec-label">Commission</div>`+mkCard(M.comm,false);
  else{const nx=COMM_EVERY*((S.mkComm||0)+1)+(S.mkCommSkip||0)-(S.mkTot||0);h+=`<p class="desc">The Patron offers a commission, the only contract that pays a Relic, after ${nx} more contract${nx===1?'':'s'}.</p>`}
  h+=`<div class="sec-label">Open contracts · ${M.open.length}</div>`+(M.open.length?M.open.map(c=>mkCard(c,false)).join(''):'<p class="desc">Clients are on their way.</p>');
  if(ssLv('dense')||minDn())h+=`<p class="desc">A more compressed item fills a less compressed ask by worth: a packed item counts as 2 toward a dense ask or 4 toward a plain one, a crystal item as 2 packed, 4 dense or 8 plain.</p>`;
  const bs=['spd','belt','pow','drill'].filter(k=>mkB(k));
  if(bs.length||S.mkSeed)h+=`<div class="sec-label">Earned on this moon</div><p class="desc">${bs.map(k=>`+${Math.round(mkB(k)*100)}% ${BOOSTS[k]}`).join(' · ')}${S.mkSeed?`${bs.length?' · ':''}+${S.mkSeed}% Starseeds when you Ascend`:''}</p>`;
  return h;
}
// ---------- Megaprojects fed by belt (Space Elevator, Deep Core Bore) ----------
const ONE_OF=['market','elevator','bore','starship','lance','matrioshka'];
function megaSt(k){return (S.mega&&S.mega[k]&&S.mega[k].st)||0}
function megaLv(k){if(!isCamp()||!S.mega||!S.mega[k])return 0;for(const b of S.bs.values())if(b.t===k&&!b.bp)return S.mega[k].st;return 0}
function megaNeed(k,st){const M=MEGA[k],o={},m=Math.pow(M.grow,st);for(const i in M.need)o[i]=Math.round(M.need[i]*m/10)*10;return o}
function megaAccept(k,t){S.mega=S.mega||{};const G=S.mega[k]=S.mega[k]||{st:0,have:{}},M=MEGA[k];if(G.st>=M.stages)return false;if(k==='bore'&&G.st===M.stages-1&&boreLocked())return false;
  const bt=BASE_OF[t]||t,u=worth(t),n=megaNeed(k,G.st)[bt];if(!n||(G.have[bt]||0)>=n)return false;
  G.have[bt]=Math.min(n,(G.have[bt]||0)+u);const need=megaNeed(k,G.st);
  if(Object.keys(need).every(i=>(G.have[i]||0)>=need[i])){G.st++;G.have={};megaDone(k,G.st)}return true}
// Each output has its own slot on the bright edge: Heavy metal, Magma glass, Helium-3 from left to right
const BORE_SLOT={heavy:1,magma:2,he3:3};
// once the Bore reaches the heart it takes nothing more in, so it puts out of three sides: the bright edge and both sides next to it
function boreSides(b){return S&&S.mega&&megaSt('bore')>=MEGA.bore.stages?[b.d,(b.d+1)&3,(b.d+3)&3]:[b.d]}
function boreRates(){const L=megaLv('bore');return BORE_OUT.filter(o=>L>=o[1]).map(([k,st,r])=>[k,r*(L-st+1)*gridMul()])}
const BORE_CAP=5000,STOCK_CAP=2000;
function boreTick(b,dt,sat){if(!megaSt('bore'))return;const G=S.mega.bore;G.ob=G.ob||{};b.ob=G.ob;
  for(const [k,r] of boreRates()){b.oa[k]=(b.oa[k]||0)+r*dt*sat;while(b.oa[k]>=1&&(b.ob[k]||0)<BORE_CAP){b.oa[k]--;b.ob[k]=(b.ob[k]||0)+1}if(b.oa[k]>1)b.oa[k]=1;
    const sides=boreSides(b);for(let n=0;n<sides.length&&b.ob[k]>0;n++){if(pushPorts(b,k,sides.map(d=>[d,BORE_SLOT[k]]))){b.ob[k]--;stat('p',k)}else break}}
  b.ang+=dt*sat*megaSt('bore')}
const BORE_USE={heavy:'Fusion cells (from stage 5)',magma:'Quantum chips (from stage 3)',he3:'Fusion cells'};
function boreRow(b){const rs=boreRates();if(!rs.length)return '';const ob=(S.mega.bore&&S.mega.bore.ob)||{};
  return `<div class="flow"><span class="lbl">Bringing up ${rs.map(([k,r])=>`${fmtRate(r)} ${ITEMS[k].s}/s`).join(' · ')}</span></div><div class="flow"><span class="lbl">Stored, up to ${fmtN(BORE_CAP)} each</span>${rs.map(([k])=>chip(k,fmtN((ob[k]||0)))).join('')}</div><p class="desc">What comes up waits here until a conveyor takes it, so you can leave the slots empty until you need them. Uses: ${rs.map(([k])=>`${ITEMS[k].n} → ${BORE_USE[k]}`).join('; ')}. Both parts go into Swarm nodes.</p>`}
function megaDone(k,st){const M=MEGA[k];
  if(st>=M.stages&&isCamp()&&runeAge()&&Math.random()<.5){const rn=runeGrant();setTimeout(()=>showToast('A rune turned up in the '+M.n+': '+getR(rn).n),2500)}
  if(k==='matrioshka'&&st>=M.stages){S.asc=S.asc||{};S.asc.fore=1}
  if(k==='bore'){if(st===3&&!S.rec.includes('quantum'))S.rec.push('quantum');if(st===5&&!S.rec.includes('fusion'))S.rec.push('fusion');if(st>=M.stages)setTimeout(heartReached,1500)}burst(CX,CY,'#d8b4ff',40);sfx('fanfare');showBanner(`${M.n} · stage ${st} of ${M.stages}`,M.eff(st)+(st>=M.stages?'. Complete!':'.'));save()}
function megaPanel(k){const M=MEGA[k],L=megaSt(k),G=(S.mega&&S.mega[k])||{have:{}};
  if(L>=M.stages)return `<div class="flow"><span class="lbl">All ${M.stages} stages built. ${M.eff(L)}.</span></div>`;
  const need=megaNeed(k,L),chips=Object.keys(need).map(i=>{const h=G.have[i]||0,n=need[i];return `<span class="req${h>=n?' done':''}"><img src="${ICON[i]}" alt="${ITEMS[i].n}">${fmtN(h)}/${fmtN(n)}<i style="width:${Math.min(100,h/n*100)}%"></i></span>`}).join('');
  return `<div class="sec-label">Stage ${L+1} of ${M.stages}</div><div class="ms-req">${chips}</div><p class="desc">${L?'Now: '+M.eff(L)+'. ':''}Next stage: ${M.eff(L+1)}. Each stage needs ${Math.round((M.grow-1)*100)}% more than the last.</p>`}
// ---------- Moon objectives ----------
function objRoll(){const ks=Object.keys(OBJECTIVES).sort(()=>Math.random()-.5).slice(0,3),a=ascN();
  return {list:ks.map(k=>({k,t:OBJECTIVES[k].t(a),a})),done:[],base:{ref:S.refined||0,res:Object.keys(S.res.done).length,rel:(S.relics||[]).length}}}
function objVal(o){const B0=S.obj.base;switch(o.k){
  case 'grid':return S.gt;case 'furnace':return S.ft||0;case 'petals':return S.petals;case 'lattice':return S.lat||0;
  case 'contracts':return (S.mk&&S.mk.done)||0;case 'refine':return (S.refined||0)-B0.ref;case 'power':return PW.gen||0;
  case 'research':return Object.keys(S.res.done).length-B0.res;case 'relics':return (S.relics||[]).length-B0.rel}return 0}
function objMul(){if(!S.obj||!isCamp())return 1;const n=S.obj.done.length;return 1+OBJ_BONUS*n+(n>=3?OBJ_ALL:0)}
const STORM_T=4*3600;
function grantRare(){if(S.relicPick)S.relicExtraR=(S.relicExtraR||0)+1;else{newPick(true);whenIdle(()=>{if(S.relicPick)showRelicPick()})}}
function stormTick(){if(!moonSp('storm')||S.stormWon||S.stormLost)return;
  if(S.ms>=MS.length&&S.time<=STORM_T){S.stormWon=1;grantRare();sfx('fanfare');burst(CX,CY,'#7fd7ff',50);showBanner('Storm weathered','A Rare or better Relic to choose, and +25% Starseeds when you Ascend from this moon.');save()}
  else if(S.time>STORM_T){S.stormLost=1;showBanner('The storm wins this time','The 4-hour window has closed. The moon is still yours to finish.');save()}}
function stormCard(){if(!moonSp('storm'))return '';const d=S.stormWon,f=S.stormLost;
  return `<div class="ms ${d?'done':'cur'}"><div class="ms-top"><h4>Storm moon: reach ${MS[MS.length-1].n}</h4><span class="st">${d?'Done':f?'Missed':fmtClock(STORM_T-S.time)+' left'}</span></div><div class="ms-unl">Within 4 hours of play: a Rare or better Relic and +25% Starseeds when you Ascend.</div></div>`}
function objTick(){
  stormTick();if(!S.obj||!isCamp())return;
  S.obj.list.forEach((o,i)=>{if(S.obj.done.includes(i))return;if(objVal(o)>=o.t){S.obj.done.push(i);sfx('fanfare');burst(CX,CY,'#72e3b2',30);
    showBanner('Moon objective complete',`${OBJECTIVES[o.k].n(o.a)}. +${Math.round(OBJ_BONUS*100)}% Starseeds when you Ascend${S.obj.done.length>=3?`, and +${Math.round(OBJ_ALL*100)}% more for finishing all three`:''}.`);if(S.obj.done.length>=3)S.objAll=(S.objAll||0)+1;save()}});
}
function objSection(){if(!S.obj||!isCamp())return '';const a=S.obj;
  return `<div class="sec-label">Moon objectives · +${Math.round((objMul()-1)*100)}% Starseeds so far</div>`+stormCard()+a.list.map((o,i)=>{const d=a.done.includes(i),v=Math.min(o.t,objVal(o));return `<div class="ms ${d?'done':'cur'}"><div class="ms-top"><h4>${OBJECTIVES[o.k].n(o.a)}</h4><span class="st">${d?'Done':o.k==='power'?fmtW(v)+' / '+fmtW(o.t):fmtN(Math.floor(v))+' / '+fmtN(o.t)}</span></div><div class="ms-unl">+${Math.round(OBJ_BONUS*100)}% Starseeds when you Ascend.</div></div>`}).join('')+`<p style="font-size:13px">Finish all three for another +${Math.round(OBJ_ALL*100)}%.</p>`}
// ---------- achievements ----------
function achHas(k){return !!(S.ach&&S.ach[k])}
function achCheck(k){const L=(S.relics||[]).length,a=ascN();switch(k){
  case 'first_petal':return S.petals>=1;case 'petals1k':return S.petals>=1000;case 'petals10k':return S.petals>=10000;case 'lattice':return (S.lat||0)>=1;
  case 'grid5':return S.gt>=5;case 'grid10':return S.gt>=10;case 'grid15':return S.gt>=15;case 'gw':return PW.gen>=1e6;case 'gw10':return PW.gen>=1e7;
  case 'asc1':return a>=1;case 'asc3':return a>=3;case 'asc5':return a>=5;case 'asc10':return a>=10;case 'relics5':return L>=5;case 'relics15':return L>=15;
  case 'deep10':return countOf('deepdrill')>=10;case 'aether':return (S.refined||0)>=1000;case 'aether100k':return (S.refined||0)>=100000;case 'nova':return !!S.flags.nova;
  case 'contract1':return (S.mkTot||0)>=1;case 'contract10':return (S.mkTot||0)>=10;case 'contract50':return (S.mkTot||0)>=50;case 'timed':return (S.mkTimed||0)>=1;case 'commission':return (S.mkComm||0)>=1;case 'voyage':return voyN()>=1;case 'barge':return !!S.flags.barge;case 'landfall':return !!S.flags.landed;case 'huge':return (S.mkHuge||0)>=1;
  case 'objectives':return (S.objAll||0)>=1;case 'dense':return Object.keys(S.seen).some(q=>BASE_OF[q]);case 'rocket':return !!(S.orb&&S.orb.mods);case 'ring':return (S.ringWins||0)>=1;
  case 'explorer':return !!S.gal&&S.gal.vis.length>=11;case 'sector':return ['spd','pow','ore','seeds'].some(q=>galPerk(q)>0);case 'elevator':return megaSt('elevator')>=MEGA.elevator.stages;
  case 'heart':return (S.boreWins||0)>=1;case 'ark':return (S.arkN||0)>=1||Object.keys(S.ark||{}).length>0;case 'shell':return (S.starlight||0)+Object.values(S.sl||{}).reduce((a,b)=>a+b*(b+1)/2,0)>=1;case 'salvage':return !!S.flags.salv;
  case 'daily':return Object.keys(META.dclaim||{}).length>0;case 'challenge':return Object.keys(META.ch||{}).length>0}return false}
function achTick(){
  if(!isCamp())return;S.ach=S.ach||{};
  for(const k in ACH){if(S.ach[k]||!achCheck(k))continue;S.ach[k]=1;const s=ACH[k].s;S.asc.seeds=(S.asc.seeds||0)+s;S.asc.total=(S.asc.total||0)+s;showToast(`Achievement · ${ACH[k].n} · +${s} Starseeds`);sfx('fanfare')}
}
function achSection(){const ks=Object.keys(ACH),n=ks.filter(achHas).length;
  return `<div class="sec-label">Achievements · ${n} of ${ks.length}</div>`+ks.map(k=>`<div class="ms ${achHas(k)?'done':''}"><div class="ms-top"><h4>${ACH[k].n}</h4><span class="st">${achHas(k)?'Earned':'+'+ACH[k].s+' ✦'}</span></div><div class="ms-unl">${ACH[k].d}</div></div>`).join('')}
let goalAcc=0;
function goalTick(dt){goalAcc+=dt;if(goalAcc<1)return;goalAcc=0;objTick();achTick()}

// ================= construction pulses & grid ladder =================
function pulseSpd(){let v=11*bm('pulse',.92)*rp('pulse')*(modOn('lowg')?2:1)*(orbDone('prefab')?1.5:1)*(orbDone('orelays')?2:1);for(let i=0;i<Math.min(S.gt,RUNGS.length);i++)if(RUNGS[i].spd)v*=RUNGS[i].spd;return v}
// Uplinks: 4 items/s beside the Core, slowing with distance, while power draw climbs 3 kW per tile
function coreDist(b){return Math.hypot(b.x+.5-CX,b.y+.5-CY)}
function uplinkRate(b){return Math.pow(1-.5*roadPen(),roadLv('heavy'))*4*rp('up')*(orbDone('bulk')?1.5:1)/(1+Math.max(0,coreDist(b)-3)/8)}
function uplinkPw(b){return Math.round((60+3*coreDist(b))*Math.pow(1+2*roadPen(),roadLv('heavy')))}
function pulseSlots(){return 1+(S.ms>=TUT?1:0)+(S.gt>=5?1:0)+ssLv('xpulse')}
function rungSum(k){let n=0;for(let i=0;i<S.gt;i++)n+=rung(i)[k]||0;return n}
function gridMul(){return snFire('kindling')*(1+.15*hl('tempo'))*echoMul()*(1+.01*nupLv('forge'))*(1+.05*slLv('forge'))*(1+galPerk('spd'))*bm('fab',.96)*(1+mkB('spd'))*(1+rungSum('oc'))*(1+.05*repLv('overcharge'))*(1+.03*cmdLv('industrialist'))*(1+.03*(S.ft||0))*(1+.03*crownLv('overdrive'))*rp('spd')*(1+.02*ringN())*(1+.05*orbLv('orbover'))*(runeOn('nightowl')?(PW.day>.5?.5:2):1)}
// Pulses travel like circuit traces: right-angle steps with only a faint wobble
function makePulse(ids,ox,oy){
  const T=ids.map(id=>{const b=S.bs.get(id);return[b.x+b.w/2,b.y+b.w/2]});
  const tx=T[0][0],ty=T[0][1],dx=tx-ox,dy=ty-oy,L=Math.abs(dx)+Math.abs(dy),n=Math.max(1,Math.min(4,Math.round(L/16))),xFirst=Math.abs(dx)>=Math.abs(dy);
  const way=[[ox,oy]];let cx=ox,cy=oy;
  for(let i=0;i<n;i++){if(xFirst){cx+=dx/n;way.push([cx,cy]);cy+=dy/n;way.push([cx,cy])}else{cy+=dy/n;way.push([cx,cy]);cx+=dx/n;way.push([cx,cy])}}
  const pts=[],cum=[0],marks=[],corners=[],ph=Math.random()*6.283;let dist=0;
  const add=q=>{if(pts.length)cum.push(cum[cum.length-1]+Math.hypot(q[0]-pts[pts.length-1][0],q[1]-pts[pts.length-1][1]));pts.push(q)};
  for(let i=1;i<way.length;i++){
    const a=way[i-1],b=way[i],sl=Math.hypot(b[0]-a[0],b[1]-a[1]);if(sl<1e-6)continue;
    const ux=(b[0]-a[0])/sl,uy=(b[1]-a[1])/sl,N=Math.max(2,Math.ceil(sl*3));
    for(let j=pts.length?1:0;j<=N;j++){const f=j/N,dd=dist+sl*f,taper=Math.max(0,Math.min(1,f*sl/1.2,(1-f)*sl/1.2)),w=.18*Math.sin(dd*1.6+ph)*taper;add([a[0]+(b[0]-a[0])*f-uy*w,a[1]+(b[1]-a[1])*f+ux*w])}
    dist+=sl;if(i<way.length-1)corners.push(cum[cum.length-1]);
  }
  if(!pts.length)add([ox,oy]);if(pts.length<2)add([tx,ty]);
  marks.push(cum[cum.length-1]);
  for(let j=1;j<T.length;j++){add(T[j]);marks.push(cum[cum.length-1])}
  return{ids,pts,cum,marks,corners,len:cum[cum.length-1],d:0,k:0};
}
function ptAt(p,d){const c=p.cum;let i=1;while(i<c.length-1&&c[i]<d)i++;const a=p.pts[i-1],b=p.pts[i],f=Math.max(0,Math.min(1,(d-c[i-1])/((c[i]-c[i-1])||1)));return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
// Blueprints with no pulse coming (e.g. after a reload, which doesn't save the queue) get requeued.
// Conveyors and Crossings are chained into runs of touching tiles, up to 60 per pulse, like a fresh drag.
function queueOrphans(q){
  const belts=new Map();
  for(const b of S.bs.values())if(b.bp&&!q.has(b.id)){if(b.t==='belt'||b.t==='junction'||b.t==='pylon')belts.set(b.x+','+b.y,b);else S.pq.push([b.id])}
  while(belts.size){
    let cur=belts.values().next().value;
    // walk back to an end of the run so the pulse lays it in order
    for(let i=0,seen=new Set([cur.id]);i<200;i++){const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>belts.get((cur.x+dx)+','+(cur.y+dy))).filter(n=>n&&!seen.has(n.id));if(nb.length!==1)break;cur=nb[0];seen.add(cur.id)}
    const run=[];
    while(cur&&run.length<60){belts.delete(cur.x+','+cur.y);run.push(cur.id);const c=cur;cur=null;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=belts.get((c.x+dx)+','+(c.y+dy));if(n){cur=n;break}}}
    S.pq.push(run);
  }
}
let sweepT=0;const MATS=[];
function stepPulses(dt){
  for(let i=MATS.length-1;i>=0;i--){const b=S.bs.get(MATS[i]);if(!b||!b.bp){MATS.splice(i,1);continue}b.mat+=dt/.9;if(b.mat>=1){delete b.mat;b.bp=false;dirty=true;MATS.splice(i,1);burst(b.x+b.w/2,b.y+b.w/2,'#7ff0d0',10)}}
  sweepT+=dt;
  if(sweepT>2){sweepT=0;const q=new Set();S.pq.forEach(e=>e.forEach(id=>q.add(id)));S.pulses.forEach(p=>p.ids.forEach(id=>q.add(id)));if(G.stroke)G.stroke.forEach(id=>q.add(id));queueOrphans(q)}
  const slots=pulseSlots();
  while(S.pulses.length<slots&&S.pq.length){
    const ids=S.pq.shift().filter(id=>{const b=S.bs.get(id);return b&&b.bp});if(!ids.length)continue;
    const f=S.bs.get(ids[0]),tx=f.x+f.w/2,ty=f.y+f.w/2;let ox=CX,oy=CY,bd=Math.hypot(tx-CX,ty-CY);
    for(const q of S.bs.values())if(q.t==='relay'&&!q.bp){const d=Math.hypot(tx-q.x-.5,ty-q.y-.5);if(d<bd){bd=d;ox=q.x+.5;oy=q.y+.5}}
    S.pulses.push(makePulse(ids,ox,oy));sfx('pulse',ox,oy);
  }
  const v=pulseSpd();
  for(let i=S.pulses.length-1;i>=0;i--){
    const p=S.pulses[i],hd=ptAt(p,p.d);p.d+=v*dt*pulseZone(hd[0],hd[1]);
    while(p.k<p.ids.length&&p.marks[p.k]<=p.d){const b=S.bs.get(p.ids[p.k]);if(b&&b.bp){if(b.t==='belt'||b.t==='junction'||b.t==='pylon'){b.bp=false;dirty=true;sfx('lay',b.x+.5,b.y+.5);burst(b.x+.5,b.y+.5,'#7ff0d0',3)}else if(b.mat==null){b.mat=0;MATS.push(b.id);sfx('build',b.x+b.w/2,b.y+b.w/2)}}p.k++}
    if(p.d>=p.len)S.pulses.splice(i,1);
  }
}
// Pulses crawl outside the original 128×128 start area, which makes relays and local production worth building
function pulseZone(x,y){return ringN()>=3||(Math.abs(x-CX)<64&&Math.abs(y-CY)<64)?1:0.4}
function pulseEta(p,m){let t=0;for(let i=1;i<p.pts.length;i++){const a=Math.max(p.cum[i-1],p.d),b=Math.min(p.cum[i],m);if(b>a){const q=p.pts[i];t+=(b-a)/pulseZone(q[0],q[1])}}return t/pulseSpd()}
function pulseInfo(b){if(b.mat!=null)return 'materializing';const p=S.pulses.find(p=>p.ids.includes(b.id));if(p){const m=p.marks[p.ids.indexOf(b.id)];return 'pulse arriving in '+Math.max(0,pulseEta(p,m)).toFixed(1)+'s'}const q=S.pq.findIndex(e=>e.includes(b.id));return q>=0?'waiting for a pulse ('+(q+1)+' in line)':'waiting for a pulse'}
function climbRung(){
  const r=rung(S.gt);S.gt++;dAdd(500*S.gt,'u');
  (r.unl||[]).forEach(t=>{if(!S.unl.includes(t)){S.unl.push(t);S.newT.push(t)}});
  (r.rec||[]).forEach(k=>{if(!S.rec.includes(k))S.rec.push(k)});
  burst(CX,CY,'#7ff0d0',40);sfx('fanfare');showBanner('Grid tier '+S.gt+' · '+r.n,r.d+' Next: '+fmtW(rung(S.gt).kw)+' sustained.');buildDock();save();
}

// Nova shards: the Aether reactor's Ember shard. About 1 in 1,200 Aether burned leaves one (reactors burn 12× faster than they used to).
const NOVA_P=.01/12;
function novaFound(){if(S.flags.nova)return;S.flags.nova=1;save();
  setTimeout(()=>openModal(`<span class="eyebrow">Something rare</span><h1>A Nova shard</h1><div class="ms-req"><span class="req done"><img src="${ICON.nova}" alt="Nova shard">+1</span></div><p>Your Aether Reactor left behind a <strong>Nova shard</strong>, the Aether version of an Ember shard. Only about 1 in 1,200 Aether burned leaves one, and it goes straight to storage.</p><p>Nova shards are kept when you Ascend. Hold on to them: future upgrades will use them.</p><button class="btn primary" data-close>Keep it</button>`),400)}
function climbFurnace(){
  const r=frung(S.ft||0);S.ft=(S.ft||0)+1;dAdd(500*S.ft,'u');
  burst(CX,CY,'#ff9a5a',40);sfx('fanfare');showBanner('Furnace tier '+S.ft+' · '+r.n,r.d+' Next: '+fmtW(frung(S.ft).kw)+' sustained from burners.');save();
}

// ================= ascension =================
// Available once any Aether sits in storage. Starseeds = floor(√Aether in storage).
function hasAether(){return isCamp()&&S.ms>=MS.length&&((S.inv.aether||0)>=1||(S.inv.husk||0)>=1)}
// Each ascension after the first needs more Starseeds: 20 × (ascensions so far)²
function ascMin(){const n=(S.asc&&S.asc.n)||0;return 20*n*n}
function canAscend(){return hasAether()&&ascSeeds()>=ascMin()}
function modSeedMul(){if(S.moon)return moonSeedMul({r:S.moon.r||0,mods:modList()});let m=1;for(const k of modList())m*=MODS[k].seeds;return m}
function seedTierMul(){return 1+.05*((S.gt||0)+(S.ft||0))}
function hoardK(){if(!runeOn('hoarder'))return 1;let t=0;for(const k in S.inv)t+=S.inv[k]||0;return 1+Math.min(.5,t/1e6*.01)}
function ascSeeds(){return Math.floor(snFire('seedfire')*hoardK()*echoMul()*(1+.5*voyN())*(1+.15*helmLv('oldlight'))*starP('seeds')*Math.sqrt((S.inv.aether||0)+3*(S.inv.husk||0))*seedTierMul()*rp('seeds')*modSeedMul()*ringSeedMul()*(1+.05*orbLv('bloom'))*bm('seeds',.95)*objMul()*(1+(S.mkSeed||0)/100)*(S.stormWon?1.25:1)*(1+galPerk('seeds'))*(1+.04*swarmN())*(1+.15*slLv('bloom'))*(1+.03*nupLv('prism')))}
function ascMenu(){
  const A=S.asc||{n:0,seeds:0};if(!canAscend()&&!A.n&&!lifeSeeds()&&!voyN()&&!snN())return '';
  return `<div class="sec-label">Ascension${A.n?' · '+A.n+' so far':''}</div>
  <div class="actions" style="align-items:center"><p style="flex:1;font-size:14px"><strong>${fmtN((A.seeds||0))} Starseeds</strong>${voyN()?` and <strong>${fmtN(((S.voy&&S.voy.charts)||0))} Starchart${((S.voy&&S.voy.charts)||0)===1?'':'s'}</strong>`:''}${S.sn&&S.sn.dust?` and <strong>${fmtN(S.sn.dust)} Stardust</strong>`:''} to spend${canNova()?' · <strong>the Star Lance is charged</strong>':''}${S.relicPick?' · <strong>a Relic to choose</strong>':''}${canAscend()?' · ready to Ascend':''}</p><button class="btn${canAscend()||S.relicPick?' primary':''}" style="flex:none;padding:0 16px" data-ascopen>Open</button></div>`;
}
function crownMenu(){
  if(!(S.lat||0)&&!crownPts()&&!Object.keys(S.crown||{}).length)return '';
  return `<div class="sec-label">Crown · ${crownPts()} point${crownPts()===1?'':'s'} to spend</div><p style="font-size:14px">Earn a Crown point for every Crown of Lattice cores in orbit. Next at ${crownReq(crownN())} cores (${S.lat||0} now). Points and levels carry over when you Ascend.</p><div class="ms-list">${Object.keys(CROWN).map(k=>{const u=CROWN[k],L=crownLv(k),mx=u.max&&L>=u.max,ct=crownCost(k),ok=!mx&&crownPts()>=ct;
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n} · level ${L}</h4>${mx?'<span class="st">Maxed</span>':''}</div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${u.d}</div>${mx?'':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-crown="${k}">+1 · ${ct} pt${ct===1?'':'s'}</button>`}</div></div>`}).join('')}</div>`;
}
function novaMenu(){
  const have=S.inv.nova||0;if(!have&&!S.flags.nova&&!Object.keys(S.nup||{}).length)return '';
  return `<div class="sec-label">Nova workshop · ${have} Nova shard${have===1?'':'s'}</div><p style="font-size:14px">Permanent upgrades, kept when you Ascend. Nova shards come from burning Aether in Reactors and go straight to storage.</p><div class="ms-list">${Object.keys(NUP).filter(k=>!NUP[k].req||ssLv(NUP[k].req)).map(k=>{const u=NUP[k],L=nupLv(k),mx=L>=u.max,c=mx?0:u.cost(L),ok=!mx&&have>=c;
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n} · level ${L}</h4><span class="st">${u.eff(L)}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${u.d}</div>${mx?'<span class="st">Maxed</span>':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-nup="${k}"><img src="${ICON.nova}" alt="Nova shards" style="width:18px;height:18px;vertical-align:-4px"> ${c}</button>`}</div></div>`}).join('')}</div>`;
}
function showAscension(){
  const A=S.asc,T=lifeSeeds(),n=ascN();
  const card=(title,eff,desc,right)=>`<div class="ms cur"><div class="ms-top"><h4>${title}</h4><span class="st">${eff}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${desc}</div>${right||''}</div></div>`;
  const sl=starMenu(),tb=[['ascend','Ascend'],['shop','Shop'],['relics','Relics']];if(sl)tb.push(['star','Starlight']);if(voyN()||isUnl('starship')||megaSt('starship')||late())tb.push(['voy','Voyage']);if(voyN()>=1||snN())tb.push(['nova','Supernova']);if(runeAge())tb.push(['runes','Runes']);
  const head=`<div class="card-head"><h3>Ascension</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>${tabs('asc',tb)}`,t=TAB.asc;
  let h=`<p><strong>${fmtN(A.seeds)} Starseeds</strong> to spend · ${fmtN(T)} earned in all · ${n} ascension${n===1?'':'s'}</p>
  ${S.moon?`<p style="font-size:14px">This moon: <strong>${S.moon.n}</strong> (${moonWhere(S.moon)}). ${moonTraits({mods:modList(),bias:S.moon.bias,sp:S.moon.sp}).join(' ')} Starseeds ×${modSeedMul()} when you leave.</p>`:S.mod&&MODS[S.mod]?`<p style="font-size:14px">This moon: <strong>${MODS[S.mod].n}</strong>. ${MODS[S.mod].d} Starseeds ×${MODS[S.mod].seeds} when you leave.</p>`:''}
  <div class="actions"><button class="btn" data-galaxy>Galaxy map</button></div>
  <div class="sec-label">Always on</div><div class="ms-list">
  ${card('Starseeds earned',fmtN(T)+' total',`Every Starseed you have ever earned keeps working for you, spent or not. Each tile holds more ore, and Fabricators and Uplinks get a growing chance to make or send one extra for free. The gains come fastest early and never stop. Now: <strong>+${Math.round(seedOreB()*100)}% ore</strong> and a <strong>${Math.round(seedDupB()*100)}% chance</strong> of an extra (past 100%, always one and sometimes two).`)}
  ${card('Ascensions',n+' so far',`Each ascension gives +1 Commander point and +20% Core power (${fmtW(coreKW())} now), a Relic to choose, and a bane to accept.`)}
  </div>`;
  if(S.relicPick)h+=`<div class="actions"><button class="btn primary" data-relicshow>Choose your Relic</button></div>`;
  const hAsc=h;h='';
  const rc={};for(const r of S.relics||[])rc[r]=(rc[r]||0)+1;
  if(META.crelics.length)for(const r of META.crelics)rc[r]=(rc[r]||0)+1;
  if(Object.keys(rc).length)h+=`<div class="sec-label">Relics · ${Object.values(rc).reduce((a,b)=>a+b,0)}</div><div class="ms-list">${Object.keys(rc).sort((a,b)=>'lerc'.indexOf(RELICS[a].r)-'lerc'.indexOf(RELICS[b].r)).map(k=>card(relicTitle(k),(rc[k]>1?'×'+rc[k]+' · ':'')+RARITY[RELICS[k].r].n,relicText(k)+(RELICS[k].sig?' From the '+CHALLENGES[RELICS[k].sig].n+' challenge; works in every main game.':k==='moonheart'?' For reaching the heart of a moon.':RELICS[k].ring?' For closing the Halo Ring.':''))).join('')}</div>`+forgeRow();
  else h+='<p class="guide">No Relics yet. You choose one each time you Ascend, and a few other feats award them.</p>';
  h+=baneRow();const hRel=h;h='';
  const brs=[...new Set(Object.keys(SS).map(k=>SS[k].br||''))];
  for(const br of brs){
  if(!Object.keys(SS).some(k=>(SS[k].br||'')===br&&!(SS[k].minAsc&&ascGate()<SS[k].minAsc&&!ssLv(k))))continue;
  h+=`<div class="sec-label">${br?'Starseeds · '+br:'Starseed shop'}</div>${br==='Ascendant'?'<p style="font-size:14px">Deep upgrades for a big Starseed bank. Each level costs a good deal more than the last.</p>':''}${br==='Deep space'&&ascGate()<2?'<p style="font-size:14px">For the late game, which opens from your second ascension.</p>':''}<div class="ms-list">${Object.keys(SS).filter(k=>(SS[k].br||'')===br&&!(SS[k].minAsc&&ascGate()<SS[k].minAsc&&!ssLv(k))).map(k=>{const u=SS[k],L=ssLv(k),mx=L>=u.max,lock=u.req&&!ssLv(u.req),c=mx?0:u.cost(L),ok=!mx&&!lock&&A.seeds>=c;
    let d=u.d;if(k==='trkT')d+=` Now: ${L?trickleItems().map(i=>ITEMS[i].n).join(', '):'nothing'}.${L<TRICKLE.length?' Next adds '+TRICKLE[L].map(i=>ITEMS[i].n).join(', ')+'.':''}`;
    if(k==='seedv'&&L)d+=` ${SEEDS.length} seed${SEEDS.length===1?'':'s'} on this moon.`;
    if(k==='core'&&L&&coreB()&&coreB().w<coreWant())d+=' <strong>Waiting:</strong> clear the tiles around the Core.';
    if(lock)d+=` Needs ${SS[u.req].n} first.`;
    return card(`${u.n} · level ${L}`,u.eff(L),d,mx?'<span class="st">Maxed</span>':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-ss="${k}">✦ ${fmtN(c)}</button>`)}).join('')}</div>`;
  }
  const hShop=h,g=ascSeeds();
  const mulTxt=[seedTierMul()>1?`×${seedTierMul().toFixed(2)} from tiers`:'',modSeedMul()!==1?`×${modSeedMul()} from this moon`:'',ringN()?`×${ringSeedMul().toFixed(2)} from the Halo Ring`:'',objMul()>1?`×${objMul().toFixed(2)} from objectives`:''].filter(Boolean).join(', ');
  const asc=`<div class="sec-label">Ascend</div>`+(canAscend()?`<div class="ms cur"><div class="ms-unl">Leave this moon for a fresh one and bank <strong>${fmtN(g)} Starseed${g===1?'':'s'}</strong>.<br><b>You keep:</b> Starseeds and everything bought with them, Relics, Ember and Nova shards, Nova upgrades, your Commander and blueprints.<br><b>Left behind:</b> buildings, storage, research, Factory upgrades, petals and tiers.</div><div class="ms-unl" style="font-size:12.5px;opacity:.8">Starseeds grow with the square root of what’s in storage: ${fmtN((S.inv.aether||0))} Aether + 3 × ${fmtN((S.inv.husk||0))} husks${mulTxt?', '+mulTxt:''}. Husks are what Reactors leave behind; belt them to the Core.</div>
  <button class="btn primary" data-ascend>Choose your next moon →</button></div>`:hasAether()?`<p class="guide">Ascension ${ascN()+1} needs at least <strong>${fmtN(ascMin())} Starseeds</strong>, and right now you’d get ${fmtN(ascSeeds())}. Store more Aether and husks, or climb more grid and furnace tiers.</p>`:'<p class="guide">Ascending trades the Aether in your storage for Starseeds and a fresh moon. Build a Refinery, keep some Aether in storage, and this is where you leave from.</p>');
  {const k='<div class="sec-label">Always on</div>',x=hAsc.indexOf(k);h=hAsc.slice(0,x)+asc+hAsc.slice(x)}
  openModal(head+(t==='runes'?runeTab():t==='nova'?snTab():t==='voy'?voyTab():t==='shop'?`<p class="guide"><strong>${fmtN(A.seeds)} Starseeds</strong> to spend. Everything here is permanent.</p>`+hShop:t==='relics'?hRel:t==='star'?sl:h));
}
function relicTitle(k){return `<span style="color:${RARITY[RELICS[k].r].col}">${RELICS[k].n}</span>`}
// Three different Relics, weighted by rarity; challenge relics never come from here
function relicW(k){const r=RELICS[k].r;return RARITY[r].w*((r==='e'||r==='l')?[1,1.5,2][ssLv('lucky')]:1)*(r!=='c'&&nupLv('keystone')?1.25:1)*(r!=='c'&&hl('finer')?2:1)}
function relicOffer(rar,n,rare){const ks=Object.keys(RELICS).filter(k=>!RELICS[k].sig&&!RELICS[k].ring&&(!rar||RELICS[k].r===rar)&&(!rare||RELICS[k].r!=='c')),o=[],want=n||3+ssLv('wide')+(orbDone('attune')?1:0)+hl('wider')+(famN('star')>=3?1:0);
  while(o.length<want&&o.length<ks.length){let tot=0;const pool=ks.filter(k=>!o.includes(k));for(const k of pool)tot+=relicW(k);let x=Math.random()*tot;for(const k of pool){x-=relicW(k);if(x<=0){o.push(k);break}}}return o}
function relicCard(k,btn){return `<div class="ms cur"><div class="ms-top"><h4>${relicTitle(k)}</h4><span class="st" style="color:${RARITY[RELICS[k].r].col}">${RARITY[RELICS[k].r].n}${relN(k)?' · owned ×'+relN(k):''}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${relicText(k)}</div>${btn}</div></div>`}
// Relic forge: 3 of one rarity (from this game's Relics) for a random one a rarity higher
const NEXT_R={c:'r',r:'e',e:'l'};
function baneRow(){const b=S.banes||[];if(!b.length)return '';const c={};b.forEach(k=>c[k]=(c[k]||0)+1);return `<div class="sec-label">Banes · ${b.length}</div><div class="ms-list">${Object.keys(c).map(k=>`<div class="ms"><div class="ms-top"><h4>${BANES[k].n}${c[k]>1?' ×'+c[k]:''}</h4></div><div class="ms-unl">${BANES[k].d}</div></div>`).join('')}</div>`}
function forgeRow(){if(!ssLv('forge'))return '';const n={};for(const k of S.relics||[]){const r=RELICS[k];if(r&&!r.ring)n[r.r]=(n[r.r]||0)+1}
  const bt=Object.keys(NEXT_R).filter(r=>(n[r]||0)>=3).map(r=>`<button class="btn" data-forge="${r}">3 ${RARITY[r].n} → 1 ${RARITY[NEXT_R[r]].n}</button>`);
  return `<div class="sec-label">Relic forge</div>`+(bt.length?`<div class="actions" style="flex-wrap:wrap">${bt.join('')}</div><p style="font-size:13px">Duplicates go first.</p>`:'<p style="font-size:14px">Hold 3 Relics of one rarity to forge them into one a rarity higher.</p>')}
function forgeRelic(r){const own=(S.relics||[]).filter(k=>RELICS[k]&&RELICS[k].r===r&&!RELICS[k].ring);if(own.length<3||!NEXT_R[r])return;
  const cnt={};own.forEach(k=>cnt[k]=(cnt[k]||0)+1);const order=[...own].sort((a,b)=>cnt[b]-cnt[a]);
  for(let i=0;i<3;i++){const k=order[i],j=S.relics.indexOf(k);S.relics.splice(j,1);cnt[k]--;order.sort((a,b)=>cnt[b]-cnt[a])}
  const got=relicOffer(NEXT_R[r],1)[0];if(got)S.relics.push(got);save();showAscension();burst(CX,CY,RARITY[NEXT_R[r]].col,40);sfx('fanfare');if(got)showToast('Forged '+RELICS[got].n+': '+relicText(got))}
function showRelicPick(){
  if(S.banePick&&S.banePick.length){showBanePick();return}
  const P=S.relicPick;if(!P)return;
  openModal(`<span class="eyebrow">Ascension ${ascN()} · Relic</span><h1>Choose a Relic</h1><p>Relics are permanent and stack with each other.${(S.relicExtra||0)+(S.relicExtraR||0)?` <strong>${(S.relicExtra||0)+(S.relicExtraR||0)} more</strong> to choose after this one.`:''}</p><div class="ms-list">${P.map(k=>relicCard(k,`<button class="btn primary" style="flex:none;padding:0 16px" data-relic="${k}">Take</button>`)).join('')}</div>${S.relicRR>0?`<div class="actions"><button class="btn" data-reroll>Reroll · ${S.relicRR} left</button></div>`:''}`);
}
function showMoonPick(){
  const ks=Object.keys(MODS),o=[];while(o.length<3){const k=ks[Math.random()*ks.length|0];if(!o.includes(k))o.push(k)}
  const g=()=>ascSeeds();
  openModal(`<span class="eyebrow">Ascension ${ascN()+1}</span><h1>Choose your next moon</h1><p>You get <strong>${g()} Starseed${g()===1?'':'s'}</strong> now. The moon you pick changes how many you earn when you leave it.</p><div class="ms-list">${o.map(k=>`<div class="ms cur"><div class="ms-top"><h4>${MODS[k].n}</h4><span class="st">Starseeds ×${MODS[k].seeds}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${MODS[k].d}</div><button class="btn primary" style="flex:none;padding:0 16px" data-moon="${k}">Go</button></div></div>`).join('')}
  <div class="ms cur"><div class="ms-top"><h4>Plain moon</h4><span class="st">Starseeds ×1</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">No modifier.</div><button class="btn" style="flex:none;padding:0 16px" data-moon="">Go</button></div></div></div>
  <div class="actions"><button class="btn" data-ascopen>Back</button></div>`);
}
function doAscend(mod){
  let mods=[],moon=null,gal=S.gal?Object.assign({},S.gal):null;
  if(typeof mod==='number'){const g=galState(),N=galNodes(),n=N[mod];if(!n||!galReach().includes(mod))return;
    mods=n.mods.slice();moon={id:n.id,n:n.n,r:n.r,q:n.q,sp:n.sp,bias:n.bias};gal={seed:g.seed,vis:[...g.vis,n.id],at:n.id};mod=mods[0]||null}
  const A=S.asc||{n:0,seeds:0,total:0},got=ascSeeds(),inv=startInv();mod=mod&&MODS[mod]?mod:null;
  for(const k of ['ember','nova'])if(S.inv[k]>0)inv[k]=S.inv[k];
  const ark=S.ark||{};let arkN=0;for(const k in ark)if(ITEMS[k]&&ark[k]>0){const bk=BASE_OF[k]||k;inv[bk]=(inv[bk]||0)+ark[k]*(BASE_OF[k]?worth(k):1);arkN+=ark[k]}
  const past=pastMoons().concat([{n:S.moon?S.moon.n:ascN()?'Moon '+(ascN()+1):'Home',id:S.moon?S.moon.id:S.gal?S.gal.at:0,petals:S.petals,lat:S.lat||0,ring:ringN(),swarm:swarmN(),asc:ascN(),seed:S.seed,mods:modList(),bias:S.moon?S.moon.bias:0,seeds:got}]);
  let ddRefund=0;{const n=countOf('deepdrill');for(let k=0;k<n;k++)ddRefund+=costOf('deepdrill',k).ember||0;if(ddRefund>0)inv.ember=(inv.ember||0)+ddRefund}
  const nl=ssLv('notes'),done={};if(nl)for(const id in TECH)if(TECH[id].t<=nl&&!TECH[id].late)done[id]=1;const warm=ssLv('warm')?1:0;
  const d={v:1,wv:3,dd2:1,seed:(Math.random()*1e9|0),inv,ms:TUT,prog:{},petals:0,gt:warm,gavg:0,ft:warm,favg:0,rsh:{done,cur:null,p:{},lv:{}},free:ssLv('crate')||hl('crate')?{drill:4,smelter:4,fab:2}:{},ringWins:S.ringWins||0,relicExtra:S.relicExtra||0,relicExtraR:S.relicExtraR||0,relicRR:ssLv('reroll'),
    cmd:S.cmd||{},cmdBank:(S.cmdBank||0)+constN(S.petals),cmdSpent:S.cmdSpent||0,crown:S.crown||{},crownBank:(S.crownBank||0)+crownN(),crownSpent:S.crownSpent||0,asc:{n:A.n+1,seeds:(A.seeds||0)+got,total:(A.total||0)+got},
    up:{belt:0,vein:0,night:0,haul:0},time:0,flags:{del:0,nova:S.flags.nova,ascHint:1},refined:S.refined||0,seen:S.seen,bs:[],fromCode:1,
    ss:S.ss||{},nup:S.nup||{},relics:S.relics||[],relicPick:S.relicPick||relicOffer(),mod,mods,moon,gal,past,irid:S.irid||0,voy:S.voy||null,sn:S.sn||null,starOffer:S.starOffer||null,arrLv:S.arrLv||0,starlight:S.starlight||0,sl:S.sl||{},boreWins:S.boreWins||0,banes:S.banes||[],banePick:baneOffer(),ach:S.ach||{},mkRep:S.mkRep||{},mkTot:S.mkTot||0,mkComm:S.mkComm||0,mkCommSkip:S.mkCommSkip||0,mkTimed:S.mkTimed||0,mkHuge:S.mkHuge||0,objAll:S.objAll||0};if(S.relicPick)d.relicExtra++;if(moon&&moon.sp==='anomaly')d.relicExtraR++;
  start(d);GALP=null;if(moon&&moon.sp==='derelict')placeWrecks();cam.x=CX;cam.y=CY;save();closeModal();burst(CX,CY,'#d8b4ff',60);sfx('fanfare');
  const rn=isCamp()&&runeAge()?runeGrant():null;
  setTimeout(()=>openModal(`<span class="eyebrow">Ascension ${S.asc.n}</span><h1>A new moon</h1>${rn?`<p>You found a rune: <strong>${runeName(rn)}</strong>. Wear it from Ascension → Runes.</p>`:''}<p>The foundry wakes on fresh ground. You brought <strong>+${got} Starseed${got===1?'':'s'}</strong> (${S.asc.seeds} banked)${arkN?`, ${fmtN(arkN)} items from your Seed Ark`:''}${inv.ember?`, ${fmtN(inv.ember)} Ember shards${ddRefund?` (${fmtN(ddRefund)} refunded from your Deep Drills)`:''}`:''}${inv.nova?`, ${inv.nova} Nova shard${inv.nova===1?'':'s'}`:''} and your Commander. Core power is now ${fmtW(coreKW())}${S.asc.n?' and you have +'+S.asc.n+' Commander point'+(S.asc.n===1?'':'s')+' from ascending':''}.</p>${moon?`<p>You land on <strong>${moon.n}</strong>. ${moonTraits({mods,bias:moon.bias,sp:moon.sp}).join(' ')}</p>`:mod?`<p>This moon: <strong>${MODS[mod].n}</strong>. ${MODS[mod].d}</p>`:''}<p>The tutorial is behind you: everything up to the main game is unlocked. Next up is <strong>${MS[TUT].n}</strong>.</p>${S.relicPick?'<button class="btn primary" data-relicshow>Choose your Relic</button>':'<button class="btn primary" data-close>Begin</button>'}`),500);
}



// ================= Voyage: the second tier =================
// Build a Starship, leave the star, and start the whole game again with Starcharts to spend in the Helm.
// Tester: start the moon you're on over as if you'd just landed. Same map, modifiers and roads; your Relics, banes,
// Starseeds, Starcharts and shop stay as they are now. Buildings, inventory, research and milestones go back to the
// start (Ember and Nova shards stay), and you can choose your runes again. Nothing is earned or paid for it.
function restartMoon(){if(!testerOK()||!isCamp())return;
  const inv=startInv();for(const k of ['ember','nova'])if(S.inv[k]>0)inv[k]=S.inv[k];
  const nl=ssLv('notes'),done={};if(nl)for(const id in TECH)if(TECH[id].t<=nl&&!TECH[id].late)done[id]=1;const warm=ssLv('warm')?1:0;
  const d={v:1,wv:3,dd2:1,seed:S.seed,inv,ms:ascN()||voyN()?TUT:0,prog:{},petals:0,gt:warm,gavg:0,ft:warm,favg:0,rsh:{done,cur:null,p:{},lv:{}},free:ssLv('crate')||hl('crate')?{drill:4,smelter:4,fab:2}:{},
    ringWins:S.ringWins||0,relicExtra:S.relicExtra||0,relicExtraR:S.relicExtraR||0,relicRR:S.relicRR||0,
    cmd:S.cmd||{},cmdBank:S.cmdBank||0,cmdSpent:S.cmdSpent||0,crown:S.crown||{},crownBank:S.crownBank||0,crownSpent:S.crownSpent||0,asc:Object.assign({},S.asc||{n:0,seeds:0,total:0}),
    up:{belt:0,vein:0,night:0,haul:0},time:0,flags:{del:0,nova:S.flags.nova,ascHint:1},refined:S.refined||0,seen:S.seen,bs:[],fromCode:1,
    ss:S.ss||{},nup:S.nup||{},relics:S.relics||[],relicPick:S.relicPick||null,mod:S.mod||null,mods:S.mods||[],moon:S.moon||null,gal:S.gal||null,past:pastMoons(),irid:S.irid||0,voy:S.voy||null,sn:S.sn||null,starOffer:S.starOffer||null,arrLv:S.arrLv||0,starlight:S.starlight||0,sl:S.sl||{},boreWins:S.boreWins||0,banes:S.banes||[],banePick:S.banePick||null,ach:S.ach||{},
    mkRep:S.mkRep||{},mkTot:S.mkTot||0,mkComm:S.mkComm||0,mkCommSkip:S.mkCommSkip||0,mkTimed:S.mkTimed||0,mkHuge:S.mkHuge||0,objAll:S.objAll||0};
  if(voyN()){const R0=runeData();R0.moon=null;R0.seen=null;R0.locked=0;saveMeta()}
  start(d);GALP=null;if(S.moon&&S.moon.sp==='derelict')placeWrecks();cam.x=CX;cam.y=CY;save();closeModal();burst(CX,CY,'#d8b4ff',40);sfx('place');showToast('Moon restarted from landing')}
function startInv(){const L=hl('stores');return {iron:400+2000*L,copper:200+2000*L,...(L?{gear:500*L,wire:500*L}:{})}}
function voyN(){return (S&&S.voy&&S.voy.n)||0}
// ================= Supernova: the third tier =================
// Charge a Star Lance and the star goes Supernova: Voyages, roads, the Helm and Starcharts reset, and you're paid
// Stardust for the Remnant (REMNANT in voyage.js). Relics, runes, achievements and blueprints are kept.
function snN(){return (S&&S.sn&&S.sn.n)||0}
function snLv(k){return (S&&S.sn&&S.sn.shop&&S.sn.shop[k])||0}
const SN_BASE={seedfire:2,kindling:1.25,hearthfire:1.5,chartfire:1.5,dustfire:1.25};
// Fire multipliers work in the main game only
function snFire(k){if(!isCamp())return 1;const L=snLv(k);return L?Math.pow(SN_BASE[k],L):1}
// Starcharts earned since the last Supernova, counting the ones a Voyage from this moon would pay
function snCharts(){return ((S.voy&&S.voy.total)||0)+(isCamp()&&voyN()?voyCharts():0)}
function snOpen(){return isCamp()&&voyN()>=SN_VOY&&snCharts()>=SN_CHARTS}
function dustGain(){return Math.floor(Math.sqrt(snCharts()/SN_DIV)*snFire('dustfire'))}
function lanceBuilt(){for(const b of S.bs.values())if(b.t==='lance'&&!b.bp)return true;return false}
function canNova(){return snOpen()&&megaSt('lance')>=MEGA.lance.stages&&lanceBuilt()}
// Runes stay in play after a Supernova, even before the next Voyage
function runeAge(){return voyN()>=1||snN()>0}
// Afterglow: a share of all the Starseeds earned on the run you're leaving, banked for the next start
function afterglow(){const L=snLv('afterglow');return L?Math.floor((lifeSeeds()+ascSeeds())*.01*L):0}
// Helm effects that apply only in the main game
function hl(k){return isCamp()?helmLv(k):0}
function echoN(){return Math.min(40,pastMoons().length)}
function echoMul(){return 1+.02*hl('echoes')*echoN()}
// Road mastery: each level takes a fifth off the road's penalty (pen=1 at no mastery, 0 at full)
// Road mastery takes away at most half of a road's penalty (a tenth per level)
function roadPen(){return 1-.1*hl('mastery')}
// Each Voyage makes every craft and smelt take 50% longer, so a late factory needs more machines
function voyTime(){return isCamp()?1+.5*voyN():1}
// Helm · Pace: the whole moon's clock runs a little faster
function paceMul(){return 1+.01*helmLv('pace')}
function helmLv(k){return (S&&S.voy&&S.voy.helm&&S.voy.helm[k])||0}
function curStar(){const v=S&&S.voy;if(!v)return null;return PATHS[v.path]||STARS[v.star]||null}
function starP(k){if(!isCamp())return 1;const rd=voyRoads();let m=1,any=false;for(const r in rd)if(PATHS[r]&&PATHS[r][k]!=null){m*=Math.pow(PATHS[r][k],rd[r]);any=true}if(any)return m;const st=curStar();return st&&st[k]!=null?st[k]:1}
function voyPath(){return isCamp()&&S.voy&&PATHS[S.voy.path]?S.voy.path:null}
// Roads stack: every road you've taken stays with you, and taking one again doubles it up (older saves: just the current road)
function voyRoads(){const v=S&&S.voy;if(!v)return {};if(v.roads)return v.roads;return roadsOnRecord(v)}
// Every road in the Voyage history plus the one you're on. Saves from before roads stacked only kept the current
// road, so on load this fills in any the record dropped (it never lowers a count).
function roadsOnRecord(v){const r={};for(const q of v.hist||[]){const k=q&&(q.path||q.star);if(PATHS[k])r[k]=(r[k]||0)+1}if(PATHS[v.path])r[v.path]=(r[v.path]||0)+1;return r}
function fixRoads(v){if(!v)return null;const h=roadsOnRecord(v),r=Object.assign({},v.roads||{});let ch=null;for(const k in h)if((r[k]||0)<h[k]){r[k]=h[k];(ch=ch||[]).push(k)}v.roads=r;return ch}
function roadLv(k){return isCamp()?(voyRoads()[k]||0):0}
// Starship unlocks once you've closed a Halo Ring and a Dyson shell, on any moon
function voyReady(){return (S.ringWins||0)>=1&&((S.starlight||0)>0||Object.values(S.sl||{}).some(v=>v>0))}
function voyCharts(){return Math.floor(Math.cbrt(lifeSeeds()+ascSeeds())*(1+.1*voyN())*starP('charts')*snFire('chartfire'))+iridCharts()}
// Iridium buys Starcharts at a rising price: the nth costs n × 2,000 delivered, and no more than 20 per Voyage
const IRID_CHART_MAX=20;
function iridCharts(){const i=S.irid||0;return Math.min(IRID_CHART_MAX,Math.floor((Math.sqrt(1+8*i/IRID_PER_CHART)-1)/2))}
function iridNext(){const n=iridCharts();return n>=IRID_CHART_MAX?0:IRID_PER_CHART*(n+1)*(n+2)/2-(S.irid||0)}
function shipBuilt(){for(const b of S.bs.values())if(b.t==='starship'&&!b.bp)return true;return false}
function canVoyage(){return isCamp()&&ssLv('starship')>=1&&megaSt('starship')>=MEGA.starship.stages&&shipBuilt()}
function starOffer(){if(S.starOffer&&S.starOffer.length)return S.starOffer;const ks=Object.keys(STARS),o=[];const n=3+helmLv('sense');
  while(o.length<Math.min(n,ks.length)){const k=ks[Math.floor(Math.random()*ks.length)];if(!o.includes(k))o.push(k)}S.starOffer=o;save();return o}
function starCard(k,btn){const st=STARS[k];return `<div class="ms cur"><div class="ms-top"><h4><span style="color:${st.col}">●</span> ${st.n}</h4><span class="st">Starseeds ×${st.seeds}</span></div><div class="ms-unl">${st.d}</div><div class="ms-unl" style="font-size:12.5px;opacity:.8">Solar ×${st.solar} · ore patches ×${(VOY_THIN*st.patches).toFixed(2)} · ore ×${st.rich} · asteroids ×${st.ast}${st.day!==1?` · days ×${st.day}`:''}</div>${btn||''}</div>`}
function helmMenu(){const v=S.voy||{charts:0},have=v.charts||0,brs=[...new Set(Object.values(HELM).map(u=>u.br))];
  return `<div class="sec-label">The Helm · ${have} Starchart${have===1?'':'s'} to spend</div><p class="guide">Permanent. Everything here works on every moon of every Voyage.</p>`+brs.map(br=>`<div class="sec-label">${br}</div><div class="ms-list">${Object.keys(HELM).filter(k=>HELM[k].br===br).map(k=>{const u=HELM[k],L=helmLv(k),mx=L>=u.max,c=mx?0:u.cost(L),ok=!mx&&have>=c;
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n}${u.max>1?' · level '+L+' of '+u.max:''}</h4><span class="st">${mx?(u.max>1?'Maxed':'Owned'):c+' chart'+(c===1?'':'s')}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${u.d}</div>${mx?'':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-helm="${k}">${u.max>1?'+1':'Buy'}</button>`}</div></div>`}).join('')}</div>`).join('')}
function voyTab(){const v=S.voy||{},L=megaSt('starship'),st=curStar();
  let h=`<p class="guide">${voyN()?`Voyage ${voyN()}${st?`, on a <strong>${st.n}</strong>`:''}. `:''}A Voyage leaves this star for a new one and starts the whole game over: Starseeds, the Starseed shop, Nova and Commander all reset. You keep your <strong>Relics</strong>, runes, Starlight, achievements and blueprints, and you’re paid <strong>Starcharts</strong> for the Helm. Every Voyage also adds +50% to all Starseeds you earn afterwards.</p>`;
  if(canVoyage())h+=`<div class="ms cur"><div class="ms-top"><h4>The Starship is ready</h4><span class="st">+${voyCharts()} Starcharts</span></div><div class="ms-unl">Starcharts come from every Starseed you’ve earned since the last Voyage (cube root): ${fmtN(lifeSeeds())} so far plus the ${fmtN(ascSeeds())} you’d get by Ascending from this moon now${starP('charts')>1?`, doubled for the ${curStar().n}`:''}, plus 1 for every ${fmtN(IRID_PER_CHART)} Iridium delivered to the Core (${iridCharts()} so far).</div><button class="btn primary" data-voyopen>Choose your road and launch →</button></div>`;
  else if(ssLv('starship'))h+=`<div class="ms cur"><div class="ms-top"><h4>Build the Starship</h4><span class="st">${megaSt('starship')} of 5 stages</span></div><div class="ms-unl">${shipBuilt()?'Belt each stage’s materials into the Starship: Iridium from asteroids, Fusion cells, Quantum chips, Lattice cores and composite. Each stage needs half as much again as the last.':'Place the Starship (5×5, in the build bar) and belt in its five stages: Iridium from asteroids, Fusion cells, Quantum chips, Lattice cores and composite.'} A Voyage now would pay about ${voyCharts()} Starcharts.</div></div>`;
  else h+=`<div class="ms cur"><div class="ms-top"><h4>The Starship</h4><span class="st">${ascGate()>=2?'Plans: 300,000 Starseeds':'Locked'}</span></div><div class="ms-unl">${ascGate()>=2?'Buy the Starship plans in the Starseed shop (Shop tab, Voyage), then build it: a five-stage megaproject that ends in a launch.':'Opens from your second ascension, in the Starseed shop.'} A Voyage now would pay about ${voyCharts()} Starcharts.</div></div>`;
  h+=`<p class="guide">Iridium delivered to the Core: <strong>${fmtN((S.irid||0))}</strong>, worth ${iridCharts()} extra Starchart${iridCharts()===1?'':'s'} (each costs more: the next needs ${iridNext()?fmtN(iridNext())+' more':'nothing, you’re at the limit of '+IRID_CHART_MAX}; up to ${IRID_CHART_MAX} per Voyage).${hl('echoes')?` Echoes: ${echoN()} moon${echoN()===1?'':'s'} left this Voyage, ×${echoMul().toFixed(2)} machine speed and Starseeds.`:''}</p>`;
  if(voyN()||(v.charts||0))h+=helmMenu();
  return h}
function roadSummary(){const rd=voyRoads(),ks=Object.keys(rd).filter(k=>PATHS[k]&&rd[k]);return ks.length?`So far you carry: <b>${ks.map(k=>PATHS[k].n+(rd[k]>1?' ×'+rd[k]:'')).join(', ')}</b>.`:''}
function roadNext(k,n){if(n<2)return '';if(k==='float')return n>=4?' <b>Already at the floor: nothing can run below Crystal.</b> The rewards still double.':n===3?' <b style="color:#ff9a9a">Danger: taken three times, Crystal becomes the minimum. Every dig and craft takes 64 inputs and 3.4× the time for an item worth 8.</b>':' <b style="color:#ff9a9a">Danger: taken twice, Packed becomes the minimum. Every dig and craft takes 20 inputs and 2.25× the time for an item worth 4. Only try this with a lot of bonuses behind you.</b>';
  const p=roadPen();return ` <b style="color:#ff9a9a">Taken ${n} times: conveyors and drills at ${Math.round(Math.pow(1-.4*p,n)*100)}% speed, Uplinks at ${Math.round(Math.pow(1-.5*p,n)*100)}% for ${Math.round(Math.pow(1+2*p,n)*10)/10}× power, buildings ${Math.round(Math.pow(1+.5*p,n)*100)}% of the price.</b>`}
function showStarPick(){
  openModal(`<span class="eyebrow">Voyage ${voyN()+1}</span><h1>Choose your road</h1><p>You’ll arrive with <strong>${voyCharts()} Starcharts</strong> and start the whole game over on a new moon. Your Relics, Starlight perks, achievements and blueprints come with you; everything else stays behind. Moons out here are sparser than home, so you’ll be mining asteroids before long.</p>
  <div class="ms" style="border:1px solid #ff9a5a"><div class="ms-unl"><b>Choose carefully. Roads stack.</b> Every road you take stays with you for good: take each once and you live with both. Take the same road twice and its effects double up. ${roadSummary()}</div></div>
  <div class="ms-list">${Object.keys(PATHS).map(k=>{const P=PATHS[k],n=roadLv(k)+1;return `<div class="ms cur"><div class="ms-top"><h4><span style="color:${P.col}">●</span> ${P.n}${n>1?' '+['','','II','III','IV'][Math.min(4,n)]:''}</h4><span class="st">${P.hard?`Hard · ×${Math.pow(2,n)} rewards`:'Gentler'}</span></div><div class="ms-unl">${P.d}${roadNext(k,n)}</div><button class="btn${P.hard?'':' primary'}" data-voy="${k}">Set course</button></div>`}).join('')}</div>
  <div class="actions"><button class="btn" data-ascopen>Not yet</button></div>`)}
function doVoyage(k){if(!canVoyage()||!PATHS[k])return;save();backupNow('Before Voyage');
  const v=S.voy||{n:0,charts:0,total:0,helm:{}},got=voyCharts(),H=v.helm||{},hl=x=>H[x]||0;
  const nup={},DEEP_NUP=['bore','reach','thrift','cool','resonance','grant','echo','press','overpack'];for(const q in S.nup||{}){if(DEEP_NUP.includes(q))nup[q]=S.nup[q];else if(hl('novamem'))nup[q]=Math.floor((S.nup[q]||0)*.25*hl('novamem'))}
  const ss={};if(hl('packed'))ss.dense=2;if(snLv('shipmem'))ss.starship=1;const glow0=afterglow();
  const d={v:1,wv:3,dd2:1,seed:(Math.random()*1e9|0),inv:startInv(),ms:TUT,prog:{},petals:0,gt:0,gavg:0,ft:0,favg:0,
    free:hl('crate')?{drill:4,smelter:4,fab:2}:{},relics:S.relics||[],relicExtra:S.relicExtra||0,relicExtraR:S.relicExtraR||0,
    cmd:hl('command')?S.cmd||{}:{},cmdBank:hl('command')?(S.cmdBank||0)+constN(S.petals):0,cmdSpent:hl('command')?S.cmdSpent||0:0,
    asc:{n:0,seeds:glow0,total:0},up:{belt:0,vein:0,night:0,haul:0},time:0,flags:{del:0,ascHint:1},seen:{},bs:[],fromCode:1,ss,nup,ach:S.ach||{},starlight:S.starlight||0,sl:S.sl||{},sn:S.sn||null,
    voy:{n:v.n+1,charts:(v.charts||0)+got,total:(v.total||0)+got,helm:H,path:k,roads:(()=>{const r=Object.assign({},voyRoads());r[k]=(r[k]||0)+1;return r})(),hist:[...(v.hist||[]),{path:v.path||v.star||'home',seeds:lifeSeeds()+ascSeeds()}]}};
  start(d);GALP=null;cam.x=CX;cam.y=CY;save();closeModal();burst(CX,CY,PATHS[k].col,80);sfx('fanfare');
  const rv=[runeGrant('r'),runeGrant('r')];
  setTimeout(()=>openModal(`<span class="eyebrow">Voyage ${S.voy.n}</span><h1>${PATHS[k].n}</h1><p>Two runes came with you: ${rv.map(runeName).join(' and ')}. You now have ${runeSlots()} rune slots.</p><p>The Starship settles into orbit around a new sun, and the foundry wakes on a moon no one has touched. You have <strong>${S.voy.charts} Starcharts</strong>${glow0?` and <strong>${fmtN(glow0)} Starseeds</strong> from Afterglow`:''} to spend in the Helm (Powers → Ascension → Voyage).</p><p>${PATHS[k].d}</p><p>Ore patches are scarcer out here. Once you sign the Grid Charter you can build a <strong>Barge Dock</strong> and mine the asteroids that pass by, and now and then a small one lands on the moon itself.</p><button class="btn primary" data-close>Begin again</button>`),900)}


// ---------- Supernova ----------
function doSupernova(){if(!canNova())return;save();backupNow('Before Supernova');
  const got=dustGain(),v=S.voy||{},E=snLv('helmecho'),H={};for(const k in v.helm||{}){const L=Math.floor((v.helm[k]||0)*.2*E);if(L>0)H[k]=L}
  const sn0=S.sn||{},sn={n:(sn0.n||0)+1,dust:(sn0.dust||0)+got,total:(sn0.total||0)+got,shop:sn0.shop||{},rv:Math.max(sn0.rv||0,voyN()),hist:[...(sn0.hist||[]),{voy:voyN(),charts:snCharts(),dust:got}]};
  const glow0=afterglow(),hv=k=>H[k]||0,nup={};for(const q in S.nup||{}){const L=Math.floor((S.nup[q]||0)*.25*hv('novamem'));if(L>0)nup[q]=L}
  const ss={};if(snLv('shipmem'))ss.starship=1;const SL=hv('stores'),kept=Object.keys(H).length;
  const d={v:1,wv:3,dd2:1,seed:(Math.random()*1e9|0),inv:{iron:400+2000*SL,copper:200+2000*SL,...(SL?{gear:500*SL,wire:500*SL}:{})},ms:TUT,prog:{},petals:0,gt:0,gavg:0,ft:0,favg:0,
    free:hv('crate')?{drill:4,smelter:4,fab:2}:{},relics:S.relics||[],relicExtra:S.relicExtra||0,relicExtraR:S.relicExtraR||0,
    cmd:hv('command')?S.cmd||{}:{},cmdBank:hv('command')?(S.cmdBank||0)+constN(S.petals):0,cmdSpent:hv('command')?S.cmdSpent||0:0,
    asc:{n:0,seeds:glow0,total:0},up:{belt:0,vein:0,night:0,haul:0},time:0,flags:{del:0,ascHint:1},seen:{},bs:[],fromCode:1,ss,nup,ach:S.ach||{},starlight:0,sl:{},
    voy:kept?{n:0,charts:0,total:0,helm:H,roads:{},hist:[]}:null,sn};
  start(d);GALP=null;cam.x=CX;cam.y=CY;save();closeModal();burst(CX,CY,'#fff3c0',90);sfx('fanfare');
  setTimeout(()=>openModal(`<span class="eyebrow">Supernova ${sn.n}</span><h1>A young star</h1><p>The old sun is gone. In its place burns a young star, and the foundry wakes on a fresh moon around it. You gathered <strong>${fmtN(got)} Stardust</strong>, and have ${fmtN(sn.dust)} to spend in the Remnant (Ascension → Supernova).</p><p>Your Voyages, roads, Helm and Starcharts are behind you, so this moon runs in Normal mode again. Your Relics, runes, achievements and blueprints came with you${glow0?`, and Afterglow banked <strong>${fmtN(glow0)} Starseeds</strong>`:''}${kept?'. Helm echo kept part of your Helm':''}.</p><div class="actions"><button class="btn primary" data-remopen>Spend Stardust</button><button class="btn" data-close>Begin</button></div>`),900)}
// The star collapses and explodes. Skippable once you've watched it through.
function novaSeq(){if(!canNova())return;
  const cv=document.createElement('canvas'),dpr=Math.min(2,window.devicePixelRatio||1);cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:9998;touch-action:none';
  document.body.appendChild(cv);const g=cv.getContext('2d');let W0,H0;const fit=()=>{W0=innerWidth;H0=innerHeight;cv.width=W0*dpr;cv.height=H0*dpr;g.setTransform(dpr,0,0,dpr,0,0)};fit();
  const seen=!!META.snSeen,got=dustGain(),st=curStar(),col=(st&&st.col)||'#ffd27a',stars=Array.from({length:260},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.3+.3,a:Math.random()}));
  const deb=Array.from({length:180},()=>({a:Math.random()*6.283,v:.4+Math.random()*1.2,r:1+Math.random()*2.5,c:['#fff3c0','#ffb36b','#c99bff','#8fe9ff'][Math.random()*4|0]}));
  let t0=performance.now(),skip=false,done=false;cv.onclick=()=>{if(seen&&performance.now()-t0>800)skip=true};
  sfx('launch');
  const frame=now=>{if(done)return;let T=(now-t0)/1000;if(skip&&T<8.6)T=8.6,t0=now-8600;
    const W=W0,H=H0,cx=W/2,cy=H*.38,R0=Math.min(W,H)*.12,shake=T>2&&T<5.2?(T-2)*1.6:0,sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
    g.fillStyle='#05040c';g.fillRect(0,0,W,H);
    for(const q of stars){g.fillStyle=`rgba(255,255,255,${.35+.4*Math.sin(T*2+q.a*9)*.5})`;g.fillRect(q.x*W,q.y*H,q.r,q.r)}
    // the sun: swells and reddens, then collapses to a point
    let R=R0,c=col;if(T>2&&T<4.6){R=R0*(1+(T-2)*.22+Math.sin(T*17)*.03*(T-2));c='#ff7a4a'}else if(T>=4.6&&T<5.3){R=Math.max(2,R0*1.57*(1-(T-4.6)/.7));c='#ffffff'}else if(T>=5.3)R=0;
    if(R>0){const gr=g.createRadialGradient(cx+sx,cy+sy,R*.1,cx+sx,cy+sy,R*2.4);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(cx+sx,cy+sy,R*2.4,0,7);g.fill()}
    // the lance: a beam from the moon below into the sun
    if(T>.6&&T<5.3){const a=Math.min(1,(T-.6)/1.2),wd=3+a*7+Math.sin(T*30)*1.5;const bg=g.createLinearGradient(0,H,0,cy);bg.addColorStop(0,`rgba(255,241,194,${.9*a})`);bg.addColorStop(1,`rgba(255,255,255,${a})`);
      g.lineCap='round';g.beginPath();g.moveTo(cx+sx,H*.98);g.lineTo(cx+sx,cy+sy);for(const [m,al] of [[7,.06],[4,.12],[2.2,.25]]){g.strokeStyle=`rgba(255,200,110,${al*a})`;g.lineWidth=wd*m;g.stroke()}g.strokeStyle=bg;g.lineWidth=wd;g.stroke();g.strokeStyle=`rgba(255,255,255,${a})`;g.lineWidth=Math.max(1.5,wd*.3);g.stroke();g.lineCap='butt'}
    // the moon's limb at the bottom
    g.fillStyle='#2a2238';g.beginPath();g.ellipse(cx+sx,H*1.55+sy,W*1.1,H*.62,0,0,7);g.fill();
    // the blast: a white flash, then an expanding shell and debris
    if(T>=5.1){const k=T-5.1,rr2=Math.min(W,H)*.62*(1-Math.exp(-k*.9))+k*6;
      for(const q of deb){const d0=rr2*q.v;g.fillStyle=q.c;g.globalAlpha=Math.max(0,1-k/5);g.beginPath();g.arc(cx+Math.cos(q.a)*d0,cy+Math.sin(q.a)*d0,q.r,0,7);g.fill()}g.globalAlpha=1;
      g.strokeStyle=`rgba(201,155,255,${Math.max(0,.8-k*.16)})`;g.lineWidth=4+k*5;g.beginPath();g.arc(cx,cy,rr2,0,7);g.stroke();
      g.strokeStyle=`rgba(143,233,255,${Math.max(0,.6-k*.13)})`;g.lineWidth=2+k*2.5;g.beginPath();g.arc(cx,cy,rr2*.82,0,7);g.stroke();
      const neb=g.createRadialGradient(cx,cy,0,cx,cy,rr2*1.1+1);neb.addColorStop(0,`rgba(255,243,192,${Math.max(.08,.9-k*.3)})`);neb.addColorStop(.5,`rgba(201,155,255,${Math.max(.1,.4-k*.06)})`);neb.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=neb;g.beginPath();g.arc(cx,cy,rr2*1.1+1,0,7);g.fill()}
    if(T>=5.6){const p2=.6+.4*Math.sin(T*9);g.drawImage(glowSpr('#8fe9ff'),cx-18*p2,cy-18*p2,36*p2,36*p2);g.fillStyle='#ffffff';g.beginPath();g.arc(cx,cy,2.5,0,7);g.fill()}
    if(T>=5.1&&T<5.9){g.fillStyle=`rgba(255,255,255,${1-(T-5.1)/.8})`;g.fillRect(0,0,W,H)}
    // titles
    g.textAlign='center';const ta=Math.min(1,Math.max(0,T-6))*Math.max(0,1-Math.max(0,T-8.6)*2);g.fillStyle=`rgba(255,255,255,${ta})`;g.font='600 13px Inter,system-ui,sans-serif';g.fillText(`SUPERNOVA ${snN()+1}`,cx,H*.72);g.font='700 30px Inter,system-ui,sans-serif';g.fillText(`+${fmtN(got)} Stardust`,cx,H*.72+36);
    if(T<.9){g.fillStyle='rgba(255,255,255,.75)';g.font='600 14px Inter,system-ui,sans-serif';g.fillText('The Star Lance fires',cx,H*.85)}
    if(seen&&T>1&&T<8){g.fillStyle='rgba(255,255,255,.45)';g.font='500 12px Inter,system-ui,sans-serif';g.fillText('Tap to skip',cx,H-24)}
    if(T>8.6){g.fillStyle=`rgba(255,255,255,${Math.min(1,(T-8.6)/.7)})`;g.fillRect(0,0,W,H)}
    if(T>9.4){done=true;META.snSeen=1;saveMeta();doSupernova();setTimeout(()=>{cv.style.transition='opacity .9s';cv.style.opacity='0';setTimeout(()=>cv.remove(),950)},60);return}
    if(T>4.6&&!frame.boom){frame.boom=1;sfx('launch')}
    requestAnimationFrame(frame)};
  requestAnimationFrame(frame)}
function snTab(){const D=S.sn||{},have=D.dust||0,ch=snCharts(),L=megaSt('lance');
  let h=`<p class="guide">${snN()?`Supernova ${snN()} behind you. `:''}The third tier. Build and charge a <strong>Star Lance</strong> and your star goes Supernova: your Voyages, roads, Helm and Starcharts reset, and you gather <strong>Stardust</strong> to spend in the Remnant below. You keep your Relics, runes, achievements, blueprints and everything you buy here.</p>`;
  const pend=isCamp()&&voyN()?voyCharts():0,need=[[voyN()>=SN_VOY,`Reach Voyage ${SN_VOY} (you’re on Voyage ${voyN()})`],[ch>=SN_CHARTS,`Earn ${SN_CHARTS.toLocaleString('en-US')} Starcharts since the last Supernova: ${fmtN(ch)} so far${pend?`, counting the ${fmtN(pend)} a Voyage from this moon would pay`:''}`]];
  if(canNova())h+=`<div class="ms cur"><div class="ms-top"><h4>The Star Lance is charged</h4><span class="st">+${fmtN(dustGain())} Stardust</span></div><div class="ms-unl">Fire it, and the star goes Supernova.</div><button class="btn primary" data-novago>Go Supernova →</button></div>`;
  else if(snOpen())h+=`<div class="ms cur"><div class="ms-top"><h4>Charge the Star Lance</h4><span class="st">${L} of ${MEGA.lance.stages} charges</span></div><div class="ms-unl">${lanceBuilt()?'Belt in each charge: Helium-3 from a Bore that has reached the heart, Fusion cells, Quantum chips, Lattice cores and Iridium. Each charge needs 60% more than the last.':'Place the Star Lance (5×5, in the build bar) and belt in its six charges: Helium-3 from a Bore that has reached the heart, Fusion cells, Quantum chips, Lattice cores and Iridium.'} ${late()?'':' The Star Lance and the Bore show in the build bar once you’ve Ascended on this Voyage.'} Going Supernova now would pay ${fmtN(dustGain())} Stardust.</div></div>`;
  else h+=`<div class="ms cur"><div class="ms-top"><h4>The Star Lance</h4><span class="st">Locked</span></div><div class="ms-unl">${need.map(([ok,t])=>`${ok?'✓':'○'} ${t}`).join('<br>')}</div></div>`;
  h+=`<p class="guide">Stardust is the square root of your Starcharts this cycle ÷ ${SN_DIV}${snLv('dustfire')?', times Dustfire':''}: ${fmtN(dustGain())} right now.</p>`;
  if(snN()||have)h+=remMenu();
  else h+=`<p class="guide">The Remnant opens with your first Supernova. <strong>Fire</strong> upgrades multiply Starseeds, speed, power, Starcharts and Stardust, with no cap. <strong>Memory</strong> upgrades decide what survives the next Supernova.</p>`;
  return h}
function remMenu(){const have=(S.sn&&S.sn.dust)||0,brs=[...new Set(Object.values(REMNANT).map(u=>u.br))];
  return `<div class="sec-label">The Remnant · ${fmtN(have)} Stardust to spend</div><p class="guide">Permanent. Everything here works on every moon, through every Voyage and Supernova.</p>`+brs.map(br=>`<div class="sec-label">${br}</div><div class="ms-list">${Object.keys(REMNANT).filter(k=>REMNANT[k].br===br).map(k=>{const u=REMNANT[k],L=snLv(k),mx=L>=u.max,c=mx?0:u.cost(L),ok=!mx&&have>=c;
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n}${u.max>1&&u.max<999?' · level '+L+' of '+u.max:u.max>=999?' · level '+L:''}</h4><span class="st">${u.eff(L)}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${u.d}</div>${mx?'<span class="st">'+(u.max>1?'Maxed':'Owned')+'</span>':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-rem="${k}" aria-label="Buy for ${fmtN(c)} Stardust"><span style="color:#c99bff">✦</span> ${fmtN(c)}</button>`}</div></div>`}).join('')}</div>`).join('')+`<p class="guide">Coming later to the Remnant: Colonies, offline Autopilot, a third road and a new kind of star.</p>`}


// ---------- the launch ----------
// A full-screen sequence: the ship lifts off the pad, climbs out of the sky, and jumps to the new star.
function launchSeq(k){if(!canVoyage()||!PATHS[k])return;
  const cv=document.createElement('canvas'),dpr=Math.min(2,window.devicePixelRatio||1);cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:9998;touch-action:none';
  document.body.appendChild(cv);const g=cv.getContext('2d');let W0,H0;const fit=()=>{W0=innerWidth;H0=innerHeight;cv.width=W0*dpr;cv.height=H0*dpr;g.setTransform(dpr,0,0,dpr,0,0)};fit();
  const col=PATHS[k].col,stars=Array.from({length:220},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()})),smoke=[];
  let t0=performance.now(),skip=false,done=false;cv.onclick=()=>{if(performance.now()-t0>800)skip=true};
  sfx('launch');setTimeout(()=>sfx('launch'),900);
  const ship=(x,y,s,fl)=>{g.save();g.translate(x,y);g.scale(s,s);
    if(fl>0){const fh=60+fl*90+Math.random()*25,gr=g.createLinearGradient(0,40,0,40+fh);gr.addColorStop(0,'#fff8e0');gr.addColorStop(.3,'#ffc04a');gr.addColorStop(1,'rgba(255,80,40,0)');g.fillStyle=gr;g.beginPath();g.moveTo(-15,40);g.quadraticCurveTo(0,40+fh*1.2,15,40);g.fill()}
    g.fillStyle='#5d5680';g.beginPath();g.moveTo(-18,10);g.lineTo(-34,46);g.lineTo(-14,40);g.closePath();g.fill();g.beginPath();g.moveTo(18,10);g.lineTo(34,46);g.lineTo(14,40);g.closePath();g.fill();
    const hg=g.createLinearGradient(-18,0,18,0);hg.addColorStop(0,'#c9cfe8');hg.addColorStop(.5,'#ffffff');hg.addColorStop(1,'#9aa2c8');g.fillStyle=hg;
    g.beginPath();g.moveTo(0,-90);g.bezierCurveTo(22,-60,20,-20,18,40);g.lineTo(-18,40);g.bezierCurveTo(-20,-20,-22,-60,0,-90);g.fill();
    g.fillStyle=col;g.fillRect(-18,-6,36,6);g.fillStyle='#2a2638';for(const yy of [-48,-28]){g.beginPath();g.arc(0,yy,6,0,7);g.fill()}g.fillStyle='#7fd7ff';for(const yy of [-48,-28]){g.beginPath();g.arc(0,yy,3.5,0,7);g.fill()}
    g.restore()};
  const frame=now=>{if(done)return;let T=(now-t0)/1000;if(skip&&T<7)T=7,t0=now-7000;
    const W=W0,H=H0,cx=W/2,shake=T>1&&T<4?(4-T)*2.5:0,sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
    // sky: dusk to black
    const up=Math.min(1,Math.max(0,(T-1.5)/2.5)),sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,`rgb(${Math.round(40*(1-up))},${Math.round(30*(1-up))},${Math.round(70*(1-up)+8)})`);sky.addColorStop(1,`rgb(${Math.round(150*(1-up))},${Math.round(90*(1-up))},${Math.round(110*(1-up)+10)})`);
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    // stars, then warp streaks
    const warp=Math.max(0,T-4.3);for(const st of stars){st.z-=warp*.012;if(st.z<=.02)st.z=1;const p=1/st.z,x=cx+st.x*W*.5*p*.4,y=H*.45+st.y*H*.5*p*.4;
      g.strokeStyle=`rgba(255,255,255,${Math.min(1,up*.9+warp*.3)})`;g.lineWidth=Math.min(3,p*.6);g.beginPath();g.moveTo(x,y);const L=warp>0?Math.min(220,warp*warp*p*6):1;g.lineTo(x+(x-cx)/W*L,y+(y-H*.45)/H*L);g.stroke()}
    // the moon falls away below
    const groundY=H*.82+Math.pow(Math.max(0,T-1.5),2.2)*60;
    if(groundY<H+200){g.fillStyle='#3a3048';g.beginPath();g.ellipse(cx+sx,groundY+H*.9+sy,W*1.3,H,0,0,7);g.fill();g.fillStyle='#4d405c';g.beginPath();g.ellipse(cx+sx,groundY+H*.92+sy,W*1.25,H*.98,0,0,7);g.fill();
      g.strokeStyle='#8a83b8';g.lineWidth=4;for(const dx of [-55,55]){g.beginPath();g.moveTo(cx+dx+sx,groundY+sy);g.lineTo(cx+dx+sx,groundY-150+sy);g.stroke()}}
    // smoke
    if(T>.6&&T<4)for(let i=0;i<3;i++)smoke.push({x:cx+(Math.random()-.5)*30,y:groundY-10,vx:(Math.random()-.5)*4,vy:-Math.random()*1.2,r:10+Math.random()*12,a:.6});
    for(const q of smoke){q.x+=q.vx;q.y+=q.vy+Math.max(0,T-1.5)*2.4;q.r+=.9;q.a*=.975;g.fillStyle=`rgba(210,200,220,${q.a})`;g.beginPath();g.arc(q.x+sx,q.y+sy,q.r,0,7);g.fill()}
    while(smoke.length&&smoke[0].a<.02)smoke.shift();
    // the ship: holds, climbs, then shrinks into the jump
    const rise=T<1.4?0:Math.pow(T-1.4,2.4)*38,sc=T<4.3?1:Math.max(.02,1-(T-4.3)*.45),y=groundY-130-(T<4.3?rise-Math.pow(Math.max(0,T-1.5),2.2)*60:0);
    const yy=T<4.3?Math.max(H*.45,y):H*.45;ship(cx+sx,yy+sy,sc*(Math.min(W,H)/520+.4),T>.8?Math.min(1,(T-.8)):0);
    // titles
    g.textAlign='center';g.fillStyle=`rgba(255,255,255,${Math.min(1,Math.max(0,T-2)*.8)*Math.max(0,1-Math.max(0,T-5.5))})`;g.font='600 13px Inter,system-ui,sans-serif';g.fillText(`VOYAGE ${voyN()+1}`,cx,H*.12);g.font='700 26px Inter,system-ui,sans-serif';g.fillText(PATHS[k].n,cx,H*.12+32);
    if(T<1.5){g.fillStyle='rgba(255,255,255,.75)';g.font='600 14px Inter,system-ui,sans-serif';g.fillText(T<.5?'3':T<1?'2':'1',cx,H*.2)}
    // flash and hand over
    if(T>6.3){g.fillStyle=`rgba(255,255,255,${Math.min(1,(T-6.3)/.7)})`;g.fillRect(0,0,W,H)}
    if(T>7.1){done=true;doVoyage(k);setTimeout(()=>{cv.style.transition='opacity .9s';cv.style.opacity='0';setTimeout(()=>cv.remove(),950)},60);return}
    requestAnimationFrame(frame)};
  requestAnimationFrame(frame)}

// ---------- asteroids ----------
// Big ones pass overhead and are mined by Barge Docks; small ones (after a Voyage) land on the moon as ore.
// Iridium only turns up in asteroids once you're into the late game (Ascension 2+) or on a Voyage
function iridOn(){return late()||voyN()>0}
function astMix(kind){const m=Object.assign({},AST_KINDS[kind].mix);if(!iridOn())delete m.iridium;return m}
function astOn(){return isCamp()&&(voyN()>0||countOf('dock')>0||modOn('belt'))}
// An asteroid is in play while it has at least 0.5% of its ore unclaimed, so a listed one never shows 0%. Barges claim
// their hold when they set off; a mined-out rock stays in the sky only until the barges already sent there are done.
function astLive(a){return a.left>=Math.max(1,a.size*.005)}
function astLiveList(){return (S.ast||[]).filter(astLive)}
function astById(id){return (S.ast||[]).find(q=>q.id===id)||null}
const beltK=()=>modOn('belt')?10:1;
function astName(){const L='ABCDEFGHJKLMNPRSTVXZ';return L[Math.random()*20|0]+L[Math.random()*20|0]+'-'+(10+Math.random()*90|0)}
function newAst(){const ks=Object.keys(AST_KINDS).filter(k=>k!=='void'||late()||voyN()),kind=ks[Math.random()*ks.length|0],sz=(1+.25*helmLv('survey'))*(1+.3*dku('scan'))*(1+.5*helmLv('richrock'))*(30000+Math.random()*90000);
  return {id:(S.astId=(S.astId||0)+1),n:astName(),dir:Math.random()*4|0,lat:40+Math.random()*304|0,kind,d:1+Math.floor(Math.random()*5),left:Math.round(sz),size:Math.round(sz),exp:S.time+7200*(1+.5*helmLv('linger'))}}
function astTick(dt){if(!astOn())return;S.ast=S.ast||[];
  S.ast=S.ast.filter(a=>a.exp>S.time&&(astLive(a)||(a.bz||0)>=S.time-1));
  S.astT=(S.astT==null?60:S.astT)-dt*(runeOn('gravwell')?2:1)*(1+.25*helmLv('survey'))*(1+.25*dku('beacon'))*starP('ast');
  if(S.astT<=0){S.astT=360/beltK();if(astLiveList().length<(modOn('belt')?10:5)+dku('beacon')){const a=newAst();S.ast.push(a);if(countOf('dock'))showToast(`Asteroid ${a.n} (${AST_KINDS[a.kind].n}) is passing the moon`)}}
  if((voyN()>0||modOn('belt'))&&S.ms>=1){S.landT=(S.landT==null?240/beltK():S.landT)-dt*(1+.25*helmLv('landfall'))*starP('ast');if(S.landT<=0){S.landT=600/beltK();landfall()}}}
// a small asteroid lands somewhere open inside the frontier and leaves a rich patch of ore
function landBlob(L){for(let y=Math.floor(L.y-L.r-1);y<=L.y+L.r+1;y++)for(let x=Math.floor(L.x-L.r-1);x<=L.x+L.r+1;x++){if(x<1||y<1||x>=W-1||y>=H-1)continue;
  const d=Math.hypot(x+.5-L.x,y+.5-L.y);if(d<L.r){const i=y*W+x;if(ORE[i]&&ORE[i]!==L.k)continue;ORE[i]=L.k;OREV++;RES[i]=Math.round(L.v*(1.2-.4*d/L.r))}}}
function landfall(){const lim=mapLim(),R=Math.random;
  for(let t=0;t<300;t++){const a=R()*6.283,dd=14+R()*(lim-18),x=Math.round(CX+Math.cos(a)*dd)+.5,y=Math.round(CY+Math.sin(a)*dd)+.5,r=2.2+R()*1.6;
    let ok=true;for(let yy=Math.floor(y-r-1);yy<=y+r+1&&ok;yy++)for(let xx=Math.floor(x-r-1);xx<=x+r+1;xx++){const i=yy*W+xx;if(!inLim(xx,yy)||ORE[i]||RES0[i]>0||S.grid[i]){ok=false;break}}
    if(!ok)continue;const k=1+(R()*4|0),P=ORE_P[ORE_KEYS[k]],L={x,y,r,k,v:Math.round(P.hi*4)};
    S.landed.push(L);landBlob(L);for(let yy=Math.floor(y-r-1);yy<=y+r+1;yy++)for(let xx=Math.floor(x-r-1);xx<=x+r+1;xx++){const i=yy*W+xx;RES0[i]=RES[i];if(ORE0)ORE0[i]=ORE[i]}
    CHUNKS.clear();buildPatches();burst(x,y,'#ffb070',50);sfx('fanfare');S.flags.landed=1;
    showBanner('An asteroid has landed',`A rich patch of ${ITEMS[ORE_KEYS[k]].s} now lies ${Math.round(dd)} tiles from the Core, to the ${['east','south-east','south','south-west','west','north-west','north','north-east'][Math.round(a/0.785)%8]}.`);save();return}}


// ---------- space around the moon: asteroids and barges ----------
const AST_COL={metal:['#8e8aa0','#5d5970','#d8d4e8'],carbon:['#5a4c4a','#3a302f','#9a8a80'],glass:['#9fb8c8','#5f7888','#e0f4ff'],void:['#6a4c8a','#3a2850','#c99bff']};
function astDir(a){return a.dir!=null?a.dir:a.id%4}
function astLat(a){return a.lat!=null?a.lat:40+(a.id*97)%304}
// world position of an asteroid: past the moon's real edge on its side, farther out for more AU
function astPos(a){const off=10+7*a.d,la=astLat(a),d=astDir(a);
  return d===0?[la,-off]:d===1?[W+off,la]:d===2?[la,H+off]:[-off,la]}
function astRad(a){return 1.4+1.6*Math.sqrt(a.left/Math.max(1,a.size))*(a.size/80000)}
// where a barge is on its trip: out (first 40%), mining at the asteroid (middle 20%), home (last 40%)
function bargeAt(b,q,i){const ox=b.x+1.5,oy=b.y+1.5,a=q.a>0?(S.ast||[]).find(v=>v.id===q.a):null,od=Math.hypot(ox-192,oy-192)||1,[tx,ty]=a?astPos(a):q.a===-1?[ox+(ox-192)/od*160,oy+(oy-192)/od*160]:[ox+(ox-192)*.3,oy+(oy-192)*.3];
  const ang=Math.atan2(ty-oy,tx-ox),sm=k=>k*k*(3-2*k),[ph,k]=bargePh(q),ar=a?astRad(a):1.5,rr=ar+1.7,th0=ang+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*.45;
  // the barge flies to a spot just off the asteroid's near face, mines from there, and leaves from the same spot
  const mx=tx+Math.cos(th0)*rr,my=ty+Math.sin(th0)*rr;
  if(ph!==1){const out=ph===0,e=sm(out?k:1-k),a2=Math.atan2(my-oy,mx-ox);
    return {x:ox+(mx-ox)*e,y:oy+(my-oy)*e,ang:a2+(out?0:Math.PI),ph,a,full:!out}}
  const th=th0+Math.sin(k*Math.PI*2)*.5;
  return {x:tx+Math.cos(th)*rr,y:ty+Math.sin(th)*rr,ang:th+Math.PI,ph:1,a,tx,ty,rr,ar}}
// phase of a trip (0 out, 1 mining, 2 home) and how far through it; mining always takes the same time, travel depends on distance
function bargePh(q){const M=Math.min(q.M||q.T*.2,q.T),tr=(q.T-M)/2,el=q.T-q.t;
  return el<tr?[0,el/tr]:el<tr+M?[1,(el-tr)/M]:[2,Math.min(1,(el-tr-M)/Math.max(.01,tr))]}
function drawShuttle(g,z,sx,sy,ang,i,burn,full){g.save();g.translate(sx,sy);g.rotate(ang);
  if(burn){const fl=z*(.3+.15*Math.sin(S.time*30+i));g.fillStyle='rgba(255,180,90,.85)';g.beginPath();g.moveTo(-z*.3,-z*.1);g.lineTo(-z*.3-fl,0);g.lineTo(-z*.3,z*.1);g.fill()}
  g.fillStyle='#e8ecff';g.beginPath();g.moveTo(z*.45,0);g.lineTo(-z*.3,-z*.25);g.lineTo(-z*.3,z*.25);g.closePath();g.fill();
  g.fillStyle=full?'#f3c25a':'#7fd7ff';g.fillRect(-z*.06,-z*.06,z*.14,z*.12);g.restore()}
function drawSpace(g,z){if(!isCamp()||!(S.ast&&S.ast.length)&&!countOf('dock'))return;const T=S.time,gco=g.globalCompositeOperation;g.globalCompositeOperation='source-over';
  for(const a of S.ast||[]){const [wx,wy]=astPos(a),sx=w2sx(wx),sy=w2sy(wy),R=z*astRad(a);
    if(sx<-R*2||sy<-R*2||sx>VW+R*2||sy>VH+R*2)continue;const c=AST_COL[a.kind]||AST_COL.metal;
    const live=astLive(a);g.save();g.translate(sx,sy);g.rotate(T*.05+a.id);g.globalAlpha=Math.max(0,Math.min(1,(a.exp-T)/120))*(live?1:.45);g.beginPath();
    for(let k=0;k<9;k++){const an=k/9*6.283,rr=R*(.78+.22*Math.sin(a.id*3.1+k*1.9));g.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}g.closePath();g.fillStyle=c[0];g.fill();g.lineWidth=Math.max(1,z*.08);g.strokeStyle=c[1];g.stroke();
    g.fillStyle=c[1];for(let k=0;k<3;k++){const an=a.id+k*2.2;g.beginPath();g.arc(Math.cos(an)*R*.4,Math.sin(an)*R*.35,R*(.12+.06*k),0,7);g.fill()}
    if(astMix(a.kind).iridium){g.fillStyle='#e8ecff';for(let k=0;k<3;k++){const an=a.id*2+k*2.1;g.fillRect(Math.cos(an)*R*.55,Math.sin(an)*R*.5,R*.12,R*.12)}}
    g.restore();g.globalAlpha=1;
    // name, ore left and a bar that empties as it's mined
    if(z>=12&&live){const fs=Math.max(10,z*.32)|0,ly=sy+R+Math.max(12,z*.45),fr=Math.max(0,a.left/Math.max(1,a.size)),bw=Math.max(44,z*2.4),bh=Math.max(3,z*.12);
      g.font=`600 ${fs}px system-ui,sans-serif`;g.textAlign='center';g.fillStyle='rgba(232,236,255,.8)';g.fillText(a.n,sx,ly);
      g.font=`500 ${Math.max(9,fs*.85)|0}px system-ui,sans-serif`;g.fillStyle='rgba(232,236,255,.6)';g.fillText(`${fmtN(a.left)} ore left`,sx,ly+fs*1.15);
      const by=ly+fs*1.15+bh+3;g.fillStyle='rgba(255,255,255,.12)';g.fillRect(sx-bw/2,by,bw,bh);g.fillStyle=(AST_COL[a.kind]||AST_COL.metal)[2];g.fillRect(sx-bw/2,by,bw*Math.min(1,fr),bh)}}
  // barges: out to their asteroid, a spell mining it, then home again
  for(const b of S.bs.values()){if(b.t!=='dock'||b.bp)continue;
    (b.bar||[]).forEach((q,i)=>{if(!(q.t>0&&q.T))return;const p=bargeAt(b,q,i),sx=w2sx(p.x),sy=w2sy(p.y);
      if(sx<-z*60||sy<-z*60||sx>VW+z*60||sy>VH+z*60)return;
      if(p.ph===1){// mining: a pulsing cutting beam, and chips of ore drifting up into the hold
        const dm=b.dn|0,BC=['127,240,208','201,155,255','243,194,90','143,233,255'][dm],c=AST_COL[p.a?p.a.kind:'metal']||AST_COL.metal,tsx=w2sx(p.tx),tsy=w2sy(p.ty),dx=tsx-sx,dy=tsy-sy,L0=Math.hypot(dx,dy)||1,ux=dx/L0,uy=dy/L0,hit=L0-z*p.ar*.8;
        const ex=sx+ux*hit,ey=sy+uy*hit,pu=.55+.45*Math.sin(T*18+i*3);
        g.globalCompositeOperation='lighter';const bx=sx+ux*z*.4,by=sy+uy*z*.4,nx=-uy,ny=ux,gc=['#7ff0d0','#c99bff','#f3c25a','#8fe9ff'][dm];
        // loose: one thin beam · dense: a twin beam that braids · packed: a wide golden lance with rings running down it ·
        // crystal: a wider ice-blue lance with more, faster rings
        if(dm===0){g.strokeStyle=`rgba(${BC},${.35+.45*pu})`;g.lineWidth=Math.max(1.5,z*.1*pu);g.beginPath();g.moveTo(bx,by);g.lineTo(ex,ey);g.stroke()}
        else{g.strokeStyle=`rgba(${BC},${.18+.2*pu})`;g.lineWidth=z*(dm===3?.75:dm===2?.55:.3);g.beginPath();g.moveTo(bx,by);g.lineTo(ex,ey);g.stroke();
          g.lineWidth=Math.max(1.5,z*.08);for(const sg of [1,-1]){g.strokeStyle=`rgba(${BC},.85)`;g.beginPath();for(let s0=0;s0<=12;s0++){const t0=s0/12,w0=Math.sin(t0*Math.PI*3+T*14*sg)*z*.16*sg;g.lineTo(bx+(ex-bx)*t0+nx*w0,by+(ey-by)*t0+ny*w0)}g.stroke()}
          if(dm>=2){const nr=dm===3?5:3;for(let r0=0;r0<nr;r0++){const t0=(T*(dm===3?2.4:1.6)+r0/nr)%1,cx0=bx+(ex-bx)*t0,cy0=by+(ey-by)*t0;g.strokeStyle=dm===3?`rgba(210,250,255,${.85*(1-t0)})`:`rgba(255,236,170,${.8*(1-t0)})`;g.lineWidth=Math.max(1,z*.06);g.beginPath();g.ellipse(cx0,cy0,z*.12,z*.38,Math.atan2(uy,ux),0,7);g.stroke()}}}
        const R0=z*(.5+.25*dm)*(1+.4*pu);g.drawImage(glowSpr(gc),ex-R0,ey-R0,R0*2,R0*2);
        for(let k=0;k<8+4*dm;k++){const ph=(T*.9+k/(8+4*dm)+i*.37)%1,wob=Math.sin(k*2.3+T*3)*z*.25,px=ex+(sx-ex)*ph-uy*wob,py=ey+(sy-ey)*ph+ux*wob,r=Math.max(1.6,z*.12*(1-ph*.5));
          g.globalAlpha=Math.min(1,(1-ph)*2.2);g.fillStyle=k%3===0?c[2]:c[0];g.beginPath();g.arc(px,py,r,0,7);g.fill()}
        g.globalAlpha=1;g.globalCompositeOperation='source-over'}
      drawShuttle(g,z,sx,sy,p.ang,i,p.ph!==1,p.full)})}
  g.globalCompositeOperation=gco}

// ---------- Barge Dock ----------
// Barge Docks hang off the moon's real edge: part of the dock on the ground, part over open space
function dockSpot(x,y){const w=B.dock.w;let inW=0;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const xx=x+i,yy=y+j;if(xx>=0&&yy>=0&&xx<W&&yy<H)inW++}
  return !inW?'blocked':inW===w*w?'edge':null}
// the side that faces back onto the moon, where its ports go
function dockIn(x,y){const w=B.dock.w;return x<0?1:x+w>W?3:y<0?2:y+w>H?0:null}
// a dock under a tap: its tiles over space aren't on the grid, and a near miss still counts
function dockNear(x,y){for(const b of S.bs.values())if(b.t==='dock'&&x>=b.x-1&&y>=b.y-1&&x<=b.x+b.w&&y<=b.y+b.w)return b;return null}
// tapping an asteroid out in space shows what's in it and lets you send every dock there
function astAt(x,y){for(const a of astLiveList()){const [ax,ay]=astPos(a);if(Math.hypot(x+.5-ax,y+.5-ay)<=astRad(a)+1.2)return a}return null}
function showAst(a){const mx=astMix(a.kind),tot=Object.values(mx).reduce((p,q)=>p+q,0),ds=[...S.bs.values()].filter(b=>b.t==='dock'&&!b.bp),on=ds.filter(b=>b.tg===a.id).length;
  openModal(`<div class="card-head"><h3>${a.n}</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>
  <p class="desc">${AST_KINDS[a.kind].n} asteroid, off the ${['north','east','south','west'][astDir(a)]} edge, ${a.d} AU out. Drifts away in ${fmtDur(a.exp-S.time)}.</p>
  <div class="ms cur"><div class="ms-top"><h4>${fmtN(a.left)} ore left</h4><span class="st">${Math.round(a.left/Math.max(1,a.size)*100)}% of ${fmtN(a.size)}</span></div>
  <div class="ms-req">${Object.keys(mx).map(k=>`<span class="req"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${ITEMS[k].n} ~${fmtN(a.left*mx[k]/tot)}</span>`).join('')}</div></div>
  <p class="desc">Mining takes ${mineT(a)} s a trip.${!ds.length?' Build a Barge Dock on the moon’s edge to mine it.':ds.length===1?(on?' Your dock is sending barges here.':' Your dock is working another asteroid.'):` ${on} of your ${ds.length} docks ${on===1?'is':'are'} sending barges here.`}</p>
  ${ds.length&&on<ds.length?`<button class="btn" data-astall="${a.id}">Send every dock here</button>`:''}`)}
function dockOver(b){return b.x<0||b.y<0||b.x+b.w>W||b.y+b.w>H}
// past the frontier its conveyors couldn't reach anything, so the haul is lifted straight to the Core
function dockDirect(b){const o=edgeTile(b,b.d,1);return !inLim(o[0],o[1])}
// extra state some buildings keep across saves (kept separate so older saves still load)
const XS={
  dock:{save:b=>({deep:b.deep?1:0,tg:b.tg||0,dn:b.dn|0,bar:(b.bar||[]).map(g=>g.t>0?Object.assign({t:Math.ceil(g.t),T:Math.round(g.T||0),a:g.a||0,M:g.M||0,d:g.d||0,w:g.w||0,v:g.v||0},g.k?{n:g.n||0,k:g.k}:{}):{t:0}),fuel:Math.round(b.fuel||0),ob:Object.fromEntries(Object.entries(b.ob||{}).filter(([k,v])=>v>=1).map(([k,v])=>[k,Math.floor(v)]))}),
    load:(b,v)=>{b.deep=!!v.deep;b.tg=+v.tg||0;b.dn=Math.max(minDn(),Math.min(3,v.dn|0));if(Array.isArray(v.bar))b.bar=v.bar.map(g=>g&&g.t>0?{t:+g.t,T:+g.T||+g.t,a:+g.a||0,M:+g.M||0,d:+g.d||0,w:DW.includes(+g.w)?+g.w:0,v:+g.v===2?2:0,k:g.k&&AST_KINDS[g.k]?g.k:null,n:g.k&&AST_KINDS[g.k]?Math.max(0,+g.n||0):null}:{t:0});b.fuel=Math.max(0,Math.min(200,+v.fuel||0));b.ob={};for(const k in v.ob||{})if(ITEMS[k])b.ob[k]=+v.ob[k]||0}},
  artillery:{save:b=>({n:b.n||0}),load:(b,v)=>{b.n=Math.max(0,Math.min(100,+v.n||0))}},
  remains:{save:b=>({sd:Math.round(b.sd||0)}),load:(b,v)=>{b.sd=+v.sd||0}}
};
function dku(k){return (S.dku&&S.dku[k])||0}
function bargeN(){return 1+helmLv('barges')+dku('bar')}
// Compressed holds cost what compression costs anywhere: 5 or 20 ore per item from the asteroid, and 2× or 4× the fuel
function bargeFuel(b){return 10*DW[b.dn|0]}
// Fuel tank: 200 carbon, doubled for each step of hold compression, so a Crystal dock still fits four long-range runs
function dockTank(b){return 200*DW[b.dn|0]}
function bargeCap(){return Math.round(300*(1+.5*helmLv('holds'))*(1+.25*dku('hold')))}
// round trip: a short hop for a dock on the asteroid's side of the moon, a long haul for one across it
function astDist(a,b){if(!b)return 60+50*a.d;const [tx,ty]=astPos(a);return Math.hypot(tx-b.x-1.5,ty-b.y-1.5)}
const AST_MINE={metal:10,carbon:6,glass:8,void:14};
function mineT(a){return AST_MINE[a.kind]||10}
function bargeK(){return (famN('motion')>=3?1.3:1)*(runeOn('tidal')?(PW.day>.5?.5:2):1)}
function bargeSpd(avg){return (1+.2*helmLv('thrust'))*(1+.15*dku('eng'))*(avg?(famN('motion')>=3?1.3:1)*(runeOn('tidal')?1.25:1):bargeK())}
function flyT(a,b){return (8+.45*astDist(a,b))/bargeSpd()}
function tripT(a,b){return flyT(a,b)+mineT(a)}
function dockAst(b){const as=astLiveList();let a=as.find(q=>q.id===b.tg);if(!a&&as.length){a=as.sort((p,q)=>astDist(p,b)-astDist(q,b))[0];b.tg=a.id}return a||null}
function dockHeld(b){let n=0;for(const k in b.ob)n+=b.ob[k];return n}
function dockTick(b,dt,sat){b.bar=b.bar||[];while(b.bar.length<bargeN())b.bar.push({t:0});
  for(const g of b.bar){
    // out on a trip: long-range runs feel speed changes (like Tidal Pull at night) as they happen
    if(g.t>0){g.t-=dt*sat*(g.v===2?bargeSpd():1);if(g.a>0){const a=astById(g.a);if(a)a.bz=S.time}if(g.t<=0){g.t=0;bargeHome(b,g)}continue}
    const w=DW[b.dn|0],room=dockHeld(b)<bargeCap()*w*2;
    if(b.deep){const fu=bargeFuel(b)*DEEP_FUEL;if(b.fuel>=fu&&room){b.fuel-=fu;g.t=g.T=deepB(b);g.v=2;g.w=w;g.M=0;g.a=-1;g.d=0;g.n=null;g.k=null}}
    else{const a=dockAst(b),fu=bargeFuel(b),per=TIN[b.dn|0];if(!a||b.fuel<fu||!room)continue;
      // the barge claims its hold now, so the asteroid's ore drops as barges set off and two never chase the same last scraps
      const n=Math.min(bargeCap(),Math.floor(a.left/per));if(n<1)continue;
      b.fuel-=fu;a.left-=n*per;a.bz=S.time;g.n=n;g.k=a.kind;g.w=w;g.v=0;g.t=g.T=tripT(a,b);g.M=mineT(a);g.a=a.id;g.d=a.d;
      if(!astLive(a))showToast(`Asteroid ${a.n} is mined out`)}}
  // beyond the frontier: lifted straight to the Core, a few items a tick
  if(dockDirect(b)){const w=DW[b.dn|0];let n=0;for(const base in b.ob){const key=w===1?base:formOf(base,b.dn|0),it=key||base,u=key?w:1;
      while(b.ob[base]>=u&&n<12){b.ob[base]-=u;deliver(it,true);stat('p',base);n++}}return}
  // three slots on the bright edge; dense or packed if the dock is set to it
  for(let k=0;k<3;k++){const ks=Object.keys(b.ob).filter(q=>b.ob[q]>=1);if(!ks.length)break;const base=ks[(b.rr++)%ks.length],w=DW[b.dn|0],key=w===1?base:formOf(base,b.dn|0);
    const it=key||base,u=key?w:1;if(b.ob[base]<u)continue;if(pushPorts(b,it,[[b.d,0],[b.d,1],[b.d,2]])){b.ob[base]-=u;stat('p',base)}}}
// Long-range runs: barges fly off past the asteroids for about ten minutes and come home with a big mixed hold.
// No asteroid needed and no limit, but slower than mining a nearby asteroid. Compressed holds take longer.
// The trip is measured in base seconds (deepB) and counts down at the barges' speed as it is at each moment.
const DEEP_T=600,DEEP_HOLD=10,DEEP_FUEL=5;
function deepB(b){return DEEP_T*TT[b.dn|0]}
function deepT(b){return deepB(b)/bargeSpd(true)}
function deepHaul(b,g){const ks=Object.keys(AST_KINDS).filter(k=>k!=='void'||late()||voyN()),kind=ks[Math.random()*ks.length|0],m=astMix(kind),tot=Object.values(m).reduce((p,q)=>p+q,0),w=g.w||DW[b.dn|0],load=bargeCap()*DEEP_HOLD*w;
  for(const k in m)b.ob[k]=(b.ob[k]||0)+load*m[k]/tot;S.flags.barge=1;g.a=0}
// a barge back at its dock: its hold goes into the dock to unload
function bargeHome(b,g){
  if(g.a===-1){deepHaul(b,g);return}
  let k=g.k,load=0;
  if(k&&g.n!=null)load=g.n*(g.w||1);
  else{const a=astById(g.a);if(a){k=a.kind;const dm=b.dn|0,per=TIN[dm],n=Math.min(bargeCap(),Math.floor(a.left/per));a.left-=n*per;load=n*DW[dm]}}// a trip saved before holds were claimed at launch
  if(load>0&&k&&AST_KINDS[k]){const m=astMix(k),tot=Object.values(m).reduce((p,q)=>p+q,0);for(const it in m)b.ob[it]=(b.ob[it]||0)+load*m[it]/tot;S.flags.barge=1}
  g.a=0;g.n=null;g.k=null}
// time until a barge is home, in real seconds at the current speed
function bargeLeft(g){return g.v===2?g.t/bargeSpd():g.t}
function dockStatus(b){const fl=(b.bar||[]).filter(g=>g.t>0).length;
  if(b.deep){const nx=Math.min(...(b.bar||[]).filter(g=>g.t>0).map(bargeLeft));return b.fuel<bargeFuel(b)*DEEP_FUEL&&!fl?['warn','Needs carbon for long-range runs']:[fl?'ok':'idle',`${fl} of ${bargeN()} barge${bargeN()>1?'s':''} on long-range runs${fl?' · next home in '+fmtDur(nx):''}`]}
  const a=dockAst(b);
  if(!a)return['warn','No asteroid in range · one passes every few minutes'];if(b.fuel<bargeFuel(b)&&!fl)return['warn','Needs carbon for fuel'];
  return[fl?'ok':'idle',`${fl} of ${bargeN()} barge${bargeN()>1?'s':''} out · ${a.n}`]}
function dockRow(b){const a=dockAst(b),held=Object.keys(b.ob||{}).filter(k=>b.ob[k]>=1);
  return `<div class="flow"><span class="lbl">Fuel ${fmtN(b.fuel|0)}/${fmtN(dockTank(b))} carbon (${b.deep?bargeFuel(b)*DEEP_FUEL+' a long-range run':bargeFuel(b)+' a trip'}) · ${fmtN(bargeCap())} ${['ore','dense items','packed items','crystal items'][b.dn|0]} per hold</span></div>${dockDirect(b)?'<p class="desc">This dock stands beyond the frontier, where conveyors can’t reach, so its hauls are lifted straight to the Core.</p>':''}${(b.bar||[]).map((g,i)=>`<div class="flow"><span class="lbl">Barge ${i+1}: ${g.t>0&&g.T?(g.a===-1?'long-range run':['flying out','mining','heading home'][bargePh(g)[0]])+' · back in '+fmtDur(bargeLeft(g)):'docked'}</span></div>`).join('')}${held.length?`<div class="flow"><span class="lbl">Unloading</span>${held.map(k=>chip(k,fmtN(Math.floor(b.ob[k])))).join('')}</div>`:''}${a?`<p class="desc">Target: <strong>${a.n}</strong>, ${AST_KINDS[a.kind].n.toLowerCase()}, ${Math.round(a.left/a.size*100)}% left, drifts away in ${fmtDur(a.exp-S.time)}.</p>`:''}`}
// Iridium refits: spend Iridium from storage to improve every dock on this moon (they don't carry to the next one)
function dockRefits(){const ir=Math.floor(S.inv.iridium||0);
  return `<div class="sec-label">Iridium refits · every dock on this moon</div><p class="desc">You have ${fmtN(ir)} Iridium in storage. Refits stay with this moon.</p><div class="ms-list">${Object.keys(DOCK_UP).map(k=>{const u=DOCK_UP[k],L=dku(k),mx=L>=u.max,c=mx?0:u.cost(L);
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n} · ${L}/${u.max}</h4>${mx?'<span class="st">Maxed</span>':''}</div><div class="ms-unl">${u.d}</div>${mx?'':`<div class="actions"><button class="btn${ir>=c?' primary':''}" data-dku="${k}">Refit · ${fmtN(c)} Iridium</button></div>`}</div>`}).join('')}</div>`}
function dockCtrl(b){const as=astLiveList(),m=b.dn|0;
  return `<div class="sec-label">Asteroids in range · ${as.length}</div>${as.length?`<div class="ms-list">${as.map(a=>{const mx=AST_KINDS[a.kind].mix;return `<div class="ms${a.id===b.tg?' cur':''}"><div class="ms-top"><h4>${a.n} · ${AST_KINDS[a.kind].n}</h4><span class="st">${['N','E','S','W'][astDir(a)]} · ${a.d} AU · ${fmtN(a.left)} · ${Math.round(flyT(a,b))} s flying + ${mineT(a)} s mining</span></div><div class="ms-req">${Object.keys(mx).map(k=>`<span class="req"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${Math.round(mx[k]/Object.values(mx).reduce((p,q)=>p+q,0)*100)}%</span>`).join('')}</div>${a.id===b.tg?'':`<button class="btn" data-ast="${a.id}">Send barges here</button>`}</div>`}).join('')}</div>`:'<p class="desc">None right now. One passes every few minutes and stays for up to two hours.</p>'}
  <div class="sec-label">Long-range runs</div><p class="desc">Send this dock’s barges far past the asteroids instead: about ${Math.round(deepT(b)/60)} minutes of play a trip, ${DEEP_FUEL}× the fuel, and they come home with ${DEEP_HOLD}× a normal hold of mixed ore. No asteroid needed and it never runs out, but it’s slower than mining a nearby rock.</p><div class="actions"><button class="btn${b.deep?'':' primary'}" data-deep="${b.deep?0:1}">${b.deep?'Back to asteroids':'Start long-range runs'}</button></div>
  ${dockRefits()}
  ${ssLv('dense')||minDn()?`<div class="sec-label">Hold</div><div class="seg">${dnOpts().map(v=>`<button data-dn="${v}" class="${m===v?'on':''}">${['Loose','Dense ×2','Packed ×4','Crystal ×8'][v]}</button>`).join('')}</div><p class="desc">Dense, Packed and Crystal holds carry 2×, 4× or 8× as much, out as compressed items, at the usual compression cost: each item takes ${TIN[1]}, ${TIN[2]} or ${TIN[3]} ore from the asteroid, and each trip burns 2×, 4× or 8× the carbon. The fuel tank grows to match: ${fmtN(dockTank({dn:1}))}, ${fmtN(dockTank({dn:2}))} or ${fmtN(dockTank({dn:3}))} carbon. Trips to an asteroid take the same time; long-range runs take longer.${dnNote()}</p>`:''}`}

// ================= galaxy map =================
// Moons in rings around home. You travel to any unvisited moon next to one you've been to; you can see traits
// out to galSight() links from where you've been. Finishing a band of a quadrant earns that quadrant's perk.
let GALC=null,GALP=null;
function galState(){if(!S.gal||typeof S.gal.seed!=='number'||!Array.isArray(S.gal.vis)){S.gal={seed:(Math.random()*1e9)|0,vis:[0],at:0};save()}return S.gal}
function galNodes(){const g=galState();if(!GALC||GALC.seed!==g.seed)GALC={seed:g.seed,n:genGalaxy(g.seed)};return GALC.n}
function galSight(){return 1+arrayLv()}
function arrayLv(){return Math.min(3,(S&&S.arrLv)||0)}
function placeWrecks(){const n=8+((S.moon&&S.moon.r)||1),R=Math.random;let got=0;
  for(let t=0;t<600&&got<n;t++){const a=R()*6.283,d=9+R()*26,x=Math.round(CX+Math.cos(a)*d),y=Math.round(CY+Math.sin(a)*d);
    let ok=true;for(let j=0;j<2&&ok;j++)for(let i=0;i<2;i++){const k=(y+j)*W+x+i;if(ORE[k]||S.grid[k]||!inLim(x+i,y+j)||(SEEDT&&SEEDT[k])){ok=false;break}}
    if(ok&&typeof place('wreck',x,y,R()*4|0,true)==='object')got++}
  save()}
function galDist(){const N=galNodes(),g=galState(),d=new Map(),q=[];for(const v of g.vis){d.set(v,0);q.push(v)}
  while(q.length){const c=q.shift(),k=d.get(c);if(k>=galSight())continue;for(const j of N[c].adj)if(!d.has(j)){d.set(j,k+1);q.push(j)}}return d}
// you can travel to any moon next to one you've visited; with all three Deep Array dishes, to any up to two links out
function galReach(){const N=galNodes(),v=new Set(galState().vis),o=new Set(),depth=arrayLv()>=3?2:1;let front=[...v];for(let k=0;k<depth;k++){const nx=[];for(const id of front)for(const j of N[id].adj)if(!v.has(j)&&!o.has(j)){o.add(j);nx.push(j)}front=nx}return [...o].sort((a,b)=>N[a].r-N[b].r||N[a].a-N[b].a)}
// % from each finished band in a quadrant
function galQuad(q){const N=galNodes(),v=new Set(galState().vis);let p=0;BANDS.forEach((B0,bi)=>{const ms=N.filter(n=>n.q===q&&bandOf(n.r)===bi);if(ms.length&&ms.every(n=>v.has(n.id)))p+=B0.p});return p}
function galCalc(){GALP={};if(!S.gal)return;QUADS.forEach((Q,q)=>{GALP[Q.perk]=(GALP[Q.perk]||0)+galQuad(q)/100})}
function galPerk(k){if(!S||!isCamp()||!S.gal)return 0;if(!GALP)galCalc();return GALP[k]||0}
function biasText(b){const o=BIAS[b];return o?`${ITEMS[o].n}-rich: ${ITEMS[o].s||ITEMS[o].n} patches hold twice as much ore.`:''}
function moonTraits(n){const t=n.mods.map(k=>`<b>${MODS[k].n}.</b> ${MODS[k].d}`);if(n.bias)t.push(`<b>${biasText(n.bias)}</b>`);if(n.sp)t.push(`<b>${SPECIALS[n.sp].n}.</b> ${SPECIALS[n.sp].d}`);if(!t.length)t.push('A plain moon: no modifiers.');return t}
function moonWhere(n){return n.r?`Ring ${n.r} · ${QUADS[n.q].n} · ${BANDS[bandOf(n.r)].n}`:'Home'}
function galSvg(selId){
  const N=galNodes(),g=galState(),D=galDist(),vis=new Set(g.vis),reach=new Set(galReach()),R=19,P=n=>[Math.cos(n.a)*n.r*R,Math.sin(n.a)*n.r*R];
  let h=`<svg viewBox="-108 -108 216 216" style="width:100%;max-width:420px;aspect-ratio:1/1;height:auto;flex:none;display:block;margin:4px auto 8px;touch-action:manipulation">`;
  QUADS.forEach((Q,q)=>{const a0=q*Math.PI/2,a1=a0+Math.PI/2,r=R*GAL_RINGS+8,x0=Math.cos(a0)*r,y0=Math.sin(a0)*r,x1=Math.cos(a1)*r,y1=Math.sin(a1)*r,am=a0+Math.PI/4;
    h+=`<path d="M0 0L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${Q.col}" fill-opacity=".07"/>`;
    h+=`<text x="${(Math.cos(am)*101).toFixed(1)}" y="${(Math.sin(am)*101+2).toFixed(1)}" text-anchor="middle" font-size="6.5" fill="${Q.col}" fill-opacity=".85" style="font-family:var(--f-mono)">${Q.n}${galQuad(q)?' +'+galQuad(q)+'%':''}</text>`});
  for(let r=1;r<=GAL_RINGS;r++)h+=`<circle r="${r*R}" fill="none" stroke="#fff" stroke-opacity=".06"/>`;
  for(const n of N)for(const j of n.adj)if(j>n.id&&(D.has(n.id)||D.has(j))){const [x0,y0]=P(n),[x1,y1]=P(N[j]),both=vis.has(n.id)&&vis.has(j);
    h+=`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${both?'#d8b4ff':'#fff'}" stroke-opacity="${both?.55:.14}" stroke-width="${both?1.2:.7}"/>`}
  const spc={derelict:'#e0b866',bazaar:'#72e3b2',anomaly:'#ff7ad9',storm:'#7fd7ff'};
  for(const n of N){const [x,y]=P(n),known=D.has(n.id),v=vis.has(n.id),rc=reach.has(n.id);
    let el='';
    if(n.id===0)el=`<circle cx="${x}" cy="${y}" r="5" fill="#f3c25a"/>`;
    else if(!known)el=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#fff" fill-opacity=".25"/>`;
    else{const c=n.sp?spc[n.sp]:v?'#d8b4ff':'#8a83b8';el=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${n.sp?4:3.2}" fill="${v?c:'#1c1830'}" stroke="${c}" stroke-width="1.2"/>`;
      if(rc)el+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="none" stroke="#f3c25a" stroke-width="1"><animate attributeName="stroke-opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/></circle>`}
    if(n.id===g.at&&n.id!==0)el+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="#fff"/>`;
    if(n.id===selId)el+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8.5" fill="none" stroke="#fff" stroke-width="1.2"/>`;
    h+=`<g data-gnode="${n.id}" style="cursor:pointer">${el}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="transparent"/></g>`}
  return h+'</svg>';
}
function moonCard(n,btn){const m=moonSeedMul(n);return `<div class="ms cur"><div class="ms-top"><h4>${n.n}</h4><span class="st">Starseeds ×${m}</span></div><div class="ms-unl" style="font-size:12px;opacity:.75">${moonWhere(n)}</div><div class="ms-unl">${moonTraits(n).join('<br>')}</div>${btn||''}</div>`}
function showGalaxy(selId){
  const N=galNodes(),g=galState(),D=galDist(),reach=galReach(),vis=new Set(g.vis),asc=canAscend();
  if(selId==null)selId=g.at;const n=N[selId];
  let det;
  if(!n)det='';
  else if(!D.has(n.id))det=`<div class="ms"><div class="ms-top"><h4>Unknown moon</h4><span class="st">Ring ${n.r}</span></div><div class="ms-unl">Too far away to make out. Travel closer${arrayLv()<3?', or launch Deep Array dishes from a Spaceport,':''} to see more of the map.</div></div>`;
  else{const go=reach.includes(n.id),here=n.id===g.at;
    det=moonCard(n,go?(asc?`<button class="btn primary" data-gogo="${n.id}">Ascend to ${n.n}</button>`:'<div class="ms-unl"><i>In reach. You can travel here when you’re ready to Ascend.</i></div>'):`<div class="ms-unl"><i>${here?'You are here.':vis.has(n.id)?'Visited.':'Not in reach yet: travel to a moon next to it first.'}</i></div>`)}
  const perks=QUADS.map((Q,q)=>galQuad(q)?`${Q.n}: +${galQuad(q)}% ${Q.d}`:'').filter(Boolean);
  openModal(`<span class="eyebrow">${asc?'Ascension '+(ascN()+1):'Galaxy map'}</span><h1>${asc?'Choose your next moon':'The galaxy'}</h1>
  <p style="font-size:14px">${asc?`You get <strong>${fmtN(ascSeeds())} Starseeds</strong> now. `:''}Travel to any moon next to one you’ve visited (gold rings). Moons farther out pay more Starseeds. Visit every moon of a band (Near, Mid, Far) in a quadrant for a permanent perk.</p>
  ${galSvg(selId)}<p style="font-size:12px;text-align:center;margin-top:-4px">${Object.keys(SPECIALS).map(k=>`<span style="color:${({derelict:'#e0b866',bazaar:'#72e3b2',anomaly:'#ff7ad9',storm:'#7fd7ff'})[k]}">●</span> ${SPECIALS[k].n}`).join(' &nbsp; ')}</p>${det}
  ${perks.length?`<p style="font-size:13px">Perks: ${perks.join(' · ')}</p>`:''}
  <div class="sec-label">In reach · ${reach.length}</div><div class="ms-list">${reach.length?reach.map(id=>moonCard(N[id],asc?`<button class="btn${id===selId?' primary':''}" data-gogo="${id}">Go</button>`:'')).join(''):`<div class="ms cur"><div class="ms-top"><h4>Every moon charted</h4></div><div class="ms-unl">You’ve been everywhere. Pick a moon of your own instead.</div>${asc?'<button class="btn primary" data-moonpick>Choose a moon</button>':''}</div>`}</div>
  <div class="actions"><button class="btn" data-ascopen>Back</button></div>`);
}

// ================= main menu, daily moon, challenges =================
const DAILY_LEN=3600;
// Daily score: each item delivered to the Core is worth roughly the raw ore that went into it
const VAL=(()=>{const v={ferrite:1,cuprite:1,silica:1,carbon:1,aether:50,ember:5,nova:100,heavy:30,magma:40,he3:60,iridium:40};for(const o in SMELT)v[SMELT[o]]=2;
  const calc=k=>{if(v[k]!=null)return v[k];const r=RECIPES[k];if(!r)return v[k]=1;v[k]=1;let s=0;for(const i in r.in)s+=calc(i)*r.in[i];return v[k]=Math.round((s/r.out+1)*10)/10};
  for(const k in RECIPES)calc(k);return v})();
// Daily scoring. Delivered items score their ore value, more for deeper recipes; launches score double;
// upgrades, research and tiers score what they cost.
const DEPTH=(()=>{const d={};for(const o in SMELT)d[SMELT[o]]=1;const f=k=>{if(d[k]!=null)return d[k];const r=RECIPES[k];if(!r)return d[k]=0;d[k]=0;let m=0;for(const i in r.in)m=Math.max(m,f(i));return d[k]=m+1};for(const k in RECIPES)f(k);return d})();
function dVal(t){return (VAL[t]||1)*(1+.1*(DEPTH[t]||0))}
function dOn(){return S.mode==='daily'&&S.time<DAILY_LEN&&!S.dEnd}
function dAdd(n,k){if(!dOn()||!(n>0))return;S.dscore=(S.dscore||0)+n;S.dsrc=S.dsrc||{};S.dsrc[k]=(S.dsrc[k]||0)+n}
function costVal(c){let v=0;for(const k in c||{})v+=(VAL[k]||1)*c[k];return v}
function whenIdle(fn){const go=()=>{if(!elModal.hidden){setTimeout(go,800);return}fn()};setTimeout(go,600)}
function fmtClock(s){s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
function hashStr(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function dailyToday(){const n=new Date(),date=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`,seed=hashStr('halo-daily-'+date),ks=Object.keys(MODS).filter(k=>!MODS[k].rare);return{date,seed:seed%1e9,mod:ks[seed%ks.length]}}
function runData(o){return{v:1,wv:3,dd2:1,seed:o.seed!=null?o.seed:(Math.random()*1e9|0),inv:Object.assign(o.ms===0?{iron:160,copper:80}:{iron:400,copper:200},o.inv||{}),ms:o.ms!=null?o.ms:TUT,unl:o.unl?['belt','junction','drill','smelter',...o.unl]:undefined,prog:{},petals:0,gt:0,gavg:0,up:{belt:0,vein:0,night:0,haul:0},time:0,flags:{del:0,ascHint:1},seen:{},bs:[],fromCode:1,mode:o.mode,mod:o.mod||null,ch:o.ch||null,daily:o.daily||null}}
function dailyData(){const T=dailyToday();return runData({mode:'daily',daily:T.date,seed:T.seed,mod:T.mod})}
function chData(id){const c=CHALLENGES[id];return runData({mode:'challenge',ch:id,ms:0,inv:c.inv,unl:c.unl})}
function readSlot(k){try{const s=localStorage.getItem(k);return s?JSON.parse(s):null}catch(_){return null}}
function useSlot(k){if(S)save();CUR=k;META.last=k;if(SLOT_KEYS.includes(k))META.lastCamp=k;saveMeta()}
function startRun(k,d){useSlot(k);start(d);cam.x=CX;cam.y=CY;save();closeModal()}
function playSlot(k){useSlot(k);const d=readSlot(k);start(d,!d);if(!d)save();closeModal();if(!d)showToast('New game started')}
function playSlotPick(){if(S&&S.relicPick)whenIdle(()=>{if(S.relicPick)showRelicPick()})}
function slotLabel(k){if(k===DAILY_KEY)return 'Daily moon';if(k===CH_KEY){const d=readSlot(k);return 'Challenge'+(d&&d.ch&&CHALLENGES[d.ch]?': '+CHALLENGES[d.ch].n:'')}return 'Slot '+(SLOT_KEYS.indexOf(k)+1)}
function slotSummary(d){if(!d)return 'Empty';const ms=d.ms||0;
  return `${ms<TUT?`Tutorial ${ms+1}/${TUT}`:ms<MS.length?MS[ms].n:'Grid tier '+((d.gt||0)+1)}${d.asc&&d.asc.n?' · Ascension '+d.asc.n:''}${d.mod&&MODS[d.mod]?' · '+MODS[d.mod].n:''} · ${fmtAway(d.time||0)} played`}
let titleArm={};
function showTitle(){
  const T=dailyToday(),dd=readSlot(DAILY_KEY),dToday=dd&&dd.daily===T.date,best=META.daily[T.date]||0,cd=readSlot(CH_KEY);
  const row=(title,st,desc,btns)=>`<div class="ms cur"><div class="ms-top"><h4>${title}</h4><span class="st">${st}</span></div><div class="ms-unl">${desc}</div>${btns?`<div class="actions">${btns}</div>`:''}</div>`;
  let h=`<span class="eyebrow">A moon, a star, a factory</span><h1>Halo Foundry</h1>
  ${saveLine()}<div class="actions"><button class="btn primary" data-mm="cont">Continue · ${slotLabel(CUR)}</button></div>
  <div class="sec-label">Main game</div><div class="ms-list">${SLOT_KEYS.map((k,i)=>{const d=readSlot(k);return row(`Slot ${i+1}${k===CUR?' · current':''}`,'',slotSummary(d),(d?`<button class="btn${k===CUR?'':' primary'}" data-slot="${i}">Play</button>`:'')+`<button class="btn${d?' danger':' primary'}" data-slotnew="${i}">${d?'New game':'Start'}</button>`)}).join('')}</div>
  ${evOn()&&testerOK()?`<div class="sec-label">🎃 Event · ${EV.n} · testers</div><div class="ms-list">${row('Defend the candy box',`Best wave ${META.dfBest||0} · ${META.candy||0} Candy`,'A floating island in a thunderstorm. Mine candy geysers, bridge out across the sky, and hold off skeletons, bats, ghosts and worse with sun towers. Your Commander levels make your commander stronger here.',`<button class="btn primary" data-mm="defense">Play</button>`)}</div>`:''}
  <div class="sec-label">Daily moon · ${T.date}</div><div class="ms-list">${row(MODS[T.mod].n,best?'Best '+fmtN(Math.floor(best)):'No score yet',`Everyone gets the same moon today. Start at the main game and score as much as you can in ${DAILY_LEN/60} minutes of play. Everything delivered to the Core scores its ore value, with a bonus for parts deep in the recipe tree; petals and Lattice cores launched score double; and every upgrade, research and tier you buy scores what it cost. ${MODS[T.mod].d}${dToday?` In progress: ${fmtN(Math.floor(dd.dscore||0))} points, ${fmtClock(Math.max(0,DAILY_LEN-(dd.time||0)))} left.`:''}`,`<button class="btn primary" data-daily>${dToday?'Continue':'Play today’s moon'}</button>${LB_URL?`<button class="btn" data-lb="${T.date}">Leaderboard</button>`:''}`)}</div>
  <div class="sec-label">Challenges</div><p style="font-size:14px">Start from the tutorial with no bonuses and reach the goal under one rule. The first win in each earns that challenge’s own Legendary Relic, which works in every main game.</p><div class="ms-list">${Object.keys(CHALLENGES).map(id=>{const c=CHALLENGES[id],m=META.ch[id],cur=cd&&cd.ch===id;
    const sig=Object.keys(RELICS).find(k=>RELICS[k].sig===id);
    return row(c.n,m&&m.done?`Won${m.best?' · best '+fmtClock(m.best):''}`:cur?'In progress':'',c.d+` <strong>Goal:</strong> ${chGoalText(c)} Reward: <span style="color:${RARITY.l.col}">${RELICS[sig].n}</span> (${relicText(sig).replace(/\.$/,'').toLowerCase()})${m&&m.done?' ✓':''}.`,`<button class="btn${cur?' primary':''}" data-chal="${id}">${cur?'Continue':'Start'}</button>`)}).join('')}</div>
  <div class="sec-label">More</div><div class="actions"><button class="btn" data-savecode>Saves</button><button class="btn" data-news>What's new</button><button class="btn" data-help>How to play</button></div>`;
  openModal(h);
}
// Win or lose a challenge; finish the daily; called from the HUD tick
function runTick(){
  const c=chal();
  if(c&&!S.chWon&&!S.chFail){
    if(c.limit&&S.time>c.limit){S.chFail=true;save();openModal(`<span class="eyebrow">Challenge · ${c.n}</span><h1>Out of time</h1><p>The goal wasn’t reached within ${fmtClock(c.limit)}. You can keep building here, or restart the run from the main menu.</p><div class="actions"><button class="btn" data-close>Keep building</button><button class="btn primary" data-chal="${S.ch}" data-fresh="1">Try again</button></div>`)}
    else if(chGoalDone()){S.chWon=true;const id=S.ch,m=META.ch[id]||{},first=!m.done;m.done=1;m.best=m.best?Math.min(m.best,S.time):S.time;META.ch[id]=m;saveMeta();save();
      if(first){const sig=Object.keys(RELICS).find(k=>RELICS[k].sig===id);if(sig&&!META.crelics.includes(sig))META.crelics.push(sig);m.reward=sig;saveMeta();save();
        whenIdle(()=>{burst(CX,CY,'#f3c25a',50);sfx('fanfare');openModal(`<span class="eyebrow">Challenge won · ${c.n}</span><h1>Relic earned</h1><p>Finished in ${fmtClock(S.time)}. This challenge’s Relic is yours, and it works in every main game, in every slot.</p><div class="ms-list">${relicCard(sig,'')}</div><button class="btn primary" data-close>Claim</button>`)})}
      else whenIdle(()=>openModal(`<span class="eyebrow">Challenge won · ${c.n}</span><h1>Goal reached</h1><p>Time: <strong>${fmtClock(S.time)}</strong>. Best: ${fmtClock(m.best)}. You already took this challenge’s reward.</p><button class="btn primary" data-close>Nice</button>`))}
  }
  if(S.mode==='daily'&&S.daily){
    if((S.dscore||0)>(META.daily[S.daily]||0)){META.daily[S.daily]=Math.floor(S.dscore);const ks=Object.keys(META.daily).sort();while(ks.length>30)delete META.daily[ks.shift()];saveMeta()}
    if(!S.dEnd&&S.time>=DAILY_LEN){S.dEnd=true;dLock();save();whenIdle(()=>showDailyEnd(true))}
  }
}
// ---------- Daily moon leaderboard (server/ holds the Worker; LB_URL in data/leaderboard.js turns it on) ----------
// Only your first attempt each day is posted: the same score that sets the day's prizes.
function lbCid(){if(!META.cid){const a='abcdefghijklmnopqrstuvwxyz0123456789';let s='';for(let i=0;i<20;i++)s+=a[Math.random()*36|0];META.cid=s;saveMeta()}return META.cid}
function lbPosted(day){return (META.lbSent||{})[day]}
function lbSection(){if(!LB_URL||S.mode!=='daily'||!S.daily)return '';const day=S.daily,pz=dPrize(day),sent=lbPosted(day);
  const see=`<button class="btn" data-lb="${day}">See the board</button>`;
  if(sent!=null)return `<div class="sec-label">Leaderboard</div><p>Posted <strong>${fmtN(sent)}</strong> points as <strong>${escHtml(META.lbName||'')}</strong>.</p><div class="actions">${see}</div>`;
  if(pz==null)return `<div class="sec-label">Leaderboard</div><p>Finish this run to post your score.</p><div class="actions">${see}</div>`;
  return `<div class="sec-label">Leaderboard</div><p>Post your first attempt, <strong>${fmtN(pz)}</strong> points, to today’s public board.</p>
  <div class="seg"><input id="lbName" maxlength="16" autocomplete="nickname" placeholder="Your name" aria-label="Name on the leaderboard" value="${escHtml(META.lbName||'')}" style="flex:2;min-height:42px;border-radius:12px;border:1px solid var(--line);background:var(--raise);color:var(--text);padding:0 12px;font:inherit"></div>
  <div class="actions"><button class="btn primary" data-lbpost>Post score</button>${see}</div>`}
let lbBusy=false;
async function lbPost(){if(lbBusy)return;const day=S.daily,pz=dPrize(day),el=$('#lbName'),name=((el&&el.value)||'').trim();
  if(pz==null)return;if(name.length<2){showToast('Pick a name of 2 to 16 letters');return}
  META.lbName=name.slice(0,16);saveMeta();lbBusy=true;
  try{const r=await fetch(LB_URL.replace(/\/$/,'')+'/daily',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day,name:META.lbName,score:pz,cid:lbCid(),mod:S.mod||'',ver:LATEST})});
    const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok){showToast(j.error||'Couldn’t post the score, try again later');return}
    META.lbSent=META.lbSent||{};META.lbSent[day]=pz;const ks=Object.keys(META.lbSent).sort();while(ks.length>30)delete META.lbSent[ks.shift()];saveMeta();sfx('fanfare');showBoard(day)}
  catch(_){showToast('Couldn’t reach the leaderboard. Check your connection.')}finally{lbBusy=false}}
function dayShift(day,n){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
async function showBoard(day){const today=dailyToday().date;
  const head=`<div class="card-head"><h3>Daily moon · ${day}</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div><div class="seg"><button data-lb="${dayShift(today,-1)}" class="${day!==today?'on':''}">Yesterday</button><button data-lb="${today}" class="${day===today?'on':''}">Today</button></div>`;
  openModal(head+'<p>Loading the board…</p>');
  try{const r=await fetch(`${LB_URL.replace(/\/$/,'')}/daily/${day}?cid=${lbCid()}`),j=await r.json();
    const me=j.me,rows=(j.top||[]).map((e,i)=>`<div class="flow" style="justify-content:space-between${me&&me.rank===i+1?';font-weight:700':''}"><span class="lbl">${i+1}. ${escHtml(e.name)}</span><span class="st">${fmtN(Number(e.score))}</span></div>`).join('');
    openModal(head+`<p>${j.total?`${fmtN(j.total)} player${j.total===1?'':'s'} posted a score.`:'No scores yet. Be the first.'}${me?` You’re <strong>#${me.rank}</strong> with ${fmtN(Number(me.score))}.`:''}</p>${rows?`<div class="ms cur">${rows}</div>`:''}<p class="desc">Each player’s first attempt of the day counts.</p>`)}
  catch(_){openModal(head+'<p>Couldn’t reach the leaderboard. Check your connection and try again.</p>')}}
// ---------- daily moon rewards: claimed once per day, tiers stack; replaying only adds tiers not yet reached ----------
const DTIERS=[{at:0,n:'Played',h:1},{at:100000,n:'100k points',h:1},{at:250000,n:'250k points',h:1,nova:1},{at:500000,n:'500k points',relic:1},{at:1000000,n:'1M points',relic:'rare'}];
// Only the first attempt each day counts for prizes: it locks when that run finishes or is restarted
function dPrize(date){return (META.dprize||{})[date]}
function dLock(){if(S.mode!=='daily'||!S.daily||dPrize(S.daily)!=null)return false;META.dprize=META.dprize||{};META.dprize[S.daily]=Math.floor(S.dscore||0);const ks=Object.keys(META.dprize).sort();while(ks.length>30)delete META.dprize[ks.shift()];saveMeta();return true}
function dTierOf(sc){let t=-1;DTIERS.forEach((q,i)=>{if(sc>=q.at)t=i});return t}
function dClaimed(date){return (META.dclaim||{})[date]??-1}
function dTierText(q){const a=[];if(q.h)a.push(`${q.h} h of offline production`);if(q.nova)a.push('1 Nova shard');if(q.relic)a.push(q.relic==='rare'?'your Relic choice is Rare or better':'a Relic choice');return a.join(' + ')}
function campSlots(){return SLOT_KEYS.map((k,i)=>{const d=readSlot(k);return d&&(!d.mode||d.mode==='campaign')?{k,i,d}:null}).filter(Boolean)}
let dSend=null;
function showDailyEnd(auto){
  const sc=Math.floor(S.dscore||0),pz=dPrize(S.daily),ps=pz==null?sc:pz,t=dTierOf(ps),cl=dClaimed(S.daily),slots=campSlots(),fresh=cl<0&&pz!=null;
  if(!dSend||!slots.some(q=>q.k===dSend))dSend=(slots.find(q=>q.k===META.lastCamp)||slots[0]||{}).k||null;
  const rows=DTIERS.map((q,i)=>`<div class="ms ${cl>=0&&i<=t?'done':i<=t?'cur':'future'}"><div class="ms-top"><h4>${q.n}</h4><span class="st">${cl>=0&&i<=t?'Claimed':i<=t?'Ready':'Not reached'}</span></div><div class="ms-unl">${dTierText(q)}</div></div>`).join('');
  openModal(`<span class="eyebrow">Daily moon · ${S.daily}</span><h1>${auto?'Time’s up':'Run finished'}</h1><p>You scored <strong>${fmtN(sc)}</strong> points${S.dsrc?`: ${fmtN(Math.floor(S.dsrc.d||0))} from deliveries, ${fmtN(Math.floor(S.dsrc.l||0))} from launches and ${fmtN(Math.floor(S.dsrc.u||0))} from upgrades, research and tiers`:''}. Today’s best: ${fmtN(Math.floor(META.daily[S.daily]||0))}.</p>${pz!=null&&pz!==sc?`<p>Today’s prize is set by your first attempt: <strong>${fmtN(pz)}</strong> points. Later runs are practice.</p>`:''}
  ${lbSection()}<div class="sec-label">Rewards · first attempt each day, every tier it reaches</div><div class="ms-list">${rows}</div>
  ${fresh?(slots.length?`<div class="sec-label">Send rewards to</div><div class="seg">${slots.map(q=>`<button data-dsend="${q.k}" class="${dSend===q.k?'on':''}">Slot ${q.i+1}</button>`).join('')}</div><p style="font-size:13px">${escHtml(slotSummary(slots.find(q=>q.k===dSend).d))}</p><div class="actions"><button class="btn primary" data-dclaim>Claim rewards</button></div>`:'<p>Start a main game in a save slot to receive rewards. They’ll wait here for today.</p>'):cl>=0?'<p>Today’s prize is claimed. Come back tomorrow for a new moon.</p>':'<p>Finish this run to lock in today’s prize.</p>'}
  <div class="actions"><button class="btn" data-close>Keep building</button><button class="btn" data-mm="title">Main menu</button></div>`);
}
function claimDaily(){
  const pz=dPrize(S.daily);if(pz==null||dClaimed(S.daily)>=0||!dSend)return;const t=dTierOf(pz),cl=-1;
  const d=readSlot(dSend);if(!d||(d.mode&&d.mode!=='campaign'))return;
  let h=0,nova=0,rel=0,relR=0;for(let i=cl+1;i<=t;i++){const q=DTIERS[i];h+=q.h||0;nova+=q.nova||0;if(q.relic==='rare'){if(rel>0){rel--;relR++}else if(+d.relicExtra>0){d.relicExtra--;relR++}}else if(q.relic)rel++}
  // offline production for that save, at its own Night shift efficiency and recent delivery rates
  const rs=[...(d.relics||[]),...META.crelics];let off=0;for(const r of rs){const f=RELICS[r]&&RELICS[r].fx;if(f&&f.off)off+=f.off}
  const e=Math.max(.05,Math.min(1,.2+.1*((d.up&&d.up.night)||0))+off/100),sec=h*3600,got={};d.inv=d.inv||{};
  for(const k in (d.dr||{})){const n=Math.floor(d.dr[k]*sec*e);if(n>0&&ITEMS[k]){d.inv[k]=(d.inv[k]||0)+n;got[k]=n}}
  const pl=Math.floor((+d.lr||0)*sec*e),ll=Math.floor((+d.llr||0)*sec*e);if(pl>0)d.petals=(d.petals||0)+pl;if(ll>0)d.lat=(d.lat||0)+ll;
  if(nova){d.inv.nova=(d.inv.nova||0)+nova;got.nova=(got.nova||0)+nova;d.flags=d.flags||{};d.flags.nova=1}
  d.relicExtra=(+d.relicExtra||0)+rel;d.relicExtraR=(+d.relicExtraR||0)+relR;
  try{localStorage.setItem(dSend,JSON.stringify(d))}catch(_){showToast('Could not save the rewards');return}
  META.dclaim=META.dclaim||{};META.dclaim[S.daily]=t;const ks=Object.keys(META.dclaim).sort();while(ks.length>30)delete META.dclaim[ks.shift()];saveMeta();
  const slot=SLOT_KEYS.indexOf(dSend)+1,keys=ITEM_ORDER.filter(k=>got[k]);burst(CX,CY,'#f3c25a',50);sfx('fanfare');
  openModal(`<span class="eyebrow">Daily moon · rewards</span><h1>Sent to Slot ${slot}</h1>${h?`<p>${h} hour${h===1?'':'s'} of offline production at ${Math.round(e*100)}%:</p>`:''}<div class="ms-req">${keys.map(k=>`<span class="req done"><img src="${ICON[k]}" alt="${ITEMS[k].n}">+${fmtN(got[k])}</span>`).join('')||(h?'<span class="req">That save wasn’t delivering anything yet.</span>':'')}</div>
  ${pl>0?`<p>+${fmtN(pl)} sail petals launched.</p>`:''}${ll>0?`<p>+${fmtN(ll)} Lattice cores launched.</p>`:''}${rel+relR?`<p><strong>${rel+relR} Relic choice${rel+relR===1?'':'s'}</strong>${relR?` (${relR} Rare or better)`:''} waiting the next time you open Slot ${slot}.</p>`:''}
  <div class="actions"><button class="btn primary" data-slot="${slot-1}">Open Slot ${slot}</button><button class="btn" data-close>Stay here</button></div>`);
}
function chGoalText(c){return c.goal==='every'?`Deliver ${fmtN(EVERY_N)} of every item up to Aether to the Core (${EVERY_ITEMS.length} kinds, raw ore included).`:'Refine your first Aether.'}
function everyDone(){let n=0;for(const k of EVERY_ITEMS)if(((S.chd||{})[k]||0)>=EVERY_N)n++;return n}
function chGoalDone(){const c=chal();if(!c)return false;return c.goal==='every'?everyDone()>=EVERY_ITEMS.length:(S.refined||0)>=1}
function chProgress(){const c=chal();return c.goal==='every'?`${everyDone()}/${EVERY_ITEMS.length}`:`Aether ${Math.min(1,S.refined||0)}/1`}
function showChGoal(){const c=chal();if(!c)return;const d=S.chd||{};
  openModal(`<div class="card-head"><h3>${c.n}</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div><p>${c.d}</p><p><strong>Goal:</strong> ${chGoalText(c)}</p>${c.goal==='every'?`<div class="ms-req">${EVERY_ITEMS.map(k=>{const h=d[k]||0;return `<span class="req${h>=EVERY_N?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(Math.min(h,EVERY_N))}/${fmtN(EVERY_N)}<i style="width:${Math.min(100,h/EVERY_N*100)}%"></i></span>`}).join('')}</div>`:`<p>${(S.refined||0)>=1?'Done!':'Research Aether refining, build a Refinery and feed it ore.'}</p>`}${c.limit?`<p>Time left: <strong>${fmtClock(c.limit-S.time)}</strong></p>`:''}${S.ms>=MS.length?'<div class="actions"><button class="btn primary" data-research>Back to research</button></div>':''}`)}
function showChReward(){const c=chal(),o=S.chOffer;if(!c||!o)return;
  openModal(`<span class="eyebrow">Challenge won · ${c.n}</span><h1>Choose your reward</h1><p>Signed in ${fmtClock(S.time)}. Pick one Relic. It works in every main game, in every slot.</p><div class="ms-list">${o.map(k=>relicCard(k,`<button class="btn primary" style="flex:none;padding:0 16px" data-creward="${k}">Take</button>`)).join('')}</div>`)}
function runLabel(){
  if(S.mode==='daily')return S.dEnd?`Daily · final ${fmtN(Math.floor(S.dscore||0))}`:`Daily · ${fmtClock(DAILY_LEN-S.time)} · ${fmtN(Math.floor(S.dscore||0))} pts`;
  const c=chal();if(c)return c.n+(S.chWon?' · won':S.chFail?' · out of time':' · '+chProgress()+(c.limit?' · '+fmtClock(c.limit-S.time):''));
  return '';
}

// ================= Candy Defense (Halloween event): the mode itself lives in defense.js =================
function evOn(){const d=new Date();return d>=new Date(EV.start+'T00:00:00')&&d<=new Date(EV.end+'T23:59:59')}
function evOver(){return new Date()>new Date(EV.end+'T23:59:59')}
function evCandy(c){return Math.floor(3*Math.pow(c,1.4))}
function showCandyShop(){const open=evOver(),cu=META.cup||{};
  openModal(`<div class="card-head"><h3>Candy shop</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div><p><strong>${META.candy||0} Candy</strong>. ${open?'Spend it on bonuses.':`Opens when the event ends on ${new Date(EV.end+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}. Keep collecting until then.`}</p>
  <div class="ms-list">${Object.keys(CANDY_UP).map(k=>{const u=CANDY_UP[k],L=cu[k]||0,mx=u.max&&L>=u.max,ok=open&&!mx&&(META.candy||0)>=u.cost;return `<div class="ms cur"><div class="ms-top"><h4>${u.n}${u.max?' · level '+L:''}</h4><span class="st">🍬 ${u.cost}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${u.d}</div>${mx?'<span class="st">Maxed</span>':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-candy="${k}"${open?'':' disabled'}>Buy</button>`}</div></div>`}).join('')}</div>
  <div class="actions"><button class="btn primary" data-close>Close</button></div>`)}

// ================= world gen =================
function genWorld(seed){
  ORE=new Uint8Array(W*H);RES=new Float32Array(W*H);
  const centers=[];
  const mkBlob=(R,ox,oy,LW,lcx,lcy,rich)=>(k,bx,by,r)=>{
    const p1=R()*6.28,p2=R()*6.28,P=ORE_P[ORE_KEYS[k]];
    for(let y=Math.floor(by-r-2);y<=by+r+2;y++)for(let x=Math.floor(bx-r-2);x<=bx+r+2;x++){
      if(x<1||y<1||x>=LW-1||y>=LW-1)continue;
      const dx=x+.5-bx,dy=y+.5-by,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
      const rr=r*(0.84+0.16*Math.sin(a*3+p1)+0.1*Math.sin(a*5+p2));
      if(d<rr&&Math.max(Math.abs(x+.5-lcx),Math.abs(y+.5-lcy))>3.6){const i=(y+oy)*W+x+ox,v=Math.round((P.lo+R()*(P.hi-P.lo))*(1.25-0.5*d/rr)*rich);if(k===3&&d>=rr*.82)continue;ORE[i]=k;RES[i]=v}
    }
  };
  // Inner 128×128 starting region (kept identical to earlier versions so saves line up)
  // After a Voyage, moons are sparser: each patch past the first four is kept with chance keep
  const vy=S&&isCamp()&&voyN()>0,bt=S&&modOn('belt'),keep=bt?0:vy?VOY_THIN*starP('patches'):1;let nb=0;const thin=f=>(...a)=>{const n=nb++;if((vy||bt)&&n>=4&&((Math.imul(seed^0x9e3779b9,n+1)>>>8)%1000)/1000>=keep)return;f(...a)};
  const R=mulberry(seed),O=128,LW=128,LC=64.5,blob=thin(mkBlob(R,O,O,LW,LC,LC,1));
  const tryBlob=(k,dmin,dmax,rmin,rmax,ang)=>{
    for(let n=0;n<60;n++){
      const a=ang!=null?ang+(R()-.5)*.35:R()*6.283,d=dmin+R()*(dmax-dmin),r=rmin+R()*(rmax-rmin),x=LC+Math.cos(a)*d,y=LC+Math.sin(a)*d;
      if(x-r<4||y-r<4||x+r>LW-4||y+r>LW-4)continue;
      if(centers.some(c=>Math.hypot(c[0]-x-O,c[1]-y-O)<c[2]+r+(d>25?7:5)))continue;
      centers.push([x+O,y+O,r]);blob(k,x,y,r);return;
    }
  };
  const a0=R()*6.283;
  tryBlob(1,13,15,3.6,4.2,a0);tryBlob(2,13,15,3.4,4,a0+Math.PI/2);tryBlob(3,15,18,3,3.6,a0+Math.PI);tryBlob(4,16,19,2.3,2.7,a0+Math.PI*1.5);
  for(let k=1;k<=4;k++)for(let i=0;i<(k===4?3:4);i++)tryBlob(k,30,46,3.5,5.5);
  for(let k=1;k<=4;k++)for(let i=0;i<4;i++)tryBlob(k,48,60,4.5,7);
  // Frontier rings: bigger, richer patches farther out
  const R2=mulberry(seed^0x5bd1e995);
  const outer=(k,dmin,dmax,rmin,rmax,rich)=>{
    const ob=thin(mkBlob(R2,0,0,W,CX,CY,rich));
    for(let n=0;n<80;n++){
      const a=R2()*6.283,d=dmin+R2()*(dmax-dmin),r=rmin+R2()*(rmax-rmin),x=CX+Math.cos(a)*d,y=CY+Math.sin(a)*d;
      if(x-r<4||y-r<4||x+r>W-4||y+r>H-4)continue;
      if(Math.abs(x-CX)<64+r+2&&Math.abs(y-CY)<64+r+2)continue;
      if(centers.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]+r+8))continue;
      centers.push([x,y,r]);ob(k,x,y,r);return;
    }
  };
  for(let k=1;k<=4;k++)for(let i=0;i<(k===4?5:6);i++)outer(k,72,110,4.5,7.5,1.6);
  for(let k=1;k<=4;k++)for(let i=0;i<(k===4?6:8);i++)outer(k,110,150,6,9,2.2);
  for(let k=1;k<=4;k++)for(let i=0;i<10;i++)outer(k,150,260,7,11,3);
  // Late game (main game, ascension 2+): Starsand in the near frontier, deep-only Voidstone farther out
  if(S&&(!S.mode||S.mode==='campaign')&&S.asc&&ascGate()>=2){const R3=mulberry(seed^0x2c1b3c6d);
    const lateBlob=(k,dmin,dmax,rmin,rmax,rich)=>{const ob=thin(mkBlob(R3,0,0,W,CX,CY,rich));
      for(let n=0;n<80;n++){const a=R3()*6.283,d=dmin+R3()*(dmax-dmin),r=rmin+R3()*(rmax-rmin),x=CX+Math.cos(a)*d,y=CY+Math.sin(a)*d;
        if(x-r<4||y-r<4||x+r>W-4||y+r>H-4)continue;if(Math.abs(x-CX)<64+r+2&&Math.abs(y-CY)<64+r+2)continue;
        if(centers.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]+r+6))continue;centers.push([x,y,r]);ob(k,x,y,r);return}};
    for(let i=0;i<8;i++)lateBlob(6,70,120,4,6.5,1.2);
    for(let i=0;i<10;i++)lateBlob(5,110,240,4,6,1)}
  // moon modifiers that change the ground
  const mdl=S?modList():[],bias=(S&&S.moon&&S.moon.bias)||0,srich=vy?starP('rich'):1;
  if(mdl.length||bias||srich!==1)for(let i=0;i<W*H;i++){const k=ORE[i];if(!k)continue;let m=(k===bias?2:1)*srich,cut=false;
    for(const md of mdl){if(md==='rich')m*=2;else if(md==='barren')m*=.5;else if(md==='seeded')m*=.3;else if(md==='carbon')m*=k===4?3:k===2?.5:1;
      else if(md==='frontier'&&Math.max(Math.abs(i%W+.5-CX),Math.abs(((i/W)|0)+.5-CY))<24)cut=true}
    if(cut){ORE[i]=0;RES[i]=0;continue}
    RES[i]=Math.max(1,Math.round(RES[i]*m))}
  if(S&&S.landed)for(const L of S.landed)landBlob(L);
  RES0=RES.slice();ORE0=ORE.slice();OREV++;
  CHUNKS.clear();
  buildPatches();
}
let BIOME='moon';try{let b=localStorage.getItem('halo-foundry-biome');if(b==='spooky'){b='winter';localStorage.setItem('halo-foundry-biome',b)}if(BIOMES[b])BIOME=b}catch(_){}
document.body.dataset.biome=BIOME;
const BI=()=>BIOMES[BIOME];
function setBiome(k){if(!BIOMES[k]||k===BIOME)return;BIOME=k;document.body.dataset.biome=k;try{localStorage.setItem('halo-foundry-biome',k)}catch(_){}CHUNKS.clear();makeStars()}
const GT=20,CH=32,CPX=CH*GT,CHUNKS=new Map();let chunkBudget=0,CHUNK_MAX=40;
// Ground chunks come in three resolutions (20, 15 and 10 px a tile): zoomed out, a smaller copy is drawn instead of
// shrinking the full one every frame. While a chunk at the right size is being made, any other size stands in.
const CK=[1,.75,.5,.25,.1],ckey=(cx,cy,li)=>(cy*1000+cx)*8+li;
function chunkLv(z){const d=z*DPR;return d>=16?0:d>=11?1:d>=6?2:d>=3?3:4}
function chunkDrop(cx,cy){for(let li=0;li<CK.length;li++)CHUNKS.delete(ckey(cx,cy,li))}
function chunkEach(cx,cy,f){for(let li=0;li<CK.length;li++){const c=CHUNKS.get(ckey(cx,cy,li));if(c)f(c,CK[li])}}
function chunkCv(cx,cy,li){
  li=li|0;const key=ckey(cx,cy,li);let c=CHUNKS.get(key);
  if(c){CHUNKS.delete(key);CHUNKS.set(key,c);return c}
  if(chunkBudget>0){chunkBudget--;c=renderChunk(cx,cy,CK[li]);CHUNKS.set(key,c);
    while(CHUNKS.size>CHUNK_MAX)CHUNKS.delete(CHUNKS.keys().next().value);return c}
  for(let j=0;j<CK.length;j++){if(j!==li&&(c=CHUNKS.get(ckey(cx,cy,j))))return c}
  return null;
}
function renderChunk(cx,cy,k){
  k=k||1;const c=document.createElement('canvas');c.width=c.height=Math.round(CPX*k);const g=c.getContext('2d'),X0=cx*CH,Y0=cy*CH;g.scale(k,k);
  const T=BI();g.fillStyle=T.base;g.fillRect(0,0,CPX,CPX);
  const near=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)near.push([i,j,mulberry(((S.seed*7)^((cx+i)*73856093)^((cy+j)*19349663))>>>0)]);
  for(const [i,j,R] of near){for(let n=0;n<3;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=40+R()*170,dark=R()<.5,al=R()*T.blobA[1]+T.blobA[0];if(x+r<0||y+r<0||x-r>CPX||y-r>CPX)continue;const gr=g.createRadialGradient(x,y,0,x,y,r),cc=dark?T.blob[0]:T.blob[1];gr.addColorStop(0,cc+al+')');gr.addColorStop(1,cc+'0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}}
  DECO[T.deco](g,near,cx,cy);
  const RS=mulberry((S.seed+cx*31+cy*977)>>>0);
  for(let n=0;n<CH*CH*2.5;n++){const x=RS()*CPX,y=RS()*CPX;g.fillStyle=RS()<.5?T.speck[0]:T.speck[1];const z=RS()*2.2+.6;g.fillRect(x,y,z,z)}
  if(T.deco==='grass')grassTufts(g,RS);
  g.strokeStyle=T.grid;g.lineWidth=1;g.beginPath();
  for(let i=0;i<=CH;i++){g.moveTo(i*GT+.5,0);g.lineTo(i*GT+.5,CPX);g.moveTo(0,i*GT+.5);g.lineTo(CPX,i*GT+.5)}
  g.stroke();
  for(let y=0;y<CH;y++)for(let x=0;x<CH;x++){
    const i=(Y0+y)*W+X0+x,o=ORE[i];
    if(!o){if(RES0[i]>0)paintSpentAt(g,x,y,X0+x,Y0+y);continue}
    const col=ORE_COL[ORE_KEYS[o]],R=mulberry((i*2654435761)^S.seed);
    g.fillStyle=col[0]+'44';g.fillRect(x*GT,y*GT,GT,GT);
    const sp=ARTON?oreSprAt(i,o):null;if(sp){const [im,a,ox,oy,sc]=sp,q=GT*sc;g.save();g.translate((x+.5+ox)*GT,(y+.5+oy)*GT);g.rotate(a);g.drawImage(im,-q/2,-q/2,q,q);g.restore();continue}
    for(let k=0;k<3;k++){
      const px=x*GT+3+R()*(GT-6),py=y*GT+3+R()*(GT-6),sz=2.5+R()*4.5,a=R()*6.28;
      g.beginPath();for(let q=0;q<4;q++){const aa=a+q*1.57+(R()-.5)*.6,rr=sz*(q%2?.6:1);const X=px+Math.cos(aa)*rr,Y=py+Math.sin(aa)*rr;q?g.lineTo(X,Y):g.moveTo(X,Y)}
      g.closePath();g.fillStyle=col[0];g.fill();g.strokeStyle=col[1];g.globalAlpha=.6;g.lineWidth=1;g.stroke();g.globalAlpha=1;
    }
  }
  return c;
}
// Surface detail per biome. Features are seeded from the 3×3 neighbourhood so they run across chunk edges.
const DECO={
  craters(g,near){for(const [i,j,R] of near){for(let n=0;n<9;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=6+R()*R()*44;if(x+r*1.2<0||y+r*1.2<0||x-r*1.2>CPX||y-r*1.2>CPX)continue;
    g.beginPath();g.ellipse(x,y,r,r*.86,0,0,7);g.fillStyle='rgba(6,4,14,.22)';g.fill();
    g.beginPath();g.ellipse(x,y,r,r*.86,0,Math.PI*.15,Math.PI*1.05);g.strokeStyle='rgba(200,190,255,.07)';g.lineWidth=Math.max(1,r*.12);g.stroke();
    g.beginPath();g.ellipse(x+r*.08,y+r*.1,r*.8,r*.66,0,Math.PI*1.1,Math.PI*1.9);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=Math.max(1,r*.1);g.stroke()}}},
  dunes(g,near){
    for(const [i,j,R] of near){
      // wind ripples: long gentle waves, a shadow line under a lit crest
      for(let n=0;n<16;n++){const x0=(i+R())*CPX-160,y0=(j+R())*CPX,len=120+R()*220,amp=2+R()*4,wl=40+R()*50,ph=R()*6.28,tilt=(R()-.5)*.12;
        if(y0+amp+60<0||y0-amp-60>CPX||x0>CPX||x0+len<0)continue;
        for(const [dy,col,lw] of [[2,'rgba(105,64,28,.15)',2.4],[0,'rgba(255,238,205,.16)',1.3]]){g.beginPath();for(let t=0;t<=len;t+=8){const X=x0+t,Y=y0+dy+Math.sin(t/wl*6.28+ph)*amp+t*tilt;t?g.lineTo(X,Y):g.moveTo(X,Y)}g.strokeStyle=col;g.lineWidth=lw;g.stroke()}}
      // rock outcrops and dry scrub
      for(let n=0;n<4;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=4+R()*R()*16;if(x+r<0||y+r<0||x-r>CPX||y-r>CPX)continue;
        g.beginPath();for(let q=0;q<7;q++){const a=q/7*6.283,rr=r*(.7+R()*.4);q?g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.7):g.moveTo(x+rr,y)}g.closePath();g.fillStyle='rgba(120,78,40,.55)';g.fill();
        g.beginPath();g.ellipse(x-r*.2,y-r*.2,r*.45,r*.22,0,0,7);g.fillStyle='rgba(255,230,180,.18)';g.fill()}
      for(let n=0;n<5;n++){const x=(i+R())*CPX,y=(j+R())*CPX;if(x<-8||y<-8||x>CPX+8||y>CPX+8)continue;g.strokeStyle='rgba(98,80,40,.55)';g.lineWidth=1.2;g.beginPath();for(let q=0;q<6;q++){const a=-Math.PI/2+(q-2.5)*.38;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*(4+R()*3),y+Math.sin(a)*(4+R()*3))}g.stroke()}
    }},
  grass(g,near){
    for(const [i,j,R] of near){
      // meadow patches: soft darker and lighter clumps
      for(let n=0;n<10;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=10+R()*30,dk=R()<.55;if(x+r<0||y+r<0||x-r>CPX||y-r>CPX)continue;
        g.beginPath();g.ellipse(x,y,r,r*.7,R()*3,0,7);g.fillStyle=dk?'rgba(25,60,20,.14)':'rgba(170,215,105,.10)';g.fill()}
      // flower clusters and small stones
      for(let n=0;n<4;n++){const x=(i+R())*CPX,y=(j+R())*CPX,c=['rgba(255,250,235,.85)','rgba(255,214,90,.85)','rgba(240,150,200,.8)','rgba(170,190,255,.8)'][(R()*4)|0];if(x<-20||y<-20||x>CPX+20||y>CPX+20)continue;
        for(let q=0;q<9;q++){g.fillStyle=c;g.beginPath();g.arc(x+(R()-.5)*26,y+(R()-.5)*20,1+R()*1.1,0,7);g.fill()}}
      for(let n=0;n<3;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=2.5+R()*5;if(x+r<0||y+r<0||x-r>CPX||y-r>CPX)continue;g.beginPath();g.ellipse(x,y,r,r*.75,0,0,7);g.fillStyle='rgba(150,150,140,.7)';g.fill();g.beginPath();g.ellipse(x-r*.25,y-r*.25,r*.45,r*.3,0,0,7);g.fillStyle='rgba(235,235,225,.35)';g.fill()}
    }}
};
// Winter: snow drifts, ice, pines (some strung with lights), snowmen, presents and candy canes
function winter(g,near){
  for(const [i,j,R] of near){
    const out=(x,y,m)=>x<-m||y<-m||x>CPX+m||y>CPX+m;
    // drifts: bright mounds with a cool shadow underneath
    for(let n=0;n<6;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=12+R()*28;if(out(x,y,r))continue;
      g.beginPath();g.ellipse(x+2,y+r*.18,r,r*.32,0,0,7);g.fillStyle='rgba(70,95,150,.10)';g.fill();
      g.beginPath();g.ellipse(x,y,r,r*.3,0,0,7);g.fillStyle='rgba(255,255,255,.26)';g.fill()}
    // ice patches
    for(let n=0;n<2;n++){const x=(i+R())*CPX,y=(j+R())*CPX,r=10+R()*18;if(out(x,y,r))continue;
      const gr=g.createLinearGradient(x-r,y-r,x+r,y+r);gr.addColorStop(0,'rgba(190,230,255,.55)');gr.addColorStop(1,'rgba(120,170,220,.35)');
      g.beginPath();g.ellipse(x,y,r,r*.55,R()*3,0,7);g.fillStyle=gr;g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.beginPath();g.moveTo(x-r*.4,y-r*.1);g.lineTo(x+r*.1,y-r*.3);g.stroke()}
    // pines
    for(let n=0;n<3+(R()<.6);n++){const x=(i+R())*CPX,y=(j+R())*CPX,h=26+R()*22,w=h*.55,lit=R()<.35;if(out(x,y,40))continue;
      g.fillStyle='rgba(40,60,100,.25)';g.beginPath();g.ellipse(x+4,y+2,w*.7,w*.22,0,0,7);g.fill();
      g.fillStyle='#5a3d2a';g.fillRect(x-2,y-4,4,6);
      for(let k=0;k<3;k++){const ty=y-4-k*h*.26,tw=w*(1-k*.22);g.beginPath();g.moveTo(x-tw/2,ty);g.lineTo(x,ty-h*.42);g.lineTo(x+tw/2,ty);g.closePath();g.fillStyle=k%2?'#2e5e48':'#244f3d';g.fill();
        g.beginPath();g.moveTo(x-tw*.28,ty-h*.2);g.quadraticCurveTo(x,ty-h*.3,x+tw*.28,ty-h*.2);g.lineTo(x,ty-h*.42);g.closePath();g.fillStyle='rgba(250,252,255,.92)';g.fill()}
      if(lit){for(let q=0;q<7;q++){const k=q%3,ty=y-6-k*h*.26,lx=x+(R()-.5)*w*(.8-k*.2),c=['#ff5a5a','#ffd25a','#6ad7ff','#7cf0a0'][q%4];g.fillStyle=c;g.beginPath();g.arc(lx,ty-R()*h*.12,1.6,0,7);g.fill()}
        g.fillStyle='#ffe27a';g.beginPath();for(let q=0;q<10;q++){const a=q/10*6.283-1.5708,rr2=q%2?1.6:4;g.lineTo(x+Math.cos(a)*rr2,y-4-2*h*.26-h*.42+Math.sin(a)*rr2)}g.fill()}}
    // snowmen
    if(R()<.6){const x=(i+R())*CPX,y=(j+R())*CPX;if(!out(x,y,20)){
      g.fillStyle='rgba(40,60,100,.25)';g.beginPath();g.ellipse(x+3,y+1,10,3,0,0,7);g.fill();
      for(const [dy,r] of [[-5,7],[-15,5],[-23,3.6]]){g.beginPath();g.arc(x,y+dy,r,0,7);g.fillStyle='#f6f9ff';g.fill();g.strokeStyle='rgba(120,140,180,.6)';g.lineWidth=.8;g.stroke()}
      g.fillStyle='#ff8a3a';g.beginPath();g.moveTo(x,y-23);g.lineTo(x+5,y-22.4);g.lineTo(x,y-22);g.fill();
      g.fillStyle='#1c1c28';g.fillRect(x-3.6,y-29,7.2,1.4);g.fillRect(x-2.4,y-33,4.8,4);g.beginPath();g.arc(x-1.2,y-24,.6,0,7);g.arc(x+1.4,y-24,.6,0,7);g.fill();
      g.fillStyle='#d8343a';g.fillRect(x-4,y-19.5,8,2);g.fillRect(x+1.5,y-19.5,2,5)}}
    // presents
    for(let n=0;n<2;n++){if(R()<.35)continue;const x=(i+R())*CPX,y=(j+R())*CPX,w=7+R()*5,h=w*(.7+R()*.4),c=['#d8343a','#2e8a5a','#3a6ad8','#e0a32e'][(R()*4)|0];if(out(x,y,12))continue;
      g.fillStyle='rgba(40,60,100,.25)';g.fillRect(x-w/2+2,y+1,w,2);g.fillStyle=c;g.fillRect(x-w/2,y-h,w,h);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x-w/2,y-h,w,h*.3);
      g.fillStyle='#fff1c4';g.fillRect(x-1,y-h,2,h);g.fillRect(x-w/2,y-h*.55,w,1.8);g.beginPath();g.ellipse(x-2.2,y-h-1.5,2.2,1.4,-.5,0,7);g.ellipse(x+2.2,y-h-1.5,2.2,1.4,.5,0,7);g.fill()}
    // candy canes
    if(R()<.4){const x=(i+R())*CPX,y=(j+R())*CPX;if(!out(x,y,10)){g.lineCap='round';g.lineWidth=2.6;g.strokeStyle='#f8f8f8';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-12);g.arc(x+3,y-12,3,Math.PI,0);g.stroke();
      g.strokeStyle='#d8343a';g.lineWidth=2.6;g.setLineDash([2,2.4]);g.beginPath();g.moveTo(x,y);g.lineTo(x,y-12);g.arc(x+3,y-12,3,Math.PI,0);g.stroke();g.setLineDash([])}}
    // sparkles in the snow
    for(let n=0;n<10;n++){const x=(i+R())*CPX,y=(j+R())*CPX;if(out(x,y,2))continue;g.fillStyle='rgba(255,255,255,.85)';g.fillRect(x,y,1.3,1.3)}
  }
}
DECO.winter=winter;
// Snow drifting down across the screen on the Winter ground
function drawSnow(g){
  if(BIOME!=='winter')return;const t=performance.now()/1000;
  for(let k=0;k<90;k++){const sp=18+(k%7)*7,sw=Math.sin(t*.7+k)*18,x=((k*97.3+sw+t*8)%(VW+20)+VW+20)%(VW+20)-10,y=((t*sp+k*53.7)%(VH+20))-10,r=.8+(k%4)*.55;
    g.fillStyle=`rgba(255,255,255,${.45+(k%3)*.18})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
}
function grassTufts(g,RS){for(let n=0;n<CH*CH*.9;n++){const x=RS()*CPX,y=RS()*CPX,h=3+RS()*4,lt=RS()<.5;g.strokeStyle=lt?'rgba(175,220,110,.45)':'rgba(25,60,18,.40)';g.lineWidth=1.1;g.beginPath();g.moveTo(x-2,y-h*.8);g.lineTo(x,y);g.lineTo(x+.5,y-h);g.moveTo(x,y);g.lineTo(x+2.5,y-h*.75);g.stroke()}}
function paintSpentAt(g,lx,ly,x,y){
  const R=mulberry(x*977+y*131+7),T=BI();
  g.fillStyle=T.spent;g.fillRect(lx*GT,ly*GT,GT,GT);
  for(let k=0;k<5;k++){g.fillStyle=k%2?'rgba(0,0,0,.3)':T.spentDot;g.beginPath();g.arc(lx*GT+2+R()*(GT-4),ly*GT+2+R()*(GT-4),1+R()*2.4,0,7);g.fill()}
  g.strokeStyle=T.grid;g.lineWidth=1;g.strokeRect(lx*GT+.5,ly*GT+.5,GT,GT);
}
// ---------- seed veins ----------
// Each ore patch (4-connected tiles of one ore) has a candidate seed: its richest tile. A Starseed perk switches on a share of them.
let PATCH=null,PATCHES=[],SEEDS=[],SEEDT=null,seedAcc=0,ORE0=null;
// Patches come from the untouched map (ORE0/RES0), so mining and asteroid landings never reshuffle them:
// a patch keeps its mined-out tiles, its seed tile stays put, and whether it has a seed depends only on that tile.
function buildPatches(){
  const O=ORE0||ORE,R0=RES0||RES;
  PATCH=new Int32Array(W*H).fill(-1);PATCHES=[];SEEDT=new Uint8Array(W*H);const st=[];
  for(let i=0;i<W*H;i++){
    if(!O[i]||PATCH[i]>=0)continue;const k=O[i],id=PATCHES.length;let best=i;PATCH[i]=id;st.push(i);
    while(st.length){const j=st.pop();if(R0[j]>R0[best])best=j;const x=j%W,y=(j/W)|0;
      for(const [dx,dy] of DIRS){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const q=yy*W+xx;if(O[q]===k&&PATCH[q]<0){PATCH[q]=id;st.push(q)}}}
    PATCHES.push({id,k,seed:best,h:mulberry(((S.seed^Math.imul(best+1,2654435761))>>>0))()});
  }
  refreshSeeds();
}
function refreshSeeds(){
  if(!PATCHES.length)return;const sv=ssLv('seedv'),pct=modOn('seeded')?1:sv?Math.min(.5,.15+.05*sv):0;SEEDS=[];
  const dtap=orbDone('deeptap'),nseed=nupLv('seed');for(const p of PATCHES){const on=p.h<pct||(dtap&&p.k===6)||(nseed&&p.k===5);SEEDT[p.seed]=on?1:0;if(on){SEEDS.push(p);if(!ORE[p.seed]){ORE[p.seed]=p.k;RES[p.seed]=RES0[p.seed];const x=p.seed%W,y=(p.seed/W)|0;chunkDrop((x/CH)|0,(y/CH)|0)}}}
}
// Once a second each seed tops tiles in its reach back up toward their starting amount, restoring mined-out tiles
function seedTick(dt){
  seedAcc+=dt;if(seedAcc<1)return;const t=seedAcc;seedAcc=0;if(!SEEDS.length)return;
  const R=2+ssLv('seedr'),g=seedG(ssLv('seedg'))*rp('seed')*t;let grew=false;
  for(const p of SEEDS){const sx=p.seed%W,sy=(p.seed/W)|0,add=g*((ORE_P[ORE_KEYS[p.k]]||{rate:1}).rate);
    for(let y=sy-R;y<=sy+R;y++)for(let x=sx-R;x<=sx+R;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(PATCH[i]!==p.id||RES[i]>=RES0[i])continue;
      RES[i]=Math.min(RES0[i],RES[i]+add);if(!ORE[i]&&RES[i]>=2){ORE[i]=p.k;grew=true;chunkDrop((x/CH)|0,(y/CH)|0)}}}
  for(const b of S.bs.values()){if(b.wait)b.wait=false;if(grew&&b.dep)b.dep=false}
}
function drawSeeds(g,z){
  if(!SEEDS.length)return;const L=cam.x-VW/z/2-1,Rr=cam.x+VW/z/2+1,T=cam.y-VH/z/2-1,Bt=cam.y+VH/z/2+1,pulse=.6+.4*Math.sin(S.time*2.4);
  for(const p of SEEDS){const x=p.seed%W,y=(p.seed/W)|0;if(x<L||x>Rr||y<T||y>Bt)continue;const cx=w2sx(x+.5),cy=w2sy(y+.5),r=z*.34,oc=ORE_COL[ORE_KEYS[p.k]];
    g.beginPath();g.arc(cx,cy,r*1.25,0,7);g.strokeStyle=`rgba(127,240,208,${.35+.4*pulse})`;g.lineWidth=Math.max(1.5,z*.07);g.stroke();
    g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r*.75,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r*.75,cy);g.closePath();g.fillStyle=oc[1];g.fill();g.strokeStyle='#7ff0d0';g.lineWidth=Math.max(1,z*.05);g.stroke()}
}
// ---------- trickle production ----------
function trickleItems(){return TRICKLE.slice(0,ssLv('trkT')).flat()}
function trickleRate(){return 6*Math.pow(1.5,ssLv('trkR'))*rp('trk')*(orbDone('skytrickle')?2:1)/60}
function trickleTick(dt){const ks=trickleItems();if(!ks.length)return;S.trk=S.trk||{};const r=trickleRate()*dt;for(const k of ks){S.trk[k]=(S.trk[k]||0)+r;while(S.trk[k]>=1){S.trk[k]-=1;deliver(k,true)}}}
// ---------- Core size ----------
function coreWant(){return 3+2*ssLv('core')+(nupLv('heart')&&ssLv('core')>=2?2:0)}
function coreB(){for(const b of S.bs.values())if(b.t==='core')return b;return null}
function growCore(){
  const c=coreB(),w=coreWant();if(!c||c.w>=w)return true;const nx=Math.round(CX-w/2);
  for(let y=nx;y<nx+w;y++)for(let x=nx;x<nx+w;x++){const id=S.grid[y*W+x];if(id&&id!==c.id)return false}
  for(let y=c.y;y<c.y+c.w;y++)for(let x=c.x;x<c.x+c.w;x++)S.grid[y*W+x]=0;
  c.x=c.y=nx;c.w=w;for(let y=nx;y<nx+w;y++)for(let x=nx;x<nx+w;x++)S.grid[y*W+x]=c.id;
  dirty=true;burst(CX,CY,'#f3c25a',30);return true;
}
function deplete(i){ORE[i]=0;RES[i]=0;const x=i%W,y=(i/W)|0;chunkEach((x/CH)|0,(y/CH)|0,(c,k)=>{const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);paintSpentAt(g,x%CH,y%CH,x,y)})}
// Each drill keeps the list of its ore's tiles in reach, so a dig doesn't rescan the whole square. OREV goes up
// when ore appears where there was none (a new moon, an asteroid landing), which rebuilds the lists. Seeded tiles only
// ever grow back their original ore, so tiles that started with this ore are always on the list.
let OREV=1;
function reachList(b){const k=ORE_KEYS.indexOf(b.ore),r=drillR(b.t),c=b._rl;if(c&&c.v===OREV&&c.r===r&&c.k===k)return c;
  const w=b.w||1,L=[];for(let y=b.y-r;y<=b.y+w-1+r;y++)for(let x=b.x-r;x<=b.x+w-1+r;x++){if(x<0||y<0||x>=W||y>=H)continue;const i=y*W+x;if(ORE[i]===k||(ORE0&&ORE0[i]===k))L.push(i)}
  return b._rl={v:OREV,r,k,L:Int32Array.from(L)}}
function forReach(b,fn){const c=reachList(b),k=c.k,L=c.L;for(let j=0;j<L.length;j++){const i=L[j];if(ORE[i]===k&&RES[i]>0&&!(SEEDT&&SEEDT[i]))fn(i)}}
function seededTile(i){const p=PATCH&&PATCH[i]>=0?PATCHES[PATCH[i]]:null;return !!(p&&SEEDT[p.seed])}
// 1 = mined, 0 = nothing left in reach, -1 = a seeded patch is regrowing but no tile holds a whole unit yet
// Several digs at once (dense and packed items take 5 or 20): the same ore comes out as digging one at a time, always from
// the richest tile, but in one pass. The richest tiles are levelled down together until enough has been taken.
function mineMulti(b,n){const T=[];forReach(b,i=>T.push(i));if(!T.length)return;const use=oreUse(b)/veinMul(b.ore);
  T.sort((a,c)=>RES[c]-RES[a]);let A=n*use,sum=0,k=0,lvl=0;
  for(;k<T.length;k++){sum+=RES[T[k]];const nx=k+1<T.length?RES[T[k+1]]:0,lv=(sum-A)/(k+1);if(lv>=nx){lvl=lv;break}}
  if(k>=T.length){k=T.length-1;lvl=0}
  for(let j=0;j<=k;j++){const i=T[j];RES[i]=Math.max(0,Math.min(RES[i],lvl));if(RES[i]<=.001)deplete(i)}}
function mineOne(b){let bi=-1,bv=0;forReach(b,i=>{if(RES[i]>bv){bv=RES[i];bi=i}});if(bi<0)return 0;const use=oreUse(b)/veinMul(b.ore);
  if(bv<use&&seededTile(bi))return -1;RES[bi]-=use;if(RES[bi]<=.001){if(seededTile(bi))RES[bi]=Math.max(0,RES[bi]);deplete(bi)}return 1}
function reachLeft(b){let n=0;forReach(b,i=>n+=RES[i]);return Math.round(n*veinMul(b.ore)/oreUse(b))}
function resDiff(){const o=[];if(!RES)return o;for(let i=0;i<RES.length;i++)if(RES[i]!==RES0[i])o.push(i,Math.max(0,Math.round(RES[i]*10)/10));return o}
function makeStars(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),R=mulberry(7);
  g.fillStyle=BI().sky;g.fillRect(0,0,512,512);
  for(let i=0;i<5;i++){const x=R()*512,y=R()*512,r=90+R()*160,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%2?'rgba(80,60,150,.16)':'rgba(40,120,130,.10)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,512,512)}
  if(BIOME==='winter')for(let k=0;k<3;k++){const y0=90+k*150;for(let x=0;x<512;x+=4){const y=y0+Math.sin(x/60+k*2)*28+Math.sin(x/23+k)*8,gr=g.createLinearGradient(0,y-50,0,y+10);gr.addColorStop(0,'rgba(80,255,190,0)');gr.addColorStop(.75,k%2?'rgba(120,180,255,.13)':'rgba(90,255,190,.14)');gr.addColorStop(1,'rgba(90,255,190,0)');g.fillStyle=gr;g.fillRect(x,y-50,4,60)}}
  for(let i=0;i<260;i++){const x=R()*512,y=R()*512,s=R()*R()*1.8+.3;g.fillStyle=`rgba(${220+R()*35|0},${215+R()*40|0},255,${.25+R()*.7})`;g.beginPath();g.arc(x,y,s,0,7);g.fill()}
  starPat=ctx.createPattern(c,'repeat');
}

// ================= drawing: items =================
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function ingot(g,r,c1,c2){
  g.beginPath();g.moveTo(-r*.88,r*.48);g.lineTo(r*.88,r*.48);g.lineTo(r*.58,-r*.42);g.lineTo(-r*.58,-r*.42);g.closePath();g.fillStyle=c1;g.fill();g.stroke();
  g.beginPath();g.moveTo(-r*.58,-r*.42);g.lineTo(r*.58,-r*.42);g.lineTo(r*.44,-r*.08);g.lineTo(-r*.44,-r*.08);g.closePath();g.fillStyle=c2;g.fill();
}
function drawItem(g,t,r){
  if(ITEMS[t]&&ITEMS[t].dense){drawDense(g,t,r);return}
  g.lineJoin='round';g.lineCap='round';g.lineWidth=r*.13;g.strokeStyle='rgba(8,6,16,.9)';
  const o=ORE_COL[t];
  if(o){
    g.beginPath();const n=7;for(let i=0;i<n;i++){const a=i/n*6.283+.3,q=r*(.78+.22*((i*37%5)/4));const X=Math.cos(a)*q,Y=Math.sin(a)*q*.86;i?g.lineTo(X,Y):g.moveTo(X,Y)}
    g.closePath();g.fillStyle=o[0];g.fill();g.stroke();
    g.beginPath();g.moveTo(-r*.48,-r*.12);g.lineTo(-r*.08,-r*.56);g.lineTo(r*.36,-r*.26);g.lineTo(r*.04,r*.06);g.closePath();g.fillStyle=o[1];g.globalAlpha=t==='carbon'?.55:.8;g.fill();g.globalAlpha=1;
    return;
  }
  switch(t){
    case 'iron':ingot(g,r,'#8e98b2','#cbd3e6');break;
    case 'copper':ingot(g,r,'#c96a3a','#f6a978');break;
    case 'steel':ingot(g,r,'#545d78','#a3adc7');g.beginPath();g.moveTo(-r*.5,r*.2);g.lineTo(r*.5,r*.2);g.strokeStyle='#e1e7f5';g.lineWidth=r*.08;g.stroke();break;
    case 'glass':rr(g,-r*.7,-r*.7,r*1.4,r*1.4,r*.22);g.fillStyle='rgba(170,228,244,.82)';g.fill();g.stroke();g.beginPath();g.moveTo(-r*.35,r*.25);g.lineTo(r*.25,-r*.35);g.strokeStyle='#fff';g.lineWidth=r*.13;g.stroke();break;
    case 'gear':{
      g.beginPath();const n=8;for(let i=0;i<n*2;i++){const a0=i/(n*2)*6.283,q=i%2?r*.68:r*.95;g.arc(0,0,q,a0,a0+6.283/(n*2))}
      g.closePath();g.fillStyle='#a3abc0';g.fill();g.stroke();g.beginPath();g.arc(0,0,r*.27,0,7);g.fillStyle='#2a2638';g.fill();break;}
    case 'wire':
      for(const [w,c] of [[r*.34,'rgba(8,6,16,.9)'],[r*.18,'#ec9a5e']]){g.lineWidth=w;g.strokeStyle=c;for(let i=0;i<3;i++){g.beginPath();g.ellipse(-r*.42+i*r*.42,0,r*.3,r*.62,0,0,7);g.stroke()}}
      break;
    case 'circuit':
      rr(g,-r*.88,-r*.68,r*1.76,r*1.36,r*.14);g.fillStyle='#1f7d55';g.fill();g.stroke();
      g.strokeStyle='#f3c25a';g.lineWidth=r*.09;g.beginPath();g.moveTo(-r*.7,-r*.35);g.lineTo(-r*.3,-r*.35);g.moveTo(-r*.7,r*.35);g.lineTo(-r*.3,r*.35);g.moveTo(r*.3,0);g.lineTo(r*.7,0);g.moveTo(r*.3,-r*.4);g.lineTo(r*.7,-r*.4);g.stroke();
      rr(g,-r*.32,-r*.32,r*.64,r*.64,r*.08);g.fillStyle='#161424';g.fill();break;
    case 'lens':{
      const gr=g.createRadialGradient(-r*.25,-r*.25,r*.05,0,0,r*.85);gr.addColorStop(0,'#f2fdff');gr.addColorStop(.5,'#7fd6ea');gr.addColorStop(1,'#2a8db0');
      g.beginPath();g.arc(0,0,r*.82,0,7);g.fillStyle=gr;g.fill();g.stroke();g.beginPath();g.arc(0,0,r*.55,3.6,4.6);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=r*.1;g.stroke();break;}
    case 'motor':
      g.fillStyle='#d4dae8';g.fillRect(r*.6,-r*.12,r*.35,r*.24);
      rr(g,-r*.82,-r*.56,r*1.5,r*1.12,r*.28);g.fillStyle='#7f89a2';g.fill();g.stroke();
      g.fillStyle='#f08a3c';g.fillRect(-r*.2,-r*.56,r*.32,r*1.12);break;
    case 'prism':{
      const gr=g.createLinearGradient(-r,0,r,0);gr.addColorStop(0,'#ff7fb0');gr.addColorStop(.35,'#ffd66e');gr.addColorStop(.65,'#72e3b2');gr.addColorStop(1,'#73b5ff');
      g.beginPath();g.moveTo(0,-r*.88);g.lineTo(r*.9,r*.66);g.lineTo(-r*.9,r*.66);g.closePath();g.fillStyle=gr;g.fill();g.stroke();
      g.beginPath();g.moveTo(0,-r*.6);g.lineTo(-r*.45,r*.4);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=r*.08;g.stroke();break;}
    case 'ember':{
      const gr=g.createRadialGradient(-r*.2,-r*.25,r*.05,0,0,r*.95);gr.addColorStop(0,'#ffe8bf');gr.addColorStop(.4,'#ff6a3d');gr.addColorStop(1,'#4e1730');
      g.beginPath();g.moveTo(0,-r*.92);g.lineTo(r*.66,-r*.12);g.lineTo(r*.38,r*.82);g.lineTo(-r*.42,r*.76);g.lineTo(-r*.7,-r*.06);g.closePath();g.fillStyle=gr;g.fill();g.stroke();
      g.beginPath();g.moveTo(-r*.25,-r*.2);g.lineTo(r*.15,-r*.55);g.strokeStyle='rgba(255,240,210,.8)';g.lineWidth=r*.09;g.stroke();break;}
    case 'nova':{
      const gr=g.createRadialGradient(-r*.15,-r*.2,r*.05,0,0,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,'#e6d2ff');gr.addColorStop(.75,'#8a5cff');gr.addColorStop(1,'#2a1a5e');
      g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*.42:r*.95;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath();g.fillStyle=gr;g.fill();g.stroke();
      g.beginPath();g.arc(0,0,r*.16,0,7);g.fillStyle='#fff';g.fill();break;}
    case 'wafer':{const gr=g.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,'#5a5f8a');gr.addColorStop(.5,'#c4ccff');gr.addColorStop(1,'#3b3f66');g.beginPath();g.arc(0,0,r*.85,0,7);g.fillStyle=gr;g.fill();g.stroke();g.strokeStyle='rgba(30,30,60,.55)';g.lineWidth=r*.05;g.beginPath();for(let k=-2;k<=2;k++){g.moveTo(k*r*.3,-r*.7);g.lineTo(k*r*.3,r*.7);g.moveTo(-r*.7,k*r*.3);g.lineTo(r*.7,k*r*.3)}g.stroke();break;}
    case 'film':{g.save();g.rotate(-.3);rr(g,-r*.9,-r*.55,r*1.8,r*1.1,r*.12);g.fillStyle='#2a4fb0';g.fill();g.stroke();g.strokeStyle='#9fd0ff';g.lineWidth=r*.07;g.beginPath();g.moveTo(-r*.6,-r*.2);g.lineTo(r*.5,-r*.2);g.moveTo(-r*.6,r*.15);g.lineTo(r*.2,r*.15);g.stroke();g.restore();break;}
    case 'composite':{for(let i=2;i>=0;i--){rr(g,-r*.85+i*r*.1,-r*.7+i*r*.3,r*1.5,r*.5,r*.1);g.fillStyle=['#6f7a96','#9aa6c2','#c9d2e8'][i];g.fill();g.stroke()}break;}
    case 'coil':{g.lineWidth=r*.44;g.beginPath();g.arc(0,0,r*.55,0,7);g.stroke();g.strokeStyle='#e88a55';g.lineWidth=r*.3;g.beginPath();g.arc(0,0,r*.55,0,7);g.stroke();g.strokeStyle='#ffc39a';g.lineWidth=r*.06;for(let k=0;k<8;k++){const a=k/8*6.283;g.beginPath();g.moveTo(Math.cos(a)*r*.42,Math.sin(a)*r*.42);g.lineTo(Math.cos(a)*r*.68,Math.sin(a)*r*.68);g.stroke()}g.fillStyle='#2a2638';g.beginPath();g.arc(0,0,r*.24,0,7);g.fill();break;}
    case 'photonic':{rr(g,-r*.75,-r*.75,r*1.5,r*1.5,r*.18);g.fillStyle='#1f2440';g.fill();g.stroke();const gr=g.createRadialGradient(0,0,0,0,0,r*.6);gr.addColorStop(0,'#ffffff');gr.addColorStop(.4,'#9fe8ff');gr.addColorStop(1,'rgba(159,232,255,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,r*.6,0,7);g.fill();g.strokeStyle='#9fe8ff';g.lineWidth=r*.07;g.beginPath();g.moveTo(-r*.75,0);g.lineTo(-r*.32,0);g.moveTo(r*.32,0);g.lineTo(r*.75,0);g.moveTo(0,-r*.75);g.lineTo(0,-r*.32);g.moveTo(0,r*.32);g.lineTo(0,r*.75);g.stroke();break;}
    case 'lattice':{const pts=[];for(let k=0;k<6;k++){const a=k/6*6.283-1.5708;pts.push([Math.cos(a)*r*.88,Math.sin(a)*r*.88])}g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();const gr=g.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,'#f3c25a');gr.addColorStop(.5,'#c99bff');gr.addColorStop(1,'#7ff0d0');g.fillStyle=gr;g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=r*.06;g.beginPath();pts.forEach(q=>{g.moveTo(0,0);g.lineTo(q[0],q[1])});g.stroke();break;}
    case 'frame':
      rr(g,-r*.8,-r*.8,r*1.6,r*1.6,r*.12);g.fillStyle='#8a94b0';g.fill();g.stroke();
      rr(g,-r*.46,-r*.46,r*.92,r*.92,r*.06);g.fillStyle='#2a2638';g.fill();
      g.beginPath();g.moveTo(-r*.46,-r*.46);g.lineTo(r*.46,r*.46);g.strokeStyle='#c8d0e6';g.lineWidth=r*.16;g.stroke();break;
    case 'processor':
      g.strokeStyle='#f3c25a';g.lineWidth=r*.1;g.beginPath();for(let k=-1;k<=1;k++){const o=k*r*.38;g.moveTo(o,-r*.95);g.lineTo(o,r*.95);g.moveTo(-r*.95,o);g.lineTo(r*.95,o)}g.stroke();
      rr(g,-r*.66,-r*.66,r*1.32,r*1.32,r*.14);g.fillStyle='#2c2748';g.fill();g.strokeStyle='rgba(8,6,16,.9)';g.lineWidth=r*.12;g.stroke();
      rr(g,-r*.3,-r*.3,r*.6,r*.6,r*.08);g.fillStyle='#6fe0c0';g.fill();break;
    case 'servo':
      g.fillStyle='#d4dae8';g.fillRect(r*.2,-r*.9,r*.22,r*.6);
      rr(g,-r*.85,-r*.35,r*1.7,r*1.05,r*.3);g.fillStyle='#e08a3c';g.fill();g.stroke();
      g.beginPath();g.arc(r*.3,-r*.35,r*.36,0,7);g.fillStyle='#8f99b2';g.fill();g.stroke();
      g.beginPath();g.arc(-r*.35,r*.17,r*.18,0,7);g.fillStyle='#2a2638';g.fill();break;
    case 'husk':{
      g.beginPath();g.ellipse(0,0,r*.8,r*.66,-.4,0,7);g.fillStyle='#4a4058';g.fill();g.stroke();
      g.beginPath();g.ellipse(-r*.05,-r*.02,r*.5,r*.38,-.4,0,7);g.fillStyle='#1c1626';g.fill();
      g.beginPath();g.ellipse(-r*.25,-r*.3,r*.22,r*.1,-.4,0,7);g.fillStyle='rgba(216,180,255,.45)';g.fill();
      g.strokeStyle='rgba(216,180,255,.35)';g.lineWidth=r*.06;g.beginPath();g.moveTo(r*.25,r*.1);g.lineTo(r*.55,r*.35);g.moveTo(r*.35,-r*.4);g.lineTo(r*.6,-r*.2);g.stroke();break;}
    case 'aether':{
      const gr=g.createRadialGradient(-r*.2,-r*.2,r*.05,0,0,r*.85);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,'#d8a8ff');gr.addColorStop(1,'#6a2fc0');
      g.beginPath();g.arc(0,0,r*.72,0,7);g.fillStyle=gr;g.fill();g.stroke();
      g.beginPath();g.ellipse(0,0,r*.98,r*.32,-.5,0,7);g.strokeStyle='#f0d8ff';g.lineWidth=r*.09;g.stroke();break;}
    case 'rare':{
      g.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283+.2,q=r*(.7+.25*((i*53%7)/6));g.lineTo(Math.cos(a)*q,Math.sin(a)*q*.85)}g.closePath();g.fillStyle='#5f6f6a';g.fill();g.stroke();
      for(const [x,y,c] of [[-.3,-.2,'#7ff0d0'],[.25,-.3,'#ff9fd0'],[.1,.25,'#ffd66e'],[-.35,.3,'#9fe8ff']]){g.beginPath();g.moveTo(r*x,r*(y-.14));g.lineTo(r*(x+.11),r*y);g.lineTo(r*x,r*(y+.14));g.lineTo(r*(x-.11),r*y);g.closePath();g.fillStyle=c;g.fill()}break;}
    case 'slag':{
      g.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,q=r*(.62+.3*((i*29%5)/4));g.lineTo(Math.cos(a)*q,Math.sin(a)*q*.8)}g.closePath();g.fillStyle='#3e3640';g.fill();g.stroke();
      g.fillStyle='rgba(255,140,70,.75)';for(const [x,y] of [[-.25,-.15],[.2,.1],[-.05,.3]]){g.beginPath();g.arc(r*x,r*y,r*.08,0,7);g.fill()}
      g.fillStyle='rgba(20,16,24,.8)';for(const [x,y] of [[.25,-.3],[-.4,.15]]){g.beginPath();g.arc(r*x,r*y,r*.1,0,7);g.fill()}break;}
    case 'voidglass':{rr(g,-r*.7,-r*.7,r*1.4,r*1.4,r*.22);const gr=g.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,'#b9a2ff');gr.addColorStop(.5,'#4b2fa0');gr.addColorStop(1,'#1a1040');g.fillStyle=gr;g.fill();g.stroke();g.beginPath();g.moveTo(-r*.35,r*.25);g.lineTo(r*.25,-r*.35);g.strokeStyle='#e8dcff';g.lineWidth=r*.13;g.stroke();break;}
    case 'slagcrete':{rr(g,-r*.85,-r*.55,r*1.7,r*1.1,r*.12);g.fillStyle='#8a8494';g.fill();g.stroke();g.fillStyle='#5e5866';for(const [x,y,q] of [[-.5,-.2,.09],[-.1,.15,.07],[.35,-.25,.08],[.5,.25,.06],[-.45,.3,.06],[.1,-.3,.05]]){g.beginPath();g.arc(r*x,r*y,r*q,0,7);g.fill()}g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=r*.06;g.beginPath();g.moveTo(-r*.7,-r*.42);g.lineTo(r*.7,-r*.42);g.stroke();break;}
    case 'magnet':{g.lineWidth=r*.62;g.beginPath();g.arc(0,-r*.05,r*.5,Math.PI,0);g.lineTo(r*.5,r*.6);g.moveTo(-r*.5,r*.6);g.lineTo(-r*.5,-r*.05);g.stroke();
      g.strokeStyle='#e04848';g.lineWidth=r*.4;g.beginPath();g.arc(0,-r*.05,r*.5,Math.PI,0);g.lineTo(r*.5,r*.3);g.moveTo(-r*.5,r*.3);g.lineTo(-r*.5,-r*.05);g.stroke();
      g.fillStyle='#d4dae8';g.fillRect(-r*.7,r*.3,r*.4,r*.34);g.fillRect(r*.3,r*.3,r*.4,r*.34);break;}
    case 'voidlens':{const gr=g.createRadialGradient(-r*.25,-r*.25,r*.05,0,0,r*.85);gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#a88bff');gr.addColorStop(1,'#3a1f8a');
      g.beginPath();g.arc(0,0,r*.82,0,7);g.fillStyle=gr;g.fill();g.stroke();g.beginPath();g.arc(0,0,r*.55,3.6,4.6);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=r*.1;g.stroke();
      g.beginPath();g.arc(0,0,r*.82,0,7);g.strokeStyle='#d8c8ff';g.lineWidth=r*.07;g.stroke();break;}
    case 'voidcell':{rr(g,-r*.5,-r*.8,r*1,r*1.6,r*.2);g.fillStyle='#2a1f50';g.fill();g.stroke();g.fillStyle='#d4dae8';g.fillRect(-r*.22,-r*.98,r*.44,r*.18);
      const gr=g.createLinearGradient(0,r*.6,0,-r*.6);gr.addColorStop(0,'#8a6bff');gr.addColorStop(1,'#e0d4ff');rr(g,-r*.32,-r*.6,r*.64,r*1.2,r*.12);g.fillStyle=gr;g.fill();
      g.strokeStyle='#2a1f50';g.lineWidth=r*.1;g.beginPath();g.moveTo(-r*.32,0);g.lineTo(r*.32,0);g.moveTo(-r*.32,-r*.3);g.lineTo(r*.32,-r*.3);g.moveTo(-r*.32,r*.3);g.lineTo(r*.32,r*.3);g.stroke();break;}
    case 'gyro':{g.beginPath();g.arc(0,0,r*.85,0,7);g.fillStyle='#2a2638';g.fill();g.stroke();
      g.strokeStyle='#f3c25a';g.lineWidth=r*.12;g.beginPath();g.ellipse(0,0,r*.72,r*.32,.5,0,7);g.stroke();g.strokeStyle='#c8d0e6';g.beginPath();g.ellipse(0,0,r*.32,r*.72,.5,0,7);g.stroke();
      g.beginPath();g.arc(0,0,r*.16,0,7);g.fillStyle='#e04848';g.fill();break;}
    case 'hull':{g.beginPath();g.moveTo(-r*.85,-r*.5);g.quadraticCurveTo(0,-r*.95,r*.85,-r*.5);g.lineTo(r*.85,r*.55);g.quadraticCurveTo(0,r*.15,-r*.85,r*.55);g.closePath();g.fillStyle='#b8c0d6';g.fill();g.stroke();
      g.fillStyle='#5e667e';for(const x of [-.55,-.18,.18,.55]){g.beginPath();g.arc(r*x,-r*.38+Math.abs(x)*r*.1,r*.06,0,7);g.fill();g.beginPath();g.arc(r*x,r*.35+Math.abs(x)*r*.1,r*.06,0,7);g.fill()}break;}
    case 'guidance':{g.strokeStyle='#d4dae8';g.lineWidth=r*.08;g.beginPath();g.moveTo(r*.4,-r*.45);g.lineTo(r*.6,-r*.95);g.stroke();g.beginPath();g.arc(r*.6,-r*.95,r*.1,0,7);g.fillStyle='#ff7378';g.fill();
      g.strokeStyle='rgba(8,6,16,.9)';g.lineWidth=r*.13;rr(g,-r*.85,-r*.5,r*1.7,r*1.2,r*.16);g.fillStyle='#4a5470';g.fill();g.stroke();
      rr(g,-r*.6,-r*.3,r*.8,r*.6,r*.08);g.fillStyle='#0f2a22';g.fill();g.strokeStyle='#72e3b2';g.lineWidth=r*.07;g.beginPath();g.moveTo(-r*.5,r*.1);g.lineTo(-r*.3,-r*.1);g.lineTo(-r*.1,r*.05);g.lineTo(r*.1,-r*.15);g.stroke();
      g.fillStyle='#f3c25a';g.beginPath();g.arc(r*.5,r*.25,r*.1,0,7);g.fill();break;}
    case 'iridium':{g.beginPath();for(let k=0;k<7;k++){const a=k/7*6.283,rr2=r*(.7+.25*Math.sin(k*2.3));g.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}g.closePath();
      const gr=g.createLinearGradient(-r,-r,r,r);gr.addColorStop(0,'#f2f4ff');gr.addColorStop(.5,'#a9b8d8');gr.addColorStop(1,'#5a6790');g.fillStyle=gr;g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(-r*.25,-r*.25,r*.14,0,7);g.fill();g.fillStyle='#ff9ad9';g.beginPath();g.arc(r*.3,r*.2,r*.1,0,7);g.fill();break;}
    case 'heavy':{g.beginPath();g.moveTo(-r*.85,r*.4);g.lineTo(-r*.45,-r*.45);g.lineTo(r*.55,-r*.45);g.lineTo(r*.85,r*.4);g.closePath();
      const gr=g.createLinearGradient(0,-r*.5,0,r*.5);gr.addColorStop(0,'#9aa3b8');gr.addColorStop(1,'#3e4456');g.fillStyle=gr;g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-r*.35,-r*.35,r*.7,r*.12);g.fillStyle='#5a3a8a';g.fillRect(-r*.85,r*.4,r*1.7,r*.18);break;}
    case 'magma':{g.beginPath();g.moveTo(0,-r*.9);g.lineTo(r*.75,-r*.1);g.lineTo(r*.35,r*.85);g.lineTo(-r*.45,r*.8);g.lineTo(-r*.8,-r*.05);g.closePath();
      const gr=g.createRadialGradient(0,r*.1,r*.05,0,0,r*.9);gr.addColorStop(0,'#ffe08a');gr.addColorStop(.45,'#ff7a3a');gr.addColorStop(1,'#5a1a2a');g.fillStyle=gr;g.fill();g.stroke();
      g.strokeStyle='rgba(255,240,200,.85)';g.lineWidth=r*.08;g.beginPath();g.moveTo(-r*.3,-r*.3);g.lineTo(r*.1,-r*.55);g.stroke();break;}
    case 'he3':{rr(g,-r*.45,-r*.75,r*.9,r*1.5,r*.4);const gr=g.createLinearGradient(0,-r*.75,0,r*.75);gr.addColorStop(0,'#e8fbff');gr.addColorStop(1,'#5fc8e8');g.fillStyle=gr;g.fill();g.stroke();
      g.fillStyle='#2a2638';g.fillRect(-r*.22,-r*.95,r*.44,r*.22);g.fillStyle='#1c4a5a';g.font=`bold ${r*.6}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('³He',0,r*.1);break;}
    case 'quantum':{rr(g,-r*.75,-r*.75,r*1.5,r*1.5,r*.18);g.fillStyle='#1c1830';g.fill();g.stroke();
      g.strokeStyle='#9fe8ff';g.lineWidth=r*.08;for(let k=0;k<3;k++){g.beginPath();g.ellipse(0,0,r*.55,r*.2,k*1.047,0,7);g.stroke()}
      g.beginPath();g.arc(0,0,r*.14,0,7);g.fillStyle='#ff7ad9';g.fill();
      g.fillStyle='#f3c25a';for(let k=0;k<4;k++){g.fillRect(-r*.95,-r*.5+k*r*.3,r*.2,r*.1);g.fillRect(r*.75,-r*.5+k*r*.3,r*.2,r*.1)}break;}
    case 'fusion':{g.beginPath();g.arc(0,0,r*.82,0,7);g.fillStyle='#2a2638';g.fill();g.stroke();
      const gr=g.createRadialGradient(0,0,r*.05,0,0,r*.55);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#ffd27a');gr.addColorStop(1,'rgba(255,120,60,.2)');g.beginPath();g.arc(0,0,r*.55,0,7);g.fillStyle=gr;g.fill();
      g.strokeStyle='#7fd7ff';g.lineWidth=r*.1;g.beginPath();g.arc(0,0,r*.68,0,7);g.stroke();break;}
    case 'kitf':case 'kitv':case 'kits':{const col={kitf:['#ff6a6a','#ffc4c4'],kitv:['#9a6bff','#dccbff'],kits:['#f3c25a','#fff1c4']}[t];
      g.beginPath();g.moveTo(-r*.22,-r*.85);g.lineTo(r*.22,-r*.85);g.lineTo(r*.22,-r*.3);g.lineTo(r*.75,r*.7);g.quadraticCurveTo(r*.78,r*.85,r*.6,r*.85);g.lineTo(-r*.6,r*.85);g.quadraticCurveTo(-r*.78,r*.85,-r*.75,r*.7);g.lineTo(-r*.22,-r*.3);g.closePath();g.fillStyle='rgba(220,230,255,.35)';g.fill();g.stroke();
      g.save();g.clip();g.fillStyle=col[0];g.fillRect(-r,r*.12,r*2,r);g.fillStyle=col[1];g.beginPath();g.arc(-r*.15,r*.45,r*.09,0,7);g.arc(r*.2,r*.6,r*.06,0,7);g.fill();g.restore();
      g.fillStyle='#d4dae8';g.fillRect(-r*.3,-r*.95,r*.6,r*.16);break;}
    case 'shell':{// an artillery shell, standing on its base: brass case, red driving band, steel ogive nose
      g.save();g.rotate(-.5);
      const cs=g.createLinearGradient(-r*.36,0,r*.36,0);cs.addColorStop(0,'#8a5a1c');cs.addColorStop(.45,'#f3c25a');cs.addColorStop(1,'#7a4a14');
      rr(g,-r*.34,-r*.05,r*.68,r*.9,r*.08);g.fillStyle=cs;g.fill();g.stroke();
      g.fillStyle='#5a3a10';g.fillRect(-r*.38,r*.72,r*.76,r*.14);g.strokeRect(-r*.38,r*.72,r*.76,r*.14);
      const ns=g.createLinearGradient(-r*.34,0,r*.34,0);ns.addColorStop(0,'#4a5266');ns.addColorStop(.45,'#c9d1e4');ns.addColorStop(1,'#3e4456');
      g.beginPath();g.moveTo(-r*.34,-r*.05);g.lineTo(-r*.34,-r*.32);g.quadraticCurveTo(-r*.3,-r*.8,0,-r*.98);g.quadraticCurveTo(r*.3,-r*.8,r*.34,-r*.32);g.lineTo(r*.34,-r*.05);g.closePath();g.fillStyle=ns;g.fill();g.stroke();
      g.fillStyle='#d94a4a';g.fillRect(-r*.36,-r*.16,r*.72,r*.13);g.strokeRect(-r*.36,-r*.16,r*.72,r*.13);
      g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-r*.2,r*.05,r*.08,r*.6);g.restore();break;}
    case 'petal':{
      const gr=g.createLinearGradient(0,-r,0,r);gr.addColorStop(0,'#fff4c4');gr.addColorStop(.5,'#f3c25a');gr.addColorStop(1,'#b97a17');
      g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.98,0,0,r);g.quadraticCurveTo(-r*.98,0,0,-r);g.fillStyle=gr;g.fill();g.stroke();
      g.beginPath();g.moveTo(0,-r*.7);g.lineTo(0,r*.7);g.strokeStyle='rgba(255,250,225,.85)';g.lineWidth=r*.07;g.stroke();break;}
  }
}
const SPR={},ICON={},ICON_B={};
function drawDense(g,t,r){const bt=ITEMS[t].dense;
  g.save();g.translate(-r*.18,r*.16);g.scale(.74,.74);drawItem(g,bt,r);g.restore();g.save();g.translate(r*.14,-r*.14);g.scale(.74,.74);drawItem(g,bt,r);g.restore();
  const tr=ITEMS[t].tier;g.beginPath();g.arc(r*.58,r*.58,r*.36,0,7);g.fillStyle=DN_COL[tr];g.fill();g.lineWidth=r*.08;g.strokeStyle='rgba(8,6,16,.9)';g.stroke();
  g.fillStyle=tr===1?'#fff':'#1a1420';g.font=`800 ${r*.48}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(DW[tr]),r*.58,r*.6);g.textAlign='left';g.textBaseline='alphabetic'}
function makeSprites(){
  for(const t of ITEM_ORDER){
    const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);drawItem(g,t,26);SPR[t]=c;ICON[t]=c.toDataURL();
  }
}

// ================= drawing: buildings =================
function base(g,x,y,s,fill,ins){const i=s*(ins||.07);rr(g,x+i,y+i,s-2*i,s-2*i,s*.17);g.fillStyle=fill||'#45406a';g.fill();g.lineWidth=Math.max(1,s*.035);g.strokeStyle='#7d75b4';g.stroke()}
function port(g,b,x,y,s,col,ti){
  const w=b.w||1,[dx,dy]=DIRS[b.d],mid=s*((ti!=null?ti:Math.floor((w-1)/2))+.5),cx=x+(dx?s*w/2:mid),cy=y+(dy?s*w/2:mid),px=-dy,py=dx;
  const ex=cx+dx*s*(w/2-.07),ey=cy+dy*s*(w/2-.07),L=s*.24;
  g.beginPath();g.moveTo(ex+px*L,ey+py*L);g.lineTo(ex-px*L,ey-py*L);g.strokeStyle=col;g.lineWidth=Math.max(1.5,s*.075);g.lineCap='round';g.stroke();
  const tx=cx+dx*s*(w/2-.2),ty=cy+dy*s*(w/2-.2),a=s*.07;
  g.beginPath();g.moveTo(tx+dx*a*1.2,ty+dy*a*1.2);g.lineTo(tx-dx*a+px*a,ty-dy*a+py*a);g.lineTo(tx-dx*a-px*a,ty-dy*a-py*a);g.closePath();g.fillStyle=col;g.fill();
}
function arrowTri(g,cx,cy,d,len,w,col){
  const [dx,dy]=DIRS[d],px=-dy,py=dx;
  g.beginPath();g.moveTo(cx+dx*len,cy+dy*len);g.lineTo(cx+dx*(len-w*1.3)+px*w,cy+dy*(len-w*1.3)+py*w);g.lineTo(cx+dx*(len-w*1.3)-px*w,cy+dy*(len-w*1.3)-py*w);g.closePath();g.fillStyle=col;g.fill();
}
let GL=[];
function glow(x,y,r,col,a){GL.push([x,y,r,col,a])}
function drawCore(g,b,x,y,s){
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2;
      rr(g,x+s*.12,y+s*.12,S3-s*.24,S3-s*.24,s*.5);g.fillStyle='#36325a';g.fill();g.lineWidth=s*.05;g.strokeStyle='#7d75b4';g.stroke();
      for(let d=0;d<4;d++){const [dx,dy]=DIRS[d];g.fillStyle='#f3c25a';g.globalAlpha=.55;const L=s*.8,T=s*.07;if(dx)g.fillRect(c3x+dx*(S3/2-s*.2)-T/2,c3y-L/2,T,L);else g.fillRect(c3x-L/2,c3y+dy*(S3/2-s*.2)-T/2,L,T);g.globalAlpha=1}
      g.save();g.translate(c3x,c3y);g.rotate(b.ang);
      g.beginPath();for(let i=0;i<6;i++){const a=i/6*6.283;const X=Math.cos(a)*s*1.05,Y=Math.sin(a)*s*1.05;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.fillStyle='#2b2556';g.fill();g.lineWidth=s*.06;g.strokeStyle='#8c80d8';g.stroke();
      g.setLineDash([s*.25,s*.18]);g.beginPath();g.arc(0,0,s*1.25,0,7);g.strokeStyle='rgba(243,194,90,.55)';g.lineWidth=s*.05;g.stroke();g.setLineDash([]);
      g.restore();
      const gr=g.createRadialGradient(c3x,c3y,0,c3x,c3y,s*.62);gr.addColorStop(0,'#fff6d8');gr.addColorStop(.45,'#f3c25a');gr.addColorStop(1,'rgba(160,110,230,.0)');
      g.beginPath();g.arc(c3x,c3y,s*.62,0,7);g.fillStyle=gr;g.fill();
      const hw=(b.w||3)/2;glow(b.x+hw,b.y+hw,3.2*hw/1.5,'#c9a2ff',.45);glow(b.x+hw,b.y+hw,1.6*hw/1.5,'#f3c25a',.5);
      }
// A tall rocket: nose cone, banded body, fins and engine bell. outline=true draws just the blueprint outline.
function drawRocket(g,cx,top,h,outline){
  const w=h*.24,bt=top+h*.84;
  const body=()=>{g.beginPath();g.moveTo(cx,top);g.bezierCurveTo(cx+w*.62,top+h*.08,cx+w/2,top+h*.2,cx+w/2,top+h*.26);g.lineTo(cx+w/2,bt);g.lineTo(cx-w/2,bt);g.lineTo(cx-w/2,top+h*.26);g.bezierCurveTo(cx-w/2,top+h*.2,cx-w*.62,top+h*.08,cx,top);g.closePath()};
  const fins=()=>{g.beginPath();for(const sd of [-1,1]){g.moveTo(cx+sd*w*.5,bt-h*.18);g.lineTo(cx+sd*w*1.05,bt+h*.02);g.lineTo(cx+sd*w*1.05,bt+h*.08);g.lineTo(cx+sd*w*.5,bt);g.closePath()}};
  if(outline){body();g.strokeStyle='#7ff0d0';g.lineWidth=Math.max(1,h*.012);g.stroke();fins();g.stroke();return}
  g.beginPath();g.moveTo(cx-w*.3,bt);g.lineTo(cx+w*.3,bt);g.lineTo(cx+w*.42,bt+h*.1);g.lineTo(cx-w*.42,bt+h*.1);g.closePath();g.fillStyle='#4a4f66';g.fill();
  fins();g.fillStyle='#d0473f';g.fill();
  body();const gr=g.createLinearGradient(cx-w/2,0,cx+w/2,0);gr.addColorStop(0,'#aeb4c8');gr.addColorStop(.45,'#f4f6fb');gr.addColorStop(1,'#9aa1b8');g.fillStyle=gr;g.fill();
  g.save();body();g.clip();g.fillStyle='#d0473f';g.fillRect(cx-w,top,w*2,h*.17);g.fillStyle='#3a3f58';g.fillRect(cx-w,top+h*.5,w*2,h*.05);g.fillRect(cx-w,top+h*.7,w*2,h*.04);g.fillStyle='#f3c25a';g.fillRect(cx-w,top+h*.2,w*2,h*.025);g.restore();
  body();g.strokeStyle='#3a3f58';g.lineWidth=Math.max(1,h*.01);g.stroke();
  g.beginPath();g.arc(cx,top+h*.34,w*.18,0,7);g.fillStyle='#62d8ff';g.fill();g.strokeStyle='#3a3f58';g.stroke();
}
// ================= painted art =================
// Painted sprites are the building's body; the code still draws everything that moves or tells you something:
// ports, recipes, progress, heat, fuel, charge, stages. "Classic" in Settings switches back to the drawn shapes.
// Classic (drawn) art is the default; the painted sprites are an option in Settings → Art
let ARTON=false;try{ARTON=localStorage.getItem('halo-foundry-art')==='painted'}catch(_){}
function setArt(on){ARTON=!!on;try{localStorage.setItem('halo-foundry-art',on?'painted':'classic')}catch(_){}CHUNKS.clear();makeBuildingIcons();if(S)buildDock()}
const okImg=im=>im&&im.complete&&im.naturalWidth>0;
function artImg(b){if(!ARTON)return null;let im;
  if(b.t==='wreck')im=ART['wreck'+((b.d|0)%3)];else if(b.t==='core'){const w=b.w||3;im=ART['core'+(w>=9?9:w>=7?7:w>=5?5:3)]}else im=ART[b.t];
  return okImg(im)?im:null}
function darkDisc(g,x,y,r,a){if(a<=.01)return;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=`rgba(14,10,26,${a})`;g.fill()}
function hotGlow(g,x,y,r,h,inner,outer){if(h<=.03)return;const o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,inner.replace('A',(.25+.55*h).toFixed(2)));gr.addColorStop(.6,outer.replace('A',(.12+.35*h).toFixed(2)));gr.addColorStop(1,outer.replace('A','0'));g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalCompositeOperation=o}
function progRing(g,x,y,r,p,s,col){g.beginPath();g.arc(x,y,r,-1.5708,-1.5708+6.283*p);g.strokeStyle=col||'#f3c25a';g.lineWidth=Math.max(1.5,s*.07);g.lineCap='round';g.stroke();g.lineCap='butt'}
function recIcon(g,t,x,y,q){if(t&&SPR[t]){g.beginPath();g.arc(x,y,q*.62,0,7);g.fillStyle='rgba(20,16,36,.72)';g.fill();g.drawImage(SPR[t],x-q/2,y-q/2,q,q)}}
function noRec(g,x,y,s){g.beginPath();g.arc(x,y,s*.07,0,7);g.fillStyle='#ff7378';g.fill()}
function pips(g,n,max,x0,y0,dx,r,on,off){for(let i=0;i<max;i++){g.beginPath();g.arc(x0+i*dx,y0,r,0,7);g.fillStyle=i<n?on:off;g.fill()}}
function shimmer(g,x,y,w,b,a){const sh=PW.day;if(sh<=0)return;g.save();g.beginPath();g.rect(x,y,w,w);g.clip();const ph=(((S?S.time:0)*.13+b.x*.11+b.y*.07)%1.6)-.3,gx=x+w*ph,gr=g.createLinearGradient(gx-w*.3,y,gx+w*.3,y+w);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(.5,`rgba(220,235,255,${a*sh})`);gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(x,y,w,w);g.restore()}
// Painted sprites are big (up to 640 px). Each is shrunk once per size bucket instead of being scaled down every
// frame, which is cheaper to draw and doesn't shimmer when zoomed out.
const ARTLOD=new WeakMap();
function artLod(im,px){px*=DPR;const w0=im.naturalWidth||im.width;if(!w0||px*1.6>=w0)return im;let sz=32;while(sz<px*1.3)sz*=2;if(sz*1.4>=w0)return im;
  let m=ARTLOD.get(im);if(!m){m={};ARTLOD.set(im,m)}let c=m[sz];
  if(!c){c=document.createElement('canvas');c.width=sz;c.height=Math.max(1,Math.round(sz*(im.naturalHeight||im.height)/w0));const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(im,0,0,c.width,c.height);m[sz]=c}
  return c}
function drawArt(g,b,x,y,s,im){
  const w=b.w||1,S0=s*w,cx=x+S0/2,cy=y+S0/2,T=S?S.time:0;im=artLod(im,S0);
  const rot=b.t==='wreck'?(b.d|0)*1.5708:B[b.t]&&B[b.t].dir?((b.d|0)-1)*1.5708:0;
  if(rot){g.save();g.translate(cx,cy);g.rotate(rot);g.drawImage(im,-S0/2,-S0/2,S0,S0);g.restore()}else g.drawImage(im,x,y,S0,S0);
  if(b.t==='core'){coreFx(g,b,x,y,s);return}
  switch(b.t){
    case 'drill':case 'deepdrill':{const deep=b.t==='deepdrill',z=S0,oc=ORE_COL[b.ore]||ORE_COL.ferrite,r=z*(deep?.15:.15);
      darkDisc(g,cx,cy,r,.85);g.beginPath();g.arc(cx,cy,r,0,7);g.lineWidth=Math.max(1,z*.035);g.strokeStyle=oc[0];g.stroke();
      g.save();g.translate(cx,cy);g.rotate(b.ang||0);g.fillStyle='#cfc8ef';for(let i=0;i<3;i++){g.rotate(2.094);g.beginPath();g.moveTo(0,-r*.25);g.lineTo(r*.9,-r*.1);g.lineTo(r*.2,r*.35);g.closePath();g.fill()}g.restore();
      g.beginPath();g.arc(cx,cy,r*.22,0,7);g.fillStyle=b.dep?'#ff7378':oc[1];g.fill();
      if(b.dep){g.fillStyle='rgba(10,8,18,.5)';g.fillRect(x,y,z,z)}
      const pc=b.dep?'#6d6690':oc[1];if(deep){const bk={w:2,d:opp(b.d)};port(g,b,x,y,s,pc,0);port(g,b,x,y,s,pc,1);port(g,bk,x,y,s,pc,0);port(g,bk,x,y,s,pc,1)}else port(g,b,x,y,s,pc);break}
    case 'smelter':{const h=b.heat||0;darkDisc(g,cx,cy,s*.2,.6*(1-h));hotGlow(g,cx,cy,s*.34,h,'rgba(255,230,170,A)','rgba(255,120,50,A)');if(h>.05)glow(b.x+.5,b.y+.5,1.1,'#ff9a45',.55*h);port(g,b,x,y,s,'#ffb070');break}
    case 'fab':case 'fab2':{const k=w===2?2:1,r=s*.3*k;
      g.save();g.setLineDash([s*.09*k,s*.06*k]);g.lineDashOffset=-(b.ang||0)*s*.3*k;g.beginPath();g.arc(cx,cy,r,0,7);g.strokeStyle=b.run?'rgba(200,190,255,.9)':'rgba(120,110,180,.6)';g.lineWidth=s*.05*k;g.stroke();g.restore();
      if(b.rec)recIcon(g,b.rec,cx,cy,s*.4*k);else noRec(g,cx,cy,s*k);
      if(b.run){progRing(g,cx,cy,r,b.prog,s*k);glow(b.x+w/2,b.y+w/2,.8*k,'#9f8cff',.3)}
      port(g,b,x,y,s,'#c4baff');break}
    case 'foundry':{const h=b.heat||0;darkDisc(g,cx,cy,s*.62,.55*(1-h));hotGlow(g,cx,cy,s*1.1,h,'rgba(255,235,180,A)','rgba(255,110,40,A)');
      if(b.outT)recIcon(g,dOut(b,b.outT),cx,cy,s*.7);if(h>.05)glow(b.x+1.5,b.y+1.5,2.6,'#ff9a45',.6*h);
      port(g,b,x,y,s,'#ffb070',0);port(g,b,x,y,s,'#ffb070',1);port(g,b,x,y,s,'#ffb070',2);break}
    case 'filmarray':shimmer(g,x,y,S0,b,.32);break;
    case 'solar':shimmer(g,x,y,S0,b,.3);break;
    case 'capacitor':{const f=S&&S.bs?Math.min(1,(S.charge||0)/chargeCap()):.6,o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';
      for(let i=0;i<3;i++){const cx2=x+s*(.62+i*.38),top=y+s*.5,hh=s*1.0,fh=hh*f;if(f>.01){const gr=g.createLinearGradient(0,top+hh-fh,0,top+hh);gr.addColorStop(0,'rgba(127,240,208,.75)');gr.addColorStop(1,'rgba(127,240,208,.25)');g.fillStyle=gr;rr(g,cx2-s*.12,top+hh-fh,s*.24,fh,s*.08);g.fill()}}
      g.globalCompositeOperation=o;glow(b.x+1,b.y+1,1.6,'#7ff0d0',.12+.3*f);break}
    case 'batcher':{const ks=Object.keys(b.st).filter(k=>b.st[k]>0).slice(0,6);
      for(let i=0;i<6;i++){const bx=x+s*(.36+i*.235),f=ks[i]?Math.min(1,b.st[ks[i]]/batCap()):0;if(f>0){g.globalAlpha=.75;g.fillStyle=ITEM_TINT[ks[i]]||'#f3c25a';g.fillRect(bx,y+s*(1.38-.86*f),s*.13,s*.86*f);g.globalAlpha=1}}
      const rk=Object.keys(b.ratio);if(rk.length){const tx=rk.map(k=>b.ratio[k]).join(':');g.font=`700 ${Math.max(7,s*.22)}px ${fontF()}`;g.textAlign='center';g.fillStyle='rgba(20,16,36,.8)';const tw=g.measureText(tx).width;rr(g,x+s-tw/2-s*.08,y+s*.08,tw+s*.16,s*.3,s*.08);g.fill();g.fillStyle='#f3c25a';g.fillText(tx,x+s,y+s*.31);g.textAlign='left'}
      port(g,b,x,y,s,'#f3c25a',0);port(g,b,x,y,s,'#f3c25a',1);break}
    case 'splitter':{const pd=b.pri!=null?[b.d,(b.d+3)&3,(b.d+1)&3][b.pri]:-1;for(const d of [b.d,(b.d+1)&3,(b.d+3)&3])arrowTri(g,cx,cy,d,s*(d===pd?.42:.36),s*(d===pd?.12:.09),d===pd?'#7ff0d0':pd<0&&d===b.d?'#f3c25a':'rgba(230,226,255,.85)');
      g.beginPath();g.arc(cx,cy,s*.08,0,7);g.fillStyle=b.hold?'#f3c25a':'#7d75b4';g.fill();break}
    case 'sorter':{const all=[b.d,(b.d+3)&3,(b.d+1)&3],pk=all[b.sd||0];for(const d of all)arrowTri(g,cx,cy,d,s*.42,s*(d===pk?.1:.07),d===pk?'#f3c25a':'rgba(230,226,255,.8)');if(b.filter)recIcon(g,b.filter,cx,cy,s*.34);break}
    case 'combustor':{const h=b.heat||0;darkDisc(g,cx,cy,s*.16,.5*(1-h));hotGlow(g,cx,cy,s*.32,h,'rgba(255,230,170,A)','rgba(255,100,50,A)');
      for(let i=0;i<8;i++){const a=i/8*6.283-1.57;g.beginPath();g.arc(cx+Math.cos(a)*s*.27,cy+Math.sin(a)*s*.27,s*.03,0,7);g.fillStyle=i<b.fuel?'#e0d6ff':'rgba(40,32,60,.8)';g.fill()}
      if(h>.03)glow(b.x+.5,b.y+.5,1.4,'#ff7a3a',.6*h);port(g,b,x,y,s,'#ff9a6a');break}
    case 'uplink':{const p=((b.ph||0)%1);g.beginPath();g.arc(cx,cy,s*(.1+.32*p),0,7);g.strokeStyle=`rgba(127,230,255,${(1-p)*.85})`;g.lineWidth=s*.04;g.stroke();
      g.beginPath();g.arc(cx,cy,s*.07,0,7);g.fillStyle=b.active?'#c9f6ff':'#4f8aa0';g.fill();if(b.active)glow(b.x+.5,b.y+.5,1.2,'#62d8ff',.5);break}
    case 'relay':{const p=(T*.9+b.x*.13)%1;g.beginPath();g.arc(cx,cy,s*(.14+.3*p),0,7);g.strokeStyle=`rgba(127,240,208,${.85*(1-p)})`;g.lineWidth=s*.04;g.stroke();glow(b.x+.5,b.y+.5,1.1,'#7ff0d0',.3+.1*Math.sin(T*3));break}
    case 'incinerator':{const h=b.heat||0;hotGlow(g,cx,cy,s*.36,h,'rgba(255,220,150,A)','rgba(220,70,30,A)');if(h>.05)glow(b.x+.5,b.y+.5,1.2,'#ff6a3d',.6*h);break}
    case 'turbine':{const h=b.heat||0,R=s*.5;darkDisc(g,cx,cy,R,.4);hotGlow(g,cx,cy,R*1.05,h,'rgba(255,220,160,A)','rgba(255,110,60,A)');
      g.save();g.translate(cx,cy);g.rotate(b.ang||0);for(let i=0;i<7;i++){g.rotate(6.283/7);g.beginPath();g.moveTo(R*.16,-R*.04);g.quadraticCurveTo(R*.6,-R*.42,R*.95,-R*.16);g.lineTo(R*.95,R*.02);g.quadraticCurveTo(R*.55,-R*.14,R*.16,R*.1);g.closePath();g.fillStyle='rgba(222,214,250,.92)';g.fill()}g.restore();
      g.beginPath();g.arc(cx,cy,R*.2,0,7);g.fillStyle='#f3c25a';g.fill();
      pips(g,Math.ceil((b.fuel||0)/2),10,x+s*.55,y+S0-s*.18,s*.21,s*.05,'#e0d6ff','rgba(40,32,60,.8)');if(h>.03)glow(b.x+1.5,b.y+1.5,2.8,'#ff8a45',.5*h);break}
    case 'collector':{const sh=.25+.75*PW.day,o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){const tw=.5+.5*Math.sin(T*1.7+i*1.3+j*2.1);g.globalAlpha=.25*sh*tw;g.drawImage(glowSpr('#cfe8ff'),x+s*(i+.5)-s*.4,y+s*(j+.5)-s*.4,s*.8,s*.8)}
      g.globalAlpha=1;g.globalCompositeOperation=o;glow(b.x+1.5,b.y+1.5,2.6,'#a6dcff',.35*sh);break}
    case 'assembler':{const r=s*.62;g.beginPath();g.arc(cx,cy,r,0,7);g.strokeStyle=b.run?'rgba(200,190,255,.8)':'rgba(110,100,170,.6)';g.lineWidth=s*.06;g.stroke();
      if(b.rec)recIcon(g,b.rec,cx,cy,s*.85);else noRec(g,cx,cy,s*1.4);if(b.run){progRing(g,cx,cy,r,b.prog,s*1.2);glow(b.x+1.5,b.y+1.5,2,'#9f8cff',.3)}port(g,b,x,y,s,'#c4baff');break}
    case 'refinery':{const f=Math.min(1,b.n/(S?refRatio():1000));g.beginPath();g.arc(cx,cy,s*.95,0,7);g.strokeStyle='rgba(30,24,48,.6)';g.lineWidth=s*.12;g.stroke();if(f>0)progRing(g,cx,cy,s*.95,f,s*1.6,'#c99bff');
      if(b.run){hotGlow(g,cx,cy,s*.8,.5+.5*b.prog,'rgba(240,220,255,A)','rgba(180,110,255,A)');g.globalAlpha=.5+.5*b.prog;g.drawImage(SPR.aether,cx-s*.4,cy-s*.4,s*.8,s*.8);g.globalAlpha=1;glow(b.x+1.5,b.y+1.5,2.4,'#c48bff',.5)}
      port(g,b,x,y,s,'#d8b4ff');break}
    case 'reactor':{const h=b.heat||0;darkDisc(g,cx,cy,s*.5,.45*(1-h));hotGlow(g,cx,cy,s*1.0,h,'rgba(255,255,255,A)','rgba(190,120,255,A)');
      g.save();g.translate(cx,cy);for(let k=0;k<3;k++){g.save();g.rotate((b.ang||0)*(k%2?-1:1)+k*1.05);g.beginPath();g.ellipse(0,0,s*1.0,s*.34,0,0,7);g.strokeStyle=`rgba(216,180,255,${.2+.55*h})`;g.lineWidth=s*.045;g.stroke();g.restore()}g.restore();
      pips(g,b.fuel||0,4,cx-s*.75,y+S0-s*.42,s*.5,s*.08,'#e6ccff','rgba(40,30,60,.75)');
      if(h>.03)glow(b.x+1.5,b.y+1.5,3.4,'#b77cff',.6*h);if(b.husk){const q=s*.45;g.drawImage(SPR.husk,cx-q/2,cy+s*.62-q/2,q,q)}port(g,b,x,y,s,'#d8b4ff');break}
    case 'separator':{const f=Math.min(1,b.n/1000);if(f>0)progRing(g,cx,cy,s*.98,f,s*1.6,'#e0b866');
      g.save();g.translate(cx,cy);for(let k=0;k<2;k++){g.save();g.rotate((b.ang||0)*(k%2?-1.3:1)+k);g.setLineDash([s*.1,s*.08]);g.beginPath();g.arc(0,0,s*(.28+k*.2),0,7);g.strokeStyle=['rgba(127,240,208,.8)','rgba(224,184,102,.8)'][k];g.lineWidth=s*.05;g.stroke();g.restore()}g.restore();
      const nx=b.nx||Object.keys(b.oq)[0];if(nx)recIcon(g,nx,cx,cy,s*.42);if(b.run)glow(b.x+1.5,b.y+1.5,2.2,'#e0b866',.4);
      port(g,b,x,y,s,'#e0b866',0);port(g,b,x,y,s,'#e0b866',1);port(g,b,x,y,s,'#e0b866',2);break}
    case 'railterm':{const col=b.role?'#f3c25a':'#7ff0d0',f=Math.min(1,b.q.length/(b.role?800:200));
      if(f>0){g.fillStyle=col+'40';g.fillRect(x+s*.35,y+S0-s*.35-s*.25,(S0-s*.7)*f,s*.18)}
      if(b.q.length)recIcon(g,b.q[0],cx,cy,s*.5);
      if(b.role){port(g,b,x,y,s,col,0);port(g,b,x,y,s,col,1);port(g,b,x,y,s,col,2)}
      if(b.lab!=null){g.font=`800 ${Math.max(8,s*.5)}px ${fontF()}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(20,16,36,.75)';g.beginPath();g.arc(x+s*.48,y+s*.48,s*.36,0,7);g.fill();g.fillStyle=col;g.fillText(TLAB[b.lab],x+s*.48,y+s*.5);g.textAlign='left';g.textBaseline='alphabetic'}
      if(b.active)glow(b.x+1.5,b.y+1.5,2,col,.3);break}
    case 'stock':{const f=b.n?Math.min(1,b.n/STOCK_CAP):0,ix=x+s*.5,iw=S0-s;
      if(f>0){const h=iw*f;g.fillStyle=(b.it&&ITEM_TINT[BASE_OF[b.it]||b.it])||'#c7c2b8';g.globalAlpha=.45;g.fillRect(ix,y+s*.5+iw-h,iw,h);g.globalAlpha=1}
      if(b.it)recIcon(g,b.it,cx,cy,s*.75);port(g,b,x,y,s,'#f3c25a');break}
    case 'ring':{g.beginPath();g.arc(cx,cy,s*1.0,0,7);g.strokeStyle='rgba(243,194,90,.35)';g.lineWidth=s*.07;g.stroke();
      if(b.active){progRing(g,cx,cy,s*1.0,b.prog,s*1.6,'#fff4c4');glow(b.x+1.5,b.y+1.5,2,'#f3c25a',.35)}
      if(b.l>0||b.n>0){recIcon(g,b.l>0?'lattice':'petal',cx,cy,s*.85);glow(b.x+1.5,b.y+1.5,2.4,b.l>0?'#c99bff':'#f3c25a',.55)}
      for(let i=0;i<4;i++){g.beginPath();g.arc(cx-s*.45+i*s*.3,y+S0-s*.28,s*.07,0,7);g.fillStyle=i<(b.l||0)?'#c99bff':i<(b.l||0)+b.n?'#f3c25a':'rgba(40,32,60,.8)';g.fill()}break}
    case 'dock':{const out=(b.bar||[]).filter(q=>q.t>0).length,home=(b.bar||[]).length-out;
      for(let k=0;k<Math.min(home,3);k++){const a=k*2.1+.4;drawShuttle(g,s*.7,cx+Math.cos(a)*s*.48,cy+Math.sin(a)*s*.48,a,k,false,false)}
      g.beginPath();g.arc(cx,cy,s*.1,0,7);g.fillStyle=`rgba(255,180,90,${.5+.5*Math.sin(T*4)})`;g.fill();
      port(g,b,x,y,s,'#c8d4f0',0);port(g,b,x,y,s,'#c8d4f0',1);port(g,b,x,y,s,'#c8d4f0',2);
      if(b.x!=null&&S&&dockOver(b)){const od=(b.d+2)&3,[ux,uy]=DIRS[od],ex=cx+ux*S0*.5,ey=cy+uy*S0*.5,px=-uy,py=ux;
        g.strokeStyle='#8a83b8';g.lineWidth=s*.09;for(const k of [-.9,.9]){g.beginPath();g.moveTo(ex+px*s*k,ey+py*s*k);g.lineTo(ex+ux*s*.7+px*s*k*.5,ey+uy*s*.7+py*s*k*.5);g.stroke()}
        g.beginPath();g.moveTo(ex+ux*s*.7-px*s*.45,ey+uy*s*.7-py*s*.45);g.lineTo(ex+ux*s*.7+px*s*.45,ey+uy*s*.7+py*s*.45);g.stroke();
        for(const k of [-.45,.45]){g.beginPath();g.arc(ex+ux*s*.7+px*s*k,ey+uy*s*.7+py*s*k,s*.09,0,7);g.fillStyle=(Math.floor(T*1.5)%2)?'#ff7378':'#5a2a30';g.fill()}}
      break}
    case 'bore':{const L=S?megaSt('bore'):0;hotGlow(g,cx,cy,s*1.6,L/6,'rgba(255,220,140,A)','rgba(255,110,40,A)');
      g.save();g.translate(cx,cy);g.rotate(b.ang||0);g.strokeStyle='rgba(216,220,234,.85)';g.lineWidth=s*.12;g.lineCap='round';for(let k=0;k<3;k++){g.rotate(2.094);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*1.25);g.stroke()}g.restore();g.lineCap='butt';
      g.beginPath();g.arc(cx,cy,s*.22,0,7);g.fillStyle=L>=6?'#ffd27a':L?'#ff7a3a':'#1c1830';g.fill();if(L)glow(b.x+2.5,b.y+2.5,2.5,'#ff8a3a',.12*L);
      for(const sd of boreSides(b)){const bk={w:5,d:sd};port(g,bk,x,y,s,ITEM_TINT.heavy,1);port(g,bk,x,y,s,ITEM_TINT.magma,2);port(g,bk,x,y,s,ITEM_TINT.he3,3)};break}
    case 'elevator':{const L=S?megaSt('elevator'):0;
      for(let k=0;k<8;k++){const a=k/8*6.283-1.571,lx=cx+Math.cos(a)*s*1.55,ly=cy+Math.sin(a)*s*1.55;g.beginPath();g.arc(lx,ly,s*.15,0,7);g.fillStyle=k<L?'#e6ccff':'rgba(30,26,50,.75)';g.fill();if(k<L)glow(b.x+(lx-x)/s,b.y+(ly-y)/s,.5,'#d8b4ff',.4)}
      g.strokeStyle=`rgba(216,180,255,${.35+.08*L})`;g.lineWidth=s*.09;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,y+s*.15);g.stroke();
      if(L){const q=(T*.25)%1,cy2=cy-(cy-y-s*.4)*q;rr(g,cx-s*.22,cy2-s*.18,s*.44,s*.36,s*.08);g.fillStyle='#f3c25a';g.fill();glow(b.x+2.5,b.y+(cy2-y)/s,.6,'#f3c25a',.5)}break}
    case 'lance':{const L=S?megaSt('lance'):0;for(let k=0;k<L;k++)glow(b.x+2.5,b.y+3.9-k*.55,.45,'#ffd27a',.25+.1*Math.sin(T*3+k));if(L>=MEGA.lance.stages)glow(b.x+2.5,b.y+.5,1.2,'#fff3c0',.55+.3*Math.sin(T*5));break}
    case 'starship':{const L=S?megaSt('starship'):0;if(L<5){const top=y+S0*(.1+.16*L);g.fillStyle='rgba(18,14,34,.72)';g.fillRect(x+s*1.05,top,S0-s*2.1,y+S0-top);
        g.save();g.setLineDash([s*.15,s*.1]);g.strokeStyle='rgba(127,240,208,.7)';g.lineWidth=s*.05;g.beginPath();g.moveTo(x+s*1.1,top);g.lineTo(x+S0-s*1.1,top);g.stroke();g.restore()}
      else{for(const dx of [-.62,0,.62]){glow(b.x+2.5+dx,b.y+4.75,.6,'#7fd7ff',.5+.2*Math.sin(T*6+dx))}}break}
    case 'market':{if(S&&S.mk&&S.mk.timed){const on=S.mk.timed.on,p=.5+.5*Math.sin(T*4);g.beginPath();g.arc(x+S0-s*.6,y+s*.6,s*.25,0,7);g.fillStyle=on?`rgba(255,115,120,${.5+.5*p})`:`rgba(243,194,90,${.5+.5*p})`;g.fill()}
      glow(b.x+2.5,b.y+2.2,1.2,'#ffffff',.12+.06*Math.sin(T*.8));break}
    case 'spaceport':{const need=b.m?padNeed(b.m):null;let have=0,tot=0;if(need){for(const k in need){tot+=need[k];have+=Math.min(need[k],b.h[k]||0)}if(b.m==='kits'){tot+=kitCap();have+=Math.min(kitCap(),kitN(b.h))}}
      const lf=tot?have/tot:0,fuel=need?Math.min(1,(b.h.aether||0)/need.aether):0,hot=b.st&&b.p>.85;
      for(const [tx,ty] of [[x+s*1.0,y+s*1.0],[x+S0-s*1.0,y+s*1.0],[x+s*1.0,y+S0-s*1.0],[x+S0-s*1.0,y+S0-s*1.0]])if(fuel>0){g.beginPath();g.arc(tx,ty,s*.5,-1.5708,-1.5708+6.283*fuel);g.strokeStyle='#e0c4ff';g.lineWidth=s*.12;g.stroke();glow((tx-x)/s+b.x,(ty-y)/s+b.y,.9,'#c99bff',.3*fuel)}
      const blink=.5+.5*Math.sin(T*5);glow(b.x+5.6,b.y+.8,.7,'#ff5a5a',.5*blink);
      if(hot){glow(b.x+3.5,b.y+5.2,2.4,'#ffb070',.75);if(Math.random()<.4&&partRoom(1))PARTS.push({k:'smoke',x:b.x+3.5+(Math.random()-.5)*1.6,y:b.y+5.2,vx:(Math.random()-.5)*1.2,vy:-.2,life:1.6,max:1.6,r:.35})}
      const rh=s*4.4,top=cy-rh*.55,f=b.st?b.p:0;
      g.save();g.globalAlpha*=.3;g.setLineDash([s*.12,s*.1]);drawRocket(g,cx,top,rh,true);g.restore();
      if(f>0){g.save();g.beginPath();g.rect(cx-rh,top+rh*(1-f),rh*2,rh*f+2);g.clip();drawRocket(g,cx,top,rh,false);g.restore();
        g.strokeStyle='rgba(127,240,208,.8)';g.lineWidth=s*.05;g.beginPath();g.moveTo(cx-s*.8,top+rh*(1-f));g.lineTo(cx+s*.8,top+rh*(1-f));g.stroke();glow(b.x+3.5,b.y+3.5-2.4*f+1.2,1.4,'#7ff0d0',.3)}
      if(b.m){const ic={lab:'photonic',kits:'kitf',ring:'lattice',array:'voidlens',ark:'composite',swarm:'fusion'}[b.m]||'hull';g.beginPath();g.arc(cx,y+s*.85,s*.6,0,7);g.fillStyle='rgba(28,24,44,.9)';g.fill();g.strokeStyle='#f3c25a';g.lineWidth=s*.05;g.stroke();const q=s*.85;g.drawImage(SPR[ic],cx-q/2,y+s*.85-q/2,q,q);
        g.fillStyle='rgba(16,14,28,.9)';rr(g,x+s*1.9,y+S0-s*.75,S0-s*3.8,s*.26,s*.13);g.fill();if(lf>0){g.fillStyle=lf>=1?'#72e3b2':'#f3c25a';rr(g,x+s*1.9,y+S0-s*.75,(S0-s*3.8)*lf,s*.26,s*.13);g.fill()}}
      break}
  }
}
// The Core: the painted stage for its size, then a living heart that grows with it — more rings, more conduits, more sparks.
function coreFx(g,b,x,y,s){const w=b.w||3,S0=s*w,cx=x+S0/2,cy=y+S0/2,T=S?S.time:0,u=S0/3,lv=Math.max(0,(w-3)/2),o=g.globalCompositeOperation,ang=b.ang||0;
  g.globalCompositeOperation='lighter';
  // power flowing in along the four gates
  const nC=4*(1+Math.min(2,lv));for(let k=0;k<nC;k++){const d=k%4,lane=Math.floor(k/4),[dx,dy]=DIRS[d],px=-dy,py=dx,off=(lane-(Math.ceil(nC/4)-1)/2)*s*.55,len=S0*.46;
    for(let m=0;m<3;m++){const ph=((T*.45+m/3+k*.17)%1),r=len*(1-ph),mx=cx+dx*r+px*off,my=cy+dy*r+py*off,al=Math.sin(ph*Math.PI)*.8,R=s*(.2+.06*lv);g.globalAlpha=al;g.drawImage(glowSpr('#f3c25a'),mx-R,my-R,R*2,R*2)}}
  g.globalAlpha=1;
  // turning rings, one more for each size
  for(let k=0;k<=lv;k++){const r=u*(.42+.2*k)+s*.05*k,dir=k%2?-1:1;g.save();g.translate(cx,cy);g.rotate(ang*dir*(1+.3*k));g.setLineDash([r*.32,r*.2]);g.beginPath();g.arc(0,0,r,0,7);g.strokeStyle=k%2?'rgba(201,155,255,.55)':'rgba(243,194,90,.6)';g.lineWidth=Math.max(1.2,s*(.06+.015*k));g.stroke();g.restore()}
  // orbiting sparks on the bigger cores
  if(lv>=1){const n=6*lv;for(let k=0;k<n;k++){const a=k/n*6.283+ang*1.6*(k%2?1:-1),r=u*(.62+.12*(k%3))+s*.1*lv,R=s*.16;g.globalAlpha=.55+.45*Math.sin(T*3+k);g.drawImage(glowSpr(k%2?'#c99bff':'#fff0c0'),cx+Math.cos(a)*r-R,cy+Math.sin(a)*r-R,R*2,R*2)}g.globalAlpha=1}
  // the heart
  const pu=.85+.15*Math.sin(T*2.2),R=s*(.36+.14*lv)*pu,gr=g.createRadialGradient(cx,cy,0,cx,cy,R*1.9);gr.addColorStop(0,'rgba(255,250,230,1)');gr.addColorStop(.3,'rgba(255,214,120,.95)');gr.addColorStop(.6,'rgba(243,160,70,.45)');gr.addColorStop(1,'rgba(200,120,255,0)');
  g.fillStyle=gr;g.beginPath();g.arc(cx,cy,R*1.9,0,7);g.fill();
  g.globalCompositeOperation=o;
  const hw=w/2;glow(b.x+hw,b.y+hw,2.6+.9*lv,'#c9a2ff',.32);glow(b.x+hw,b.y+hw,1.3+.3*lv,'#f3c25a',.45)}
// Ore: a painted cluster per tile, placed the same way every time from the tile's own seed
function oreSprAt(i,o){const R=mulberry((i*2654435761)^S.seed^0x5bd1),v=R()*3|0,im=ART[`ore_${ORE_KEYS[o]}${v}`];if(!okImg(im))return null;return [im,R()*6.283,(R()-.5)*.18,(R()-.5)*.18,.78+R()*.2]}
function drawOreLive(g,z,wx0,wy0,wx1,wy1){if(!ARTON||z<26)return;for(let y=wy0;y<wy1;y++)for(let x=wx0;x<wx1;x++){const i=y*W+x,o=ORE[i];if(!o||S.grid[i])continue;const sp=oreSprAt(i,o);if(!sp)continue;
  const [im,a,ox,oy,sc]=sp,q=z*sc,px=w2sx(x+.5+ox),py=w2sy(y+.5+oy);g.setTransform(DPR*Math.cos(a),DPR*Math.sin(a),-DPR*Math.sin(a),DPR*Math.cos(a),DPR*px,DPR*py);g.drawImage(im,-q/2,-q/2,q,q)}
  g.setTransform(DPR,0,0,DPR,0,0)}

function drawMachine(g,b,x,y,s){
  {const im=artImg(b);if(im){drawArt(g,b,x,y,s,im);return}}
  const cx=x+s/2,cy=y+s/2;
  switch(b.t){
    case 'drill':case 'deepdrill':{
      const deep=b.t==='deepdrill',z=deep?s*2:s,cx=x+z/2,cy=y+z/2,s0=s;{const s=z;base(g,x,y,s,deep?'#53435e':'#423d62');const oc=ORE_COL[b.ore]||ORE_COL.ferrite;
      g.beginPath();g.arc(cx,cy,s*.29,0,7);g.fillStyle='#25222f';g.fill();g.lineWidth=s*.06;g.strokeStyle=oc[0];g.stroke();
      g.save();g.translate(cx,cy);g.rotate(b.ang);g.fillStyle='#a69fcc';
      for(let i=0;i<3;i++){g.rotate(2.094);g.beginPath();g.moveTo(0,-s*.05);g.lineTo(s*.22,-s*.02);g.lineTo(s*.05,s*.07);g.closePath();g.fill()}
      g.restore();g.beginPath();g.arc(cx,cy,s*.05,0,7);g.fillStyle=b.dep?'#ff7378':oc[1];g.fill();
      if(deep){g.beginPath();g.arc(cx,cy,s*.37,0,7);g.strokeStyle='#f3c25a';g.lineWidth=s*.035;g.stroke()}
      if(b.dep){g.fillStyle='rgba(10,8,18,.45)';rr(g,x+s*.07,y+s*.07,s*.86,s*.86,s*.17);g.fill()}
      const pc=b.dep?'#6d6690':oc[1];if(deep){const bk={w:2,d:opp(b.d)};port(g,b,x,y,s0,pc,0);port(g,b,x,y,s0,pc,1);port(g,bk,x,y,s0,pc,0);port(g,bk,x,y,s0,pc,1)}else port(g,b,x,y,s,pc)}break;}
    case 'junction':{
      base(g,x,y,s,'#322e4e',.03);
      g.fillStyle='#211e33';g.fillRect(x+s*.03,cy-s*.29,s*.94,s*.58);
      g.fillStyle='#4c4774';g.fillRect(x+s*.03,cy-s*.22,s*.94,s*.44);
      drawLane(g,b.lanes[1],cx,cy,s);drawLane(g,b.lanes[3],cx,cy,s);
      rr(g,cx-s*.31,y+s*.03,s*.62,s*.94,s*.1);g.fillStyle='#3a3557';g.fill();g.strokeStyle='#6a6299';g.lineWidth=Math.max(1,s*.035);g.stroke();
      g.strokeStyle='rgba(243,194,90,.4)';g.lineWidth=Math.max(1,s*.03);g.beginPath();g.moveTo(cx-s*.21,y+s*.12);g.lineTo(cx-s*.21,y+s*.88);g.moveTo(cx+s*.21,y+s*.12);g.lineTo(cx+s*.21,y+s*.88);g.stroke();
      drawLane(g,b.lanes[0],cx,cy,s);drawLane(g,b.lanes[2],cx,cy,s);
      break;}
    case 'smelter':{
      base(g,x,y,s,'#4a405e');const h=b.heat;
      const gr=g.createRadialGradient(cx,cy,0,cx,cy,s*.27);gr.addColorStop(0,h>.05?`rgba(255,${200+40*h|0},${120+60*h|0},${.35+.65*h})`:'#2a1e2b');gr.addColorStop(.7,h>.05?`rgba(240,120,50,${.25+.6*h})`:'#21171f');gr.addColorStop(1,'#1a1220');
      g.beginPath();g.arc(cx,cy,s*.26,0,7);g.fillStyle=gr;g.fill();g.lineWidth=s*.05;g.strokeStyle='#5b4060';g.stroke();
      if(h>.05)glow(b.x+.5,b.y+.5,1.1,'#ff9a45',.55*h);
      port(g,b,x,y,s,'#ffb070');break;}
    case 'fab':{
      base(g,x,y,s,'#423d6c');
      g.save();g.setLineDash([s*.09,s*.06]);g.lineDashOffset=-b.ang*s*.3;g.beginPath();g.arc(cx,cy,s*.32,0,7);g.strokeStyle=b.run?'#9f95e6':'#5d5790';g.lineWidth=s*.06;g.stroke();g.restore();
      if(b.rec){const q=s*.42;g.drawImage(SPR[b.rec],cx-q/2,cy-q/2,q,q)}
      else{g.fillStyle='#ff7378';g.beginPath();g.arc(cx,cy,s*.06,0,7);g.fill()}
      if(b.run){g.beginPath();g.arc(cx,cy,s*.32,-1.5708,-1.5708+6.283*b.prog);g.strokeStyle='#f3c25a';g.lineWidth=s*.06;g.stroke();glow(b.x+.5,b.y+.5,.8,'#9f8cff',.25)}
      port(g,b,x,y,s,'#c4baff');break;}
    case 'foundry':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,h=b.heat;
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.35);g.fillStyle='#4a3a52';g.fill();g.lineWidth=s*.05;g.strokeStyle='#a07a6a';g.stroke();
      for(let i=0;i<3;i++){g.fillStyle='#3a2c3c';rr(g,x+s*(.5+i)-s*.28,y+s*.22,s*.56,s*.42,s*.1);g.fill()}
      const gr=g.createRadialGradient(c3x,c3y+s*.25,0,c3x,c3y+s*.25,s);gr.addColorStop(0,h>.05?`rgba(255,${210+30*h|0},${140+60*h|0},${.4+.6*h})`:'#2a1e2b');gr.addColorStop(.7,h>.05?`rgba(240,110,50,${.3+.5*h})`:'#24181f');gr.addColorStop(1,'#1c1218');
      rr(g,c3x-s*.95,c3y-s*.3,s*1.9,s*1.15,s*.3);g.fillStyle=gr;g.fill();g.strokeStyle='#6b4a5a';g.lineWidth=s*.06;g.stroke();
      if(b.outT){const q=s*.7;g.drawImage(SPR[b.outT],c3x-q/2,c3y+s*.27-q/2,q,q)}
      if(h>.05)glow(b.x+1.5,b.y+1.6,2.6,'#ff9a45',.6*h);
      port(g,b,x,y,s,'#ffb070',0);port(g,b,x,y,s,'#ffb070',1);port(g,b,x,y,s,'#ffb070',2);break;}
    case 'fab2':{
      const S2=s*2,c2x=x+s,c2y=y+s;
      rr(g,x+s*.08,y+s*.08,S2-s*.16,S2-s*.16,s*.3);g.fillStyle='#423d6c';g.fill();g.lineWidth=Math.max(1,s*.05);g.strokeStyle='#9f95e6';g.stroke();
      g.save();g.setLineDash([s*.14,s*.08]);g.lineDashOffset=-b.ang*s*.5;g.beginPath();g.arc(c2x,c2y,s*.62,0,7);g.strokeStyle=b.run?'#b8b0ff':'#5d5790';g.lineWidth=s*.09;g.stroke();g.restore();
      if(b.rec){const q=s*.8;g.drawImage(SPR[b.rec],c2x-q/2,c2y-q/2,q,q)}else{g.fillStyle='#ff7378';g.beginPath();g.arc(c2x,c2y,s*.1,0,7);g.fill()}
      if(b.run){g.beginPath();g.arc(c2x,c2y,s*.62,-1.5708,-1.5708+6.283*b.prog);g.strokeStyle='#f3c25a';g.lineWidth=s*.09;g.stroke();glow(b.x+1,b.y+1,1.4,'#9f8cff',.3)}
      port(g,b,x,y,s,'#c4baff');break;}
    case 'filmarray':{
      const S2=s*2,i0=s*.06;rr(g,x+i0,y+i0,S2-2*i0,S2-2*i0,s*.12);g.fillStyle='#1e2a5c';g.fill();g.lineWidth=Math.max(1,s*.05);g.strokeStyle='#c9a34e';g.stroke();
      g.strokeStyle='#33478a';g.lineWidth=Math.max(1,s*.025);g.beginPath();for(let k=1;k<4;k++){const o=i0+(S2-2*i0)*k/4;g.moveTo(x+o,y+i0);g.lineTo(x+o,y+S2-i0);g.moveTo(x+i0,y+o);g.lineTo(x+S2-i0,y+o)}g.stroke();
      const sh=PW.day;if(sh>0){g.save();rr(g,x+i0,y+i0,S2-2*i0,S2-2*i0,s*.12);g.clip();const ph=(((S?S.time:0)*.12+b.x*.11)%1.6)-.3,gx=x+S2*ph,gr=g.createLinearGradient(gx-s*.5,y,gx+s*.5,y+S2);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(.5,`rgba(200,230,255,${.3*sh})`);gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(x,y,S2,S2);g.restore()}
      break;}
    case 'capacitor':{
      const S2=s*2;rr(g,x+s*.1,y+s*.1,S2-s*.2,S2-s*.2,s*.3);g.fillStyle='#2f3550';g.fill();g.lineWidth=Math.max(1,s*.05);g.strokeStyle='#7ff0d0';g.stroke();
      const f=S&&S.bs?Math.min(1,(S.charge||0)/chargeCap()):.6;
      for(let i=0;i<3;i++){const cx2=x+s*(.45+i*.55),top=y+s*.4,hh=s*1.2;g.fillStyle='#1c2236';rr(g,cx2-s*.18,top,s*.36,hh,s*.12);g.fill();if(f>.01){g.fillStyle='#7ff0d0';const fh=Math.max(s*.24,hh*f);rr(g,cx2-s*.18,top+hh-fh,s*.36,fh,s*.12);g.fill()}}
      glow(b.x+1,b.y+1,1.6,'#7ff0d0',.15+.3*f);break;}
    case 'batcher':{
      const S2=s*2;rr(g,x+s*.08,y+s*.08,S2-s*.16,S2-s*.16,s*.3);g.fillStyle='#3d3a62';g.fill();g.lineWidth=Math.max(1,s*.05);g.strokeStyle='#8c82c8';g.stroke();
      const ks=Object.keys(b.st).filter(k=>b.st[k]>0).slice(0,6);
      for(let i=0;i<6;i++){const bx=x+s*(.3+i*.24),f=ks[i]?Math.min(1,b.st[ks[i]]/batCap()):0;g.fillStyle='#262342';rr(g,bx,y+s*.35,s*.16,s*.95,s*.05);g.fill();if(f>0){g.fillStyle=ITEM_TINT[ks[i]]||'#f3c25a';g.fillRect(bx,y+s*(1.3-.95*f),s*.16,s*.95*f);const q=s*.3;g.drawImage(SPR[ks[i]],bx+s*.08-q/2,y+s*1.36,q,q)}}
      const rk=Object.keys(b.ratio);if(rk.length){g.font=`600 ${Math.max(7,s*.2)}px ${fontF()}`;g.fillStyle='#f3c25a';g.textAlign='center';g.fillText(rk.map(k=>b.ratio[k]).join(':'),x+s,y+s*.3);g.textAlign='left'}
      port(g,b,x,y,s,'#f3c25a',0);port(g,b,x,y,s,'#f3c25a',1);break;}
    case 'splitter':{
      base(g,x,y,s,'#403c66',.14);
      const pd=b.pri!=null?[b.d,(b.d+3)&3,(b.d+1)&3][b.pri]:-1;for(const d of [b.d,(b.d+1)&3,(b.d+3)&3])arrowTri(g,cx,cy,d,s*(d===pd?.38:.3),s*(d===pd?.13:.1),d===pd?'#7ff0d0':pd<0&&d===b.d?'#f3c25a':'#b8b0e6');
      g.beginPath();g.arc(cx,cy,s*.08,0,7);g.fillStyle=b.hold?'#f3c25a':'#7d75b4';g.fill();break;}
    case 'sorter':{
      base(g,x,y,s,'#403c66',.1);
      {const all=[b.d,(b.d+3)&3,(b.d+1)&3],pk=all[b.sd||0];for(const d of all)arrowTri(g,cx,cy,d,s*.38,s*(d===pk?.1:.07),d===pk?'#f3c25a':'#8a83b8')}
      if(b.filter){const q=s*.36;g.drawImage(SPR[b.filter],cx-q/2,cy-q/2,q,q)}
      else{g.beginPath();g.arc(cx,cy,s*.12,0,7);g.strokeStyle='#8a83b8';g.lineWidth=s*.04;g.stroke()}
      break;}
    case 'combustor':{
      g.beginPath();g.arc(cx,cy,s*.42,0,7);g.fillStyle='#4c3c56';g.fill();g.lineWidth=s*.04;g.strokeStyle='#5a4062';g.stroke();
      const h=b.heat;const gr=g.createRadialGradient(cx,cy,0,cx,cy,s*.26);
      gr.addColorStop(0,h>.03?`rgba(255,230,170,${.4+.6*h})`:'#2b1d24');gr.addColorStop(.6,h>.03?`rgba(255,110,60,${.3+.6*h})`:'#24181f');gr.addColorStop(1,'#1c1218');
      g.beginPath();g.arc(cx,cy,s*.25,0,7);g.fillStyle=gr;g.fill();
      for(let i=0;i<8;i++){const a=i/8*6.283-1.57;g.beginPath();g.arc(cx+Math.cos(a)*s*.34,cy+Math.sin(a)*s*.34,s*.035,0,7);g.fillStyle=i<b.fuel?'#b6a6e8':'#3a3150';g.fill()}
      if(h>.03)glow(b.x+.5,b.y+.5,1.4,'#ff7a3a',.6*h);
      port(g,b,x,y,s,'#ff9a6a');
      break;}
    case 'solar':{
      const i=s*.08;rr(g,x+i,y+i,s-2*i,s-2*i,s*.08);g.fillStyle='#1b2450';g.fill();g.lineWidth=Math.max(1,s*.05);g.strokeStyle='#8a7440';g.stroke();
      g.strokeStyle='#2e3d78';g.lineWidth=Math.max(1,s*.025);g.beginPath();
      for(let k=1;k<3;k++){const o=i+(s-2*i)*k/3;g.moveTo(x+o,y+i);g.lineTo(x+o,y+s-i);g.moveTo(x+i,y+o);g.lineTo(x+s-i,y+o)}g.stroke();
      const sh=PW.day;if(sh>0){g.save();rr(g,x+i,y+i,s-2*i,s-2*i,s*.08);g.clip();const ph=(((S?S.time:0)*.15+b.x*.13+b.y*.07)%1.6)-.3;const gx=x+s*ph;const gr=g.createLinearGradient(gx-s*.3,y,gx+s*.3,y+s);gr.addColorStop(0,'rgba(255,240,200,0)');gr.addColorStop(.5,`rgba(255,236,190,${.28*sh})`);gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(x,y,s,s);g.restore()}
      break;}
    case 'uplink':{
      base(g,x,y,s,'#363d60');
      g.beginPath();g.arc(cx,cy,s*.28,0,7);g.strokeStyle='#3f5a7a';g.lineWidth=s*.05;g.stroke();
      const p=(b.ph%1);g.beginPath();g.arc(cx,cy,s*(.1+.3*p),0,7);g.strokeStyle=`rgba(127,230,255,${(1-p)*.8})`;g.lineWidth=s*.04;g.stroke();
      g.beginPath();g.arc(cx,cy,s*.1,0,7);g.fillStyle=b.active?'#a9f1ff':'#4f8aa0';g.fill();
      if(b.active)glow(b.x+.5,b.y+.5,1.2,'#62d8ff',.5);
      break;}
    case 'turbine':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,h=b.heat;
      rr(g,x+s*.1,y+s*.1,S3-s*.2,S3-s*.2,s*.4);g.fillStyle='#4a3f5c';g.fill();g.lineWidth=s*.05;g.strokeStyle='#8c82c2';g.stroke();
      const gr=g.createRadialGradient(c3x,c3y,0,c3x,c3y,s*1.1);gr.addColorStop(0,h>.03?`rgba(255,215,150,${.5+.5*h})`:'#3a2d3a');gr.addColorStop(.7,h>.03?`rgba(255,110,60,${.3+.5*h})`:'#2e2433');gr.addColorStop(1,'#271f2e');
      g.beginPath();g.arc(c3x,c3y,s*1.08,0,7);g.fillStyle=gr;g.fill();g.strokeStyle='#8c82c2';g.lineWidth=s*.06;g.stroke();
      g.save();g.translate(c3x,c3y);g.rotate(b.ang);
      for(let i=0;i<7;i++){g.rotate(6.283/7);g.beginPath();g.moveTo(s*.16,-s*.04);g.quadraticCurveTo(s*.6,-s*.42,s*.98,-s*.16);g.lineTo(s*.98,s*.02);g.quadraticCurveTo(s*.55,-s*.14,s*.16,s*.1);g.closePath();g.fillStyle='#d6cff5';g.fill()}
      g.restore();g.beginPath();g.arc(c3x,c3y,s*.2,0,7);g.fillStyle='#f3c25a';g.fill();
      for(let i=0;i<10;i++){g.beginPath();g.arc(x+s*.55+i*s*.21,y+S3-s*.3,s*.06,0,7);g.fillStyle=i*2<b.fuel?'#b6a6e8':'#4a405e';g.fill()}
      if(h>.03)glow(b.x+1.5,b.y+1.5,2.8,'#ff8a45',.5*h);
      break;}
    case 'collector':{
      const S3=s*3,sh=.25+.75*PW.day;
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.25);g.fillStyle='#2f3a70';g.fill();g.lineWidth=s*.06;g.strokeStyle='#d0aa55';g.stroke();
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){const q=s*.78,cx2=x+s*(i+.5),cy2=y+s*(j+.5);g.globalAlpha=.55+.45*sh;g.drawImage(SPR.prism,cx2-q/2,cy2-q/2,q,q);g.globalAlpha=1}
      glow(b.x+1.5,b.y+1.5,2.6,'#a6dcff',.35*sh);
      break;}
    case 'relay':{
      base(g,x,y,s,'#33406a');const t=(S?S.time:0),p=(t*.9+b.x*.13)%1;
      g.beginPath();g.arc(cx,cy,s*(.12+.3*p),0,7);g.strokeStyle=`rgba(127,240,208,${.85*(1-p)})`;g.lineWidth=s*.05;g.stroke();
      g.beginPath();g.moveTo(cx,cy-s*.2);g.lineTo(cx+s*.14,cy);g.lineTo(cx,cy+s*.2);g.lineTo(cx-s*.14,cy);g.closePath();g.fillStyle='#7ff0d0';g.fill();
      glow(b.x+.5,b.y+.5,1.1,'#7ff0d0',.3);
      break;}
    case 'assembler':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2;
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.35);g.fillStyle='#403a70';g.fill();g.lineWidth=s*.05;g.strokeStyle='#8c82c8';g.stroke();
      g.save();g.translate(c3x,c3y);for(let i=0;i<4;i++){g.save();g.rotate(i*1.5708+.785+Math.sin(b.ang+i)*.3);rr(g,s*.6,-s*.1,s*.66,s*.2,s*.08);g.fillStyle='#b8b0e6';g.fill();g.restore()}g.restore();
      g.beginPath();g.arc(c3x,c3y,s*.78,0,7);g.fillStyle='#2a2650';g.fill();g.strokeStyle=b.run?'#9f95e6':'#5d5790';g.lineWidth=s*.06;g.stroke();
      if(b.rec){const q=s*.95;g.drawImage(SPR[b.rec],c3x-q/2,c3y-q/2,q,q)}else{g.fillStyle='#ff7378';g.beginPath();g.arc(c3x,c3y,s*.12,0,7);g.fill()}
      if(b.run){g.beginPath();g.arc(c3x,c3y,s*.78,-1.5708,-1.5708+6.283*b.prog);g.strokeStyle='#f3c25a';g.lineWidth=s*.08;g.stroke();glow(b.x+1.5,b.y+1.5,2,'#9f8cff',.3)}
      port(g,b,x,y,s,'#c4baff');break;}
    case 'refinery':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,f=Math.min(1,b.n/(S?refRatio():1000));
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.3);g.fillStyle='#3a3352';g.fill();g.lineWidth=s*.05;g.strokeStyle='#a58fd0';g.stroke();
      g.beginPath();g.arc(c3x,c3y,s*1.05,0,7);g.fillStyle='#231d33';g.fill();
      if(f>0){g.beginPath();g.arc(c3x,c3y,s*1.05,-1.5708,-1.5708+6.283*f);g.strokeStyle='#c99bff';g.lineWidth=s*.12;g.stroke()}
      g.save();g.translate(c3x,c3y);g.rotate(b.ang);for(let i=0;i<6;i++){g.rotate(1.047);g.fillStyle='#8a80b8';g.fillRect(s*.22,-s*.07,s*.58,s*.14)}g.restore();
      if(b.run){g.globalAlpha=.5+.5*b.prog;g.drawImage(SPR.aether,c3x-s*.45,c3y-s*.45,s*.9,s*.9);g.globalAlpha=1;glow(b.x+1.5,b.y+1.5,2.4,'#c48bff',.5)}
      else{g.beginPath();g.arc(c3x,c3y,s*.22,0,7);g.fillStyle='#5a4a7a';g.fill()}
      port(g,b,x,y,s,'#d8b4ff');break;}
    case 'fusion':{const S5=s*5,c5x=x+S5/2,c5y=y+S5/2,h=b.heat||0,ig=b.ign||0,T=S?S.time:0;
      base(g,x,y,S5,'#2a2540');
      // magnet ring: a dark torus with twelve coils
      g.beginPath();g.arc(c5x,c5y,s*1.75,0,7);g.lineWidth=s*.7;g.strokeStyle='#1a1630';g.stroke();g.lineWidth=s*.06;g.strokeStyle='#8a83b8';g.beginPath();g.arc(c5x,c5y,s*2.1,0,7);g.stroke();g.beginPath();g.arc(c5x,c5y,s*1.4,0,7);g.stroke();
      for(let k=0;k<12;k++){const a=k/12*6.283;g.save();g.translate(c5x+Math.cos(a)*s*1.75,c5y+Math.sin(a)*s*1.75);g.rotate(a);g.fillStyle=k%3===0?'#f3c25a':'#6f68a0';g.fillRect(-s*.12,-s*.42,s*.24,s*.84);g.restore()}
      // plasma: bright arcs chasing round the ring, brighter as it heats; ignition shows as a teal ring filling in
      const o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';
      for(let k=0;k<3;k++){const a0=(b.ang||0)*(1+.3*k)+k*2.1,al=.15+.5*h;g.beginPath();g.arc(c5x,c5y,s*(1.65+.1*k),a0,a0+1.6+1.2*h);g.strokeStyle=`rgba(${k===1?'255,220,160':'190,240,255'},${al})`;g.lineWidth=s*(.14+.05*h);g.lineCap='round';g.stroke()}
      g.lineCap='butt';
      if(ig<1&&ig>0){g.beginPath();g.arc(c5x,c5y,s*1.75,-1.571,-1.571+6.283*ig);g.strokeStyle=`rgba(127,240,208,${.55+.3*Math.sin(T*8)})`;g.lineWidth=s*.22;g.stroke()}
      const gr=g.createRadialGradient(c5x,c5y,0,c5x,c5y,s*1.1);gr.addColorStop(0,`rgba(255,250,235,${.15+.75*h})`);gr.addColorStop(.5,`rgba(140,210,255,${.08+.4*h})`);gr.addColorStop(1,'rgba(140,210,255,0)');g.fillStyle=gr;g.beginPath();g.arc(c5x,c5y,s*1.1,0,7);g.fill();
      g.globalCompositeOperation=o;
      for(let i=0;i<6;i++){g.beginPath();g.arc(x+s*.6+i*s*.76,y+S5-s*.62,s*.12,0,7);g.fillStyle=i<b.fuel?'#9fe8ff':'rgba(40,32,60,.8)';g.fill()}
      if(h>.03)glow(b.x+2.5,b.y+2.5,4.2,'#9fe8ff',.55*h);
      break;}
    case 'reactor':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,h=b.heat;
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.5);g.fillStyle='#2c2548';g.fill();g.lineWidth=s*.05;g.strokeStyle='#c99bff';g.stroke();
      const gr=g.createRadialGradient(c3x,c3y,0,c3x,c3y,s*1.05);gr.addColorStop(0,h>.03?`rgba(255,255,255,${.4+.6*h})`:'#3a2d55');gr.addColorStop(.45,h>.03?`rgba(190,120,255,${.4+.5*h})`:'#30264a');gr.addColorStop(1,'#241c3a');
      g.beginPath();g.arc(c3x,c3y,s*1.05,0,7);g.fillStyle=gr;g.fill();
      g.save();g.translate(c3x,c3y);for(let k=0;k<3;k++){g.save();g.rotate(b.ang*(k%2?-1:1)+k*1.05);g.beginPath();g.ellipse(0,0,s*1.28,s*.42,0,0,7);g.strokeStyle=`rgba(216,180,255,${.35+.5*h})`;g.lineWidth=s*.05;g.stroke();g.restore()}g.restore();
      for(let i=0;i<4;i++){g.beginPath();g.arc(c3x-s*.45+i*s*.3,y+S3-s*.28,s*.07,0,7);g.fillStyle=i<b.fuel?'#d8b4ff':'#3a3452';g.fill()}
      if(h>.03)glow(b.x+1.5,b.y+1.5,3.4,'#b77cff',.6*h);
      if(b.husk){const q=s*.5;g.drawImage(SPR.husk,c3x-q/2,c3y+s*.55-q/2,q,q)}port(g,b,x,y,s,'#d8b4ff');
      break;}
    case 'separator':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,f=Math.min(1,b.n/1000);
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.35);g.fillStyle='#3e3a52';g.fill();g.lineWidth=s*.05;g.strokeStyle='#c99a4a';g.stroke();
      g.beginPath();g.arc(c3x,c3y,s*1.05,0,7);g.fillStyle='#262233';g.fill();
      if(f>0){g.beginPath();g.arc(c3x,c3y,s*1.05,-1.5708,-1.5708+6.283*f);g.strokeStyle='#e0b866';g.lineWidth=s*.12;g.stroke()}
      g.save();g.translate(c3x,c3y);for(let k=0;k<3;k++){g.save();g.rotate(b.ang*(k%2?-1.3:1)+k);g.setLineDash([s*.12,s*.08]);g.beginPath();g.arc(0,0,s*(.3+k*.22),0,7);g.strokeStyle=['#7ff0d0','#e0b866','#8d7fc8'][k];g.lineWidth=s*.06;g.stroke();g.restore()}g.restore();
      const nx=b.nx||Object.keys(b.oq)[0];if(nx){const q=s*.5;g.drawImage(SPR[nx],c3x-q/2,c3y-q/2,q,q)}
      if(b.run)glow(b.x+1.5,b.y+1.5,2.2,'#e0b866',.4);
      port(g,b,x,y,s,'#e0b866',0);port(g,b,x,y,s,'#e0b866',1);port(g,b,x,y,s,'#e0b866',2);break;}
    case 'bore':{
      const S5=s*5,c5x=x+S5/2,c5y=y+S5/2,L=S?megaSt('bore'):0;
      rr(g,x+s*.1,y+s*.1,S5-s*.2,S5-s*.2,s*.4);g.fillStyle='#2e2630';g.fill();g.lineWidth=s*.06;g.strokeStyle='#c97a3a';g.stroke();
      // shaft: rings get hotter with depth
      for(let k=6;k>=1;k--){g.beginPath();g.arc(c5x,c5y,s*(.35+k*.3),0,7);g.fillStyle=k<=L?`rgb(${90+k*25},${40+k*8},${40})`:'#3a3240';g.fill()}
      g.beginPath();g.arc(c5x,c5y,s*.38,0,7);g.fillStyle=L>=6?'#ffd27a':L?'#ff7a3a':'#1c1830';g.fill();
      // drill arms
      g.save();g.translate(c5x,c5y);g.rotate(b.ang||0);g.strokeStyle='#d8dcea';g.lineWidth=s*.16;g.lineCap='round';
      for(let k=0;k<3;k++){g.rotate(2.094);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*1.9);g.stroke()}g.restore();
      // corner pylons
      g.fillStyle='#c97a3a';for(const [dx,dy] of [[.5,.5],[4.5,.5],[.5,4.5],[4.5,4.5]]){g.beginPath();g.arc(x+s*dx,y+s*dy,s*.2,0,7);g.fill()}
      for(const sd of boreSides(b)){const bk={w:5,d:sd};port(g,bk,x,y,s,ITEM_TINT.heavy,1);port(g,bk,x,y,s,ITEM_TINT.magma,2);port(g,bk,x,y,s,ITEM_TINT.he3,3)};
      break;}
    case 'matrioshka':{const S5=s*5,c5x=x+S5/2,c5y=y+S5/2,T=S?S.time:0,L=S?megaSt('matrioshka'):0;
      base(g,x,y,S5,'#26223c');
      // five nested shells round a small sun; each finished stage lights one, and lit shells turn and flicker with thought
      const o=g.globalCompositeOperation;
      for(let k=0;k<5;k++){const r=s*(.55+.4*k),lit=k<L;g.save();g.translate(c5x,c5y);g.rotate(T*(.12+.05*k)*(k%2?-1:1));
        g.setLineDash(lit?[r*.5,r*.12]:[r*.08,r*.16]);g.beginPath();g.arc(0,0,r,0,7);g.strokeStyle=lit?['#9fe8ff','#c99bff','#f3c25a','#7ff0d0','#ffd6f0'][k]:'rgba(140,130,190,.35)';g.lineWidth=s*(lit?.13:.06);g.stroke();
        if(lit){g.globalCompositeOperation='lighter';for(let m=0;m<4+k*2;m++){const a=m/(4+k*2)*6.283,tw=.5+.5*Math.sin(T*6+m*1.7+k);g.globalAlpha=.25+.6*tw;g.fillStyle='#ffffff';g.fillRect(Math.cos(a)*r-s*.04,Math.sin(a)*r-s*.04,s*.08,s*.08)}g.globalAlpha=1;g.globalCompositeOperation=o}
        g.restore()}
      g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(c5x,c5y,0,c5x,c5y,s*.45);gr.addColorStop(0,'rgba(255,250,230,.95)');gr.addColorStop(.5,'rgba(243,194,90,.6)');gr.addColorStop(1,'rgba(243,150,60,0)');g.fillStyle=gr;g.beginPath();g.arc(c5x,c5y,s*.45,0,7);g.fill();g.globalCompositeOperation=o;
      if(L)glow(b.x+2.5,b.y+2.5,2+.4*L,'#c99bff',.12*L);
      break;}
    case 'elevator':{
      const S5=s*5,c5x=x+S5/2,c5y=y+S5/2,T=S?S.time:0,L=S?megaSt('elevator'):0;
      rr(g,x+s*.1,y+s*.1,S5-s*.2,S5-s*.2,s*.5);g.fillStyle='#29263d';g.fill();g.lineWidth=s*.06;g.strokeStyle='#8a83b8';g.stroke();
      // anchor rings, one lit per finished stage
      for(let k=0;k<8;k++){const a=k/8*6.283-1.571;g.beginPath();g.arc(c5x+Math.cos(a)*s*1.75,c5y+Math.sin(a)*s*1.75,s*.2,0,7);g.fillStyle=k<L?'#d8b4ff':'#3d3858';g.fill()}
      g.beginPath();g.arc(c5x,c5y,s*1.2,0,7);g.fillStyle='#3d3858';g.fill();g.strokeStyle='#d8b4ff';g.lineWidth=s*.08;g.stroke();
      g.beginPath();g.arc(c5x,c5y,s*.55,0,7);g.fillStyle='#1c1830';g.fill();
      // tether up to the sky, with a climber riding it
      g.strokeStyle=`rgba(216,180,255,${.4+.08*L})`;g.lineWidth=s*.09;g.beginPath();g.moveTo(c5x,c5y);g.lineTo(c5x,y+s*.15);g.stroke();
      if(L){const q=(T*.25)%1,cy2=c5y-(c5y-y-s*.4)*q;rr(g,c5x-s*.22,cy2-s*.18,s*.44,s*.36,s*.08);g.fillStyle='#f3c25a';g.fill()}
      break;}
    case 'dock':{
      const S3=s*3,cx3=x+S3/2,cy3=y+S3/2,T=S?S.time:0;
      rr(g,x+s*.1,y+s*.1,S3-s*.2,S3-s*.2,s*.35);g.fillStyle='#2b2840';g.fill();g.lineWidth=s*.06;g.strokeStyle='#8a83b8';g.stroke();
      // landing pad with a beacon
      g.beginPath();g.arc(cx3,cy3,s*1.05,0,7);g.fillStyle='#3d3858';g.fill();g.strokeStyle='#f3c25a';g.setLineDash([s*.18,s*.14]);g.lineWidth=s*.06;g.stroke();g.setLineDash([]);
      const out=(b.bar||[]).filter(q=>q.t>0).length,home=(b.bar||[]).length-out;
      for(let k=0;k<Math.min(home,3);k++){const a=k*2.1+.4;g.save();g.translate(cx3+Math.cos(a)*s*.5,cy3+Math.sin(a)*s*.5);g.rotate(a);g.fillStyle='#c8d4f0';g.beginPath();g.moveTo(s*.32,0);g.lineTo(-s*.22,-s*.18);g.lineTo(-s*.22,s*.18);g.closePath();g.fill();g.restore()}
      g.beginPath();g.arc(cx3,cy3,s*.14,0,7);g.fillStyle=`rgba(255,180,90,${.5+.5*Math.sin(T*4)})`;g.fill();
      port(g,b,x,y,s,'#c8d4f0',0);port(g,b,x,y,s,'#c8d4f0',1);port(g,b,x,y,s,'#c8d4f0',2);
      if(b.x!=null&&S&&dockOver(b)){const od=(b.d+2)&3,[ux,uy]=DIRS[od],ex=cx3+ux*S3*.5,ey=cy3+uy*S3*.5,px=-uy,py=ux;
        g.strokeStyle='#8a83b8';g.lineWidth=s*.09;for(const k of [-.9,.9]){g.beginPath();g.moveTo(ex+px*s*k,ey+py*s*k);g.lineTo(ex+ux*s*.7+px*s*k*.5,ey+uy*s*.7+py*s*k*.5);g.stroke()}
        g.beginPath();g.moveTo(ex+ux*s*.7-px*s*.45,ey+uy*s*.7-py*s*.45);g.lineTo(ex+ux*s*.7+px*s*.45,ey+uy*s*.7+py*s*.45);g.stroke();
        for(const k of [-.45,.45]){g.beginPath();g.arc(ex+ux*s*.7+px*s*k,ey+uy*s*.7+py*s*k,s*.09,0,7);g.fillStyle=(Math.floor(T*1.5)%2)?'#ff7378':'#5a2a30';g.fill()}}
      break;}
    case 'lance':{
      const S5=s*5,c5x=x+S5/2,L=S?megaSt('lance'):0;
      rr(g,x+s*.1,y+s*.1,S5-s*.2,S5-s*.2,s*.4);g.fillStyle='#1c1a30';g.fill();g.lineWidth=s*.06;g.strokeStyle='#8a83b8';g.stroke();
      g.beginPath();g.arc(c5x,y+s*3.9,s*1.4,0,7);g.fillStyle='#2b2745';g.fill();g.strokeStyle='#5d5680';g.lineWidth=s*.1;g.stroke();
      g.strokeStyle='#5d5680';g.lineWidth=s*.12;for(const dx of [-1.1,1.1]){g.beginPath();g.moveTo(c5x+s*dx,y+s*4.4);g.lineTo(c5x+s*dx*.25,y+s*1.2);g.stroke()}
      // the spear: six charge cells from base to tip, lit as each is charged
      for(let k=0;k<6;k++){const yy=y+s*(3.9-k*.55),wd=s*(.42-k*.04);rr(g,c5x-wd,yy-s*.22,wd*2,s*.44,s*.1);g.fillStyle=k<L?'#fff1c2':'#3d3858';g.fill()}
      g.beginPath();g.moveTo(c5x,y+s*.25);g.lineTo(c5x+s*.22,y+s*.85);g.lineTo(c5x-s*.22,y+s*.85);g.closePath();g.fillStyle=L>=6?'#fff8e0':'#4a4468';g.fill();
      break;}
    case 'starship':{
      const S5=s*5,c5x=x+S5/2,L=S?megaSt('starship'):0;
      rr(g,x+s*.1,y+s*.1,S5-s*.2,S5-s*.2,s*.4);g.fillStyle='#1f1c33';g.fill();g.lineWidth=s*.06;g.strokeStyle='#8a83b8';g.stroke();
      // gantry
      g.strokeStyle='#5d5680';g.lineWidth=s*.1;for(const dx of [.8,4.2]){g.beginPath();g.moveTo(x+s*dx,y+s*.5);g.lineTo(x+s*dx,y+s*4.6);g.stroke()}
      // hull: one section lit per stage, nose to tail
      for(let k=0;k<5;k++){const yy=y+s*(.6+k*.78),wd=s*(k===0?.7:1.3);g.beginPath();if(k===0){g.moveTo(c5x,yy-s*.15);g.lineTo(c5x+wd,yy+s*.7);g.lineTo(c5x-wd,yy+s*.7)}else rr(g,c5x-wd,yy,wd*2,s*.7,s*.12);
        g.fillStyle=k<L?'#e8ecff':'#3d3858';g.fill()}
      g.fillStyle=L>=5?'#7fd7ff':'#3d3858';for(const dx of [-.9,0,.9]){g.beginPath();g.arc(c5x+s*dx,y+s*4.55,s*.24,0,7);g.fill()}
      break;}
    case 'artillery':{const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,f=Math.min(1,(b.n||0)/100);base(g,x,y,S3,'#2e2a3e');
      g.beginPath();g.arc(c3x,c3y,s*1.05,0,7);g.fillStyle='#3d3752';g.fill();g.lineWidth=s*.08;g.strokeStyle='#8a83b8';g.stroke();
      // shell racks fill up round the turret
      for(let k=0;k<10;k++){const a=k/10*6.283;g.beginPath();g.arc(c3x+Math.cos(a)*s*1.25,c3y+Math.sin(a)*s*1.25,s*.1,0,7);g.fillStyle=k<f*10?'#f3c25a':'rgba(30,26,50,.8)';g.fill()}
      let aim=b.ang||0;if(CUT&&CUT.kind===2&&CUT.t>=13&&b.id!=null){const want=Math.atan2(CUT.mon.y-(b.y+1.5),CUT.mon.x-(b.x+1.5));b.aimA=b.aimA==null?aim:b.aimA;let df=((want-b.aimA+Math.PI)%6.283+6.283)%6.283-Math.PI;b.aimA+=df*.06;aim=b.aimA}
      const fl=CUT&&CUT.mf&&b.id!=null?CUT.t-(CUT.mf.get(b.id)??-9):9,kick=fl>=0&&fl<.25?s*.25*(1-fl/.25):0;g.save();g.translate(c3x,c3y);g.rotate(aim);g.translate(-kick,0);
      g.fillStyle='#6f68a0';rr(g,-s*.55,-s*.45,s*1.1,s*.9,s*.2);g.fill();g.fillStyle='#b8b2dc';g.fillRect(s*.3,-s*.12,s*1.15,s*.24);g.fillStyle='#2a2640';g.fillRect(s*1.3,-s*.14,s*.18,s*.28);
      if(fl>=0&&fl<.18){const o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';const R=s*(1.1-fl*3);g.drawImage(glowSpr('#ffd27a'),s*1.55-R,-R,R*2,R*2);g.fillStyle='#fff6d0';g.beginPath();g.moveTo(s*1.45,-s*.25);g.lineTo(s*2.3,0);g.lineTo(s*1.45,s*.25);g.fill();g.globalCompositeOperation=o;if(fl<.03&&Math.random()<.5)PARTS.push({k:'smoke',x:b.x+1.5+Math.cos(aim)*1.6,y:b.y+1.5+Math.sin(aim)*1.6,vx:Math.cos(aim)*.8,vy:Math.sin(aim)*.8-.3,life:1.4,max:1.4,r:.45})}
      g.restore();
      break;}
    case 'remains':{const S5=s*5,c5x=x+S5/2,c5y=y+S5/2,T=S?S.time:0;
      g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(c5x,c5y,S5*.48,S5*.4,0,0,7);g.fill();
      // ribs of the fallen beast, glowing seams of strange ore between them
      g.save();g.translate(c5x,c5y);g.rotate(.5);for(let k=-3;k<=3;k++){g.strokeStyle='#e6dcc6';g.lineWidth=s*.28;g.lineCap='round';g.beginPath();g.ellipse(k*s*.55,0,s*.4,s*1.9-Math.abs(k)*s*.2,0,-1.2,1.2);g.stroke()}
      g.strokeStyle='#d9ccb2';g.lineWidth=s*.35;g.beginPath();g.moveTo(-s*2.1,0);g.lineTo(s*2.1,0);g.stroke();g.lineCap='butt';g.restore();
      g.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const a=k*1.05+T*.2,r=s*(.8+.5*(k%3));const R=s*(.45+.15*Math.sin(T*2+k));g.drawImage(glowSpr(k%2?'#c99bff':'#ffd27a'),c5x+Math.cos(a)*r-R,c5y+Math.sin(a)*r*.7-R,R*2,R*2)}g.globalCompositeOperation='source-over';
      break;}
    case 'stock':{
      const S2=s*2,f=b.n?Math.min(1,b.n/STOCK_CAP):0;
      rr(g,x+s*.1,y+s*.1,S2-s*.2,S2-s*.2,s*.25);g.fillStyle='#3a3550';g.fill();g.lineWidth=s*.05;g.strokeStyle='#8a83b8';g.stroke();
      rr(g,x+s*.3,y+s*.3,S2-s*.6,S2-s*.6,s*.12);g.fillStyle='#24203a';g.fill();
      if(f>0){const h=(S2-s*.6)*f;g.fillStyle=(b.it&&ITEM_TINT[BASE_OF[b.it]||b.it])||'#c7c2b8';g.globalAlpha=.55;g.fillRect(x+s*.3,y+S2-s*.3-h,S2-s*.6,h);g.globalAlpha=1}
      if(b.it&&SPR[b.it]){const q=s*.8;g.drawImage(SPR[b.it],x+s-q/2,y+s-q/2,q,q)}
      port(g,b,x,y,s,'#f3c25a');break;}
    case 'wreck':{
      const S2=s*2,v=b.d|0;
      g.save();g.translate(x+s,y+s);g.rotate((v-1.5)*.12);
      rr(g,-s*.85,-s*.7,s*1.7,s*1.45,s*.22);g.fillStyle='#2b2630';g.fill();g.lineWidth=s*.05;g.strokeStyle='#5d4c3e';g.stroke();
      g.fillStyle='rgba(176,98,52,.55)';for(const [dx,dy,r] of [[-.45,-.3,.22],[.35,.25,.28],[.5,-.4,.14]])if((v+dx*10|0)%3!==2){g.beginPath();g.arc(s*dx,s*dy,s*r,0,7);g.fill()}
      // broken gear
      g.save();g.translate(-s*.25,s*.15);g.rotate(v);g.fillStyle='#6f6a7c';g.beginPath();for(let k=0;k<9;k++){const a=k/9*6.283;if(k===4)continue;g.rect(Math.cos(a)*s*.33-s*.06,Math.sin(a)*s*.33-s*.06,s*.12,s*.12)}g.fill();
      g.beginPath();g.arc(0,0,s*.28,.4,5.9);g.lineTo(0,0);g.fill();g.beginPath();g.arc(0,0,s*.09,0,7);g.fillStyle='#2b2630';g.fill();g.restore();
      // bent plate and loose wires
      g.fillStyle='#8a83b8';g.save();g.translate(s*.38,-s*.18);g.rotate(.5);g.fillRect(-s*.3,-s*.1,s*.6,s*.2);g.restore();
      g.strokeStyle='#e88a55';g.lineWidth=s*.04;g.beginPath();g.moveTo(s*.1,s*.4);g.bezierCurveTo(s*.4,s*.7,s*.6,s*.2,s*.75,s*.5);g.stroke();
      g.restore();break;}
    case 'market':{
      const S5=s*5,c5x=x+S5/2,c5y=y+S5/2,T=S?S.time:0;
      rr(g,x+s*.1,y+s*.1,S5-s*.2,S5-s*.2,s*.45);g.fillStyle='#2e2a42';g.fill();g.lineWidth=s*.06;g.strokeStyle='#f3c25a';g.stroke();
      // trading floor tiles
      g.fillStyle='#38334f';for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i+j)%2)g.fillRect(x+s*(.5+i),y+s*(.5+j),s,s);
      // dish on a mast
      g.save();g.translate(c5x,c5y);g.fillStyle='#55506e';g.fillRect(-s*.18,-s*.2,s*.36,s*1.4);g.rotate(Math.sin(T*.4)*.5);
      g.beginPath();g.ellipse(0,-s*.6,s*1.3,s*.55,0,0,Math.PI);g.fillStyle='#d8dcea';g.fill();g.strokeStyle='#8a83b8';g.lineWidth=s*.05;g.stroke();
      g.strokeStyle='#f3c25a';g.beginPath();g.moveTo(0,-s*.6);g.lineTo(0,-s*1.35);g.stroke();g.beginPath();g.arc(0,-s*1.4,s*.12,0,7);g.fillStyle='#f3c25a';g.fill();g.restore();
      // crates waiting to ship
      for(const [dx,dy,c] of [[.9,3.6,'#c97a3a'],[1.6,3.9,'#7a9ad8'],[3.4,3.7,'#72e3b2']]){g.fillStyle=c;g.fillRect(x+s*dx,y+s*dy,s*.6,s*.5);g.strokeStyle='rgba(8,6,16,.6)';g.lineWidth=s*.04;g.strokeRect(x+s*dx,y+s*dy,s*.6,s*.5)}
      if(S&&S.mk&&S.mk.timed){const on=S.mk.timed.on,p=.5+.5*Math.sin(T*4);g.beginPath();g.arc(x+S5-s*.6,y+s*.6,s*.25,0,7);g.fillStyle=on?`rgba(255,115,120,${.5+.5*p})`:`rgba(243,194,90,${.5+.5*p})`;g.fill()}
      break;}
    case 'compressor':{
      base(g,x,y,s,'#3c3666');const [dx,dy]=DIRS[b.d],sq=b.run?Math.abs(Math.sin(b.prog*Math.PI)):0,px=-dy,py=dx;
      for(const sd of [-1,1]){const o=s*(.3-.14*sq)*sd;g.fillStyle='#8a83b8';g.fillRect(cx+px*o-s*.18+(px?0:0),cy+py*o-s*.18,s*.36,s*.36)}
      g.beginPath();g.arc(cx,cy,s*.13,0,7);g.fillStyle=b.mode?'#72e3b2':'#8a6bff';g.fill();
      if(b.inT){const q=s*.32;g.drawImage(SPR[b.inT],cx-q/2,cy-q/2,q,q)}
      port(g,b,x,y,s,b.mode?'#72e3b2':'#8a6bff');break;}
    case 'incinerator':{
      base(g,x,y,s,'#3a2d36');const h=b.heat||0;
      const gr=g.createRadialGradient(cx,cy,0,cx,cy,s*.32);gr.addColorStop(0,h>.05?`rgba(255,220,150,${.4+.6*h})`:'#2a1e24');gr.addColorStop(1,h>.05?`rgba(200,60,30,${.3+.5*h})`:'#1c1218');
      rr(g,cx-s*.3,cy-s*.3,s*.6,s*.6,s*.08);g.fillStyle=gr;g.fill();
      g.strokeStyle='#1a1418';g.lineWidth=s*.05;g.beginPath();for(let k=-1;k<=1;k++){g.moveTo(cx+k*s*.15,cy-s*.3);g.lineTo(cx+k*s*.15,cy+s*.3)}g.stroke();
      if(h>.05)glow(b.x+.5,b.y+.5,1.2,'#ff6a3d',.6*h);break;}
    case 'spaceport':{
      const S7=s*7,c7x=x+S7/2,c7y=y+S7/2,T=S?S.time:0,need=b.m?padNeed(b.m):null;
      let have=0,tot=0;if(need){for(const k in need){tot+=need[k];have+=Math.min(need[k],b.h[k]||0)}if(b.m==='kits'){tot+=kitCap();have+=Math.min(kitCap(),kitN(b.h))}}
      const lf=tot?have/tot:0,fuel=need?Math.min(1,(b.h.aether||0)/need.aether):0,hot=b.st&&b.p>.85;
      // slab with hazard edging
      rr(g,x+s*.1,y+s*.1,S7-s*.2,S7-s*.2,s*.5);g.fillStyle='#24212e';g.fill();g.lineWidth=s*.07;g.strokeStyle='#6d6690';g.stroke();
      g.save();g.setLineDash([s*.3,s*.3]);rr(g,x+s*.35,y+s*.35,S7-s*.7,S7-s*.7,s*.35);g.strokeStyle='#f3c25a';g.lineWidth=s*.1;g.stroke();g.lineDashOffset=s*.3;g.strokeStyle='#1a1822';g.stroke();g.restore();
      // flame trench
      const tg=g.createLinearGradient(0,c7y,0,y+S7);tg.addColorStop(0,hot?'rgba(255,190,110,.9)':'#16141c');tg.addColorStop(1,hot?'rgba(255,110,50,.4)':'#1c1a24');
      rr(g,c7x-s*.7,c7y+s*.6,s*1.4,S7/2-s*.75,s*.2);g.fillStyle=tg;g.fill();
      // launch pad
      const pg=g.createRadialGradient(c7x,c7y,s*.3,c7x,c7y,s*2.5);pg.addColorStop(0,'#4a4660');pg.addColorStop(1,'#302c40');
      g.beginPath();g.arc(c7x,c7y,s*2.45,0,7);g.fillStyle=pg;g.fill();
      g.save();g.setLineDash([s*.4,s*.25]);g.beginPath();g.arc(c7x,c7y,s*2.45,0,7);g.strokeStyle='#f3c25a';g.lineWidth=s*.14;g.stroke();g.lineDashOffset=s*.4;g.setLineDash([s*.25,s*.4]);g.strokeStyle='#1a1822';g.stroke();g.restore();
      g.beginPath();g.arc(c7x,c7y,s*1.5,0,7);g.strokeStyle='rgba(127,240,208,.35)';g.lineWidth=s*.05;g.stroke();
      // Aether tanks in the corners fill with fuel
      for(const [tx,ty] of [[x+s*1.05,y+s*1.05],[x+S7-s*1.05,y+s*1.05],[x+s*1.05,y+S7-s*1.05],[x+S7-s*1.05,y+S7-s*1.05]]){
        g.beginPath();g.arc(tx,ty,s*.62,0,7);g.fillStyle='#1c1a28';g.fill();g.strokeStyle='#8c82c8';g.lineWidth=s*.06;g.stroke();
        if(fuel>0){g.beginPath();g.arc(tx,ty,s*.48,-1.5708,-1.5708+6.283*fuel);g.strokeStyle='#c99bff';g.lineWidth=s*.16;g.stroke();glow((tx-x)/s+b.x,(ty-y)/s+b.y,.9,'#c99bff',.25*fuel)}
        g.beginPath();g.arc(tx,ty,s*.16,0,7);g.fillStyle='#d8b4ff';g.fill()}
      // service gantry
      const gx=c7x+s*1.75,gw=s*.55,gt=y+s*.7,gb=y+S7-s*1.6;
      g.fillStyle='#3d3856';g.fillRect(gx,gt,gw,gb-gt);g.strokeStyle='#8c82c8';g.lineWidth=s*.05;g.strokeRect(gx,gt,gw,gb-gt);
      g.beginPath();for(let yy=gt;yy<gb-s*.1;yy+=s*.45){g.moveTo(gx,yy);g.lineTo(gx+gw,yy+s*.45);g.moveTo(gx+gw,yy);g.lineTo(gx,yy+s*.45)}g.strokeStyle='#5d5790';g.lineWidth=s*.035;g.stroke();
      for(const ay of [c7y-s*1.3,c7y+s*.2]){g.fillStyle='#6d6690';g.fillRect(c7x+s*.45,ay,gx-c7x-s*.45,s*.14)}
      const blink=.5+.5*Math.sin(T*5);g.beginPath();g.arc(gx+gw/2,gt-s*.05,s*.13,0,7);g.fillStyle=`rgba(255,90,90,${.4+.6*blink})`;g.fill();glow(b.x+(gx+gw/2-x)/s,b.y+.65,.7,'#ff5a5a',.5*blink);
      // the rocket: a faint outline until it's built from the bottom up
      const rh=s*4.4,top=c7y-rh*.55,f=b.st?b.p:0;
      g.save();g.globalAlpha*=.3;g.setLineDash([s*.12,s*.1]);drawRocket(g,c7x,top,rh,true);g.restore();
      if(f>0){g.save();g.beginPath();g.rect(c7x-rh,top+rh*(1-f),rh*2,rh*f+2);g.clip();drawRocket(g,c7x,top,rh,false);g.restore();
        g.strokeStyle='rgba(127,240,208,.8)';g.lineWidth=s*.05;g.beginPath();g.moveTo(c7x-s*.8,top+rh*(1-f));g.lineTo(c7x+s*.8,top+rh*(1-f));g.stroke();glow(b.x+3.5,b.y+3.5-2.4*f+1.2,1.4,'#7ff0d0',.3)}
      if(hot){glow(b.x+3.5,b.y+5,2.2,'#ffb070',.7);if(Math.random()<.4&&partRoom(1))PARTS.push({k:'smoke',x:b.x+3.5+(Math.random()-.5)*1.6,y:b.y+5.2,vx:(Math.random()-.5)*1.2,vy:-.2,life:1.6,max:1.6,r:.35})}
      // mission badge and loading bar
      if(b.m){const ic={lab:'photonic',kits:'kitf',ring:'lattice',array:'voidlens',ark:'composite',swarm:'fusion'}[b.m]||'hull',q=s*.85;g.beginPath();g.arc(c7x,y+s*.85,s*.6,0,7);g.fillStyle='#2c2740';g.fill();g.strokeStyle='#f3c25a';g.lineWidth=s*.05;g.stroke();g.drawImage(SPR[ic],c7x-q/2,y+s*.85-q/2,q,q)
        g.fillStyle='#16141c';rr(g,x+s*1.9,y+S7-s*.75,S7-s*3.8,s*.26,s*.13);g.fill();if(lf>0){g.fillStyle=lf>=1?'#72e3b2':'#f3c25a';rr(g,x+s*1.9,y+S7-s*.75,(S7-s*3.8)*lf,s*.26,s*.13);g.fill()}}
      break;}
    case 'railterm':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2,col=b.role?'#f3c25a':'#7ff0d0';
      rr(g,x+s*.08,y+s*.08,S3-s*.16,S3-s*.16,s*.3);g.fillStyle='#2c3150';g.fill();g.lineWidth=s*.05;g.strokeStyle=col;g.stroke();
      rr(g,c3x-s*.95,c3y-s*.55,s*1.9,s*1.1,s*.2);g.fillStyle='#1c2036';g.fill();
      const f=Math.min(1,b.q.length/(b.role?800:200));if(f>0){rr(g,c3x-s*.95,c3y+s*.55-s*1.1*f,s*1.9,s*1.1*f,s*.2);g.fillStyle=col+'55';g.fill()}
      g.save();g.translate(c3x,c3y);g.rotate(b.ang);for(let k=0;k<4;k++){g.rotate(1.5708);g.fillStyle=col;g.fillRect(s*.25,-s*.04,s*.25,s*.08)}g.restore();
      if(b.q.length){const q=s*.5;g.drawImage(SPR[b.q[0]],c3x-q/2,c3y-q/2,q,q)}
      if(b.role){port(g,b,x,y,s,col,0);port(g,b,x,y,s,col,1);port(g,b,x,y,s,col,2)}
      if(b.lab!=null){g.font=`700 ${Math.max(8,s*.5)}px ${fontF()}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(TLAB[b.lab],x+s*.45,y+s*.45);g.textAlign='left';g.textBaseline='alphabetic'}
      if(b.active)glow(b.x+1.5,b.y+1.5,2,col,.3);break;}
    case 'pylon':{
      g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+s*.16,y+s*.2,s*.72,s*.72);rr(g,x+s*.14,y+s*.14,s*.72,s*.72,s*.12);g.fillStyle='#55506e';g.fill();g.strokeStyle='#8a83b8';g.lineWidth=Math.max(1,s*.04);g.stroke();
      g.beginPath();g.arc(cx,cy,s*.2,0,7);g.fillStyle='#3a3552';g.fill();g.strokeStyle='#9fe8ff';g.lineWidth=Math.max(1,s*.05);g.stroke();break;}
    case 'rail':{
      g.fillStyle='#1b1a2a';g.fillRect(x+s*.12,y+s*.12,s*.76,s*.76);
      const con=(dx,dy)=>{if(!S||!S.grid)return dx!==0;const q=at(b.x+dx,b.y+dy);return !!q&&(q.t==='rail'||q.t==='railterm')};
      let any=false;g.lineCap='round';
      for(const [dx,dy] of DIRS){if(!con(dx,dy))continue;any=true;const px=-dy,py=dx;
        g.strokeStyle='#4a4466';g.lineWidth=s*.12;for(const t of [.25,.42]){g.beginPath();g.moveTo(cx+dx*s*t+px*s*.28,cy+dy*s*t+py*s*.28);g.lineTo(cx+dx*s*t-px*s*.28,cy+dy*s*t-py*s*.28);g.stroke()}
        g.strokeStyle='#9fe8ff';g.lineWidth=s*.07;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+dx*s*.5,cy+dy*s*.5);g.stroke()}
      g.beginPath();g.arc(cx,cy,s*(any?.1:.18),0,7);g.fillStyle='#9fe8ff';g.fill();break;}
    case 'core':drawCore(g,b,x,y,s*(b.w||3)/3);break;
    case 'ring':{
      const S3=s*3,c3x=x+S3/2,c3y=y+S3/2;
      g.beginPath();g.arc(c3x,c3y,S3*.47,0,7);g.fillStyle='#302d4c';g.fill();g.lineWidth=s*.05;g.strokeStyle='#7d75b4';g.stroke();
      g.save();g.translate(c3x,c3y);g.rotate(b.ang);
      for(let i=0;i<12;i++){g.rotate(6.283/12);g.fillStyle=i%3?'#8a7440':'#f3c25a';g.fillRect(s*1.02,-s*.07,s*.28,s*.14)}
      g.restore();
      g.beginPath();g.arc(c3x,c3y,s*.95,0,7);g.strokeStyle='rgba(243,194,90,.8)';g.lineWidth=s*.09;g.stroke();
      if(b.active){g.beginPath();g.arc(c3x,c3y,s*.95,-1.5708,-1.5708+6.283*b.prog);g.strokeStyle='#fff4c4';g.lineWidth=s*.12;g.stroke()}
      if(b.l>0||b.n>0){const q=s*.9;g.drawImage(SPR[b.l>0?'lattice':'petal'],c3x-q/2,c3y-q/2,q,q);glow(b.x+1.5,b.y+1.5,2.4,b.l>0?'#c99bff':'#f3c25a',.55)}
      for(let i=0;i<4;i++){g.beginPath();g.arc(c3x-s*.45+i*s*.3,c3y+s*1.22,s*.06,0,7);g.fillStyle=i<(b.l||0)?'#c99bff':i<(b.l||0)+b.n?'#f3c25a':'#3a3452';g.fill()}
      break;}
  }
}
function drawLane(g,lane,cx,cy,s){const q=s*.44;for(const it of lane){const v=DIRS[it.d];g.drawImage(SPR[it.t],cx+v[0]*(it.p-.5)*s-q/2,cy+v[1]*(it.p-.5)*s-q/2,q,q)}}
function reachRect(g,x,y,r,w){w=w||1;g.save();g.setLineDash([5,4]);g.strokeStyle='rgba(111,224,192,.85)';g.lineWidth=1.5;g.strokeRect(w2sx(x-r)+1,w2sy(y-r)+1,(2*r+w)*cam.z-2,(2*r+w)*cam.z-2);g.restore()}
function beltPath(p,b,x,y,s){
  const cx=x+s/2,cy=y+s/2,e=DIRS[b.vin],o=DIRS[b.d];
  p.moveTo(cx+e[0]*s/2,cy+e[1]*s/2);p.quadraticCurveTo(cx,cy,cx+o[0]*s/2,cy+o[1]*s/2);
}
// Belts look like they move at any speed. Real belt speed can reach ~10 tiles a second, which at 60 frames a second
// strobes (the stripes and a packed line of items seem to stand still). So the stripes scroll at a pace the eye can
// follow that still rises with speed (beltVis), and fast belts that are flowing get a light that runs along their items.
// BELT_PH is that scroll in tiles, advanced by real time while the game runs.
let BELT_PH=0,RDT=0;
function beltVis(){return BV<=2.5?BV:2.5+Math.log2(BV/2.5)*.8}
function drawBeltLayer(g,list,s,tm){
  if(!list.length)return;
  const p=new Path2D();for(const [b,x,y] of list)beltPath(p,b,x,y,s);
  g.lineCap='butt';g.lineJoin='round';
  g.lineWidth=s*.72;g.strokeStyle='#211e33';g.stroke(p);
  g.lineWidth=s*.58;g.strokeStyle='#4c4774';g.stroke(p);
  if(s<6)return;
  g.save();g.setLineDash([s*.075,s/3-s*.075]);g.lineDashOffset=-((tm*s)%(s/3));g.lineWidth=s*.36;g.strokeStyle='rgba(243,194,90,.26)';g.stroke(p);g.restore();
}
// Items on conveyors. Close up each is a sprite; zoomed out (or with a huge number on screen) they're dots, one path per
// colour, so a big factory costs a few dozen draw calls instead of thousands. Only so many petals get a glow.
function drawBeltItems(g,belts,z){
  const is=z*.44;let n=0;for(const q of belts)n+=q[0].items.length;if(!n)return;
  let pg=0;const dots=PHOTO?is<5:(is<7||n>5000),P=dots?new Map():null,r=Math.max(1.3,is*.38);
  // The flowing light: bands 2 tiles apart, only on belts actually moving 30 or more items a second. The bands move at
  // the speed of the flow above 30 (still at exactly 30, faster the further past it), so they show the belt's real
  // speed; each belt keeps its own phase.
  const sh=FXLITE?0:1,SH=sh?new Path2D():null,sr=dots?r*1.15:is*.42;
  for(const q of belts){const b=q[0],o=DIRS[b.d],lit=sh&&(b.rate||0)>=30;
    if(lit)b._lp=((b._lp||0)+(speed>0&&!SHOT?RDT:0)*Math.min(25,((b.rate||0)-30)*SP))%2000;
    for(const it of b.items){const p=it.p,e=DIRS[it.f],a=(1-p)*(1-p)*.5,c=p*p*.5,px=b.x+.5+e[0]*a+o[0]*c,py=b.y+.5+e[1]*a+o[1]*c,sx=w2sx(px),sy=w2sy(py);
      if(lit){let w=((px*o[0]+py*o[1]-b._lp)/2)%1;if(w<0)w+=1;if(w<.24){SH.moveTo(sx+sr,sy);SH.arc(sx,sy,sr,0,6.2832)}}
      if(dots){const col=ITEM_TINT[BASE_OF[it.t]||it.t]||'#c8c0ea';let pa=P.get(col);if(!pa){pa=new Path2D();P.set(col,pa)}pa.moveTo(sx+r,sy);pa.arc(sx,sy,r,0,6.2832)}
      else g.drawImage(SPR[it.t],sx-is/2,sy-is/2,is,is);
      if(pg<(FXLITE?0:PHOTO?1e9:300)&&(it.t==='petal'||BASE_OF[it.t]==='petal')){pg++;glow(px,py,.6,'#f3c25a',.4)}}}
  if(dots){g.lineWidth=Math.max(1,r*.35);g.strokeStyle='rgba(16,12,30,.7)';for(const [col,pa] of P){g.stroke(pa);g.fillStyle=col;g.fill(pa)}}
  if(SH){g.save();g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,236,190,${(.13+.19*sh).toFixed(3)})`;g.fill(SH);g.restore()}
}
const FARCOL={};
function makeBuildingIcons(){
  for(const t of Object.keys(B)){
    const c=document.createElement('canvas');c.width=c.height=72;const g=c.getContext('2d');
    const fake=Object.assign({t,x:0,y:0,d:1,w:B[t].w||1},init(t),{ore:'ferrite',heat:.7,ang:.5,fuel:5,n:1,vin:3,ph:.4,run:false,prog:0,rec:t==='fab'||t==='fab2'?'gear':null});
    const saveGL=GL;GL=[];
    if(t==='belt')drawBeltLayer(g,[[fake,4,4]],64,0);
    else if(fake.w>1)drawMachine(g,fake,0,0,72/fake.w);
    else drawMachine(g,fake,4,4,64);
    GL=saveGL;ICON_B[t]=c.toDataURL();
    try{const d=g.getImageData(0,0,72,72).data;let R=0,G2=0,B2=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){R+=d[i];G2+=d[i+1];B2+=d[i+2];n++}
      if(n){const k=1.25;FARCOL[t]=`rgb(${Math.min(255,R/n*k)|0},${Math.min(255,G2/n*k)|0},${Math.min(255,B2/n*k)|0})`}}catch(_){}
  }
}

// ================= camera / render =================
const cv=$('#world'),ctx=cv.getContext('2d');
let DPR=1,VW=0,VH=0;
function resize(){VW=window.innerWidth;VH=window.innerHeight;DPR=Math.min(PHOTO?3:2,window.devicePixelRatio||1)*(SHOT||1);DPR=Math.min(DPR,Math.sqrt(40e6/Math.max(1,VW*VH)));cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW+'px';cv.style.height=VH+'px'}
const w2sx=x=>(x-cam.x)*cam.z+VW/2,w2sy=y=>(y-cam.y)*cam.z+VH/2;
const s2wx=x=>(x-VW/2)/cam.z+cam.x,s2wy=y=>(y-VH/2)/cam.z+cam.y;
const ITEM_TINT={shell:'#d9a84a',iridium:'#c8d4f0',heavy:'#7a8296',magma:'#ff7a3a',he3:'#9fe8ff',quantum:'#ff7ad9',fusion:'#ffd27a',wafer:'#a7b0ee',film:'#3d66d0',composite:'#aab4cc',coil:'#e88a55',photonic:'#9fe8ff',lattice:'#c99bff',ferrite:'#e07a40',cuprite:'#3cc49c',silica:'#c8c0ea',carbon:'#8d7fc8',iron:'#b8c0d6',copper:'#e88a55',glass:'#9fdcf0',gear:'#a3abc0',wire:'#ec9a5e',circuit:'#3aa070',steel:'#7d88a6',lens:'#7fd6ea',motor:'#f08a3c',prism:'#ffd66e',petal:'#f3c25a',frame:'#8a94b0',processor:'#6fe0c0',servo:'#e08a3c',aether:'#c99bff',ember:'#ff6a3d',nova:'#e0c8ff',husk:'#6a5e7c',voidstone:'#6a4cd8',starsand:'#e0b866',rare:'#7ff0d0',slag:'#6a5e66',voidglass:'#8a6bff',slagcrete:'#8a8494',magnet:'#e04848',voidlens:'#a88bff',voidcell:'#8a6bff',gyro:'#f3c25a',hull:'#b8c0d6',guidance:'#72e3b2',kitf:'#ff6a6a',kitv:'#9a6bff',kits:'#f3c25a'};
const glowCache={},DISCO=['#ffd77a','#ff9fd0','#9fe8ff','#ffffff','#c7b2ff'];
// ---------- Halo light: everything in orbit shows as light over the moon ----------
// Each petal in orbit is one bead (1/k² of a tile) and each Lattice core lights a whole tile. They fill in from the
// Core outward in a fixed random order, painted into two light maps (alternate beads) that turn slowly in opposite
// directions, so the light traces round the moon and twinkles where they cross. The maps are only repainted when the
// counts change, and only the new beads are added, so a million launches costs the same each frame as ten.
const HL={key:'',k:4,R:0,D:0,cv:[null,null],gl:[null,null],tmp:null,op:null,ol:null,np:0,nl:0,at:0};
const DISCO_RGB=['#ffd77a','#ff9fd0','#9fe8ff','#ffffff','#c7b2ff'].map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
function haloKey(){return S.seed+':'+mapLim()}
// a fixed order over the cells of a disc: nearer the centre first, with noise (counting sort into 1024 buckets)
function haloOrder(n,R,rnd){const NB=1024,cnt=new Uint32Array(NB+1),cells=[],bk=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x+.5-n/2,y+.5-n/2)/(n/2);if(d>1)continue;const b=Math.min(NB-1,Math.floor((d*.4+rnd()*.6)*NB));cells.push(y*n+x);bk.push(b);cnt[b+1]++}
  for(let i=1;i<=NB;i++)cnt[i]+=cnt[i-1];const o=new Uint32Array(cells.length);for(let i=0;i<cells.length;i++)o[cnt[bk[i]]++]=cells[i];return o}
function haloInit(){const R=Math.ceil(mapLim()*1.15),k=Math.max(3,Math.min(9,Math.floor(1600/(2*R)))),D=R*2*k;HL.key=haloKey();HL.R=R;HL.k=k;HL.D=D;HL.np=0;HL.nl=0;
  for(let i=0;i<2;i++){const c=HL.cv[i]||document.createElement('canvas');c.width=c.height=D;HL.cv[i]=c;const q=HL.gl[i]||document.createElement('canvas');q.width=q.height=Math.ceil(D/16);HL.gl[i]=q}
  HL.op=haloOrder(D,R,mulberry((S.seed*2654435761+7)>>>0));HL.ol=haloOrder(R*2,R,mulberry((S.seed*40503+11)>>>0))}
// the glow: each bead map shrunk in halves (so it averages instead of aliasing) to 1/16 size, drawn back up soft
function haloGlow(){const tmp=HL.tmp||(HL.tmp=[document.createElement('canvas'),document.createElement('canvas')]);
  for(let L=0;L<2;L++){let src=HL.cv[L],w=HL.D,n=0;while(w>HL.gl[L].width*1.01&&n<5){const nw=Math.max(HL.gl[L].width,Math.ceil(w/2)),dst=nw===HL.gl[L].width?HL.gl[L]:tmp[n&1];if(dst.width!==nw){dst.width=dst.height=nw}const g=dst.getContext('2d');g.clearRect(0,0,nw,nw);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,w,0,0,nw,nw);src=dst;w=nw;n++}}}
// add the beads and tiles for the current counts (start over if a count went down)
function haloPaint(){const np=Math.min(HL.op.length,Math.floor(S.petals||0)),nl=Math.min(HL.ol.length,Math.floor(S.lat||0));
  if(np===HL.np&&nl===HL.nl)return;const D=HL.D,k=HL.k,n2=HL.R*2;
  if(np<HL.np||nl<HL.nl){for(const c of HL.cv)c.getContext('2d').clearRect(0,0,D,D);HL.np=0;HL.nl=0}
  const big=(np-HL.np)+(nl-HL.nl)*k*k>6000;
  for(let L=0;L<2;L++){const g=HL.cv[L].getContext('2d');
    if(big){const id=g.getImageData(0,0,D,D),a=id.data;
      const add=(px,c,al)=>{const j=px*4;a[j]=Math.min(255,a[j]+c[0]*al);a[j+1]=Math.min(255,a[j+1]+c[1]*al);a[j+2]=Math.min(255,a[j+2]+c[2]*al);a[j+3]=Math.min(255,a[j+3]+255*al)};
      for(let i=HL.nl;i<nl;i++){if((i&1)!==L)continue;const t=HL.ol[i],tx=t%n2,ty=(t/n2)|0;for(let v=0;v<k;v++)for(let u=0;u<k;u++)add((ty*k+v)*D+tx*k+u,[201,155,255],.16)}
      for(let i=HL.np;i<np;i++){if((i&1)!==L)continue;add(HL.op[i],DISCO_RGB[(i>>1)%5],.7)}
      g.putImageData(id,0,0)}
    else{g.globalCompositeOperation='lighter';
      g.fillStyle='rgba(201,155,255,.16)';for(let i=HL.nl;i<nl;i++){if((i&1)!==L)continue;const t=HL.ol[i];g.fillRect((t%n2)*k,((t/n2)|0)*k,k,k)}
      for(let i=HL.np;i<np;i++){if((i&1)!==L)continue;const p=HL.op[i];g.fillStyle=DISCO[(i>>1)%5];g.globalAlpha=.7;g.fillRect(p%D,(p/D)|0,1,1)}g.globalAlpha=1;
      g.globalCompositeOperation='source-over'}}
  HL.np=np;HL.nl=nl;haloGlow()}
function drawHalo(g,z,night){if(FXLITE||!S||(!(S.petals>0)&&!(S.lat>0)))return;
  if(HL.key!==haloKey())haloInit();
  if(performance.now()-HL.at>400){HL.at=performance.now();haloPaint()}
  const sx=w2sx(CX),sy=w2sy(CY),sc=z/HL.k,D=HL.D*sc;if(sx+D/2<0||sy+D/2<0||sx-D/2>VW||sy-D/2>VH)return;
  // beads read as sparkles close up and fade as the field fills; the glow carries the light from afar
  // brightness tops out at a gentle tint however much is in orbit: the denser the light, the lower its alpha
  const fill=Math.min(1,(HL.np*.7+HL.nl*HL.k*HL.k*.16)/HL.op.length),bead=sc<2?0:Math.min(1,(sc-2)/3)*(1-Math.min(.9,fill*1.5)),glow=(.55+.45*night)*Math.min(1,.3/(fill+.04));
  g.save();g.globalCompositeOperation='lighter';
  for(let L=0;L<2;L++){const tw=.75+.25*Math.sin(S.time*1.2+L*2.9);g.save();g.translate(sx,sy);g.rotate((L?-1:1)*S.time*.01+L*1.7);
    g.imageSmoothingEnabled=true;g.globalAlpha=glow*tw;g.drawImage(HL.gl[L],-D/2,-D/2,D,D);
    if(bead>0){g.imageSmoothingEnabled=sc<2.5;g.globalAlpha=(.25+.25*night)*bead*tw;g.drawImage(HL.cv[L],-D/2,-D/2,D,D)}
    g.restore()}
  g.restore()}
function glowSpr(col){
  if(glowCache[col])return glowCache[col];
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,col);gr.addColorStop(.35,col+'88');gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,128,128);return glowCache[col]=c;
}
// small glows come from a 32 px copy: scaling the 128 px one down to a few pixels thousands of times a frame is wasted work
const glowSmC={};
function glowFor(col,d){if(d*DPR>44)return glowSpr(col);let c=glowSmC[col];if(!c){c=document.createElement('canvas');c.width=c.height=32;c.getContext('2d').drawImage(glowSpr(col),0,0,32,32);glowSmC[col]=c}return c}
// with Barge Docks open you can look out past the moon's edge at the asteroids
function zMin(){const L=S?mapLim():64,sp=S&&isCamp()&&(isUnl('dock')||countOf('dock')),ext=sp?W+80:2*L+16;return Math.max(.8,Math.min(10,Math.min(VW,VH)/ext))}
function clampCam(){const L=S?mapLim():64,sp=S&&isCamp()&&(isUnl('dock')||countOf('dock')),lo=sp?-40:186-L,hi=sp?W+40:198+L;cam.z=Math.max(zMin(),Math.min(84,cam.z));cam.x=Math.max(lo,Math.min(hi,cam.x));cam.y=Math.max(lo,Math.min(hi,cam.y))}

function render(rdt){
  AUvis=0;const z=cam.z,g=ctx;g.setTransform(DPR,0,0,DPR,0,0);
  const ox=((-cam.x*z*.12)%512+512)%512,oy=((-cam.y*z*.12)%512+512)%512;
  g.save();g.translate(ox,oy);g.fillStyle=starPat;g.fillRect(-ox,-oy,VW,VH);g.restore();
  const wx0=Math.max(0,Math.floor(s2wx(0))),wy0=Math.max(0,Math.floor(s2wy(0))),wx1=Math.min(W,Math.ceil(s2wx(VW))),wy1=Math.min(H,Math.ceil(s2wy(VH)));
  if(wx1>wx0&&wy1>wy0){
    const c0=Math.floor(wx0/CH),c1=Math.floor((wx1-1)/CH),r0=Math.floor(wy0/CH),r1=Math.floor((wy1-1)/CH);
    chunkBudget=SHOT?999:3;CHUNK_MAX=Math.max(40,(c1-c0+1)*(r1-r0+1)*2+8);g.imageSmoothingEnabled=true;const li=chunkLv(z);
    for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const c=chunkCv(cx,cy,li),sx=w2sx(cx*CH),sy=w2sy(cy*CH),sz=CH*z+.6;if(c)g.drawImage(c,sx,sy,sz,sz);else{g.fillStyle=BI().base;g.fillRect(sx,sy,sz,sz)}}
  }
  if(wx1>wx0&&wy1>wy0)drawOreLive(g,z,wx0,wy0,wx1,wy1);
  {const L=mapLim(),lo=192-L,sz=2*L*z;g.fillStyle=BI().fog;g.beginPath();if(L<192){g.rect(w2sx(0),w2sy(0),W*z,H*z);g.rect(w2sx(lo),w2sy(lo),sz,sz);g.fill('evenodd')}
   if(s2wx(0)<2||s2wy(0)<2||s2wx(VW)>W-2||s2wy(VH)>H-2){g.strokeStyle='rgba(200,215,255,.22)';g.lineWidth=Math.max(2,z*.12);g.strokeRect(w2sx(0),w2sy(0),W*z,H*z)}
   g.save();g.setLineDash([8,6]);g.strokeStyle='rgba(127,240,208,.4)';g.lineWidth=1.5;g.strokeRect(w2sx(lo),w2sy(lo),sz,sz);g.restore()}
  GL=[];
  const bx0=Math.floor(s2wx(0))-3,bx1=Math.ceil(s2wx(VW))+1,by0=Math.floor(s2wy(0))-3,by1=Math.ceil(s2wy(VH))+1,belts=[],mach=[];
  const bpb=[];for(const b of S.bs.values()){if(CUT&&CUT.gone.has(b.id))continue;if(b.x+b.w<bx0||b.x>bx1||b.y+b.w<by0||b.y>by1)continue;(b.t==='belt'?(b.bp?bpb:belts):mach).push([b,w2sx(b.x),w2sy(b.y)])}
  RDT=rdt;BELT_PH=(BELT_PH+(speed>0&&!SHOT?rdt:0)*beltVis())%3000;drawBeltLayer(g,belts,z,BELT_PH);
  if(bpb.length){g.globalAlpha=.38;drawBeltLayer(g,bpb,z,0);g.globalAlpha=1;const pth=new Path2D();for(const [b,x,y] of bpb)beltPath(pth,b,x,y,z);g.save();g.setLineDash([3,4]);g.lineDashOffset=-S.time*10;g.strokeStyle='rgba(127,240,208,.8)';g.lineWidth=1.3;g.stroke(pth);g.restore()}
  const FAR=z<7;
  if(!FAR||z>=4)drawBeltItems(g,belts,z);
  const ghost=new Path2D();let ghN=0;
  // far out: every machine is a block in its own colour, all in a few fills
  if(FAR){const P=new Map();for(const [b,x,y] of mach){if(b.bp){ghost.rect(x,y,b.w*z,b.w*z);ghN++;continue}const c=FARCOL[b.t]||'#8a83b8';let pa=P.get(c);if(!pa){pa=new Path2D();P.set(c,pa)}const m=Math.min(1,z*.08);pa.rect(x+m,y+m,b.w*z-2*m,b.w*z-2*m);if(b.active)AUvis++}
    for(const [c,pa] of P){g.fillStyle=c;g.fill(pa)}mach.length=0}
  for(const [b,x,y] of mach){
    if(!b.bp){if(b.active)AUvis++;drawMachine(g,b,x,y,z);if(b.dn){const bw=(b.w||1)*z;g.beginPath();g.arc(x+bw-z*.18,y+z*.18,Math.max(3,z*.13),0,7);g.fillStyle=DN_COL[b.dn]||'#8a6bff';g.fill();g.strokeStyle='rgba(8,6,16,.85)';g.lineWidth=Math.max(1,z*.04);g.stroke()}
      if(bneck){const st=badOf(b);if(st&&st===b.bk)b.bkT=(b.bkT||0)+rdt;else{b.bk=st;b.bkT=0}if(st&&b.bkT>1.5){const col=st==='block'?'255,115,120':'242,165,74',a=.55+.25*Math.sin(S.time*3);g.strokeStyle=`rgba(${col},${a})`;g.lineWidth=Math.max(1.5,z*.06);rr(g,x+z*.05,y+z*.05,b.w*z-z*.1,b.w*z-z*.1,z*.18);g.stroke();g.fillStyle=`rgb(${col})`;g.beginPath();g.arc(x+b.w*z-z*.16,y+z*.16,Math.max(2.5,z*.08),0,7);g.fill()}}
      continue}
    const sv=GL;GL=[];g.globalAlpha=.36;drawMachine(g,b,x,y,z);g.globalAlpha=1;
    if(b.mat!=null){const W2=b.w*z,hh=W2*b.mat,ly=y+W2-hh;g.save();g.beginPath();g.rect(x-2,ly,W2+4,hh+2);g.clip();drawMachine(g,b,x,y,z);g.restore();
      g.save();g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(0,ly-z*.35,0,ly+z*.12);gr.addColorStop(0,'rgba(127,240,208,0)');gr.addColorStop(.75,'rgba(127,240,208,.55)');gr.addColorStop(1,'rgba(220,255,245,.9)');g.fillStyle=gr;g.fillRect(x,ly-z*.35,W2,z*.47);g.restore();
      if(Math.random()<.5&&partRoom(1))PARTS.push({k:'spark',x:b.x+Math.random()*b.w,y:b.y+b.w*(1-b.mat),vx:(Math.random()-.5)*.6,vy:-Math.random()*1.2,life:.4,max:.4,c:'#7ff0d0'});GL=sv;continue}
    GL=sv;ghost.rect(x+2,y+2,b.w*z-4,b.w*z-4);ghN++;
  }
  // all the waiting blueprints' marching outlines in one stroke
  if(ghN){g.save();g.setLineDash(FAR?[]:[4,4]);g.lineDashOffset=-S.time*10;g.strokeStyle='rgba(127,240,208,.85)';g.lineWidth=1.5;g.stroke(ghost);g.restore()}
  drawRails(g,z,wx0-1,wy0-1,wx1+1,wy1+1);
  for(const b of S.bs.values()){if(b.t!=='railterm'||!b.sh||!b.sh.ph||!b.sh.route)continue;const [px,py]=ptAt(b.sh.route,b.sh.d),sx=w2sx(px),sy=w2sy(py);if(sx<-z*2||sy<-z*2||sx>VW+z*2||sy>VH+z*2)continue;
    const full=b.sh.load.length>0;rr(g,sx-z*.36,sy-z*.36,z*.72,z*.72,z*.2);g.fillStyle=full?'#d8dcea':'#6d6690';g.fill();g.strokeStyle='#9fe8ff';g.lineWidth=Math.max(1,z*.05);g.stroke();
    if(full){const q=z*.45;g.drawImage(SPR[b.sh.load[0]],sx-q/2,sy-q/2,q,q)}glow(px,py,1.2,'#9fe8ff',.5)}
  const night=1-PW.day;
  if(night>0){g.fillStyle=`rgba(14,12,40,${.3*night})`;g.fillRect(0,0,VW,VH)}
  g.globalCompositeOperation='lighter';
  const gm=.55+.6*night;
  for(const [x,y,r,col,a] of GL){const R=r*z,sx=w2sx(x),sy=w2sy(y);if(sx<-R||sy<-R||sx>VW+R||sy>VH+R)continue;g.globalAlpha=Math.min(1,a*gm);g.drawImage(glowFor(col,R*2),sx-R,sy-R,R*2,R*2)}
  g.globalAlpha=1;
  // Halo reflections: petals in orbit throw drifting mirror-ball light across the moon
  drawHalo(g,z,night);
  const np=FXLITE?0:Math.min(PHOTO?900:220,Math.floor(S.petals*1.6));
  if(np){const L=mapLim(),amp=.13+.17*night+Math.min(.1,S.petals/2000),fr=v=>{const q=Math.sin(v)*43758.5453;return q-Math.floor(q)};
    for(let i=0;i<np;i++){const h1=fr(i*12.9898+1),h2=fr(i*78.233+2),h3=fr(i*37.719+3),rad=5+h1*L*1.15,a=h2*6.283+S.time*.03,x=CX+Math.cos(a)*rad,y=CY+Math.sin(a)*rad*.92,sx=w2sx(x),sy=w2sy(y),RR=z*(1.1+h3*2.4);
      if(sx<-RR||sy<-RR||sx>VW+RR||sy>VH+RR)continue;g.globalAlpha=amp*(.55+.45*Math.sin(S.time*1.6+i*2.1));g.drawImage(glowSpr(DISCO[i%5]),sx-RR,sy-RR,RR*2,RR*2)}
    g.globalAlpha=1}
  for(const p of S.pulses){
    g.lineCap='round';g.lineJoin='round';
    g.beginPath();p.pts.forEach((q,i)=>i?g.lineTo(w2sx(q[0]),w2sy(q[1])):g.moveTo(w2sx(q[0]),w2sy(q[1])));g.strokeStyle='rgba(127,240,208,.10)';g.lineWidth=Math.max(1,z*.06);g.stroke();
    const T=5,a0=Math.max(0,p.d-T),h=ptAt(p,p.d);g.beginPath();let st=false;
    for(let i=0;i<p.pts.length;i++){if(p.cum[i]<a0||p.cum[i]>p.d)continue;const q=p.pts[i];if(!st){const s0=ptAt(p,a0);g.moveTo(w2sx(s0[0]),w2sy(s0[1]));st=true}g.lineTo(w2sx(q[0]),w2sy(q[1]))}
    if(st){g.lineTo(w2sx(h[0]),w2sy(h[1]));g.strokeStyle='rgba(127,240,208,.6)';g.lineWidth=Math.max(2,z*.13);g.stroke()}
    const R=z*1.1;g.drawImage(glowSpr('#7ff0d0'),w2sx(h[0])-R,w2sy(h[1])-R,R*2,R*2);
    if(Math.random()<.5&&partRoom(1))PARTS.push({k:'spark',x:h[0],y:h[1],vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,life:.5,max:.5,c:'#7ff0d0'});
  }
  drawSpace(g,z);
  // one pass: age, move, draw what's on screen, and pack the survivors to the front (no splicing)
  {const n0=PARTS.length;let j=0;PCNT0=Math.max(1,PCNT);PCNT=0;const trR=FXLITE?0:PHOTO?Math.min(60,6000/(.7*PCNT0)):Math.min(26,TRAIL_N/(.7*PCNT0));
  for(let i=0;i<n0;i++){const p=PARTS[i];p.life-=rdt;if(p.life<=0)continue;
    if(p.k==='smoke'){p.x+=p.vx*rdt;p.y+=p.vy*rdt;p.vx*=1-rdt*.8;p.vy-=rdt*.15;PARTS[j++]=p;const k=1-p.life/p.max,R=z*(p.r+k*1.1),sx=w2sx(p.x),sy=w2sy(p.y);if(sx<-R||sy<-R||sx>VW+R||sy>VH+R)continue;
      g.globalCompositeOperation='source-over';g.globalAlpha=.16*(1-k)*(1-k);g.fillStyle='#cfc9dc';g.beginPath();g.arc(sx,sy,R,0,7);g.fill();g.globalAlpha=1;g.globalCompositeOperation='lighter';continue}
    if(p.k==='rocket'){const age=p.max-p.life;p.vy-=rdt*(age<1?.6:2.6);p.y+=p.vy*rdt;PARTS[j++]=p;const sx=w2sx(p.x),sy=w2sy(p.y),a=Math.min(1,p.life/p.max*2.5),rh=z*4.4,top=sy-rh*.55;
      for(let k=0;k<4&&partRoom(1);k++)PARTS.push({k:'spark',x:p.x+(Math.random()-.5)*.5,y:p.y+2.2,vx:(Math.random()-.5)*1.6,vy:1.5+Math.random()*2.5,life:.7,max:.7,c:k?'#ffb070':'#fff4c4'});
      if(age<2.5&&Math.random()<.35&&partRoom(1))PARTS.push({k:'smoke',x:p.x+(Math.random()-.5)*.6,y:p.y+2.6,vx:(Math.random()-.5)*.8,vy:.6+Math.random(),life:2.5,max:2.5,r:.4});
      g.globalAlpha=a;const R=z*3;g.drawImage(glowSpr('#ffb070'),sx-R,sy+rh*.4-R,R*2,R*2);g.globalCompositeOperation='source-over';
      g.beginPath();g.moveTo(sx-rh*.09,sy+rh*.39);g.lineTo(sx+rh*.09,sy+rh*.39);g.lineTo(sx,sy+rh*(.75+.12*Math.random()));g.closePath();g.fillStyle='#ffe0a0';g.fill();
      drawRocket(g,sx,top,rh,false);g.globalAlpha=1;g.globalCompositeOperation='lighter';continue}
    if(p.k==='petal'||p.k==='lattice'){p.vy-=rdt*5;p.x+=p.vx*rdt;p.y+=p.vy*rdt;const sx=w2sx(p.x),sy=w2sy(p.y),R=z*1.4;
      if(p.vy<0&&sy<-R)continue;// flown off the top of the screen: it never comes back
      PCNT++;PARTS[j++]=p;if(sx<-R||sx>VW+R||sy>VH+R)continue;
      // a sparkle trail at a steady rate whatever the frame rate, thinner when lots of petals share the budget
      const pc=p.k==='lattice'?'#c99bff':'#f3c25a';p.tr=(p.tr||0)+rdt*trR;while(p.tr>=1){p.tr--;if(partRoom(1))PARTS.push({k:'spark',x:p.x+(Math.random()-.5)*.15,y:p.y+.2+Math.random()*.25,vx:(Math.random()-.5)*.6,vy:Math.random()*.6,life:.7,max:.7,c:pc})}
      g.globalAlpha=Math.min(1,p.life/p.max*2);g.drawImage(glowFor(pc,R*2),sx-R,sy-R,R*2,R*2);g.globalAlpha=1;g.globalCompositeOperation='source-over';const q=z*.6;g.drawImage(SPR[p.k],sx-q/2,sy-q/2,q,q);g.globalCompositeOperation='lighter';continue}
    p.x+=p.vx*rdt;p.y+=p.vy*rdt;PARTS[j++]=p;const R=z*.18,sx=w2sx(p.x),sy=w2sy(p.y);if(sx<-R||sy<-R||sx>VW+R||sy>VH+R)continue;
    g.globalAlpha=p.life/p.max;g.drawImage(glowFor(p.c,R*2),sx-R,sy-R,R*2,R*2)}
  // anything spawned during the pass (trails, exhaust) starts moving next frame
  for(let i=n0;i<PARTS.length;i++)PARTS[j++]=PARTS[i];
  PARTS.length=j}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';if(CUT)drawTarr(g,z);drawFloats(g,rdt);
  drawOverlays(g,z);
  drawSeeds(g,z);drawSnow(g);
  // ghost (mouse hover)
  if(hover&&B[tool]&&tool!=='core'&&tool!=='rail'){
    const w=B[tool].w||1,gx=hover[0]-Math.floor((w-1)/2),gy=hover[1]-Math.floor((w-1)/2);
    const fake=Object.assign({t:tool,x:gx,y:gy,d:rot,w},init(tool),{ore:oreAt(gx,gy)||'ferrite',vin:opp(rot),heat:0});
    g.globalAlpha=.55;if(tool==='belt')drawBeltLayer(g,[[fake,w2sx(gx),w2sy(gy)]],z,0);else{const sv=GL;GL=[];drawMachine(g,fake,w2sx(gx),w2sy(gy),z);GL=sv}g.globalAlpha=1;
    let ok=true;for(let j=0;j<w;j++)for(let i=0;i<w;i++){const xx=gx+i,yy=gy+j;if(tool==='dock'&&(xx<0||yy<0||xx>=W||yy>=H))continue;if(xx<0||yy<0||xx>=W||yy>=H||at(xx,yy))ok=false}if(tool==='dock'&&dockSpot(gx,gy))ok=false;
    if(SEEDT)for(let j=0;j<w;j++)for(let i=0;i<w;i++){const xx=gx+i,yy=gy+j;if(xx>=0&&yy>=0&&xx<W&&yy<H&&SEEDT[yy*W+xx])ok=false}
    if(B[tool].r){if(!drillType(gx,gy,drillR(tool),B[tool].w)&&!nearRemains(gx,gy,B[tool].w))ok=false;reachRect(g,gx,gy,drillR(tool),B[tool].w)}
    g.strokeStyle=ok?'rgba(243,194,90,.9)':'rgba(255,115,120,.9)';g.lineWidth=2;g.strokeRect(w2sx(gx)+1,w2sy(gy)+1,w*z-2,w*z-2);
  }
  if(sel&&S.bs.has(sel.id)){g.strokeStyle='#f3c25a';g.lineWidth=2;g.setLineDash([6,4]);g.lineDashOffset=-S.time*12;rr(g,w2sx(sel.x)-2,w2sy(sel.y)-2,sel.w*z+4,sel.w*z+4,z*.2);g.stroke();g.setLineDash([]);if(B[sel.t].r)reachRect(g,sel.x,sel.y,drillR(sel.t),sel.w)}
  if(SHOWFPS&&!SHOT)drawPerf(g);if(PHOTO&&PHOTO.until&&Date.now()>PHOTO.until)photoEnd();
  if(tapFx){tapFx.t-=rdt;if(tapFx.t<=0)tapFx=null;else{g.strokeStyle=tapFx.c;g.globalAlpha=tapFx.t/.4;g.lineWidth=2;const k=(1-tapFx.t/.4)*z*.25;g.strokeRect(w2sx(tapFx.x)-k,w2sy(tapFx.y)-k,z+2*k,z+2*k);g.globalAlpha=1}}
}
// the frame-rate readout, top left under the power and grid boxes
let perfY=0,perfYT=0;
function drawPerf(g){const now=performance.now();if(now-perfYT>1000){perfYT=now;perfY=8;for(const id of ['powerBox','ladBox']){const e=document.getElementById(id);if(e&&!e.hidden&&e.offsetParent)perfY=Math.max(perfY,e.getBoundingClientRect().bottom+8)}}
  const t=`${Math.round(PERF.fps)} fps · sim ${PERF.sim.toFixed(1)} ms · draw ${PERF.ren.toFixed(1)} ms · ${PARTS.length} sparks · ${fmtN(S.bs.size)} building${S.bs.size===1?'':'s'}`;
  g.font=`600 12px ${fontF()}`;const w=g.measureText(t).width+16,y=perfY;g.fillStyle='rgba(12,10,24,.72)';rr(g,8,y,w,22,8);g.fill();
  g.fillStyle=PERF.fps<40?'#ff9a8a':PERF.fps<55?'#f3c25a':'#9ff0c8';g.textBaseline='middle';g.textAlign='left';g.fillText(t,16,y+11)}
function photoStart(mins,clean){if(PHOTO)photoEnd(true);PHOTO={until:mins?Date.now()+mins*60e3:0,clean,fx0:FXLITE};FXLITE=false;resize();closeModal();
  if(clean)document.body.classList.add('photo');
  const c=document.createElement('button');c.id='photoChip';c.type='button';document.body.appendChild(c);
  const label=()=>{const left=PHOTO&&PHOTO.until?Math.max(0,Math.ceil((PHOTO.until-Date.now())/1000)):0;c.textContent=(left?`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} · `:'')+'Exit photo mode'};
  const show=()=>{label();c.classList.remove('gone');clearTimeout(c._t);if(clean)c._t=setTimeout(()=>c.classList.add('gone'),2500)};
  c.onclick=e=>{e.stopPropagation();if(c.classList.contains('gone'))show();else photoEnd()};show();c._i=setInterval(()=>{if(!c.classList.contains('gone'))label()},1000);
  showToast(clean?'Photo mode: tap the top-right corner to exit':'Photo mode on')}
function photoEnd(quiet){if(!PHOTO)return;FXLITE=PHOTO.fx0;PHOTO=null;document.body.classList.remove('photo');const c=$('#photoChip');if(c){clearInterval(c._i);clearTimeout(c._t);c.remove()}resize();if(!quiet)showToast('Photo mode off')}
// A still of the world at twice the screen's resolution, without the HUD
function photoShot(){closeModal();setTimeout(()=>{try{SHOT=2;resize();render(0);cv.toBlob(bl=>{const a=document.createElement('a');a.href=URL.createObjectURL(bl);const d=new Date(),p=n=>String(n).padStart(2,'0');
  a.download=`halo-foundry-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.png`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);showToast('Screenshot saved')},'image/png')}
  finally{SHOT=0;resize()}},120)}
function burst(x,y,c,n){n=Math.min(n,(PHOTO?14000:PART_HARD)-PARTS.length);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=1+Math.random()*3;PARTS.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.9+Math.random()*.6,max:1.5,c})}}

// ================= orrery =================
const orC=$('#orrery'),orG=orC.getContext('2d');
function msFrac(){const m=MS[S.ms];if(!m)return Math.min(1,S.gavg/rung(S.gt).kw);let a=0,t=0;for(const k in m.req){a+=Math.min(S.prog[k]||0,m.req[k]);t+=m.req[k]}return t?a/t:0}
function drawOrrery(){
  const g=orG,s=orC.width,m=s/2;g.clearRect(0,0,s,s);
  g.lineCap='round';
  g.beginPath();g.arc(m,m,s*.43,0,7);g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=s*.04;g.stroke();
  const f=msFrac();if(f>0){g.beginPath();g.arc(m,m,s*.43,-1.5708,-1.5708+6.283*f);g.strokeStyle=S.ms>=MS.length?'#72e3b2':'#f3c25a';g.stroke()}
  g.beginPath();g.arc(m,m,s*.3,0,7);g.strokeStyle='rgba(243,194,90,.22)';g.lineWidth=s*.012;g.stroke();
  const n=Math.min(S.petals,PET_GOAL*3);
  for(let i=0;i<n;i++){const ring=Math.floor(i/PET_GOAL),k=i%PET_GOAL,a=k/PET_GOAL*6.283+S.time*.04*(ring%2?-1:1),r=s*(.3+ring*.035);g.beginPath();g.arc(m+Math.cos(a)*r,m+Math.sin(a)*r,s*.018,0,7);g.fillStyle='#ffd77a';g.fill()}
  {const rn=ringN();if(rn){for(let i=0;i<12;i++){const a0=i/12*6.283-1.5708+S.time*.01;g.beginPath();g.arc(m,m,s*.37,a0+.04,a0+6.283/12-.04);g.strokeStyle=i<rn?'#fff4c4':'rgba(255,244,196,.12)';g.lineWidth=s*.022;g.stroke()}}}
  if(ARTON&&okImg(ART.h_star)){const o=g.globalCompositeOperation;const q=s*.42;g.save();g.translate(m,m);g.rotate(S.time*.05);g.drawImage(ART.h_star,-q/2,-q/2,q,q);g.restore();g.globalCompositeOperation=o}
  else{const gr=g.createRadialGradient(m,m,0,m,m,s*.17);gr.addColorStop(0,'#fff8e2');gr.addColorStop(.35,'#f3c25a');gr.addColorStop(1,'rgba(243,150,60,0)');g.fillStyle=gr;g.beginPath();g.arc(m,m,s*.17,0,7);g.fill()}
  g.beginPath();g.arc(m,m,s*.2,0,7);g.strokeStyle='rgba(180,170,255,.18)';g.setLineDash([2,3]);g.lineWidth=1;g.stroke();g.setLineDash([]);
  const pa=dayPhase()*6.283+Math.PI,px=m+Math.cos(pa)*s*.2,py=m+Math.sin(pa)*s*.2;
  g.beginPath();g.arc(px,py,s*.045,0,7);g.fillStyle='#3d3768';g.fill();
  g.beginPath();g.arc(px,py,s*.045,pa+Math.PI/2,pa+Math.PI*1.5);g.fillStyle='#cfc7ff';g.fill();
}


// ================= the halo: everything in orbit around the star =================
// Every moon you've worked circles the same star. Each one's petals and Lattice cores stay in orbit, aimed at it.
function pastMoons(){return Array.isArray(S.past)?S.past:[]}
const MOON_COL=['#7fd7ff','#72e3b2','#ff9a5a','#c79bff','#ff7ad9','#e0b866','#9fe8ff','#b8f27a'];
function haloMoons(){const N=S.gal?galNodes():null,out=[],known=pastMoons(),blank=Math.max(0,ascN()-known.length);
  const pos=(id,i,tot)=>{const n=N&&id!=null?N[id]:null;if(n&&n.r)return{a:n.a,r:n.r};return{a:-1.5708+i*2.4,r:.6}};
  for(let i=0;i<blank;i++)out.push(Object.assign({n:'Moon '+(i+1),unknown:1,asc:i},pos(null,i)));
  known.forEach((m,i)=>out.push(Object.assign({},m,pos(m.id,blank+i))));
  const here=S.moon?S.moon.id:S.gal?S.gal.at:0;
  out.push(Object.assign({n:S.moon?S.moon.n:out.length?'Moon '+(ascN()+1):'Home',here:1,petals:S.petals,lat:S.lat||0,ring:ringN(),swarm:swarmN(),asc:ascN()},pos(here,out.length)));
  out.forEach((m,i)=>m.col=m.here?'#ffd77a':MOON_COL[i%MOON_COL.length]);
  // two moons in the same place (e.g. several before the galaxy map): fan them out
  out.forEach((m,i)=>{for(let j=0;j<i;j++)if(Math.abs(out[j].a-m.a)<.05&&out[j].r===m.r)m.a+=.45});
  return out}
let HALO=null;
function showHalo(sel){
  const ms=haloMoons();if(sel==null)sel=ms.length-1;const m=ms[sel];
  const tot=ms.reduce((t,x)=>t+(x.petals||0),0),totL=ms.reduce((t,x)=>t+(x.lat||0),0);
  const info=m.unknown?`<div class="ms"><div class="ms-top"><h4>${m.n}</h4><span class="st">Ascension ${m.asc+1}</span></div><div class="ms-unl">You left this moon before the halo kept records, so its petals aren’t shown. Their power still counted while you were there.</div></div>`
   :`<div class="ms cur"><div class="ms-top"><h4>${m.n}${m.here?' · you are here':''}</h4><span class="st">${m.here?'Now':'Left at ascension '+(m.asc+1)}</span></div><div class="ms-unl">${fmtN((m.petals||0))} sail petals · ${fmtN((m.lat||0))} Lattice cores${m.ring?` · ${m.ring} of 12 Halo Ring segments`:''}${m.swarm?` · ${m.swarm} swarm nodes`:''}${!m.here&&m.seeds?` · earned ${fmtN(m.seeds)} Starseeds`:''}</div>${m.here?'<div class="ms-unl" style="font-size:12.5px;opacity:.8">These power your factory now. The swarms you left behind still turn toward their own moons.</div>':''}</div>`;
  openModal(`<div class="card-head"><h3>The halo</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>
  <p class="guide">Every moon you’ve built on circles the same star, and everything you launched is still up there, turned toward the moon that sent it. Tap a moon.</p>
  <canvas id="haloCv" width="680" height="680" style="width:100%;max-width:400px;aspect-ratio:1/1;display:block;margin:0 auto;touch-action:manipulation"></canvas>
  <p style="font-size:12.5px;text-align:center;opacity:.8;margin:2px 0 8px">${fmtN(tot)} petals and ${fmtN(totL)} Lattice cores across ${ms.length} moon${ms.length===1?'':'s'}</p>
  ${info}
  <div class="actions"><button class="btn" data-prog>Progress</button>${isCamp()&&ascN()?'<button class="btn" data-galaxy>Galaxy map</button>':''}</div>`);
  HALO={ms,sel,t0:performance.now()};const cv=$('#haloCv');
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*680,y=(e.clientY-r.top)/r.height*680;let best=-1,bd=40*40;
    HALO.ms.forEach((q,i)=>{const d=(q.px-x)**2+(q.py-y)**2;if(d<bd){bd=d;best=i}});if(best>=0){sfx('tick');showHalo(best)}};
  requestAnimationFrame(haloFrame);
}
function haloFrame(){const cv=$('#haloCv');if(!cv||elModal.hidden||!HALO){HALO=null;return}
  const g=cv.getContext('2d'),W0=cv.width,c=W0/2,t=(performance.now()-HALO.t0)/1000,ms=HALO.ms,R0=W0*.13,RO=W0*.47;
  g.clearRect(0,0,W0,W0);const HA=k=>ARTON&&okImg(ART['h_'+k])?ART['h_'+k]:null;
  if(HA('nebula')){g.globalAlpha=.55;g.save();g.translate(c,c);g.rotate(t*.004);g.drawImage(HA('nebula'),-W0*.75,-W0*.75,W0*1.5,W0*1.5);g.restore();g.globalAlpha=1}
  // faint background stars
  for(let i=0;i<70;i++){const x=(Math.sin(i*91.7)*.5+.5)*W0,y=(Math.cos(i*47.3)*.5+.5)*W0;g.fillStyle=`rgba(255,255,255,${.12+.1*Math.sin(t*.8+i)})`;g.fillRect(x,y,2,2)}
  // moon orbits
  const orbR=r=>R0*1.9+(RO-R0*1.9)*Math.min(1,Math.sqrt(r/5));
  const rs=[...new Set(ms.map(m=>m.r))];for(const r of rs){g.beginPath();g.arc(c,c,orbR(r),0,7);g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2;g.stroke()}
  // Halo Ring of the current moon
  const here=ms[ms.length-1];if(here.ring){for(let i=0;i<12;i++){const a0=i/12*6.283+t*.02;g.beginPath();g.arc(c,c,R0*1.32,a0+.05,a0+6.283/12-.05);g.strokeStyle=i<here.ring?'rgba(255,244,196,.9)':'rgba(255,244,196,.08)';g.lineWidth=7;g.stroke()}}
  // each moon's petals: an arc of sails turned toward it, at its own height
  ms.forEach((m,i)=>{if(m.unknown)return;const sel=i===HALO.sel,al=m.here||sel?1:.55,n=Math.min(m.petals||0,260),spread=Math.min(2.6,.35+Math.sqrt(m.petals||0)/30),rr=R0*(1.05+.07*(i%4));
    for(let k=0;k<n;k++){const f=n>1?k/(n-1)-.5:0,jit=Math.sin(k*12.9898)*.5,a=m.a+f*spread+Math.sin(t*.3+k)*.01,r=rr+jit*R0*.18,x=c+Math.cos(a)*r,y=c+Math.sin(a)*r;
      g.save();g.translate(x,y);g.rotate(m.a);g.globalAlpha=al*(.55+.45*Math.sin(t*1.5+k*.7)**2);if(HA('petal')&&m.here){g.drawImage(HA('petal'),-8,-5,16,10)}else{g.fillStyle=m.col;g.beginPath();g.ellipse(0,0,5,2.2,0,0,7);g.fill()}g.restore()}
    const nl=Math.min(m.lat||0,60);for(let k=0;k<nl;k++){const f=nl>1?k/(nl-1)-.5:0,a=m.a+f*spread*.7,r=(HA('lattice')?R0*1.45:R0*.78)+(k%3)*5,x=c+Math.cos(a)*r,y=c+Math.sin(a)*r;
      g.save();g.translate(x,y);g.rotate(t*.6+k);g.globalAlpha=al;if(HA('lattice'))g.drawImage(HA('lattice'),-7,-7,14,14);else{g.fillStyle='#c99bff';g.fillRect(-3.5,-3.5,7,7)}g.restore()}
    if(m.swarm){for(let k=0;k<m.swarm;k++){const a=m.a+(k/m.swarm-.5)*1.6+t*.05,r=R0*1.55,x=c+Math.cos(a)*r,y=c+Math.sin(a)*r;g.globalAlpha=al;g.fillStyle='#fff4c4';g.beginPath();g.arc(x,y,3.2,0,7);g.fill()}}
    g.globalAlpha=1;
    // a faint beam from the halo to the moon
    const mr=orbR(m.r),mx=c+Math.cos(m.a)*mr,my=c+Math.sin(m.a)*mr;m.px=mx;m.py=my;
    if(m.petals){const gr=g.createLinearGradient(c+Math.cos(m.a)*rr,c+Math.sin(m.a)*rr,mx,my);gr.addColorStop(0,m.col);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=sel?.35:.12;g.strokeStyle=gr;g.lineWidth=sel?10:6;g.beginPath();g.moveTo(c+Math.cos(m.a)*rr,c+Math.sin(m.a)*rr);g.lineTo(mx,my);g.stroke();g.globalAlpha=1}});
  // the star
  if(HA('star')){const o=g.globalCompositeOperation;g.globalCompositeOperation='lighter';const sz=R0*1.9*(1+.02*Math.sin(t*1.3));g.save();g.translate(c,c);g.rotate(t*.03);g.drawImage(HA('star'),-sz/2,-sz/2,sz,sz);g.rotate(-t*.07);g.globalAlpha=.35;g.drawImage(HA('star'),-sz*.6,-sz*.6,sz*1.2,sz*1.2);g.restore();g.globalAlpha=1;g.globalCompositeOperation=o}
  else{const gr=g.createRadialGradient(c,c,0,c,c,R0*.95);gr.addColorStop(0,'#fff8e2');gr.addColorStop(.3,'#f3c25a');gr.addColorStop(1,'rgba(243,150,60,0)');g.fillStyle=gr;g.beginPath();g.arc(c,c,R0*.95,0,7);g.fill()}
  // Matrioshka shells wrapped round the star, one per finished stage
  {const L=isCamp()?megaSt('matrioshka'):0;for(let k=0;k<L;k++){g.save();g.translate(c,c);g.rotate(t*(.1+.04*k)*(k%2?-1:1));g.setLineDash([R0*.25,R0*.08]);g.beginPath();g.arc(0,0,R0*(.62+.07*k),0,7);g.strokeStyle=['rgba(159,232,255,.55)','rgba(201,155,255,.55)','rgba(243,194,90,.55)','rgba(127,240,208,.55)','rgba(255,214,240,.55)'][k];g.lineWidth=2;g.stroke();g.restore()}}
  // moons
  ms.forEach((m,i)=>{const x=m.px??c+Math.cos(m.a)*orbR(m.r),y=m.py??c+Math.sin(m.a)*orbR(m.r);m.px=x;m.py=y;const sel=i===HALO.sel;
    const mR=m.here?16:12;if(HA('moon')){g.save();g.translate(x,y);g.rotate(m.a+Math.PI);g.globalAlpha=m.unknown?.45:1;g.drawImage(HA('moon'),-mR,-mR,mR*2,mR*2);g.restore();g.globalAlpha=1;
      // the night side, away from the star
      g.beginPath();g.arc(x,y,mR,m.a-1.5708,m.a+1.5708);g.fillStyle='rgba(10,8,24,.55)';g.fill();g.beginPath();g.arc(x,y,mR+1.5,0,7);g.lineWidth=3;g.strokeStyle=m.unknown?'rgba(255,255,255,.25)':m.col;g.stroke()}
    else{g.beginPath();g.arc(x,y,m.here?13:10,0,7);g.fillStyle=m.unknown?'#3d3858':'#2a2638';g.fill();g.lineWidth=3;g.strokeStyle=m.unknown?'rgba(255,255,255,.25)':m.col;g.stroke();
    g.beginPath();g.arc(x,y,m.here?13:10,m.a+1.5708,m.a+4.712);g.fillStyle=m.unknown?'rgba(255,255,255,.15)':m.col;g.globalAlpha=.6;g.fill();g.globalAlpha=1}
    if(sel){g.beginPath();g.arc(x,y,20,0,7);g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}
    g.font='600 20px Inter,system-ui,sans-serif';g.textAlign='center';g.fillStyle=sel||m.here?'#fff':'rgba(255,255,255,.65)';let ty=y+34;const near=ms.filter(o=>o!==m&&o.px!=null&&Math.abs(o.px-x)<110&&Math.abs(o.py-y)<70);
    if(near.length){const below=near.some(o=>o.py>y)&&!near.some(o=>o.py<y);ty=below?y-26:y+34;if(near.some(o=>o.py<y)&&near.some(o=>o.py>y))ty=y+(i%2?-26:34)}
    g.fillText(m.n,Math.max(60,Math.min(W0-60,x)),ty)});
  requestAnimationFrame(haloFrame)}

// ================= UI =================
const elTools=$('#tools'),elTip=$('#tip'),elRot=$('#rotBtn'),elSheet=$('#sheet'),elModal=$('#modal'),elCard=$('#card'),elToast=$('#toast'),elBanner=$('#banner');
const SVG={
  inspect:'<svg class="ic" viewBox="0 0 36 36" fill="none" stroke="#c9c2ef" stroke-width="2.4" stroke-linecap="round"><circle cx="16" cy="16" r="8"/><path d="M22 22l7 7"/><path d="M16 12v8M12 16h8" stroke="#f3c25a" stroke-width="2"/></svg>',
  remove:'<svg class="ic" viewBox="0 0 36 36" fill="none" stroke="#ff7378" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11h18M15 11V8h6v3M11 11l1.5 17h11L25 11"/><path d="M16 16v8M20 16v8" stroke-width="2"/></svg>',
  lock:'<svg class="lock" viewBox="0 0 12 12" fill="currentColor"><path d="M3 5V3.5a3 3 0 0 1 6 0V5h.5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-5A.5.5 0 0 1 2.5 5zm1.5 0h3V3.5a1.5 1.5 0 0 0-3 0z"/></svg>',
  x:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15"/></svg>',
  rot:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 3.5V8h-4.5"/></svg>',
  trash:'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11"/></svg>'
};
SVG.select='<svg class="ic" viewBox="0 0 36 36" fill="none" stroke="#7ff0d0" stroke-width="2.2"><rect x="7" y="8" width="22" height="20" rx="3" stroke-dasharray="4 3"/><path d="M22 22l7 7" stroke-linecap="round"/></svg>';
SVG.blueprints='<svg class="ic" viewBox="0 0 36 36" fill="none" stroke="#9fd8ff" stroke-width="2"><rect x="10" y="7" width="18" height="22" rx="2"/><path d="M7 11v19a2 2 0 0 0 2 2h14"/><path d="M14 13h10M14 18h10M14 23h6" stroke-linecap="round"/></svg>';
const isUnl=t=>(t==='starship'&&isCamp()&&ssLv('starship')>=1)||(t==='lance'&&isCamp()&&snOpen())||(t==='dock'&&isCamp()&&(modOn('belt')||(S.asc&&S.asc.n>=1)||voyN()>0))||(t==='stock'&&S.unl.includes('batcher'))||(t==='market'&&isCamp()&&S.ms>=MS.length)||(t==='elevator'&&late()&&S.unl.includes('spaceport'))||(t==='bore'&&late()&&S.unl.includes('separator'))||(t==='fusion'&&late()&&S.rec.includes('fusion'))||(t==='artillery'&&isCamp()&&tqState()>=1)||(t==='matrioshka'&&late()&&isCamp()&&!!S.orb&&(S.orb.mods||0)>0)||t==='inspect'||t==='remove'||t==='select'||t==='blueprints'||t==='paste'||(S.unl.includes(t)&&!banned(t));
const toolName=t=>({inspect:'Inspect',remove:'Remove',select:'Select',blueprints:'Blueprints',paste:'Paste'})[t]||B[t].n;
function buildDock(){
  elTools.innerHTML=TOOLS.filter(t=>(!LATE_T.includes(t)||late()||S.unl.includes(t))&&(t!=='compressor'||ssLv('dense'))).map(t=>{
    const lk=!isUnl(t),ic=SVG[t]||`<img src="${ICON_B[t]}" alt="">`;
    return `<button class="tool${tool===t?' on':''}${lk?' locked':''}${S.newT.includes(t)?' new':''}${COACH.ui===t?' coach':''}" id="tool-${t}" data-t="${t}" aria-pressed="${tool===t}">${ic}<span>${toolName(t)}</span>${lk?SVG.lock:''}</button>`;
  }).join('');
  setTimeout(toolArrows,0);
}
elTools.addEventListener('click',e=>{if(toolDrag.moved){toolDrag.moved=false;return}const bt=e.target.closest('.tool');if(bt)setTool(bt.dataset.t)});
// Desktop: mouse wheel and click-and-drag scroll the building bar sideways; arrow buttons appear when it overflows
const toolDrag={on:false,x:0,sl:0,moved:false};
elTools.addEventListener('wheel',e=>{const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(!d||elTools.scrollWidth<=elTools.clientWidth)return;e.preventDefault();elTools.scrollLeft+=d*(e.deltaMode===1?32:1);toolArrows()},{passive:false});
elTools.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;toolDrag.on=true;toolDrag.x=e.clientX;toolDrag.sl=elTools.scrollLeft;toolDrag.moved=false});
window.addEventListener('pointermove',e=>{if(!toolDrag.on)return;const dx=e.clientX-toolDrag.x;if(!toolDrag.moved&&Math.abs(dx)>6){toolDrag.moved=true;elTools.classList.add('dragging')}if(toolDrag.moved){elTools.scrollLeft=toolDrag.sl-dx;toolArrows()}});
window.addEventListener('pointerup',()=>{if(!toolDrag.on)return;toolDrag.on=false;elTools.classList.remove('dragging');if(toolDrag.moved)setTimeout(()=>{toolDrag.moved=false},0)});
function toolArrows(){const mx=elTools.scrollWidth-elTools.clientWidth;$('#toolsL').hidden=elTools.scrollLeft<=4;$('#toolsR').hidden=mx<=4||elTools.scrollLeft>=mx-4}
elTools.addEventListener('scroll',toolArrows);
// Desktop: the resource bar scrolls with the wheel and click-and-drag too
(()=>{const el=$('#inv'),d={on:false,x:0,sl:0};
  el.addEventListener('wheel',e=>{const v=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;if(!v||el.scrollWidth<=el.clientWidth)return;e.preventDefault();el.scrollLeft+=v*(e.deltaMode===1?32:1)},{passive:false});
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;d.on=true;d.x=e.clientX;d.sl=el.scrollLeft});
  window.addEventListener('pointermove',e=>{if(d.on)el.scrollLeft=d.sl-(e.clientX-d.x)});
  window.addEventListener('pointerup',()=>{d.on=false});})();
window.addEventListener('resize',toolArrows);
$('#toolsL').onclick=()=>{elTools.scrollBy({left:-elTools.clientWidth*.7,behavior:'smooth'})};
$('#toolsR').onclick=()=>{elTools.scrollBy({left:elTools.clientWidth*.7,behavior:'smooth'})};
let tipOverride='',tipUntil=0;
function setTool(t){
  if(t==='blueprints'){showBlueprints();return}
  ROUTE=null;
  if(banned(t)){showToast(`${B[t].n} can’t be used ${chal()?'in this challenge':'on this moon'}`);return}
  if(!isUnl(t)){const i=MS.findIndex(m=>m.unl.includes(t));if(i>=0)showToast(`${B[t].n} unlocks with ${MS[i].n}`);else{const tk=Object.keys(TECH).find(k=>(TECH[k].unl||[]).includes(t));const ok=Object.keys(ORB).find(k=>(ORB[k].unl||[]).includes(t));showToast(tk?`${B[t].n} comes from research: ${TECH[tk].n}`:ok?`${B[t].n} comes from orbital research: ${ORB[ok].n}`:`${B[t].n} is still locked`)}return}
  tool=(tool===t&&t!=='inspect')?'inspect':t;sfx('tick');
  const k=S.newT.indexOf(t);if(k>=0)S.newT.splice(k,1);
  if(tool!=='inspect')closeSheet();
  buildDock();updateRot();
  RROUTE=null;
  if(tool==='belt'){tipOverride=`<b>${BELT_MODES[beltMode].n}.</b> ${BELT_MODES[beltMode].d}`;tipUntil=performance.now()+5000}
  else if(tool==='rail'){tipOverride=`<b>Mag-rail · ${BELT_MODES[beltMode].n}.</b> Raised track that passes over buildings. Pylons go down on open ground on their own, at least every ${RAIL_GAP+1} tiles. ${costStr(costOf('rail'))} a tile, ${costStr(costOf('pylon'))} a Pylon.`;tipUntil=performance.now()+8000}
  else if(B[tool]){tipOverride=toolTip(tool);tipUntil=performance.now()+7000}
  else if(tool==='select'){tipOverride='Drag a box around buildings to copy them, save a blueprint, remove them, or set one recipe on all of them.';tipUntil=performance.now()+6000}
  else if(tool==='remove'){tipOverride='Tap or drag across buildings to remove them. You get the full cost back.';tipUntil=performance.now()+4000}
  else{tipOverride='';tipUntil=0}
  hudTick(true);
}
function updateRot(){
  const show=!!(B[tool]&&B[tool].dir);elRot.hidden=!show;
  const bm=$('#beltModeBtn');bm.hidden=tool!=='belt'&&tool!=='rail';bm.textContent=BELT_MODES[beltMode].n;updatePasteBar();
  elRot.querySelector('svg').style.transform=`rotate(${rot*90}deg)`;
}
let rotTurns=1;
$('#beltModeBtn').addEventListener('click',()=>{const ks=Object.keys(BELT_MODES);beltMode=ks[(ks.indexOf(beltMode)+1)%ks.length];try{localStorage.setItem('halo-foundry-beltmode',beltMode)}catch(_){}ROUTE=null;RROUTE=null;updateRot();sfx('tick');tipOverride=`<b>${tool==='rail'?'Mag-rail · ':''}${BELT_MODES[beltMode].n}.</b> ${tool==='rail'?{line:'Drag to lay one straight run.',free:'Drag and the track follows your finger.',route:'Tap where it starts, then where it ends. It finds a path with room for Pylons.'}[beltMode]:BELT_MODES[beltMode].d}`;tipUntil=performance.now()+5000;hudTick(true)});
elRot.addEventListener('click',()=>{rot=(rot+1)&3;rotTurns++;elRot.querySelector('svg').style.transform=`rotate(${rotTurns*90}deg)`});
function syncRot(d){rot=d;rotTurns=rotTurns-((rotTurns%4+4)%4)+d;elRot.querySelector('svg').style.transform=`rotate(${rotTurns*90}deg)`}

elTip.addEventListener('click',e=>{if(!e.target.closest('[data-tipx]'))return;S.flags.tipHid=S.ms;save();sfx('tick');hudTick(true);showToast(S.ms===0?'Tips hidden. Menu → Guide turns them back on.':'Tips hidden for this goal')});
let toastT=0;
function showToast(m){elToast.textContent=m;elToast.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>elToast.classList.add('hide'),2200)}
let banT=0;
function showBanner(h,p){if(elBanner.dataset.reload)return;elBanner.innerHTML=`<h3></h3><p></p>`;elBanner.querySelector('h3').textContent=h;elBanner.querySelector('p').textContent=p;elBanner.hidden=false;clearTimeout(banT);banT=setTimeout(()=>elBanner.hidden=true,5200)}
elBanner.addEventListener('click',()=>{if(elBanner.dataset.reload){save();location.reload();return}elBanner.hidden=true});

function fabRate(b,k){return (b?1/TT[fabDn(b)]:1)/voyTime()*gridMul()*(B[b.t].mult||1)*rp('fab')*recSpd(k)/RECIPES[k].t}
function recSpd(k){return k==='voidlens'&&orbDone('temper')?1.5:1}
// Kit lines: kits come out 2 at a time
function recOut(k){return Math.max(1,(RECIPES[k].out-(k==='wire'?baneN('wire'):0)))*((k==='kitf'&&orbDone('kitf2'))||(k==='kitv'&&orbDone('kitv2'))||(k==='kits'&&orbDone('kits2'))?2:1)}
function smeltRate(b,ore){return (b?1/TT[b.dn|0]:1)/voyTime()*gridMul()*(B[b.t].mult||1)*rp('smelt')*(b.t==='foundry'?1+.1*nupLv('crucible'):1)/((SMELT_T[ore]||1)*(ore==='voidstone'?(orbDone('zerog')?.5:1)*(orbDone('temper')?1/1.5:1):1))}
function fmtRate(v){return v>=100?Math.round(v).toString():v>=10?v.toFixed(1):v.toFixed(2)}
function rateLine(ins,outs,note){return `<div class="flow"><span class="lbl">Per second</span>${ins.map(([k,v])=>chip(k,fmtRate(v))).join('')}<span class="arrow">→</span>${outs.map(([k,v])=>chip(k,fmtRate(v))).join('')}${note?`<span class="lbl">${note}</span>`:''}</div>`}
function rateNote(){const p=PW.sat<.999?` · ${Math.round(PW.sat*100)}% power now`:'';return 'at full power'+p}
function chip(t,n,cls){return `<span class="${cls||'chip'}"><img src="${ICON[t]}" alt="${ITEMS[t].n}" title="${ITEMS[t].n}${typeof n==='number'&&n>=1000?': '+Math.floor(n).toLocaleString():''}">${typeof n==='number'?fmtN(n):n}</span>`}
let invSig='',hudN=0;
// ---------- the tutorial coach: one step at a time, with a glow on the button to tap and a marker on the spot ----------
const COACH={st:null,ui:null,aim:'',pan:null,spot:{},safe:null};
const TIPX='<button class="tipx" data-tipx aria-label="Hide tips">✕</button>';
function coachOn(){return !!(S&&isCamp()&&S.ms<TUT&&S.flags.tipHid!==S.ms&&!CUT&&!ascN())}
function dirTo(x,y,tx,ty){const dx=tx-x,dy=ty-y;return Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?2:0)}
const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
// A good first spot for a drill on this ore: plenty of it around, close to the Core, room for a smelter toward the Core
function coachSpot(ore){
  const c=COACH.spot[ore];if(c&&!at(c[0],c[1])&&oreAt(c[0],c[1])===ore)return c;
  let best=null,bs=-1e9;const R=Math.min(70,mapLim()),cx=Math.floor(CX),cy=Math.floor(CY);
  for(let y=cy-R;y<=cy+R;y++)for(let x=cx-R;x<=cx+R;x++){
    if(oreAt(x,y)!==ore||at(x,y)||!inLim(x,y))continue;
    let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(oreAt(x+i,y+j)===ore)n++;
    const d=dirTo(x,y,CX,CY),o1=[x+DIRS[d][0],y+DIRS[d][1]],o2=[o1[0]+DIRS[d][0],o1[1]+DIRS[d][1]];
    if(at(o1[0],o1[1])||at(o2[0],o2[1])||!inLim(o1[0],o1[1]))continue;
    const sc=n*6-Math.hypot(x-CX,y-CY);if(sc>bs){bs=sc;best=[x,y]}}
  COACH.spot[ore]=best;return best}
// Follow a conveyor from x,y: does it reach the Core? If not, where does it stop?
function beltReach(x,y){let d=null;for(let i=0;i<600;i++){const q=at(x,y);if(!q)return {x,y};if(q.t==='core')return {ok:1};if(q.t==='belt')d=q.d;else if(q.t!=='junction'||d==null)return {x,y,q};x+=DIRS[d][0];y+=DIRS[d][1]}return {x,y}}
function coreMark(){const c=coreB();return c?[c.x,c.y,c.w||1]:null}
function coachStep(){
  if(S.ms>0){const m=MS[S.ms],nw=S.newT.filter(t=>isUnl(t)&&B[t]),list=nw.map(t=>'<b>'+B[t].n+'</b>');
    if(COACH.msN!==S.ms){COACH.msN=S.ms;COACH.msAt=S.time}
    if(nw.length&&S.time-COACH.msAt<25)return {txt:fill(CT.unl,{g:MS[S.ms-1].n,list:list.length>1?list.slice(0,-1).join(', ')+' and '+list[list.length-1]:list[0],one:nw.length>1?'one':'it'}),ui:nw[0],soft:1};
    const all=[...S.bs.values()],mk=b=>[b.x,b.y,b.w||1];
    if(S.ms===1){const fabs=all.filter(b=>b.t==='fab');
      if(!fabs.length)return {txt:tool==='fab'?CT.fabPlace:CT.fab,ui:tool==='fab'?null:'fab',soft:1};
      const nr=fabs.find(b=>!b.rec&&!b.bp);if(nr)return {txt:tool==='inspect'?CT.fabRec:CT.fabRecPick,ui:tool==='inspect'?null:'inspect',mark:mk(nr),soft:1};
      const need=['gear','wire'].filter(k=>!fabs.some(b=>b.rec===k));if(need.length===1&&fabs.every(b=>b.rec))return {txt:fill(CT.fabBoth,{k:need[0]==='gear'?'gears':'wire'}),ui:tool==='fab'?null:'fab',soft:1}}
    // a machine that has been stuck for a while: point at it and say why
    const now=S.time,stk=COACH.stk||(COACH.stk=new Map());let worst=null;
    for(const b of all){const bad=b.bp?null:badOf(b);if(!bad){stk.delete(b.id);continue}if(!stk.has(b.id))stk.set(b.id,now);if(now-stk.get(b.id)>10&&!worst)worst=[b,bad]}
    if(worst){const [b,bad]=worst;return {txt:b.dep?CT.dry:fill(bad==='starve'?CT.starve:CT.block,{n:B[b.t].n}),mark:mk(b),soft:1}}
    return {txt:fill(CT.goal,{n:S.ms+1,t:TUT,b:m.b}),soft:1}}
  let waiting=0;
  for(const ore of ['ferrite','cuprite']){
    const ing=ore==='ferrite'?'iron':'copper';if(!MS[0].req[ing]||(S.prog[ing]||0)>0)continue;
    const first=ore==='ferrite'||!(S.prog.iron>0||waiting);
    const dr=[...S.bs.values()].find(b=>b.t==='drill'&&b.ore===ore);
    if(!dr){const sp=coachSpot(ore),mk=sp?[sp[0],sp[1],1]:null;
      if(tool!=='drill')return {txt:first?CT.pickDrill:CT.pickDrill2,ui:'drill',mark:mk,dim:1};
      return {txt:fill(CT.placeDrill,{ore:CT.ore[ore]}),mark:mk,aim:sp&&{t:'drill',k:'d'+sp,d:dirTo(sp[0],sp[1],CX,CY)}}}
    const pulse=dr.bp?CT.pulse:'',o=outTile(dr,dr.d),q=at(o[0],o[1]);
    if(!q){const dc=dirTo(o[0],o[1],CX,CY),d=dc===opp(dr.d)?dr.d:dc;
      if(tool!=='smelter')return {txt:CT.pickSmelter+pulse,ui:'smelter',mark:[o[0],o[1],1],dim:1};
      return {txt:CT.placeSmelter+pulse,mark:[o[0],o[1],1],aim:{t:'smelter',k:'s'+o,d}}}
    if(q.t!=='smelter')return {txt:CT.other,mark:coreMark()};
    const so=outTile(q,q.d),r=beltReach(so[0],so[1]),pulse2=q.bp?CT.pulse:'';
    if(r.ok){waiting=1;continue}
    const fresh=r.x===so[0]&&r.y===so[1];
    if(!fresh&&r.q)return {txt:CT.other,mark:coreMark()};
    if(tool!=='belt')return {txt:(fresh?CT.pickBelt:CT.short)+pulse2,ui:'belt',mark:fresh?[q.x,q.y,1]:[r.x,r.y,1],dim:1};
    if(beltMode==='route'&&fresh)return ROUTE?{txt:CT.routeB,mark:coreMark()}:{txt:CT.routeA+pulse2,mark:[q.x,q.y,1]};
    return {txt:fresh?CT.drag:CT.short,mark:[r.x,r.y,1]}}
  return {txt:waiting?CT.wait:CT.both,ui:'goal'}}
function coachTick(){
  const st=coachOn()?coachStep():null;COACH.st=st;
  const ui=st&&st.ui||null;
  if(ui!==COACH.ui){document.querySelectorAll('.coach').forEach(e=>e.classList.remove('coach'));COACH.ui=ui}
  if(ui){const el=ui==='goal'?$('#goalBtn'):$('#tool-'+ui);if(el&&!el.classList.contains('coach')){el.classList.add('coach');
    if(ui!=='goal')elTools.scrollTo({left:el.offsetLeft-elTools.clientWidth/2+el.offsetWidth/2,behavior:'smooth'})}}
  // turn the building to face the Core the first time it's picked for this step
  if(st&&st.aim&&tool===st.aim.t&&COACH.aim!==st.aim.k){COACH.aim=st.aim.k;syncRot(st.aim.d);updateRot()}
  const hr=$('.hud').getBoundingClientRect(),dr=$('.dock-top').getBoundingClientRect();COACH.safe=[hr.bottom+8,Math.min(VH,dr.top)-8]}
const elCM=$('#coachMark'),elCA=$('#coachArrow');
elCA.addEventListener('click',()=>{const m=COACH.st&&COACH.st.mark;if(!m)return;COACH.pan=[m[0]+(m[2]||1)/2,m[1]+(m[2]||1)/2];sfx('tick')});
function coachFrame(rdt){
  const st=COACH.st,m=st&&st.mark,show=!!(m&&elModal.hidden&&!CUT&&!PHOTO&&COACH.safe);
  if(COACH.pan){const [px,py]=COACH.pan,k=Math.min(1,rdt*6);cam.x+=(px-cam.x)*k;cam.y+=(py-cam.y)*k;clampCam();if(Math.hypot(px-cam.x,py-cam.y)<.3)COACH.pan=null}
  if(!show){if(!elCM.hidden)elCM.hidden=true;if(!elCA.hidden)elCA.hidden=true;return}
  const w=m[2]||1,sx=w2sx(m[0]+w/2),sy=w2sy(m[1]+w/2),[t0,b0]=COACH.safe,pad=24;
  if(sx>pad&&sx<VW-pad&&sy>t0&&sy<b0){const r=Math.max(22,cam.z*w*.8);elCA.hidden=true;elCM.hidden=false;elCM.classList.toggle('dim',!!st.dim);
    elCM.style.left=sx-r+'px';elCM.style.top=sy-r+'px';elCM.style.width=elCM.style.height=2*r+'px';return}
  // off screen: an arrow at the edge points the way (tap it to go there)
  elCM.hidden=true;elCA.hidden=false;const cx=VW/2,cy=(t0+b0)/2,dx=sx-cx,dy=sy-cy,hw=VW/2-34,hh=(b0-t0)/2-30,k=Math.min(hw/Math.abs(dx||1e-6),hh/Math.abs(dy||1e-6));
  elCA.style.left=cx+dx*k-24+'px';elCA.style.top=cy+dy*k-24+'px';elCA.firstChild.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`}
// Frame the Core and the first ore spot together, as a new game starts
function coachFrameStart(){const sp=coachSpot('ferrite');if(!sp)return;const dx=sp[0]+.5-CX,dy=sp[1]+.5-CY,fit=Math.min((VW-60)/(Math.abs(dx)+3),(VH*.5)/(Math.abs(dy)+3));
  cam.z=Math.max(22,Math.min(cam.z,fit));const v=Math.min(1,Math.max(.5,1-Math.min(fit,cam.z)/cam.z*.5));COACH.pan=[CX+dx*v,CY+dy*v];clampCam()}
function tipText(){
  if(coachOn()){const st=COACH.st;if(st&&st.txt&&!(st.soft&&performance.now()<tipUntil))return st.txt+TIPX}
  if(performance.now()<tipUntil)return tipOverride;
  return '';
}
function hudTick(force){
  if(TQ_PEND&&elModal.hidden&&!CUT)tqLost();
  if(S&&elModal.hidden&&!CUT&&runeAge()&&!runeData().init)runeStarter();
  if(S&&!CUT&&runeAge()&&runeData().init&&runeData().moon!==S.seed)runeMoonStart();
  if(S&&isCamp()&&tqState()>=1){if(S.rec&&!S.rec.includes('shell'))S.rec.push('shell');if(!TQ_PEND&&!CUT&&elModal.hidden)artilleryNews()}
  // goal
  const m=MS[S.ms];
  if(m){
    $('#goalEyebrow').textContent=S.ms<TUT?`Tutorial ${S.ms+1}/${TUT}`:`Milestone ${S.ms-TUT+1}/${MS.length-TUT}${msHeld()?' · held':''}`;$('#goalName').textContent=m.n;
    $('#goalReqs').innerHTML=Object.keys(m.req).map(k=>{const h=Math.min(S.prog[k]||0,m.req[k]);return `<span class="req${h>=m.req[k]?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${h}/${m.req[k]}<i style="width:${h/m.req[k]*100}%"></i></span>`}).join('');
  }else{
    const cur=S.res.cur;
    $('#goalEyebrow').textContent=cur?'Researching':'Research';$('#goalName').textContent=cur?techName(cur):'Tap to choose';
    $('#goalReqs').classList.toggle('rs',S.ms>=MS.length);$('#goalReqs').innerHTML=cur?techHudChips(cur):'<span class="req">Pick what to research next</span>';
  }
  runTick();{const L=runLabel();if(L)$('#goalEyebrow').textContent=L}
  if(!S.flags.ascHint&&canAscend()){S.flags.ascHint=1;showBanner('Ascension unlocked','You have Aether in storage. Open Menu → Powers → Ascension to trade it for Starseeds and start on a new moon, stronger than before.');save()}
  if(S.bs&&coreWant()>3){const c=coreB();if(c&&c.w<coreWant())growCore()}
  // grid and furnace ladder markers
  const lb=$('#ladBox'),lo=S.ms>=MS.length;if(lb.hidden===lo)lb.hidden=!lo;
  if(lo){const g=rung(S.gt),fr=frung(S.ft||0);
    $('#ladGt').textContent='Grid '+(S.gt+1);$('#ladGb').style.width=Math.min(100,S.gavg/g.kw*100)+'%';
    $('#ladFt').textContent='Furnace '+((S.ft||0)+1);$('#ladFb').style.width=Math.min(100,(S.favg||0)/fr.kw*100)+'%';
    lb.title=`Grid tier ${S.gt+1}: ${fmtW(S.gavg)} / ${fmtW(g.kw)} solar · Furnace tier ${(S.ft||0)+1}: ${fmtW(S.favg||0)} / ${fmtW(fr.kw)} from burners`}
  // power
  const sh=PW.sat<.999;$('#powerBox').classList.toggle('short',sh);
  $('#pwText').textContent=`${fmtW(PW.demand)} / ${fmtW(PW.cap)}`;
  $('#pwBar').style.width=Math.min(100,PW.cap?PW.demand/PW.cap*100:0)+'%';
  const dl=PW.day;$('#pwDay').textContent=dl>=.99?'Day':dl<=.01?'Night':(Math.sin(dayPhase()*6.283)>0?'Day ':'Dusk ')+Math.round(dl*100)+'%';
  $('#pwSat').textContent=sh?Math.round(PW.sat*100)+'% speed':S.ms>=MS.length?fmtW(S.gavg)+' solar avg':'';
  // inventory
  const keys=ITEM_ORDER.filter(k=>(S.inv[k]||0)>0),sig=keys.map(k=>k+S.inv[k]).join();
  if(sig!==invSig||force){invSig=sig;$('#inv').innerHTML=keys.length?keys.map(k=>chip(k,S.inv[k])).join(''):'<span class="empty">Storage is empty</span>'}
  // tip
  coachTick();
  const tx=tool==='paste'?'':tipText();if(tx){if(elTip.innerHTML!==tx)elTip.innerHTML=tx;elTip.hidden=false}else elTip.hidden=true;
  refreshSheet();
  if(STATS_OPEN&&!elModal.hidden&&(hudN=(hudN+1)%4)===0)updateStats();
  if(RES_OPEN&&!elModal.hidden&&(resN=(resN+1)%4)===0)updateResearch();
}

// ---------- inspector ----------
function status(b){
  if(b.bp)return['warn','Blueprint · '+pulseInfo(b)];
  const lp=PW.sat<.999,pct=Math.round(PW.sat*100)+'%';
  switch(b.t){
    case 'belt':return['ok',(b.rate||0)>.05?`Moving ${(b.rate||0).toFixed(1)} items/s of ${(BV/SP).toFixed(1)} max`:b.items.length?`Holding ${b.items.length}, not moving`:'Empty'];
    case 'drill':case 'deepdrill':return b.rm?['ok','Mining the Tarrasque remains']:!b.dep&&!drillHasOut(b)?['warn','Nothing to output into']:b.bed?['ok','Digging bedrock · 20% speed, never runs dry']:b.wait?['warn','Waiting for ore to regrow']:b.dep?['bad','Ore in reach used up']:b.out>=drillCap(b)?['warn','Output blocked']:lp?['warn','Low power · '+pct]:['ok','Mining '+ITEMS[b.ore].s];
    case 'junction':{const n=b.lanes.reduce((a,l)=>a+l.length,0);return['ok',n?`Carrying ${n}`:'Empty']}
    case 'smelter':case 'foundry':return b.run?(lp?['warn','Low power · '+pct]:['ok','Smelting']):b.outN>=4?['warn','Output blocked']:['warn','Waiting for ore'];
    case 'refinery':return b.run?(lp?['warn','Low power · '+pct]:['ok','Fusing Aether']):b.outN>=2?['warn','Output blocked']:['warn',`Collecting ore · ${fmtN(b.n)} / ${fmtN(refRatio())}`];
    case 'fusion':return (b.ign||0)>=1&&(b.fuel||b.energy>0)?['ok',`Running · ${fmtW(b.load*B.fusion.gen)}`]:(b.fuel||b.energy>0)?['warn',`Igniting · ${Math.round((b.ign||0)*100)}%`]:['bad',(b.ign||0)>0?'Cooling · needs Fusion cells':'Needs Fusion cells'];
    case 'reactor':return (b.husk||0)>=4?['bad','Husks piling up · connect its output']:b.load>.01?['ok',`Running · ${fmtW(b.load*B.reactor.gen*reactorMul(b))}`]:(b.fuel||b.energy>0)?['ok','Standing by']:['bad','Needs Aether'];
    case 'fab':case 'fab2':case 'assembler':{if(!b.rec)return['bad','Pick a recipe'];const r=RECIPES[b.rec];return b.run?(lp?['warn','Low power · '+pct]:['ok','Assembling']):b.outN+r.out>Math.max(4,r.out*2)?['warn','Output blocked']:['warn','Waiting for inputs']}
    case 'batcher':{const ks=Object.keys(b.ratio);if(!ks.length)return['warn','No ratio set · passing items through'];if(b.q&&(b.q[0].length||b.q[1].length))return['ok',b.q[0].length&&b.q[1].length?'Sending on both outputs':'Sending a batch'];const need=ks.filter(k=>batUnits(b,k)+((b.cr&&b.cr[k])||0)<b.ratio[k]).map(k=>ITEMS[k].s);return['warn','Waiting for '+need.join(', ')]}
    case 'splitter':case 'sorter':return b.hold?['warn','Waiting for room']:['ok','Ready'];
    case 'combustor':return b.load>.01?['ok',`Burning · ${Math.round(b.load*150)} kW`]:(b.fuel||b.energy>0)?['ok','Standing by']:['bad','Needs carbon'];
    case 'turbine':return b.load>.01?['ok',`Burning · ${fmtW(b.load*1200)}`]:(b.fuel||b.energy>0)?['ok','Standing by']:['bad','Needs carbon'];
    case 'filmarray':return['ok',`Making ${fmtW(300*(.4+.6*PW.day)*solarMul(b)*solarG())} · ${solarWhy(b)}`];
    case 'capacitor':return['ok',`${fmtN(Math.floor(S.charge||0))} of ${fmtN(chargeCap())} MJ stored in all banks`];
    case 'collector':return['ok',`Making ${fmtW(400*(.25+.75*PW.day)*solarMul(b)*solarG())} · ${solarWhy(b)}`];
    case 'relay':return['ok','Pulse origin'];
    case 'solar':return PW.day>0?['ok',`Making ${fmtW(45*PW.day*solarMul(b)*solarG())} · ${solarWhy(b)}`]:['warn','Night'];
    case 'uplink':return b.q.length?(lp?['warn','Low power · '+pct]:['ok','Sending']):['ok','Idle'];
    case 'ring':return b.n||b.l?(lp?['warn','Low power · '+pct]:['ok',b.l?'Launching Lattice cores':'Launching']):['warn','Waiting for petals or Lattice cores'];
    case 'core':return['ok','Online · '+fmtW(coreKW())];
    case 'separator':{const t=sepTot(b);return b.run?(lp?['warn','Low power · '+pct]:['ok','Separating']):t>0&&b.nx?['warn','Output blocked: '+ITEMS[b.nx].n]:b.n<1000?['warn',`Collecting Starsand · ${b.n} / 1,000`]:['ok','Sending out the last batch']}
    case 'incinerator':return b.heat>.05?['ok','Burning']:['ok','Idle'];
    case 'wreck':return['idle','Remove it to salvage its parts'];
    case 'dock':return dockStatus(b);
    case 'lance':{const L=megaSt('lance');return L>=MEGA.lance.stages?['ok',canNova()?'Charged · go Supernova from here or the Ascension panel':'Charged']:lp?['warn','Low power · '+pct]:['ok',`Charge ${L+1} of ${MEGA.lance.stages}`]}
    case 'starship':{const L=megaSt('starship');return L>=5?['ok','Ready · Voyage from the Ascension panel']:lp?['warn','Low power · '+pct]:['ok',`Stage ${L+1} of 5`]}
    case 'artillery':return[(b.n||0)>=100?'ok':'warn',`${b.n||0} / 100 shells · ${fmtN(shellsLoaded())} / ${fmtN(shellsNeed())} across the moon`];
    case 'remains':return b.dn2?['ok',`${b.dn2} drill${b.dn2>1?'s':''}’ worth mining it · ${fmtN(b.sd||0)} Starseeds so far`]:['idle','Build Drills touching it to mine Starseeds and Nova shards'];
    case 'stock':return b.it?[b.n>=STOCK_CAP?'warn':'ok',`${fmtN(b.n)} / ${fmtN(STOCK_CAP)} ${ITEMS[b.it].s}${b.n>=STOCK_CAP?' · full':''}`]:['idle','Empty · takes the first item it’s given'];
    case 'bore':{const L=megaSt('bore'),M=MEGA.bore;if(L===M.stages-1&&boreLocked())return['warn',`Something stirs below. Load ${fmtN(shellsNeed())} Artillery shells first (${fmtN(shellsLoaded())} loaded)`];return lp?['warn','Low power · '+pct]:L>=M.stages?['ok','At the heart · '+boreRates().map(([k,r])=>fmtRate(r)+' '+ITEMS[k].s+'/s').join(' · ')]:['ok',`Stage ${L+1} of ${M.stages}${L?' · bringing up '+boreRates().map(([k])=>ITEMS[k].s).join(', '):''}`]}
    case 'matrioshka':{const L=megaSt('matrioshka'),M=MEGA.matrioshka;return L>=M.stages?['ok','Complete · all five shells']:lp?['warn','Low power · '+pct]:['ok',`Stage ${L+1} of ${M.stages}${L?' · research +'+20*L+'%':''}`]}
    case 'elevator':{const L=megaSt('elevator'),M=MEGA.elevator;return L>=M.stages?['ok','Complete · '+M.eff(L)]:lp?['warn','Low power · '+pct]:['ok',`Stage ${L+1} of ${M.stages}${L?' · '+M.eff(L):''}`]}
    case 'market':return mkOn()?['ok',`${(S.mk&&S.mk.open.length)||0} open contract${S.mk&&S.mk.open.length===1?'':'s'}${S.mk&&S.mk.timed?(S.mk.timed.on?' · timed contract running':' · timed offer waiting'):''}`]:['warn','Opening'];
    case 'compressor':return b.run?(lp?['warn','Low power · '+pct]:['ok',b.mode===2?'Unpacking':'Packing']):b.outN?['warn','Output blocked']:b.inN?['ok',`Collecting · ${b.inN} / ${b.mode===2?1:TIN[b.mode+1]}`]:['warn',b.mode===2?'Waiting for dense or packed items':'Waiting for items'];
    case 'spaceport':return !b.m?['warn','Pick a mission']:b.st?(lp?['warn','Low power · '+pct]:['ok',`Assembling rocket · ${Math.floor(b.p*100)}%`]):!padOpen(b.m)?['warn','Mission not available']:['warn','Loading'];
    case 'railterm':{const L=TLAB[b.lab]||'?';if(b.role)return b.q.length?['ok',`${L} · Unloading`]:['ok',`${L} · Receiving`];
      if(!b.routes||!b.routes.length)return['bad',`${L} · No rail to a receiving terminal`];
      if(b.dest!=null&&!b.routes.some(r=>{const t=S.bs.get(r.to);return t&&t.lab===b.dest}))return['bad',`${L} · Can’t reach ${TLAB[b.dest]}`];
      const to=b.sh.route&&S.bs.get(b.sh.route.to);
      return b.sh.ph===1?['ok',`${L} · Shuttle on its way to ${to?TLAB[to.lab]:'?'}`]:b.sh.ph===2?['ok',`${L} · Shuttle returning`]:b.q.length?(b.idle>=3&&b.q.length&&!pickRoute(b)?['warn',`${L} · No receiver takes these items`]:['ok',`${L} · Loading · ${b.q.length} / ${shCap()}`]):['warn',`${L} · Waiting for items`]}
    case 'rail':return['ok','Track'];
    case 'pylon':return S.rail.has(b.y*W+b.x)?['ok','Holding up Mag-rail']:['warn','No rail above'];
  }
  return['ok',''];
}
function bufRow(b){
  const cnt=a=>{const o={};a.forEach(t=>o[t]=(o[t]||0)+1);return Object.keys(o).map(k=>chip(k,o[k])).join('')};
  switch(b.t){
    case 'junction':{const a=b.lanes.flat().map(i=>i.t);return a.length?`<div class="flow">${cnt(a)}</div>`:''}
    case 'drill':case 'deepdrill':if(b.rm)return `<div class="flow"><span class="lbl">Mining the Tarrasque remains: ${b.t==='deepdrill'?'2':'0.5'} Starseeds/s straight to your Ascension total, plus Nova shards. No ore or output conveyor needed.</span></div>`;return `<div class="flow"><span class="lbl">Out</span>${chip(b.ore,b.out)}<span class="lbl">· ${fmtN(reachLeft(b))} ${ITEMS[b.ore].s} left in reach · ${(ORE_P[b.ore].rate*drillMult(b)).toFixed(2)}${b.dn?` ${ITEMS[dOut(b,b.ore)].s}/s from ${(ORE_P[b.ore].rate*drillMult(b)*digOre(b)).toFixed(2)} ore`:'/s'}${b.t==='deepdrill'?` · draws ${fmtW(ddPw(b.ord||0))} (Deep Drill ${(b.ord||0)+1})`:''}</span></div><div class="flow"><span class="lbl">${b.dep?'This drill has run dry':`Runs dry in about ${fmtDur(reachLeft(b)/(ORE_P[b.ore].rate*drillMult(b)*gridMul()*digOre(b)))} at full speed`}</span></div><div class="prog"><b style="width:${b.prog*100}%"></b></div>`;
    case 'smelter':case 'foundry':return `<div class="flow"><span class="lbl">In</span>${b.inT?chip(b.inT,b.inN):'<span class="lbl">empty</span>'}<span class="arrow">→</span><span class="lbl">Out</span>${b.outT?chip(b.outT,b.outN):'<span class="lbl">empty</span>'}</div><div class="prog"><b style="width:${b.run?b.prog*100:0}%"></b></div>`+(()=>{const ore=b.inT||Object.keys(SMELT).find(k=>SMELT[k]===b.outT);if(!ore)return '';const c=smeltRate(b,ore),m=TIN[b.dn|0];return rateLine([[ore,c*m]],[[dOut(b,SMELT[ore]),c]],rateNote())})();
    case 'refinery':return `<div class="flow"><span class="lbl">Ore</span>${fmtN(b.n)} / ${fmtN(refRatio())}<span class="arrow">→</span>${chip('aether',b.outN)}<span class="lbl">· ${S.refined||0} made so far</span></div><div class="prog"><b style="width:${Math.min(100,b.n/refRatio()*100)}%"></b></div>`;
    case 'fusion':return `<div class="flow"><span class="lbl">${fmtW(B.fusion.gen)} at full output, before your power bonuses</span></div><div class="flow"><span class="lbl">${(b.ign||0)>=1?'Lit':`Ignition ${Math.round((b.ign||0)*100)}% · drawing 200 MW`}</span></div><div class="flow"><span class="lbl">Fuel</span>${chip('fusion',b.fuel+'/6')}</div>`;
    case 'reactor':return `<div class="flow"><span class="lbl">${fmtW(B.reactor.gen*reactorMul(b))} at full output${b.nb?` (+${25*b.nb}% from ${b.nb} touching reactor${b.nb===1?'':'s'})`:''}</span></div><div class="flow"><span class="lbl">Fuel</span>${chip('aether',b.fuel+'/10')}<span class="lbl">Husks</span>${chip('husk',(b.husk||0)+'/4')}</div>`;
    case 'fab':case 'fab2':case 'assembler':{if(!b.rec)return '';const r=RECIPES[b.rec];return `<div class="flow"><span class="lbl">In</span>${Object.keys(r.in).map(k=>chip(k,(b.buf[k]||0)+'/'+recIn(b.rec)[k]*TIN[fabDn(b)])).join('')}<span class="arrow">→</span>${chip(dOut(b,b.rec),b.outN)}<span class="lbl">${(1/fabRate(b,b.rec)).toFixed(2)}s each (base ${+(r.t*TT[b.dn|0]).toFixed(2)}s)</span></div><div class="prog"><b style="width:${b.run?b.prog*100:0}%"></b></div>${(()=>{const c=fabRate(b,b.rec),d=dupP();return rateLine(Object.keys(r.in).map(k=>[k,c*recIn(b.rec)[k]*TIN[fabDn(b)]]),[[dOut(b,b.rec),c*recOut(b.rec)*(1+d)]],rateNote()+(d>0?` · incl. ${Math.round(d*100)}% duplication`:''))})()}`}
    case 'batcher':{const ks=Object.keys(b.st).filter(k=>b.st[k]>0);return ks.length?`<div class="flow"><span class="lbl">Stored</span>${ks.map(k=>chip(k,b.st[k]+'/'+batCap())).join('')}</div>`:'<div class="flow"><span class="lbl">Empty</span></div>'}
    case 'splitter':case 'sorter':return b.hold?`<div class="flow"><span class="lbl">Holding</span>${chip(b.hold,1)}</div>`:'';
    case 'turbine':return `<div class="flow"><span class="lbl">Fuel</span>${chip('carbon',b.fuel+'/20')}</div>`;
    case 'combustor':return `<div class="flow"><span class="lbl">Fuel</span>${chip('carbon',b.fuel+'/8')}<span class="lbl">Byproduct</span>${chip('ember',b.ember+'/5')}</div>`;
    case 'uplink':return `<div class="flow"><span class="lbl">${uplinkRate(b).toFixed(2)} items/s · ${uplinkPw(b)} kW · ${Math.round(coreDist(b))} tiles from Core</span></div>`+(b.q.length?`<div class="flow"><span class="lbl">Queue</span>${cnt(b.q)}</div>`:'');
    case 'ring':return `<div class="flow"><span class="lbl">Loaded</span>${chip('petal',b.n)}${chip('lattice',b.l||0)}<span class="lbl">of 4 · ${S.petals} petals and ${S.lat||0} Lattice cores in orbit</span></div><div class="prog"><b style="width:${b.prog*100}%"></b></div>`;
    case 'belt':return b.items.length?`<div class="flow">${cnt(b.items.map(i=>i.t))}</div>`:'';
    case 'market':return mkPanel();
    case 'elevator':return megaPanel('elevator');
    case 'matrioshka':return megaPanel('matrioshka');
    case 'dock':return dockRow(b);
    case 'lance':return megaPanel('lance')+(canNova()?`<div class="actions"><button class="btn primary" data-novago>Go Supernova · +${fmtN(dustGain())} Stardust</button></div>`:'');
    case 'starship':return megaPanel('starship')+(megaSt('starship')>=5?'<div class="actions"><button class="btn primary" data-voyopen>Choose your road and launch</button></div>':'');
    case 'stock':return b.it?`<div class="flow"><span class="lbl">Holding</span>${chip(b.it,fmtN(b.n)+' / '+fmtN(STOCK_CAP))}</div>`:'';
    case 'bore':return boreRow(b)+megaPanel('bore');
    case 'compressor':return `<div class="flow"><span class="lbl">In</span>${b.inT?chip(b.inT,b.inN+(b.mode===2?'':'/'+TIN[b.mode+1])):'<span class="lbl">empty</span>'}<span class="lbl">Out</span>${b.outT?chip(b.outT,b.outN):'<span class="lbl">empty</span>'}</div><div class="prog"><b style="width:${b.run?b.prog*100:0}%"></b></div>`;
    case 'separator':{const ks=Object.keys(b.oq).filter(k=>b.oq[k]>0);return `<div class="flow"><span class="lbl">In</span>${chip('starsand',fmtN(b.n)+'/1,000')}<span class="lbl">· ${Math.round(rareShare()*100)}% Rare earth per batch</span></div><div class="prog"><b style="width:${b.run?b.prog*100:0}%"></b></div>`+(ks.length?`<div class="flow"><span class="lbl">Out</span>${ks.map(k=>chip(k,b.oq[k])).join('')}</div>`:'')+`<div class="flow"><span class="lbl">One batch every ${fmtRate(20/gridMul())}s at full power</span></div>`}
    case 'spaceport':{if(!b.m)return '<div class="flow"><span class="lbl">Choose a mission below.</span></div>';const M=MISSIONS[b.m],n=padNeed(b.m);
      let h=`<div class="flow"><span class="lbl">${M.n}${b.m==='ring'?` ${ringN()+1} of 12`:b.m==='lab'?` ${(S.orb.mods||0)+1} of ${labMax()}`:M.max&&b.m!=='ring'?` ${missionN(b.m)+1} of ${M.max}`:''}</span></div><div class="ms-req">`+Object.keys(n).map(k=>{const v=b.h[k]||0;return `<span class="req${v>=n[k]?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(v)}/${fmtN(n[k])}<i style="width:${Math.min(100,v/n[k]*100)}%"></i></span>`}).join('');
      if(b.m==='ark'){const v=cargoN(b),c=arkCap();h+=`<span class="req${v>=c?' done':''}">cargo ${fmtN(v)}/${fmtN(c)}<i style="width:${Math.min(100,v/c*100)}%"></i></span>`;if(v<c)h+=`</div>${arkPicker(b)}<div class="ms-req">`}
      if(b.m==='kits'){const v=kitN(b.h),c=kitCap();h+=`<span class="req${v>=c?' done':''}"><img src="${ICON.kitf}" alt="Experiment kits">${fmtN(v)}/${fmtN(c)} kits<i style="width:${Math.min(100,v/c*100)}%"></i></span>`}
      return h+`</div>`+(b.st?`<div class="prog"><b style="width:${b.p*100}%"></b></div>`:'')}
    case 'railterm':{const rs=b.routes||[];return `<div class="flow"><span class="lbl">${b.role?'Receiving':'Sending'} · ${b.q.length} / ${termCap(b.role)} stored · shuttles carry ${shCap()}</span>${b.q.length?cnt(b.q.slice(0,400)):''}</div>`+(b.role?'':`<div class="flow"><span class="lbl">${rs.length?'Reaches '+rs.map(r=>{const t=S.bs.get(r.to);return `${t?TLAB[t.lab]:'?'} (${r.n} tiles, ${fmtRate(2*r.len/(shSpd()*gridMul()))}s round trip)`}).join(', '):'Lay Mag-rail from this terminal to a receiving terminal'}</span></div>`)}
  }
  return '';
}
let sheetAt=0;const sheetFresh=()=>performance.now()-sheetAt<400;
function openSheet(b){if(elSheet.hidden||sel!==b)sheetAt=performance.now();sel=b;renderSheet();elSheet.hidden=false}
function closeSheet(){sel=null;SELB=null;elSheet.hidden=true}
function renderSheet(){
  const b=sel,d=B[b.t];
  let ctrl='';
  if(b.t==='fab'||b.t==='fab2'||b.t==='assembler'){
    const recs=S.rec.filter(k=>(RECIPES[k].at==='asm')===(b.t==='assembler'));
    ctrl=`<div class="sec-label">Recipe</div>`+(recs.length?`<div class="grid">${recs.map(k=>{const r=RECIPES[k];return `<button class="opt${b.rec===k?' on':''}" data-rec="${k}"><img src="${ICON[k]}" alt=""><span class="t"><b>${ITEMS[k].n}${r.out>1?' ×'+r.out:''} <span style="font-weight:400;opacity:.7">${fmtRate(fabRate(b,k)*r.out*(1+dupP()))}/s</span></b><small>${Object.keys(r.in).map(i=>r.in[i]+' '+ITEMS[i].s).join(' + ')}</small></span></button>`}).join('')}</div>`:'<p class="desc">No recipes unlocked for this factory yet.</p>');
  }
  if(b.t==='batcher'){
    const items=[...new Set([...Object.keys(b.ratio),...Object.keys(b.st).filter(k=>b.st[k]>0)])];
    const recs=S.rec;
    ctrl=`<div class="sec-label">Copy a recipe ratio</div>`+(recs.length?`<div class="grid">${recs.map(k=>`<button class="opt sm" data-preset="${k}"><img src="${ICON[k]}" alt=""><span class="t"><b>${ITEMS[k].n}</b><small>${Object.keys(RECIPES[k].in).map(i=>RECIPES[k].in[i]+' '+ITEMS[i].s).join(' + ')}</small></span></button>`).join('')}</div>`:'<p class="desc">Recipes appear here as you unlock them.</p>')+
      `<div class="sec-label">Ratio per batch</div>`+(items.length?items.map(k=>`<div class="rrow"><img src="${ICON[k]}" alt=""><span class="nm">${ITEMS[k].n}</span><button class="stp" data-rq="${k}" data-dv="-1" aria-label="Less ${ITEMS[k].n}">−</button><b class="mono">${b.ratio[k]||0}</b><button class="stp" data-rq="${k}" data-dv="1" aria-label="More ${ITEMS[k].n}">+</button></div>`).join(''):'<p class="desc">Pick a recipe above, or feed items in and set counts here.</p>')+
      (Object.keys(b.ratio).length?`<button class="btn" data-act="clearratio">Clear ratio</button>`:'');
  }
  if(b.t==='splitter'){const opts=[[null,'Even'],[0,'Forward'],[1,'Left'],[2,'Right']];ctrl=`<div class="sec-label">Priority output</div><div class="seg">${opts.map(([v,n])=>`<button data-pri="${v==null?'':v}" class="${(b.pri==null?null:b.pri)===v?'on':''}">${n}</button>`).join('')}</div><p class="desc">The priority side gets every item it can take. The other sides only get the overflow when it backs up.</p>`}
  if(b.t==='sorter'){
    const so=[[0,'Forward'],[1,'Left'],[2,'Right']];
    ctrl=`<div class="sec-label">Chosen item leaves</div><div class="seg">${so.map(([v,n])=>`<button data-sd="${v}" class="${(b.sd||0)===v?'on':''}">${n}</button>`).join('')}</div><p class="desc">Everything else leaves through the other two sides, taking turns.</p><div class="sec-label">Chosen item</div><div class="grid items"><button class="opt${!b.filter?' on':''}" data-filter="" aria-label="Everything">All</button>${ITEM_ORDER.filter(k=>!BASE_OF[k]).map(k=>`<button class="opt${b.filter===k?' on':''}" data-filter="${k}" aria-label="${ITEMS[k].n}"><img src="${ICON[k]}" alt=""></button>`).join('')}</div>`;
  }
  if(b.t==='dock')ctrl=dockCtrl(b);
  if(b.t==='spaceport'){const ms=Object.keys(MISSIONS);
    ctrl=`<div class="sec-label">Mission</div><div class="seg">${ms.map(m=>`<button data-mission="${m}" class="${b.m===m?'on':''}"${padOpen(m)?'':' style="opacity:.4"'}>${MISSIONS[m].n}</button>`).join('')}</div>${b.m?`<p class="desc">${MISSIONS[b.m].d} Every launch needs a rocket (${rocketParts().hull} Hull plates, ${ROCKET.guidance} Guidance units) and Aether fuel, all belted in.</p>${b.m==='kits'||b.m==='ark'?`<div class="actions"><button class="btn" data-act="padgo">${b.m==='ark'?'Launch once the module is in':'Launch when loaded'}</button></div>`:''}`:''}`}
  if(b.t==='railterm'){
    const recv=[...S.bs.values()].filter(q=>q.t==='railterm'&&q.role&&!q.bp).sort((p,q)=>p.lab-q.lab);
    ctrl=`<div class="sec-label">Label</div><div class="seg">${[...TLAB.slice(0,8)].map((c,i)=>`<button data-tlab="${i}" class="${b.lab===i?'on':''}">${c}</button>`).join('')}</div>
    <div class="sec-label">This terminal</div><div class="seg"><button data-role="0" class="${b.role?'':'on'}">Send</button><button data-role="1" class="${b.role?'on':''}">Receive</button></div>`+
    (b.role?`<div class="sec-label">Accepts</div><p class="desc">Shuttles only bring this terminal the items picked here, dense or not. Pick nothing to take anything.</p><div class="grid items"><button class="opt${!b.flt.length?' on':''}" data-tflt="" aria-label="Anything">All</button>${ITEM_ORDER.filter(k=>!BASE_OF[k]&&(S.seen[k]||b.flt.includes(k))).map(k=>`<button class="opt${b.flt.includes(k)?' on':''}" data-tflt="${k}" aria-label="${ITEMS[k].n}"><img src="${ICON[k]}" alt=""></button>`).join('')}</div>`
    :`<div class="sec-label">Send to</div><div class="seg" style="flex-wrap:wrap"><button data-tdest="" class="${b.dest==null?'on':''}">Auto</button>${recv.map(q=>`<button data-tdest="${q.lab}" class="${b.dest===q.lab?'on':''}">${TLAB[q.lab]}</button>`).join('')}</div><p class="desc">Auto sends each load to the nearest receiver that accepts it. Pick a letter to always go there.</p>`);}
  if(DM.includes(b.t)&&(ssLv('dense')||minDn())){const dr=b.t==='drill'||b.t==='deepdrill',m=b.dn|0;
    ctrl=`<div class="sec-label">Mode</div><div class="seg">${dnOpts().map(v=>`<button data-dn="${v}" class="${m===v?'on':''}">${['Normal','Dense ×2','Packed ×4','Crystal ×8'][v]}</button>`).join('')}</div><p class="desc">${m?(dr?`Each dig uses ${digOre(b)} ore and makes 1 ${DN_NAME[m].toLowerCase()} ore worth ${DW[m]}, at full speed.`:`Uses ${TIN[m]}× the inputs per batch (plain or compressed all count by worth) and makes ${DN_NAME[m].toLowerCase()} output worth ${DW[m]}, ${+TT[m].toFixed(2)}× slower.`):'Takes plain and compressed items alike: dense counts as 2, packed as 4, crystal as 8.'}${dnNote()}</p>`+ctrl}
  if(b.t==='compressor')ctrl=`<div class="sec-label">Mode</div><div class="seg" style="flex-wrap:wrap"><button data-cmode="0" class="${b.mode===0?'on':''}">Dense: 5 → 1</button>${ssLv('dense')>=2?`<button data-cmode="1" class="${b.mode===1?'on':''}">Packed: 20 → 1</button>`:''}<button data-cmode="2" class="${b.mode===2?'on':''}">Unpack</button></div><p class="desc">${['Packs 5 worth of an item into 1 dense item (worth 2).','Packs 20 worth of an item, plain or dense, into 1 packed item (worth 4).','Unpacks a dense item into 2, or a packed item into 4.'][b.mode]}</p>`+ctrl;
  const acts=b.t==='core'?'':`<div class="actions">${d.dir?`<button class="btn" data-act="rot">${SVG.rot}Rotate</button>`:''}<button class="btn danger" data-act="del">${SVG.trash}Remove</button></div>`;
  elSheet.innerHTML=`<div class="sh-head"><img src="${ICON_B[b.t]}" alt=""><div class="sh-title"><h2>${d.n}</h2><span class="pill" id="shStatus"></span></div><button class="x" data-act="close" aria-label="Close">${SVG.x}</button></div>
  <div class="sh-body"><p class="desc">${d.d}${d.pw&&d.pw<1e5?` Uses ${fmtW(d.pw*(sel&&!['deepdrill','incinerator','spaceport'].includes(sel.t)?ocPw():1))}${repLv('overcharge')&&!['deepdrill','incinerator','spaceport'].includes(sel.t)?' with Overcharge':''}.`:''}</p><div id="shBuf" class="sh-body" style="margin:0;gap:8px"></div>${ctrl}${acts}</div>`;
  refreshSheet();
}
function refreshSheet(){
  if(!sel||elSheet.hidden)return;
  if(!S.bs.has(sel.id)){closeSheet();return}
  const [c,t]=status(sel),st=$('#shStatus');st.className='pill '+c;st.textContent=t;
  const bf=$('#shBuf'),h=bufRow(sel);if(bf._h!==h){bf._h=h;bf.innerHTML=h}
}
elSheet.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el||!sel)return;if(sheetFresh()&&el.dataset.act!=='close')return;const b=sel;
  if(el.dataset.act==='close')closeSheet();
  else if(el.dataset.act==='rot'){b.d=(b.d+1)&3;dirty=true}
  else if(el.dataset.act==='del'){removeB(b);sfx('remove');showToast(B[b.t].n+' removed, cost refunded')}
  else if(el.dataset.rec!==undefined){
    if(b.rec===el.dataset.rec)return;setRecipe(b,el.dataset.rec);renderSheet();
  }
  else if(el.dataset.preset){batUnq(b);b.ratio=Object.assign({},RECIPES[el.dataset.preset].in);for(const k in b.st)if(!b.ratio[k]&&b.st[k]>0){addInv(k,b.st[k]);b.st[k]=0}renderSheet();sfx('tick')}
  else if(el.dataset.rq){batUnq(b);const k=el.dataset.rq,v=Math.max(0,Math.min(20,(b.ratio[k]||0)+(+el.dataset.dv)));if(v)b.ratio[k]=v;else delete b.ratio[k];renderSheet();sfx('tick')}
  else if(el.dataset.act==='clearratio'){batUnq(b);b.ratio={};renderSheet();sfx('tick')}
  else if(el.dataset.sd!==undefined){b.sd=+el.dataset.sd||0;renderSheet();sfx('tick')}
  else if(el.dataset.pri!==undefined){b.pri=el.dataset.pri===''?null:+el.dataset.pri;renderSheet();sfx('tick')}
  else if(el.dataset.filter!==undefined){b.filter=el.dataset.filter||null;renderSheet()}
  else if(el.dataset.mission){const m=el.dataset.mission;if(b.st){showToast('A rocket is being assembled');return}if(!padOpen(m)){showToast(missionWhy(m));return}if(b.m!==m){padUnload(b);b.m=m}renderSheet();sfx('tick')}
  else if(el.dataset.act==='padload'){const n=padLoad(b);showToast(n?`Loaded ${fmtN(n)} items from storage`:'Nothing in storage this mission still needs');refreshSheet()}
  else if(el.dataset.act==='padgo'){if(b.m==='kits'&&!kitN(b.h)){showToast('Load some kits first');return}b.go=true;showToast(b.m==='ark'?'It launches as soon as the module, rocket and fuel are in. Cargo loaded by then goes along.':'It launches as soon as the rocket and fuel are loaded')}
  else if(el.dataset.ast){b.tg=+el.dataset.ast;renderSheet();sfx('tick')}
  else if(el.dataset.arkload){const k=el.dataset.arkload,want=+el.dataset.n||Infinity,room=arkCap()-cargoN(b),n=Math.floor(Math.min(want,room,S.inv[k]||0));if(n<=0){showToast(room<=0?'The Ark is full':'None in storage');return}S.inv[k]-=n;b.h[k]=(b.h[k]||0)+n;sfx('tick');renderSheet()}
  else if(el.dataset.deep){b.deep=el.dataset.deep==='1';renderSheet();sfx('tick')}
  else if(el.dataset.dku){const k=el.dataset.dku,u=DOCK_UP[k],L=dku(k);if(!u||L>=u.max)return;const c=u.cost(L);if((S.inv.iridium||0)<c){showToast(`Needs ${fmtN(c)} Iridium in storage`);return}
    S.inv.iridium-=c;S.dku=S.dku||{};S.dku[k]=L+1;sfx('fanfare');showToast(`${u.n} ${L+1}`);renderSheet();save()}
  else if(el.hasAttribute('data-voyopen')){closeSheet();if(canVoyage())showStarPick()}
  else if(el.dataset.dn!==undefined){const v=+el.dataset.dn;if((b.dn|0)===v)return;setDense(b,v);renderSheet();sfx('tick')}
  else if(el.dataset.cmode!==undefined){const v=+el.dataset.cmode;if(b.mode===v)return;for(const t of contents(b))addInv(t);Object.assign(b,init('compressor'),{mode:v});renderSheet();sfx('tick')}
  else if(el.hasAttribute('data-mkacc')){const T=S.mk&&S.mk.timed;if(!T||T.on)return;T.on=true;T.due=S.time+3600;sfx('place');showToast('Accepted: you have an hour');refreshSheet()}
  else if(el.dataset.mkdrop){const id=+el.dataset.mkdrop;if(Date.now()-(el._arm||0)>3000){el._arm=Date.now();el.textContent='Tap again to decline';return}if(S.mk.comm&&S.mk.comm.id===id){S.mk.comm=null;S.mkCommSkip=(S.mkTot||0)-COMM_EVERY*((S.mkComm||0)+1)+COMM_EVERY}S.mk.open=S.mk.open.filter(c=>c.id!==id);S.mk.wait=150;sfx('remove');refreshSheet()}
  else if(el.dataset.role!==undefined){const r=+el.dataset.role;if(b.role===r)return;b.role=r;if(r){b.q.push(...b.sh.load);b.sh={ph:0,d:0,load:[],route:null}}dirty=true;renderSheet();sfx('tick')}
  else if(el.dataset.tlab!==undefined){const L=+el.dataset.tlab,o=[...S.bs.values()].find(q=>q.t==='railterm'&&q!==b&&q.lab===L);if(o)o.lab=b.lab;b.lab=L;renderSheet();sfx('tick')}
  else if(el.dataset.tdest!==undefined){b.dest=el.dataset.tdest===''?null:+el.dataset.tdest;b.idle=0;renderSheet();sfx('tick')}
  else if(el.dataset.tflt!==undefined){const k=el.dataset.tflt;if(!k)b.flt=[];else{const i=b.flt.indexOf(k);if(i>=0)b.flt.splice(i,1);else b.flt.push(k)}renderSheet();sfx('tick')}
});

// ---------- modals ----------
function openModal(html){STATS_OPEN=false;RES_OPEN=false;elCard.innerHTML=html;elModal.hidden=false}
function closeModal(){STATS_OPEN=false;RES_OPEN=false;elModal.hidden=true}
elModal.addEventListener('click',e=>{if(e.target===elModal)closeModal()});
const ol=a=>`<ol class="howto">${a.map((t,i)=>`<li><span>${i+1}</span><span>${t}</span></li>`).join('')}</ol>`;
// Tabs inside a modal: TAB remembers the last tab of each panel
const TAB={menu:'factory',asc:'ascend',prog:'goals',help:'how',map:null,acct:'in'};
function tabs(g,list){if(!list.some(([k])=>k===TAB[g]))TAB[g]=list[0][0];return `<div class="seg tabs">${list.map(([k,n])=>`<button data-tab="${g}:${k}" class="${TAB[g]===k?'on':''}">${n}</button>`).join('')}</div>`}
const TAB_SHOW={acct:()=>{const e=$('#acEmail');if(e)CLOUD.em=e.value;CLOUD.amsg='';acctRefresh()},map:()=>showMap(),menu:()=>showMenu(),asc:()=>showAscension(),prog:()=>showMilestones(),help:()=>showHelp()};
// What to do next, in one or two sentences, from where the player is now
function nextStep(){
  if(!isCamp())return S.mode==='daily'?'Score as much as you can before the clock runs out: deliver parts (deeper recipes score more), launch petals, and buy upgrades and research, which score what they cost.':'Reach this challenge’s goal under its one rule. Progress shows the goal.';
  if(S.ms<TUT){const m=MS[S.ms];return `Tutorial goal ${S.ms+1} of ${TUT}: <strong>${m.n}</strong>. ${m.b} The counters at the top of the screen show what the Core still needs.`}
  if(S.ms<MS.length){const m=MS[S.ms];return `Main game goal: <strong>${m.n}</strong>. ${m.b}`}
  if(canAscend())return 'You have enough Aether to <strong>Ascend</strong> (Powers → Ascension). Staying longer earns more Starseeds, but each one costs more than the last.';
  if(!(S.refined>0)&&!ascN()){const r=S.unl.includes('refinery');return r?'Build a <strong>Refinery</strong> and feed it raw ore to make your first Aether. With Aether in storage, you can Ascend.':'Keep your power surplus up to fill Charge, and spend it on <strong>research</strong> (tap the top bar). Climb grid and furnace tiers to open more research; the Refinery, and Aether, lie that way.'}
  return 'Store Aether and husks for Starseeds, work on this moon’s objectives (Progress → Goals), and Ascend when the moon starts to feel slow.'}
// First visit: one clear choice. New players start playing (the coach takes it from there); anyone who
// has played before can sign in, move from the old address, or load a file or code.
function showWelcome(){
  openModal(`<div class="first"><span class="eyebrow">A moon, a star, a factory</span><h1>Halo Foundry</h1>
  <p class="pitch">Build a factory on a small moon. Dig ore, smelt it and send what you make to the Core, until you can light a halo of sails around the star.</p>
  <div class="actions"><button class="btn primary big" data-first="play">Play</button></div>
  <div class="actions"><button class="btn big" data-first="back">I already have a game</button></div>
  <p class="note">No sign-up needed. Your game saves on this device as you play, and you can sign in whenever you like to keep it on every device.</p></div>`)}
function showReturning(){CLOUD.ctx='first';TAB.acct='in';
  openModal(`<div class="card-head"><h3>Welcome back</h3><button class="x" data-first="home" aria-label="Back">${SVG.x}</button></div>
  ${ACCT_ON?`<div class="sec-label">Sign in</div><p>Sign in and the game saved in your account loads here.</p><div id="acctBox">${acctBox()}</div>
  <div class="sec-label">Played at the old address?</div><p>Open <strong>nickthegreg.github.io/Halo-Foundry</strong> on the phone or computer you played on and tap <strong>Move my game</strong>. Everything comes here in one tap. Then sign in, so it’s safe on every device.</p>`:`<div class="sec-label">Your game here</div><div id="acctBox">${acctBox()}</div>`}
  <div class="sec-label">A save file or code</div><p>Load a backup file, or paste a save code or cloud code from another device.</p>
  <div class="actions"><button class="btn" data-loadfile>Load a file</button><button class="btn" data-first="codes">Paste a code</button></div>${FILE_IN}<p id="fileMsg" class="sub"></p>
  <div class="actions"><button class="btn" data-first="home">Back</button></div>`);
  fileHook();if(ACCT_ON){if(!CLOUD.cfg)acct.config(API).then(c=>{CLOUD.cfg=c;acctRefresh()});else gsiMount()}}
function showHelp(){
  const how=HOWTO.map(([t,ls])=>`<div class="sec-label">${t}</div>${ls.map(l=>`<p class="guide">${l}</p>`).join('')}`).join('');
  const faq=FAQ.map(([q,a])=>`<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join('');
  openModal(`<div class="card-head"><h3>Guide</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>${tabs('help',[['how','How to play'],['faq','Questions']])}${S?`<div class="ms cur"><div class="ms-top"><h4>What now?</h4></div><div class="ms-unl">${nextStep()}</div></div>`:''}${TAB.help==='faq'?faq:how}`)}
function msCard(m,i){
  const done=i<S.ms,cur=i===S.ms,cls=done?'done':cur?'cur':'future';
  const reqs=Object.keys(m.req).map(k=>{const h=done?m.req[k]:cur?Math.min(S.prog[k]||0,m.req[k]):0;return `<span class="req${h>=m.req[k]?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${h}/${m.req[k]}<i style="width:${h/m.req[k]*100}%"></i></span>`}).join('');
  const un=[...m.unl.map(t=>B[t].n),...m.rec.map(r=>ITEMS[r].n)];
  return `<div class="ms ${cls}"><div class="ms-top"><h4>${i<TUT?i+1:i-TUT+1} · ${m.n}</h4><span class="st">${done?'Complete':cur?(msHeld()?'Held':'In progress'):'Locked'}</span></div><div class="ms-unl">${m.b}</div><div class="ms-req">${reqs}</div>${un.length?`<div class="ms-unl">Unlocks <b>${un.join(', ')}</b></div>`:''}${cur&&i>=TUT?`<div class="actions"><button class="btn${msHeld()?' primary':''}" data-mshold>${msHeld()?'Resume this goal':'Hold this goal'}</button></div><div class="ms-unl" style="font-size:12.5px;opacity:.8">${msHeld()?'Held: everything you deliver goes into storage, to spend however you like. Resume when you’re ready to finish the goal.':'Holding it sends everything you deliver to storage instead, so you can spend those parts first.'}</div>`:''}</div>`;
}
function showMilestones(){
  const sec=t=>`<div class="sec-label">${t}</div>`;
  const tb=[['goals','Goals'],['tiers','Tiers'],['orbit','Orbit']];if(isCamp())tb.push(['awards','Awards']);
  const head=`<div class="card-head"><h3>Progress</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>${tabs('prog',tb)}<div class="ms-list">`,t=TAB.prog;
  let h=objSection();
  // finished tutorial goals fold away once the main game starts
  if(S.ms>=TUT){h+=sec('Main game');MS.forEach((m,i)=>{if(i>=TUT)h+=msCard(m,i)});h+=`<details class="faq"><summary>Tutorial · complete</summary><div class="ms-list">${MS.slice(0,TUT).map((m,i)=>msCard(m,i)).join('')}</div></details>`}
  else MS.forEach((m,i)=>{if(i===0)h+=sec('Tutorial');if(i===TUT)h+=sec('Main game');h+=msCard(m,i)});
  const hGoals=h;h=S.ms<MS.length?'<p class="guide">The two ladders open once you sign the Grid Charter, the last main-game goal. From then on you climb by holding your power output at each tier’s level.</p>':'';
  h+=sec('Grid ladder · solar power');
  const top=Math.max(S.gt+3,RUNGS.length+1);
  for(let i=0;i<top;i++){
    const r=rung(i),done=i<S.gt,cur=i===S.gt&&S.ms>=MS.length,cls=done?'done':cur?'cur':'future',f=done?1:cur?Math.min(1,S.gavg/r.kw):0;
    h+=`<div class="ms ${cls}"><div class="ms-top"><h4>Tier ${i+1} · ${r.n}</h4><span class="st">${done?'Reached':cur?'In progress':'Locked'}</span></div><div class="ms-req"><span class="req${done?' done':''}">${BOLT}${cur?fmtW(S.gavg)+' / ':''}${fmtW(r.kw)} sustained<i style="width:${f*100}%"></i></span></div><div class="ms-unl">${r.d}</div></div>`;
  }
  h+=sec('Furnace ladder · coal and Aether');
  h+='<p style="font-size:14px">Every furnace tier also makes machines 3% faster. Grid and furnace tiers each add 5% to the Starseeds you get when you Ascend.</p>';
  const ft=S.ft||0,ftop=ft+3;
  for(let i=0;i<ftop;i++){
    const r=frung(i),done=i<ft,cur=i===ft&&S.ms>=MS.length,cls=done?'done':cur?'cur':'future',f=done?1:cur?Math.min(1,(S.favg||0)/r.kw):0;
    h+=`<div class="ms ${cls}"><div class="ms-top"><h4>Furnace ${i+1} · ${r.n}</h4><span class="st">${done?'Reached':cur?'In progress':'Locked'}</span></div><div class="ms-req"><span class="req${done?' done':''}">${BOLT}${cur?fmtW(S.favg||0)+' / ':''}${fmtW(r.kw)} sustained<i style="width:${f*100}%"></i></span></div><div class="ms-unl">${r.d}</div></div>`;
  }
  if(late()&&(orbDone('ringdesign')||ringN())){h+=sec(`Halo Ring · ${ringN()} of 12 segments`);h+=`<p style="font-size:14px">Launched from a Spaceport. Each segment: +10% power from every source, +3% machine speed, +10% Starseeds when you Ascend.</p>`;
    for(const [n,t] of RING_MS){const done=ringN()>=n;h+=`<div class="ms ${done?'done':'cur'}"><div class="ms-top"><h4>${n} segments</h4><span class="st">${done?'Reached':ringN()+' / '+n}</span></div><div class="ms-unl">${t}${n===12&&(S.ringWins||0)>0?` Closed ${S.ringWins} time${S.ringWins===1?'':'s'} so far.`:''}</div></div>`}}
  const hTiers=h;h='<p class="guide">Everything you launch from a Launch Ring stays in orbit for good. Petals build Constellations and Lattice cores build Crowns; each one completed gives a point to spend in Menu → Powers.</p>';
  h+=sec('Crowns · Lattice cores in orbit');
  {const cn=crownN();for(let i=0;i<cn+2;i++){const q=crownReq(i),done=i<cn,cur=i===cn,prev=i?crownReq(i-1):0,f=done?1:cur?Math.max(0,Math.min(1,((S.lat||0)-prev)/(q-prev))):0;
    h+=`<div class="ms ${done?'done':cur?'cur':'future'}"><div class="ms-top"><h4>Crown ${roman(i+1)}</h4><span class="st">${done?'Complete':cur?'In progress':'Locked'}</span></div><div class="ms-req"><span class="req${done?' done':''}"><img src="${ICON.lattice}" alt="Lattice core">${cur?(S.lat||0)+' / ':''}${q} cores<i style="width:${f*100}%"></i></span></div><div class="ms-unl">+1 Crown point. Each Lattice core in orbit adds ${fmtW(latticeKW())} of solar.</div></div>`}}
  h+=sec('Constellations · sail petals in orbit');
  const cn=constN(S.petals);
  for(let i=0;i<cn+3;i++){
    const q=constReq(i),done=i<cn,cur=i===cn,prev=i?constReq(i-1):0,f=done?1:cur?Math.max(0,Math.min(1,(S.petals-prev)/(q-prev))):0;
    h+=`<div class="ms ${done?'done':cur?'cur':'future'}"><div class="ms-top"><h4>Constellation ${roman(i+1)}</h4><span class="st">${done?'Complete':cur?'In progress':'Locked'}</span></div><div class="ms-req"><span class="req${done?' done':''}"><img src="${ICON.petal}" alt="Sail petal">${cur?S.petals+' / ':''}${q} petals<i style="width:${f*100}%"></i></span></div><div class="ms-unl">+1 Commander point.</div></div>`;
  }
  openModal(head+(t==='tiers'?hTiers:t==='orbit'?h:t==='awards'?achSection():hGoals)+'</div>');
}
// ---------- what's new ----------
const SEEN_KEY='halo-foundry-seen';
function seenN(){try{return +localStorage.getItem(SEEN_KEY)||0}catch(_){return 0}}
function markSeen(){try{localStorage.setItem(SEEN_KEY,String(LATEST))}catch(_){}}
function showNews(since){
  const list=CHANGELOG.filter(c=>since==null||c.n>since);
  const fmtD=d=>new Date(d+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'});
  openModal(`<div class="card-head"><h3>What's new</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div><div class="ms-list">${list.map(c=>`<div class="ms ${c.n===LATEST?'cur':'done'}"><div class="ms-top"><h4>${c.title}</h4><span class="st">${fmtD(c.date)}</span></div><ul class="news">${c.items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>${since!=null?'<div class="actions"><button class="btn" data-news>All updates</button><button class="btn primary" data-close>Back to the factory</button></div>':''}`);
  markSeen();
}
// While the game stays open, check now and then whether a newer version has been published.
let updAt=0,updShown=false;
function checkUpdate(){
  if(updShown||location.protocol!=='https:'||Date.now()-updAt<120000)return;updAt=Date.now();
  fetch('src/data/changelog.js',{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{
    const m=/n:(\d+)/.exec(t);if(!m||+m[1]<=LATEST)return;updShown=true;
    const hw=(()=>{const d=new Date(),m=d.getMonth(),dd=d.getDate();return (m===10&&dd>=5)||m===11||(m===0&&dd<=6)})();
    elBanner.innerHTML=hw?'<h3>❄️ Happy holidays! Update ready</h3><p>Fresh snow is waiting. Tap here to load it. Your game is saved first.</p>':'<h3>Update ready</h3><p>Tap here to load the new version. Your game is saved first.</p>';elBanner.dataset.reload='1';elBanner.hidden=false;clearTimeout(banT);
  }).catch(()=>{});
}
setInterval(()=>{if(!document.hidden)checkUpdate()},600000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
let resetArm=0;
function showMenu(){
  const T=saveLine()+tabs('menu',[['factory','Factory'],['powers','Powers'],['guide','Guide'],['settings','Settings']]),t=TAB.menu;let h='';
  if(t==='factory')h=`<p class="guide">Upgrades for this moon, paid from Core storage. They reset when you Ascend.</p>
  <div class="sec-label">Upgrades</div><div class="ms-list">${Object.keys(UPG).map(k=>{const u=UPG[k],L=S.up[k]||0,mx=u.max&&L>=u.max,c=mx?{}:u.cost(L),ok=!mx&&canAfford(c);
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n} · level ${L}</h4><span class="st">${u.eff(L)}</span></div><div class="ms-unl">${u.d}</div><div class="actions" style="align-items:center"><div class="ms-req" style="flex:1">${Object.keys(c).map(i=>`<span class="req${(S.inv[i]||0)>=c[i]?' done':''}"><img src="${ICON[i]}" alt="${ITEMS[i].n}">${fmtN((S.inv[i]||0))}/${fmtN(c[i])}</span>`).join('')}</div>${mx?'<span class="st">Maxed</span>':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 18px" data-up="${k}">Upgrade</button>`}</div></div>`}).join('')}</div>
  <div class="sec-label">Halo</div><p style="font-size:14px">Each sail petal gives <strong>${petalKW().toFixed(1)} kW</strong> before other bonuses: ×${haloMul().toFixed(2)} from ${upTotal()} upgrade level${upTotal()===1?'':'s'} (+1% each, compounding).</p>
  <div class="actions"><button class="btn" data-stats>Production</button><button class="btn" data-prog>Progress</button></div>
  <div class="actions"><button class="btn${bneck?' primary':''}" data-bneck>Bottleneck markers: ${bneck?'on':'off'}</button></div>
  ${S.mode==='daily'?`<div class="actions">${S.dEnd?`<button class="btn primary" data-dend>Daily results and rewards</button>`:`<button class="btn primary" data-dfinish>Finish daily run now</button>`}</div>`:''}
`;
  else if(t==='powers')h=`<p class="guide">Lasting strengths. Commander and Crown points come from what you put in orbit; Nova upgrades and everything under Ascension stay with you from moon to moon.</p>
  ${ascMenu()}
  <div class="sec-label">Commander · ${cmdPts()} point${cmdPts()===1?'':'s'} to spend</div><p style="font-size:14px">Earn a point for every Constellation of sail petals in orbit. Next at ${constReq(constN(S.petals))} petals (${S.petals} now). Points and levels carry over when you Ascend.</p><div class="ms-list">${Object.keys(CMD).map(k=>{const u=CMD[k],L=cmdLv(k),mx=u.max&&L>=u.max,ct=cmdCost(k),ok=!mx&&cmdPts()>=ct;
    return `<div class="ms cur"><div class="ms-top"><h4>${u.n} · level ${L}</h4>${mx?'<span class="st">Maxed</span>':''}</div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${testerOK()?u.d:u.d.split(' Candy Defense:')[0]}</div>${mx?'':`<button class="btn${ok?' primary':''}" style="flex:none;padding:0 14px" data-cmd="${k}">+1 · ${ct} pt${ct===1?'':'s'}</button>`}</div></div>`}).join('')}</div>
  ${evOver()&&(META.candy||0)>0?'<div class="actions"><button class="btn" data-evshop>🍬 Candy shop</button></div>':''}
  ${crownMenu()}
  ${novaMenu()}`;
  else if(t==='guide')h=`<div class="ms cur"><div class="ms-top"><h4>What now?</h4></div><div class="ms-unl">${nextStep()}</div></div>
  ${isCamp()&&S.ms<TUT&&S.flags.tipHid===S.ms?'<div class="actions"><button class="btn primary" data-tipson>Show tutorial tips again</button></div>':''}
  <div class="actions"><button class="btn primary" data-help>How to play</button><button class="btn" data-faq>Questions</button></div>
  <div class="actions"><button class="btn" data-prog>Progress</button><button class="btn" data-news>What's new</button></div>`;
  else h=`<div class="sec-label">Play time</div><p>This save: <strong>${fmtDur(playTime(CUR))}</strong> · all saves: <strong>${fmtDur(playTime())}</strong><br><span class="desc">Time with the game open, not counting offline progress. This moon has run for ${fmtDur(S.time||0)} of game time.</span></p>
  <div class="sec-label">Art</div><div class="seg"><button data-art="0" class="${ARTON?'':'on'}">Classic</button><button data-art="1" class="${ARTON?'on':''}">Painted</button></div>
  <div class="sec-label">Performance</div><div class="seg"><button data-fx="full" class="${FXLITE?'':'on'}">Full effects</button><button data-fx="lite" class="${FXLITE?'on':''}">Light effects</button></div>
  <p class="desc">Light effects cut down the sparkles, launch trails and halo reflections, for phones or slower computers.</p>
  <div class="actions"><button class="btn${SHOWFPS?' primary':''}" data-showfps>Frame rate readout: ${SHOWFPS?'on':'off'}</button></div>
  <div class="sec-label">Ground</div><div class="seg">${BIOME_KEYS.map(k=>`<button data-biome="${k}" class="${BIOME===k?'on':''}">${BIOMES[k].n}</button>`).join('')}</div>
  <div class="sec-label">Sound</div>
  <label class="slider" for="musicVol"><span>Music</span><input id="musicVol" type="range" min="0" max="100" value="${Math.round(AU.mv*100)}"></label>
  <label class="slider" for="sfxVol"><span>Effects</span><input id="sfxVol" type="range" min="0" max="100" value="${Math.round(AU.sv*100)}"></label>
  <div class="actions" style="align-items:center"><p style="flex:1;font-size:14px">${AU.cur?`Now playing <strong>${AU.cur}</strong> · ${AU.genre}`:AU.ctx?'Between tunes':'Sound starts after your first tap'}</p><button class="btn" style="flex:none;padding:0 16px" data-next>Next tune</button></div>
  ${testerOK()&&isCamp()?`<div class="sec-label">This moon · tester</div><div class="actions"><button class="btn" data-restartmoon>Restart this moon</button><button class="btn" data-lancefill>Charge the Star Lance</button></div><p class="desc">Starts the moon you’re on over from landing: same map, modifiers and roads, and your Relics, banes, Starseeds, Starcharts and shop as they are now. Buildings, inventory, research and milestones go back to the start (Ember and Nova shards stay), and you can choose your runes again.</p>`:''}
  ${testerOK()?`<div class="sec-label">Photo mode · tester</div><p class="desc">For clips and screenshots: every effect at full strength with no caps, belt items drawn in full at any zoom, and the sharpest rendering your screen allows. It can be heavy, so it switches itself off when its time is up.</p><div class="seg"><button data-photo="2">2 min</button><button data-photo="10">10 min</button><button data-photo="0">Until I stop</button></div><div class="actions"><button class="btn${PHOTO_CLEAN?' primary':''}" data-photoclean>Hide the HUD: ${PHOTO_CLEAN?'on':'off'}</button><button class="btn" data-photoshot>Save a screenshot</button></div><p class="desc">Save a screenshot takes a still of the world at twice your screen’s resolution, without the HUD.</p>`:''}
  ${testerOK()?`<div class="sec-label">Tarrasque · tester</div><div class="actions"><button class="btn" data-tqtest="1">Play encounter 1</button><button class="btn" data-tqtest="2">Play encounter 2</button></div><p class="desc">Tester runs change nothing: no buildings lost, no shells spent, no rewards.</p>`:''}
  ${testerOK()?`<div class="sec-label">Game speed · tester</div><div class="seg">${[1,2,3].map(v=>`<button data-speed="${v}" class="${speed===v?'on':''}">${v}×</button>`).join('')}</div>`:`<div class="sec-label">Tester access</div><form class="seg" id="testerForm"><input id="testerPw" type="password" autocomplete="off" placeholder="Password" aria-label="Tester password" style="flex:2;min-height:42px;border-radius:12px;border:1px solid var(--line);background:var(--raise);color:var(--text);padding:0 12px;font:inherit"><button type="submit">Unlock</button></form><p id="testerMsg" style="font-size:13px">Unlocks game speed controls for testing.</p>`}
  <div class="sec-label">Save</div><p class="guide">Progress saves on this device every few seconds. Saves keeps backups and moves your game to another device.</p>
  <div class="actions"><button class="btn" data-savecode>Saves</button><button class="btn" data-mm="title">Main menu</button></div>
  <div class="actions"><button class="btn danger" data-reset>${isCamp()?'Start over':'Restart run'}</button></div>`;
  openModal(`<div class="card-head"><h3>Menu</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>${T}${h}`);
}
function showFinale(){openModal(`<span class="eyebrow">Tutorial complete</span><h1>The halo is lit</h1><p>${PET_GOAL} sail petals now circle the star. From here on, conveyors need construction pulses too, and the Core can send a second pulse at once. Two milestones stand between you and the <strong>Grid Charter</strong>. After that, progress is measured in sustained power, and the ladder has no top.</p><button class="btn primary" data-close>Start the main game</button>`)}
function testerOK(){try{return localStorage.getItem('halo-foundry-tester')==='1'}catch(_){return false}}
elCard.addEventListener('submit',e=>{
  if(e.target.id==='bpNameForm'){e.preventDefault();const no=+e.target.dataset.no,v=($('#bpNameIn').value||'').trim().slice(0,40),a=loadBPS(),x=a.find(q=>q.no===no);if(x&&v){x.name=v;storeBPS(a)}showBlueprints();showToast('Saved as “'+(x?x.name:v)+'”');return}
  if(e.target.id!=='testerForm')return;e.preventDefault();
  const v=($('#testerPw').value||'').trim().toLowerCase();
  if(v==='na'){try{localStorage.setItem('halo-foundry-tester','1')}catch(_){}showMenu();showToast('Tester speed controls unlocked')}
  else{$('#testerMsg').textContent='That password is not right.';$('#testerPw').value=''}
});
elCard.addEventListener('input',e=>{const v=+e.target.value/100;if(e.target.id==='musicVol'){AU.mv=v;audioPrefs()}else if(e.target.id==='sfxVol'){AU.sv=v;audioPrefs();sfx('tick')}});
elCard.addEventListener('click',e=>{
  const gn=e.target.closest('[data-gnode]');if(gn){sfx('tick');showGalaxy(+gn.dataset.gnode);return}
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close'))closeModal();
  else if(b.dataset.art){setArt(b.dataset.art==='1');sfx('tick');const st=elCard.scrollTop;showMenu();elCard.scrollTop=st}
  else if(b.dataset.fx){FXLITE=b.dataset.fx==='lite';try{localStorage.setItem('halo-foundry-fx',FXLITE?'lite':'full')}catch(_){}sfx('tick');const st=elCard.scrollTop;showMenu();elCard.scrollTop=st}
  else if(b.dataset.photo!=null&&testerOK()){photoStart(+b.dataset.photo,PHOTO_CLEAN)}
  else if(b.hasAttribute('data-photoclean')){PHOTO_CLEAN=!PHOTO_CLEAN;sfx('tick');const st=elCard.scrollTop;showMenu();elCard.scrollTop=st}
  else if(b.hasAttribute('data-photoshot')&&testerOK()){photoShot()}
  else if(b.hasAttribute('data-showfps')){SHOWFPS=!SHOWFPS;try{localStorage.setItem('halo-foundry-fps',SHOWFPS?'1':'0')}catch(_){}sfx('tick');const st=elCard.scrollTop;showMenu();elCard.scrollTop=st}
  else if(b.dataset.biome){setBiome(b.dataset.biome);sfx('tick');const st=elCard.scrollTop;showMenu();elCard.scrollTop=st}
  else if(b.dataset.tqtest){if(!testerOK())return;closeModal();tqStart(+b.dataset.tqtest,true)}
  else if(b.hasAttribute('data-restartmoon')){if(!testerOK())return;if(Date.now()-(b._arm||0)>3000){b._arm=Date.now();b.textContent='Tap again to restart: this moon’s progress is lost';return}restartMoon()}
  else if(b.dataset.speed){if(!testerOK())return;speed=+b.dataset.speed;S.speed=speed;showMenu()}
  else if(b.dataset.up){const k=b.dataset.up;if(UPG[k].max&&(S.up[k]||0)>=UPG[k].max)return;const c=UPG[k].cost(S.up[k]||0);if(!canAfford(c)){showToast('Need '+missing(c)+' more');return}pay(c,-1);dAdd(costVal(c),'u');S.up[k]=(S.up[k]||0)+1;save();showMenu();showToast(UPG[k].n+' is now level '+S.up[k])}
  else if(b.dataset.tech){const id=b.dataset.tech;S.res.cur=S.res.cur===id?null:id;sfx('tick');showResearch();hudTick(true)}
  else if(b.hasAttribute('data-stats'))showStats();
  else if(b.hasAttribute('data-dfinish')){if(S.mode!=='daily'||S.dEnd)return;if(Date.now()-(b._arm||0)>3000){b._arm=Date.now();b.textContent=`Tap again: final score ${fmtN(Math.floor(S.dscore||0))}`;return}S.dEnd=true;dLock();save();showDailyEnd(false)}
  else if(b.hasAttribute('data-dend'))showDailyEnd(false);
  else if(b.dataset.tq){TQ_PEND=0;if(b.dataset.tq==='win')closeModal();else tqChoice(b.dataset.tq)}
  else if(b.hasAttribute('data-rlock')){runeData().locked=1;saveMeta();sfx('fanfare');showAscension()}
  else if(b.dataset.rfuse){const R0=runeData(),id=b.dataset.rfuse;if((R0.own[id]||0)>=3){R0.own[id]-=3;if(!R0.own[id]){delete R0.own[id];R0.eq=R0.eq.filter(x=>x!==id)}R0.own['g:'+id]=(R0.own['g:'+id]||0)+1;saveMeta();sfx('fanfare');showToast('Fused: Gilded '+RUNES[id].n)}showAscension()}
  else if(b.dataset.rune){if(runeLocked())return;const R0=runeData(),id=b.dataset.rune,eq=runeEq();if(eq.includes(id))R0.eq=eq.filter(x=>x!==id);else if(eq.length<runeSlots())R0.eq=[...eq,id];saveMeta();sfx('tick');S._statDirty=1;showAscension()}
  else if(b.dataset.asctab){TAB.asc=b.dataset.asctab;showAscension()}
  else if(b.dataset.lb){showBoard(b.dataset.lb)}
  else if(b.hasAttribute('data-lbpost')){lbPost()}
  else if(b.dataset.dsend){dSend=b.dataset.dsend;showDailyEnd(false)}
  else if(b.hasAttribute('data-dclaim'))claimDaily();
  else if(b.dataset.orb){const id=b.dataset.orb;if(!orbReady(id))return;S.orb.cur=S.orb.cur===id?null:id;sfx('tick');showResearch()}
  else if(b.hasAttribute('data-reroll')){if(!S.relicPick||!(S.relicRR>0))return;S.relicRR--;S.relicPick=relicOffer();save();showRelicPick();sfx('tick')}
  else if(b.dataset.forge){forgeRelic(b.dataset.forge)}
  else if(b.dataset.cmd){const k=b.dataset.cmd,u=CMD[k];if(!u)return;if(u.max&&cmdLv(k)>=u.max)return;const ct=cmdCost(k);if(cmdPts()<ct){showToast(`Needs ${ct} Commander point${ct===1?'':'s'}. Complete Constellations to earn more.`);return}S.cmd=S.cmd||{};S.cmdSpent=(S.cmdSpent||0)+ct;S.cmd[k]=cmdLv(k)+1;save();showMenu();showToast(u.n+' is now level '+S.cmd[k])}
  else if(b.dataset.mm==='cont')closeModal();
  else if(b.dataset.mm==='defense'){if(!testerOK())return;save();closeModal();DEF.open()}
  else if(b.dataset.mm==='title'){save();showTitle()}
  else if(b.dataset.slot!=null){playSlot(SLOT_KEYS[+b.dataset.slot]);playSlotPick()}
  else if(b.dataset.slotnew!=null){const k=SLOT_KEYS[+b.dataset.slotnew];if(readSlot(k)&&Date.now()-(titleArm[k]||0)>3000){titleArm[k]=Date.now();b.textContent='Tap again to erase';return}
    useSlot(k);try{localStorage.removeItem(k)}catch(_){}start(null,true);save();closeModal();showToast('New game in Slot '+(+b.dataset.slotnew+1))}
  else if(b.hasAttribute('data-daily')){const T=dailyToday(),dd=readSlot(DAILY_KEY);if(dd&&dd.daily===T.date)playSlot(DAILY_KEY);else startRun(DAILY_KEY,dailyData())}
  else if(b.dataset.chal){const id=b.dataset.chal,cd=readSlot(CH_KEY);if(!CHALLENGES[id])return;
    if(cd&&cd.ch===id&&!b.dataset.fresh){playSlot(CH_KEY);return}
    if(cd&&!cd.chWon&&cd.ch!==id&&Date.now()-(titleArm.ch||0)>3000){titleArm.ch=Date.now();b.textContent='Tap again: replaces '+CHALLENGES[cd.ch].n;return}
    startRun(CH_KEY,chData(id));showToast(CHALLENGES[id].n+': '+CHALLENGES[id].d)}
  else if(b.dataset.creward){const k=b.dataset.creward;if(!S.chOffer||!S.chOffer.includes(k))return;META.crelics.push(k);META.ch[S.ch].reward=k;saveMeta();S.chOffer=null;save();closeModal();burst(CX,CY,'#f3c25a',50);sfx('fanfare');showToast(RELICS[k].n+' now works in every main game')}
  else if(b.dataset.bpren)showBpName(+b.dataset.bpren);
  else if(b.hasAttribute('data-bplist'))showBlueprints();
  else if(b.hasAttribute('data-chgoal'))showChGoal();
  else if(b.hasAttribute('data-research'))showResearch();
  else if(b.hasAttribute('data-evshop'))showCandyShop();
  else if(b.dataset.candy){const k=b.dataset.candy,u=CANDY_UP[k];if(!u||!evOver())return;META.cup=META.cup||{};const L=META.cup[k]||0;if(u.max&&L>=u.max)return;if((META.candy||0)<u.cost){showToast('Not enough Candy');return}
    if(k==='seeds'||k==='treat'){if(!isCamp()){showToast('Open a main game first');return}if(k==='treat'&&S.relicPick){showToast('Choose your pending Relic first');return}}
    META.candy-=u.cost;META.cup[k]=L+1;saveMeta();if(k==='seeds'){S.asc.seeds+=10;S.asc.total+=10}if(k==='treat'){newPick();save();showRelicPick();return}save();showCandyShop();showToast(u.n+' bought')}
  else if(b.hasAttribute('data-ascopen'))showAscension();
  else if(b.hasAttribute('data-relicshow'))showRelicPick();
  else if(b.dataset.bane){const k=b.dataset.bane;if(!S.banePick||!S.banePick.includes(k))return;S.banes=S.banes||[];S.banes.push(k);S.banePick=null;save();closeModal();sfx('tick');showToast(BANES[k].n+': '+BANES[k].d);if(S.relicPick)whenIdle(()=>{if(S.relicPick)showRelicPick()})}
  else if(b.dataset.relic){const k=b.dataset.relic;if(!S.relicPick||!S.relicPick.includes(k)||!RELICS[k])return;S.relics=S.relics||[];S.relics.push(k);S.relicPick=null;nextPick();save();closeModal();burst(CX,CY,'#d8b4ff',40);sfx('fanfare');showToast(RELICS[k].n+': '+relicText(k));if(S.relicPick)whenIdle(()=>{if(S.relicPick)showRelicPick()})}
  else if(b.dataset.ss){const k=b.dataset.ss,u=SS[k];if(!u)return;const L=ssLv(k);if(L>=u.max)return;if(u.req&&!ssLv(u.req)){showToast('Needs '+SS[u.req].n+' first');return}const c=u.cost(L);if(S.asc.seeds<c){showToast(`Needs ${c} Starseeds`);return}
    S.asc.seeds-=c;S.ss=S.ss||{};S.ss[k]=L+1;if(k==='seedv')refreshSeeds();if(k==='dense')showToast(`${DN_NAME[S.ss.dense]} mode is now in machine and drill panels`);if(k==='core'&&!growCore())showToast('Clear the tiles around the Core and it will grow');save();showAscension();sfx('tick')}
  else if(b.dataset.crown){const k=b.dataset.crown,u=CROWN[k];if(!u)return;if(u.max&&crownLv(k)>=u.max)return;const ct=crownCost(k);if(crownPts()<ct){showToast(`Needs ${ct} Crown point${ct===1?'':'s'}. Launch more Lattice cores.`);return}S.crown=S.crown||{};S.crownSpent=(S.crownSpent||0)+ct;S.crown[k]=crownLv(k)+1;save();showMenu();showToast(u.n+' is now level '+S.crown[k])}
  else if(b.dataset.nup){const k=b.dataset.nup,u=NUP[k];if(!u)return;const L=nupLv(k);if(L>=u.max)return;const c=u.cost(L);if((S.inv.nova||0)<c){showToast(`Needs ${c} Nova shard${c===1?'':'s'}`);return}
    S.inv.nova-=c;S.nup=S.nup||{};S.nup[k]=L+1;for(const q of S.bs.values())if(q.t==='deepdrill')q.dep=false;save();showMenu();showToast(u.n+' is now level '+S.nup[k])}
  else if(b.hasAttribute('data-ascend')){if(canAscend())showGalaxy()}
  else if(b.hasAttribute('data-moonpick')){if(canAscend())showMoonPick()}
  else if(b.dataset.sl){const k=b.dataset.sl,u=STARLIGHT[k];if(!u)return;S.sl=S.sl||{};const L=S.sl[k]||0;if(L>=u.max)return;if((S.starlight||0)<L+1){showToast(`Needs ${L+1} Starlight. Close Dyson swarm shells to earn more.`);return}S.starlight-=L+1;S.sl[k]=L+1;save();showAscension();sfx('fanfare');showToast(u.n+' is now level '+S.sl[k])}
  else if(b.dataset.rem){const k=b.dataset.rem,u=REMNANT[k];if(!u||!S.sn)return;const L=snLv(k);if(L>=u.max)return;const c=u.cost(L);if((S.sn.dust||0)<c){showToast(`Needs ${fmtN(c)} Stardust`);return}S.sn.dust-=c;S.sn.shop=S.sn.shop||{};S.sn.shop[k]=L+1;relFresh();dirty=true;save();sfx('fanfare');showAscension();showToast(u.n+(u.max>1?' is now level '+(L+1):' is yours'))}
  else if(b.hasAttribute('data-novago')){if(canNova()){closeModal();novaSeq()}}
  else if(b.hasAttribute('data-remopen')){TAB.asc='nova';showAscension()}
  else if(b.hasAttribute('data-lancefill')){if(!testerOK()||!isCamp())return;S.mega=S.mega||{};S.mega.lance={st:MEGA.lance.stages,have:{}};save();showToast(snOpen()?'Star Lance charged':'Star Lance charged (Supernova still needs Voyage 3 and 2,500 Starcharts)')}
  else if(b.dataset.helm){const k=b.dataset.helm,u=HELM[k];if(!u||!S.voy)return;const L=helmLv(k);if(L>=u.max)return;const c=u.cost(L);if((S.voy.charts||0)<c){showToast(`Needs ${c} Starcharts`);return}S.voy.charts-=c;S.voy.helm=S.voy.helm||{};S.voy.helm[k]=L+1;if(k==='packed'){S.ss=S.ss||{};S.ss.dense=Math.max(S.ss.dense||0,2)}applyGrav();GALP=null;dirty=true;save();sfx('fanfare');showAscension();showToast(u.n+(u.max>1?' is now level '+(L+1):' is yours'))}
  else if(b.hasAttribute('data-mshold')){S.msHold=!msHeld();sfx('tick');save();showToast(S.msHold?'Goal held: deliveries go to storage':'Goal resumed');showMilestones()}
  else if(b.hasAttribute('data-voyopen')){if(canVoyage())showStarPick()}
  else if(b.dataset.voy){if(Date.now()-(b._arm||0)<3000){closeModal();launchSeq(b.dataset.voy)}else{b._arm=Date.now();b.textContent='Tap again to launch'}}
  else if(b.dataset.gogo){if(canAscend())doAscend(+b.dataset.gogo)}
  else if(b.hasAttribute('data-galaxy'))showGalaxy()
  else if(b.dataset.moon!==undefined){if(canAscend())doAscend(b.dataset.moon||null)}
  else if(b.hasAttribute('data-savecode'))showSaves();
  else if(savesClick(b)){}
  else if(b.hasAttribute('data-bneck')){bneck=!bneck;try{localStorage.setItem('halo-foundry-bneck',bneck?'1':'0')}catch(_){}showMenu()}
  else if(b.hasAttribute('data-copycode')){const o=$('#codeOut'),v=o.value;if(!v.startsWith('HF'))return;const sel=()=>{o.focus();o.select();showToast('Code selected. Copy it from here.')};try{navigator.clipboard.writeText(v).then(()=>showToast('Save code copied'),sel)}catch(_){sel()}}
  else if(b.hasAttribute('data-loadcode')){const v=$('#codeIn').value.trim(),m=$('#codeMsg');if(!v){m.textContent='Paste a save code first.';return}
    if(Date.now()-(b._arm||0)>4000){b._arm=Date.now();b.textContent='Tap again to replace this game';return}
    if(isFull(v)){unpack(v).then(d=>restoreFull(d,'Before loading a code')).catch(()=>{m.textContent='That code could not be read. Check that it was copied in full.';b.textContent='Load this code';b._arm=0});return}
    decodeSave(v).then(async d=>{if(!d||!d.v||d.seed==null)throw 0;await backupNow('Before loading a code');d.fromCode=1;start(d);save();closeModal();showToast('Game loaded')}).catch(()=>{m.textContent='That code could not be read. Check that it was copied in full.';b.textContent='Load this code';b._arm=0})}
  else if(b.hasAttribute('data-bpclip'))startPaste(CLIP);
  else if(b.dataset.bpuse!=null){const x=loadBPS()[+b.dataset.bpuse];if(x)startPaste(x.L)}
  else if(b.dataset.bpdel!=null){if(Date.now()-(b._arm||0)<3000){const a=loadBPS();a.splice(+b.dataset.bpdel,1);storeBPS(a);showBlueprints()}else{b._arm=Date.now();b.textContent='Tap again'}}
  else if(b.hasAttribute('data-next')){musicNext();setTimeout(showMenu,60)}
  else if(b.dataset.astall){const id=+b.dataset.astall;for(const q of S.bs.values())if(q.t==='dock')q.tg=id;sfx('tick');const a=astById(id);if(a&&astLive(a))showAst(a);else closeModal()}
  else if(b.dataset.tab){const [g,k]=b.dataset.tab.split(':');if(TAB_SHOW[g]){TAB[g]=k;sfx('tick');TAB_SHOW[g]()}}
  else if(b.hasAttribute('data-help')){TAB.help='how';showHelp()}
  else if(b.hasAttribute('data-tipson')){S.flags.tipHid=-1;save();closeModal();hudTick(true);showToast('Tutorial tips are back')}
  else if(b.hasAttribute('data-faq')){TAB.help='faq';showHelp()}
  else if(b.hasAttribute('data-prog'))showMilestones();
  else if(b.hasAttribute('data-news'))showNews();
  else if(b.hasAttribute('data-reset')){
    if(Date.now()-resetArm<3000){if(S.mode==='daily'){const first=dLock();startRun(DAILY_KEY,dailyData());showToast(first?'Daily moon restarted. Your first attempt is locked in for today’s prize':'Daily moon restarted: practice run')}else if(S.mode==='challenge'){const c=S.ch;startRun(CH_KEY,chData(c));showToast('Challenge restarted')}else{try{localStorage.removeItem(CUR)}catch(_){}start(null,true);closeModal();showToast('New world generated')}}
    else{resetArm=Date.now();b.textContent='Tap again to wipe';setTimeout(()=>{if(b.isConnected)b.innerHTML='Start over'},3000)}
  }
});
$('#menuBtn').onclick=showMenu;$('#goalBtn').onclick=()=>S.ms>=MS.length?showResearch():showMilestones();$('#orreryBtn').onclick=()=>showHalo();
$('#powerBox').onclick=showStats;$('#ladBox').onclick=showMilestones;$('#mapBtn').onclick=showMap;

// ================= audio: generative music + positional effects =================
// Everything is synthesized with Web Audio, so nothing loads from the network. Audio starts on the first touch.
let AUvis=0;
const AU={ps:new Map(),ctx:null,mv:.5,sv:.6,last:{},winT:0,winN:0,m:{},cur:'',bag:[]};
try{const a=JSON.parse(localStorage.getItem('halo-foundry-audio')||'{}');if(a.mv!=null)AU.mv=a.mv;if(a.sv!=null)AU.sv=a.sv}catch(_){}
function audioPrefs(){try{localStorage.setItem('halo-foundry-audio',JSON.stringify({mv:AU.mv,sv:AU.sv}))}catch(_){}if(AU.ctx){AU.music.gain.setTargetAtTime(AU.mv*.45,AU.ctx.currentTime,.1);AU.sfx.gain.setTargetAtTime(AU.sv*.9,AU.ctx.currentTime,.1);audioWake()}}
// Both sliders at 0 = fully silent: the audio engine is paused, not just turned down.
function audioMuted(){return AU.mv<=.001&&AU.sv<=.001}
function audioWake(){const c=AU.ctx;if(!c)return;if(audioMuted()||document.hidden){if(c.state==='running')setTimeout(()=>{if(audioMuted()||document.hidden)c.suspend().catch(()=>{})},250)}else if(c.state==='suspended')c.resume().catch(()=>{})}
const mf=m=>440*Math.pow(2,(m-69)/12);
function impulse(c,sec,dec){const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,dec)}return b}
function audioInit(){
  if(AU.ctx){audioWake();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  let c;try{c=new C()}catch(_){return}AU.ctx=c;window.__haloCtx=c;
  AU.master=c.createGain();AU.master.gain.value=.55;
  const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=6;comp.knee.value=8;comp.attack.value=.005;comp.release.value=.2;AU.master.connect(comp);comp.connect(c.destination);
  AU.music=c.createGain();AU.music.gain.value=AU.mv*.45;AU.music.connect(AU.master);
  AU.sfx=c.createGain();AU.sfx.gain.value=AU.sv*.9;AU.sfx.connect(AU.master);
  // Each bus gets its own reverb so its slider also silences the echo (a shared reverb leaked music at volume 0).
  const ir=impulse(c,1.8,2.8);AU.revM=c.createConvolver();AU.revM.buffer=ir;AU.revM.connect(AU.music);AU.rev=c.createConvolver();AU.rev.buffer=ir;const ro=c.createGain();ro.gain.value=.5;AU.rev.connect(ro);ro.connect(AU.sfx);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),nd=nb.getChannelData(0);let br=0;for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;AU.noise=nb;
  const bb=c.createBuffer(1,c.sampleRate*4,c.sampleRate),bd=bb.getChannelData(0);for(let i=0;i<bd.length;i++){br=(br+.02*(Math.random()*2-1))/1.02;bd[i]=br*3.5}
  const hs=c.createBufferSource();hs.buffer=bb;hs.loop=true;const hf=c.createBiquadFilter();hf.type='lowpass';hf.frequency.value=170;AU.hum=c.createGain();AU.hum.gain.value=0;hs.connect(hf);hf.connect(AU.hum);AU.hum.connect(AU.sfx);hs.start();
  audioWake();
  musicStart(pickTune());setInterval(audioPump,100);
}
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,audioInit,{capture:true}));
document.addEventListener('visibilitychange',audioWake);

// ---- instruments ----
// Every voice is built from oscillators and filtered noise. dest is the current tune's bus, so switching tunes fades the old one out cleanly.
function inst(k,f,t,dur,v,opt,dest){
  const ct=AU.ctx.currentTime;AU.vn=(AU.vn||[]).filter(x=>x>ct);if(AU.vn.length>40)return; // voice cap keeps phones from crackling
  opt=opt||{};const c=AU.ctx,out=c.createGain(),snd=c.createGain(),G=out.gain,stops=[];
  out.connect(dest||AU.m.bus||AU.music);snd.gain.value=opt.rev!=null?opt.rev:(k==='bass'||k==='sub'||k==='synthbass'||k==='upright'?.05:.4);out.connect(snd);snd.connect(AU.revM);
  const osc=(type,fr,to,gain,det)=>{const o=c.createOscillator();o.type=type;o.frequency.value=fr;if(det)o.detune.value=det;if(gain!=null&&gain!==1){const g=c.createGain();g.gain.value=gain;o.connect(g);g.connect(to)}else o.connect(to);stops.push(o);return o};
  const lp=(fr,q,to)=>{const b=c.createBiquadFilter();b.type='lowpass';b.frequency.value=fr;b.Q.value=q||.7;b.connect(to||out);return b};
  const vib=(param,rate,depth,delay)=>{const l=c.createOscillator(),g=c.createGain();l.frequency.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(depth,t+(delay||.2)+.15);l.connect(g);g.connect(param);stops.push(l)};
  let end=t+dur+.3;
  const sus=(a,lvl,rel)=>{const h=Math.max(a,dur);G.setValueAtTime(0,t);G.linearRampToValueAtTime(lvl,t+a);G.setValueAtTime(lvl,t+h);G.linearRampToValueAtTime(0,t+h+rel);end=t+h+rel+.05};
  const perc=(a,lvl,tail)=>{G.setValueAtTime(0,t);G.linearRampToValueAtTime(lvl,t+a);G.exponentialRampToValueAtTime(.0004,t+tail);end=t+tail+.05};
  switch(k){
    case 'pad':{const fl=lp(opt.cut||900,.5);osc('sawtooth',f,fl,.5,-7);osc('sawtooth',f,fl,.5,7);osc('triangle',f/2,fl,.6);const a=Math.min(1.6,dur*.35);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+a);G.setValueAtTime(v,t+dur);G.linearRampToValueAtTime(0,t+dur+2.5);end=t+dur+2.6;break}
    case 'strings':{const fl=lp(opt.cut||1900,.5);const os=[-12,0,12].map(d=>osc('sawtooth',f,fl,.33,d));vib(os[1].detune,5,8,.3);const a=Math.min(.6,dur*.3);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+a);G.setValueAtTime(v,t+dur);G.linearRampToValueAtTime(0,t+dur+.8);end=t+dur+.9;break}
    case 'bell':case 'glass':{const tail=Math.max(.7,dur*2)+(k==='glass'?1.2:0);osc('sine',f,out);osc('sine',f*(k==='bell'?2.756:3.01),out,.26);osc('sine',f*(k==='glass'?2:5.4),out,.07);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+(k==='glass'?.05:.006));G.exponentialRampToValueAtTime(.0004,t+tail);end=t+tail+.1;break}
    case 'pluck':{const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(2600,t);fl.frequency.exponentialRampToValueAtTime(420,t+.35);fl.connect(out);osc('triangle',f,fl);osc('square',f*1.003,fl,.12);perc(.004,v,Math.min(1.2,dur+.3));break}
    case 'bass':{osc('sine',f,out);osc('triangle',f,out,.25);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+.03);G.setValueAtTime(v,t+dur*.7);G.linearRampToValueAtTime(0,t+dur+.6);end=t+dur+.7;break}
    case 'ep':{const m=c.createOscillator(),mg=c.createGain();m.frequency.value=f;mg.gain.setValueAtTime(f*2.2,t);mg.gain.exponentialRampToValueAtTime(f*.12,t+.5);m.connect(mg);const car=osc('sine',f,out);mg.connect(car.frequency);stops.push(m);osc('sine',f*2,out,.1);const tail=Math.min(2.6,dur+1.2);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+.004);G.exponentialRampToValueAtTime(v*.4,t+.4);G.setValueAtTime(v*.4,t+Math.max(.4,dur));G.exponentialRampToValueAtTime(.0004,t+Math.max(.5,tail));end=t+Math.max(.5,tail)+.05;break}
    case 'piano':{osc('sine',f,out);osc('triangle',f,out,.35);osc('sine',f*2,out,.18);osc('sine',f*3,out,.06);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+.003);G.exponentialRampToValueAtTime(v*.35,t+.3);G.exponentialRampToValueAtTime(.0004,t+Math.min(3,dur+1.6));end=t+Math.min(3,dur+1.6)+.05;break}
    case 'vibes':{const tm=c.createGain();tm.gain.value=.75;tm.connect(out);const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.5;lg.gain.value=.25;l.connect(lg);lg.connect(tm.gain);stops.push(l);osc('sine',f,tm);osc('sine',f*4,tm,.08);perc(.003,v,2.4);break}
    case 'organ':{[1,2,3,4].forEach((h,i)=>osc('sine',f*h,out,[1,.5,.28,.18][i]));sus(.008,v,.1);break}
    case 'brass':{const fl=c.createBiquadFilter();fl.type='lowpass';fl.Q.value=1.5;fl.frequency.setValueAtTime(350,t);fl.frequency.linearRampToValueAtTime(2600,t+.05);fl.frequency.exponentialRampToValueAtTime(1300,t+.25);fl.connect(out);osc('sawtooth',f,fl,.5,-6);osc('sawtooth',f,fl,.5,6);sus(.02,v,.12);break}
    case 'supersaw':{const fl=lp(opt.cut||3200,.6);[-22,-11,0,11,22].forEach(d=>osc('sawtooth',f,fl,.22,d));osc('sine',f/2,fl,.3);sus(.01,v,.25);break}
    case 'lead':{const fl=c.createBiquadFilter();fl.type='lowpass';fl.Q.value=4;fl.frequency.setValueAtTime(5200,t);fl.frequency.exponentialRampToValueAtTime(900,t+.28);fl.connect(out);osc('sawtooth',f,fl,.5,-8);osc('sawtooth',f,fl,.5,8);const h=Math.max(.3,dur);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+.004);G.exponentialRampToValueAtTime(v*.3,t+.3);G.setValueAtTime(v*.3,t+h);G.linearRampToValueAtTime(0,t+h+.15);end=t+h+.2;break}
    case 'synlead':{const fl=lp(2300,1.2);const a=osc('square',f,fl,.5);osc('sawtooth',f*1.004,fl,.4);vib(a.detune,5.5,10,.2);sus(.012,v,.1);break}
    case 'arp':{const fl=lp(1900,3);osc('square',f,fl,.6);perc(.003,v,.18);break}
    case 'synthbass':{const fl=c.createBiquadFilter();fl.type='lowpass';fl.Q.value=7;fl.frequency.setValueAtTime(1500,t);fl.frequency.exponentialRampToValueAtTime(230,t+.18);fl.connect(out);osc('sawtooth',f,fl,.7);osc('square',f/2,fl,.3);const h=Math.max(.05,dur);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+.004);G.linearRampToValueAtTime(v*.7,t+.1);G.setValueAtTime(v*.7,t+h);G.linearRampToValueAtTime(0,t+h+.06);end=t+h+.1;break}
    case 'sub':{osc('sine',f,out);osc('sine',f*2,out,.12);sus(.006,v,.06);break}
    case 'upright':{const fl=lp(900,.8);const a=osc('sine',f,fl);a.frequency.setValueAtTime(f*1.03,t);a.frequency.exponentialRampToValueAtTime(f,t+.05);osc('triangle',f,fl,.4);perc(.006,v,Math.max(.35,Math.min(1.2,dur+.15)));break}
    case 'mtrumpet':{const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1300;bp.Q.value=1.4;bp.connect(out);const a=osc('sawtooth',f,bp);vib(a.detune,5.2,12,.25);sus(.04,v,.12);break}
    case 'clarinet':{const fl=lp(1700,.9);const a=osc('square',f,fl,.6);osc('sine',f,fl,.4);vib(a.detune,5,9,.2);sus(.05,v,.1);break}
    case 'flute':{const a=osc('sine',f,out);osc('sine',f*2,out,.08);vib(a.detune,5,10,.25);sus(.08,v,.15);const n=c.createBufferSource();n.buffer=AU.noise;const nb=c.createBiquadFilter();nb.type='bandpass';nb.frequency.value=f*2;nb.Q.value=6;const ng=c.createGain();ng.gain.value=.25;n.connect(nb);nb.connect(ng);ng.connect(out);n.start(t,Math.random());n.stop(end);break}
  }
  AU.vn.push(end);stops.forEach(o=>{o.start(t);o.stop(end)});
}
function drum(k,t,v,dest){
  const c=AU.ctx,o=c.createGain();o.gain.value=v;o.connect(dest);
  const nz=(type,fr,q,a,dec,lvl,off)=>{const tt=t+(off||0),s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type=type;f.frequency.value=fr;f.Q.value=q;const g=c.createGain();s.connect(f);f.connect(g);g.connect(o);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(lvl,tt+a);g.gain.exponentialRampToValueAtTime(.0004,tt+a+dec);s.start(tt,Math.random()*1.5);s.stop(tt+a+dec+.05)};
  const tn=(type,f0,f1,dec,lvl)=>{const x=c.createOscillator(),g=c.createGain();x.type=type;x.frequency.setValueAtTime(f0,t);x.frequency.exponentialRampToValueAtTime(f1,t+dec*.6);x.connect(g);g.connect(o);g.gain.setValueAtTime(lvl,t);g.gain.exponentialRampToValueAtTime(.0004,t+dec);x.start(t);x.stop(t+dec+.05)};
  switch(k){
    case 'k':tn('sine',150,45,.32,1);tn('triangle',900,200,.02,.25);break;
    case 'kj':tn('sine',95,50,.25,.7);break;
    case 's':nz('highpass',1400,.7,.002,.16,.55);tn('triangle',200,150,.1,.45);break;
    case 'c':[0,.011,.022].forEach(d=>nz('bandpass',1200,1.2,.001,.02,.6,d));nz('bandpass',1150,1,.001,.16,.5,.03);break;
    case 'h':nz('highpass',7500,.8,.001,.04,.5);break;
    case 'o':nz('highpass',7000,.8,.002,.22,.4);break;
    case 'r':nz('bandpass',7200,1,.001,.5,.25);tn('sine',3100,3050,.4,.04);break;
    case 'b':nz('bandpass',3000,.6,.03,.14,.4);break;
    case 'sh':nz('highpass',6000,1,.015,.05,.35);break;
    case 'rim':tn('square',1700,1600,.025,.25);tn('triangle',800,780,.03,.3);break;
    case 't':tn('sine',150,95,.3,.8);break;
    case 'hp':nz('bandpass',5500,1.2,.002,.05,.4);break;
  }
}
function riser(t,dur,dest){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=1.5;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(7000,t+dur);const g=c.createGain();s.connect(f);f.connect(g);g.connect(dest);g.gain.setValueAtTime(.0004,t);g.gain.exponentialRampToValueAtTime(.12,t+dur*.95);g.gain.linearRampToValueAtTime(0,t+dur);s.start(t);s.stop(t+dur+.05)}

// ---- the playlist ----
function pickTune(){if(!AU.bag.length){AU.bag=TUNES.map((_,i)=>i).sort(()=>Math.random()-.5);if(AU.bag[0]===AU.m.idx)AU.bag.push(AU.bag.shift())}return AU.bag.shift()}
function musicStart(i){
  const c=AU.ctx,M=AU.m,T=TUNES[i];
  if(M.bus){const ob=M.bus;ob.gain.setTargetAtTime(0,c.currentTime,.2);setTimeout(()=>{try{ob.disconnect()}catch(_){}},2500)}
  M.bus=c.createGain();M.bus.gain.value=T.vol||1;M.bus.connect(AU.music);M.duck=c.createGain();M.duck.connect(M.bus);
  const len=T.prog.length,barDur=60/T.bpm*(T.beats||4);
  M.t=T;M.idx=i;M.step=0;M.bar=-1;M.bars=Math.max(len*4,Math.round(150/barDur/len)*len);M.next=c.currentTime+.35;M.R=mulberry((Math.random()*1e9)|0);M.mi=null;M.mc={};M.gap=0;
  M.brk=T.drums?Math.floor(M.bars*.55/len)*len:-1;M.brkLen=Math.min(4,len);AU.cur=T.n;AU.genre=T.g;
}
function musicNext(){if(!AU.ctx)return;musicStart(pickTune())}
function barStart(T,M){
  const len=T.prog.length,b=M.bar;M.ch=chordOf(T.prog[b%len]);M.nch=chordOf(T.prog[(b+1)%len]);
  M.ph=b<2?'intro':b>=M.bars-2?'outro':(b>=M.brk&&b<M.brk+M.brkLen)?'break':'main';
  if(T.bass&&T.bass.walk){const r=bassRoot(M.ch),n=bassRoot(M.nch);M.walk=[r,r+M.ch.ints[1]+(M.R()<.3?12:0),r+7,n+(M.R()<.5?1:-1)]}
  M.mbar=null;
  if(T.mel&&M.ph==='main'){const key=b%len,cyc=Math.floor(b/len);
    if(M.mc[key]&&cyc%2===1){M.mbar=M.mc[key].map(n=>({...n,m:M.R()<.2?nearestTone(M.ch,n.m+(M.R()<.5?2:-2)):n.m}))}
    else{M.mbar=genMelBar(T,M);M.mc[key]=M.mbar}}
}
function playStep(T,M,st,t0,sd){
  const spb=T.beats*4,t=t0+(T.swing&&st%4===2?sd*4*T.swing:0),ph=M.ph,ch=M.ch,barDur=sd*spb,side=T.side?M.duck:M.bus,on=ph==='main'||ph==='break';
  for(const C of [T.comp,T.comp2]){if(!C)continue;
    if(C.mode==='hold'){if(st===0)voice(ch,55).forEach(n=>inst(C.inst,mf(n),t,barDur*1.02,C.v,{cut:C.cut},side))}
    else if(C.pat[st]!=='.'&&ph!=='outro'){let j=1;while(j<spb&&C.pat[(st+j)%spb]==='.')j++;const acc=C.pat[st]==='X'?1.2:1;voice(ch,55).forEach(n=>inst(C.inst,mf(n),t,Math.min(j,8)*sd*.85,C.v*acc,{},side))}}
  if(T.bass&&(ph!=='intro'||!T.drums)){
    const B=T.bass;
    if(B.walk){if(st%4===0&&M.walk)inst(B.inst,mf(M.walk[st/4]),t,sd*3.6,B.v,{},side)}
    else{const k=B.pat[st];if(k&&k!=='.'&&k!=='-'){const r=bassRoot(ch),off={'1':0,'3':ch.ints[1],'5':7,'7':ch.ints[3]||10,'8':12}[k]||0;let j=1;while(j<spb&&B.pat[(st+j)%spb]==='.'&&st+j<spb)j++;inst(B.inst,mf(r+off),t,Math.min(j,B.max||8)*sd*.9,B.v,{},side)}}
  }
  if(T.arp&&on&&st%(T.arp.every||1)===0){const ns=voice(ch,60+12*(T.arp.oct||0)),q=T.arp.seq[(st/(T.arp.every||1))%T.arp.seq.length],m=ns[q%ns.length]+12*Math.floor(q/ns.length);inst(T.arp.inst,mf(m),t,sd*(T.arp.every||1)*.9,T.arp.v,{},side)}
  if(T.drums&&on){for(const lane in T.drums){if(ph==='break'&&!['h','sh','r','b'].includes(lane))continue;const ch2=T.drums[lane][st];if(!ch2||ch2==='.')continue;const vel=(ch2==='X'?1:ch2==='-'?.35:.7)*(ph==='break'?.5:1);const kk=lane==='k'&&T.kick?T.kick:lane;drum(kk,t,vel*(T.dv||.2)*LANE_V[lane],M.bus);if(lane==='k'&&T.side){M.duck.gain.setValueAtTime(.3,t);M.duck.gain.linearRampToValueAtTime(1,t+sd*3)}}}
  if(T.riser&&ph==='break'&&st===0&&M.bar===M.brk+M.brkLen-1)riser(t,barDur,M.bus);
  if(M.mbar)for(const n of M.mbar)if(n.st===st)inst(T.mel.inst,mf(n.m),t,n.len*sd*.95,T.mel.v,{},M.bus);
}
function audioPump(){
  const c=AU.ctx;if(STOPPED||!c||c.state!=='running')return;const now=c.currentTime,M=AU.m;
  // factory hum follows how many machines are working on screen, and how close you are
  const zf=Math.max(.12,Math.min(1.15,(cam.z-8)/40));AU.hum.gain.setTargetAtTime(Math.min(1,AUvis/18)*zf*.3,now,.6);
  const live=new Set(S?S.pulses:[]);
  for(const [p,v] of AU.ps)if(!live.has(p)){v.out.gain.setTargetAtTime(0,now,.07);setTimeout(v.stop,600);AU.ps.delete(p)}
  if(S)for(const p of S.pulses){
    let v=AU.ps.get(p);if(!v){if(AU.ps.size>=3)continue;v=pulseVoice();AU.ps.set(p,v)}
    const h=ptAt(p,p.d),sp=spot(h[0],h[1]),vol=sp?sp[0]*.16:0;
    v.out.gain.setTargetAtTime(vol,now,.08);if(v.pn&&sp)v.pn.pan.setTargetAtTime(sp[1],now,.08);v.bp.frequency.setTargetAtTime(1300+900*Math.abs(Math.sin(now*2.6+p.len)),now,.08);
  }
  if(M.gap){if(now<M.gap)return;musicStart(pickTune())}
  if(!M.t)return;
  const T=M.t,sd=60/T.bpm/4,spb=(T.beats||4)*4;
  if(M.next<now)M.next=now+.05; // after a stall, resume cleanly instead of firing missed notes all at once
  while(M.next<now+.8){
    const st=M.step%spb,t=M.next;
    if(st===0){M.bar++;if(M.bar>=M.bars){M.gap=t+5+M.R()*6;AU.cur='';return}barStart(T,M)}
    playStep(T,M,st,t,sd);
    M.step++;M.next+=sd;
  }
}

// ---- positional sound effects ----
function tone(c,t,dest,type,f0,f1,dur,v){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);o.connect(g);g.connect(dest);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.start(t);o.stop(t+dur+.05)}
function hiss(c,t,dest,ft,f0,f1,dur,v,q){const s=c.createBufferSource();s.buffer=AU.noise;const f=c.createBiquadFilter();f.type=ft;f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;const g=c.createGain();s.connect(f);f.connect(g);g.connect(dest);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.start(t,Math.random()*1.4,dur+.05)}
function swell(c,t,dest,ft,f0,f1,dur,v,q,peak){const s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type=ft;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q||1;const g=c.createGain();s.connect(f);f.connect(g);g.connect(dest);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*(peak||.5));g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.start(t,Math.random()*1.4);s.stop(t+dur+.05)}
// a running pulse: airy whoosh + chopped high crackle + a faint electric hum, steered by audioPump
function pulseVoice(){
  const c=AU.ctx,t=c.currentTime,out=c.createGain();out.gain.value=0;let pn=null;
  if(c.createStereoPanner){pn=c.createStereoPanner();out.connect(pn);pn.connect(AU.sfx)}else out.connect(AU.sfx);
  const sn=c.createGain();sn.gain.value=.3;out.connect(sn);sn.connect(AU.rev);
  const n1=c.createBufferSource();n1.buffer=AU.noise;n1.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=3.5;n1.connect(bp);bp.connect(out);
  const n2=c.createBufferSource();n2.buffer=AU.noise;n2.loop=true;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=3800;const cg=c.createGain();cg.gain.value=0;
  const lfo=c.createOscillator();lfo.type='square';lfo.frequency.value=16+Math.random()*10;const lg=c.createGain();lg.gain.value=.12;lfo.connect(lg);lg.connect(cg.gain);n2.connect(hp);hp.connect(cg);cg.connect(out);
  n1.start(t,Math.random()*1.5);n2.start(t,Math.random()*1.5);lfo.start(t);
  return{out,pn,bp,stop:()=>{const e=c.currentTime+.05;[n1,n2,lfo].forEach(x=>{try{x.stop(e)}catch(_){}})}};
}
function spot(wx,wy){const sx=w2sx(wx),sy=w2sy(wy),dx=sx-VW/2,dy=sy-VH/2,d=Math.hypot(dx,dy),Rr=.55*Math.max(VW,VH);if(d>Rr*1.6)return null;return[Math.max(.12,Math.min(1.15,(cam.z-8)/40))*Math.exp(-(d/Rr)*(d/Rr)),Math.max(-.7,Math.min(.7,dx/(VW/2)*.7))]}
const ORE_PITCH={ferrite:380,cuprite:540,silica:720,carbon:250};
const SFX={
  tick:(c,t,o)=>tone(c,t,o,'sine',1500,1500,.04,.1),
  lay:(c,t,o)=>tone(c,t,o,'triangle',900,700,.035,.06),
  place:(c,t,o)=>{tone(c,t,o,'sine',230,110,.16,.35);hiss(c,t,o,'bandpass',1400,1400,.04,.1,2)},
  remove:(c,t,o)=>tone(c,t,o,'triangle',520,170,.2,.2),
  err:(c,t,o)=>{tone(c,t,o,'triangle',150,140,.09,.18);tone(c,t+.11,o,'triangle',150,130,.1,.16)},
  pulse:(c,t,o)=>hiss(c,t,o,'bandpass',700,2600,.2,.09,2),
  // materialize: an electric inhale that rises and snaps shut as the building seals
  build:(c,t,o)=>{const D=.9;
    const s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(380,t);f.frequency.exponentialRampToValueAtTime(3400,t+D);const g=c.createGain();s.connect(f);f.connect(g);g.connect(o);g.gain.setValueAtTime(.0004,t);g.gain.exponentialRampToValueAtTime(.2,t+D*.95);g.gain.linearRampToValueAtTime(0,t+D+.03);s.start(t,Math.random());s.stop(t+D+.05);
    const z=c.createOscillator();z.type='sawtooth';z.frequency.setValueAtTime(55,t);z.frequency.exponentialRampToValueAtTime(140,t+D);const zl=c.createBiquadFilter();zl.type='lowpass';zl.frequency.value=900;const ch=c.createGain();ch.gain.value=0;const l=c.createOscillator();l.type='square';l.frequency.value=28;const lg=c.createGain();lg.gain.value=.5;l.connect(lg);lg.connect(ch.gain);const zg=c.createGain();z.connect(zl);zl.connect(ch);ch.connect(zg);zg.connect(o);zg.gain.setValueAtTime(.0004,t);zg.gain.exponentialRampToValueAtTime(.09,t+D*.9);zg.gain.linearRampToValueAtTime(0,t+D+.02);[z,l].forEach(x=>{x.start(t);x.stop(t+D+.05)});
    tone(c,t+D,o,'sine',170,60,.12,.1);
  },
  drill:(c,t,o,ore)=>hiss(c,t,o,'bandpass',ORE_PITCH[ore]||380,(ORE_PITCH[ore]||380)*.8,.07,.22,4),
  smelt:(c,t,o)=>{hiss(c,t,o,'bandpass',2600,1800,.22,.06,.8);tone(c,t,o,'sine',150,90,.12,.1)},
  craft:(c,t,o)=>{tone(c,t,o,'square',1100,1100,.02,.04);tone(c,t+.06,o,'square',1480,1480,.02,.035)},
  launch:(c,t,o)=>{
    swell(c,t,o,'lowpass',160,700,1.8,.22,.7,.35);tone(c,t,o,'sine',72,38,1.7,.2);
    swell(c,t+.1,o,'bandpass',350,5600,1.6,.2,2.4,.7);
    [0,4,7,11,14,19].forEach((k,i)=>{const f=mf(74+k),tt=t+.6+i*.075;tone(c,tt,o,'sine',f,f,1.8,.045);tone(c,tt,o,'sine',f*2.003,f*2.003,.9,.012)});
  },
  fanfare:(c,t,o)=>[0,4,7,12].forEach((k,i)=>{tone(c,t+i*.13,o,'sine',mf(72+k),mf(72+k),1.4,.12);tone(c,t+i*.13,o,'sine',mf(72+k)*2.756,mf(72+k)*2.756,.6,.03)})
};
// Candy Defense has no music, just weather: light wind that gusts and whistles, with thunder now and then
let DEFAMB=null;
function defAudio(on){const c=AU.ctx;if(!c)return;const t=c.currentTime;AU.music.gain.setTargetAtTime(on?0:AU.mv*.45,t,.4);
  if(on&&!DEFAMB&&AU.noise){
    // body of the wind: dark rushing air
    const s1=c.createBufferSource();s1.buffer=AU.noise;s1.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;lp.Q.value=.4;const lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=900;
    const body=c.createGain();body.gain.value=0;s1.connect(lp);lp.connect(lp2);lp2.connect(body);body.connect(AU.sfx);
    // a thin whistle that rides the gusts
    const s2=c.createBufferSource();s2.buffer=AU.noise;s2.loop=true;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=620;bp.Q.value=9;const wh=c.createGain();wh.gain.value=0;s2.connect(bp);bp.connect(wh);wh.connect(AU.sfx);
    s1.start();s2.start(0,.7);
    const gust=()=>{if(!DEFAMB)return;const n=c.currentTime,str=Math.random(),dur=1.5+Math.random()*3.5;
      body.gain.cancelScheduledValues(n);body.gain.setTargetAtTime(.025+.08*str*str,n,dur*.35);lp.frequency.setTargetAtTime(260+520*str,n,dur*.4);
      wh.gain.cancelScheduledValues(n);wh.gain.setTargetAtTime(str>.55?.006+.02*(str-.55):0,n,dur*.3);bp.frequency.setTargetAtTime(420+700*Math.random(),n,dur*.5);
      DEFAMB.tm=setTimeout(gust,dur*1000)};
    DEFAMB={s1,s2,body,wh,tm:0};gust()}
  if(!on&&DEFAMB){const A2=DEFAMB;DEFAMB=null;clearTimeout(A2.tm);A2.body.gain.setTargetAtTime(0,t,.3);A2.wh.gain.setTargetAtTime(0,t,.2);setTimeout(()=>{try{A2.s1.stop();A2.s2.stop()}catch(_){}},1500)}}
// close thunder: a sharp crack, then the boom rolling away
SFX.thunder=(c,t,o)=>{hiss(c,t,o,'bandpass',2600,700,.35,.32,1.2);hiss(c,t+.03,o,'highpass',3000,1500,.18,.12,.7);
  swell(c,t+.08,o,'lowpass',260,45,3.4,.6,.7,.06);swell(c,t+.4,o,'lowpass',140,40,2.6,.35,.8,.2);tone(c,t+.05,o,'sine',62,30,2.4,.22)};
// distant thunder: just a low roll
SFX.rumble=(c,t,o)=>{swell(c,t,o,'lowpass',90,38,5,.38,.6,.35);tone(c,t+.3,o,'sine',44,30,3.5,.08)};
SFX.dfCannon=(c,t,o)=>{hiss(c,t,o,'bandpass',1800,900,.07,.3,1);tone(c,t,o,'sine',130,38,.55,.55);hiss(c,t+.01,o,'lowpass',900,90,.45,.42,.7);tone(c,t+.02,o,'triangle',70,40,.3,.12)};
SFX.dfTurn=(c,t,o)=>{tone(c,t,o,'sawtooth',120,170,.55,.035);for(let k=0;k<5;k++)tone(c,t+k*.1,o,'square',950,900,.018,.04);tone(c,t+.58,o,'square',620,560,.05,.07)};
SFX.dfWind=(c,t,o)=>{tone(c,t,o,'sawtooth',70,380,.55,.045);hiss(c,t,o,'bandpass',380,2200,.55,.07,3);tone(c,t,o,'triangle',140,520,.55,.04)};
SFX.dfThrow=(c,t,o)=>{hiss(c,t,o,'bandpass',2800,520,.22,.16,1.4);tone(c,t,o,'triangle',760,280,.12,.05)};
SFX.dfFizz=(c,t,o)=>{for(let k=0;k<4;k++){const tt=t+k*.06+Math.random()*.05;tone(c,tt,o,'sine',500+Math.random()*500,1400+Math.random()*600,.05,.035)}hiss(c,t,o,'highpass',5000,4000,.25,.025,.7)};
SFX.dfBone=(c,t,o)=>{tone(c,t,o,'square',1250,900,.025,.035);tone(c,t+.05,o,'square',950,800,.025,.03)};
SFX.dfDie=(c,t,o)=>{hiss(c,t,o,'bandpass',1100,260,.16,.12,1.5);tone(c,t,o,'triangle',320,110,.16,.08)};
SFX.dfBuild=(c,t,o)=>{tone(c,t,o,'square',540,480,.05,.07);tone(c,t+.09,o,'triangle',270,250,.12,.09);tone(c,t+.2,o,'square',540,500,.04,.05)};
SFX.dfPlank=(c,t,o)=>{tone(c,t,o,'sine',190,85,.13,.28);hiss(c,t,o,'lowpass',700,300,.08,.12,.8)};
SFX.dfPulse=(c,t,o)=>{tone(c,t,o,'sine',380,1700,.28,.06);hiss(c,t,o,'bandpass',1200,4200,.25,.04,2)};
SFX.dfHum=(c,t,o)=>{tone(c,t,o,'sine',110,112,.9,.05);tone(c,t,o,'triangle',220,224,.9,.02)};
SFX.core=(c,t,o)=>{tone(c,t,o,'sine',260,170,.06,.05);hiss(c,t,o,'bandpass',900,700,.035,.03,2)};
const SFX_GAP={dfThrow:.12,dfCannon:.1,dfBone:.09,dfDie:.04,dfFizz:.3,dfTurn:.2,dfWind:.25,dfPlank:.05,dfPulse:.1,dfHum:.5,dfBuild:.1,rumble:3,launch:.3,drill:.08,core:.06,smelt:.12,craft:.08,build:.04,lay:.03,pulse:.1,tick:.03,place:.03};
function sfxV(kind,vol,pan){
  const c=AU.ctx;if(!c||c.state!=='running'||AU.sv<=.001||!SFX[kind]||vol<.02)return;
  const now=c.currentTime;if(now-(AU.last[kind]||-9)<(SFX_GAP[kind]||.02))return;
  if(now-AU.winT>.1){AU.winT=now;AU.winN=0}if(AU.winN>=5)return;AU.last[kind]=now;AU.winN++;
  const out=c.createGain();out.gain.value=Math.min(1.2,vol);
  if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan||0));out.connect(p);p.connect(AU.sfx)}else out.connect(AU.sfx);
  const sn=c.createGain();sn.gain.value=.25;out.connect(sn);sn.connect(AU.rev);SFX[kind](c,now+.005,out);
}
function sfx(kind,wx,wy,arg){
  const c=AU.ctx;if(!c||c.state!=='running'||AU.sv<=.001)return;
  const now=c.currentTime;if(now-(AU.last[kind]||-9)<(SFX_GAP[kind]||.02))return;
  if(now-AU.winT>.1){AU.winT=now;AU.winN=0}if(AU.winN>=4)return;
  let vol=1,pan=0;
  if(wx!=null){
    const sx=w2sx(wx),sy=w2sy(wy),dx=sx-VW/2,dy=sy-VH/2,d=Math.hypot(dx,dy),Rr=.55*Math.max(VW,VH);if(d>Rr*1.6)return;
    vol=Math.max(.12,Math.min(1.15,(cam.z-8)/40))*Math.exp(-(d/Rr)*(d/Rr));pan=Math.max(-.7,Math.min(.7,dx/(VW/2)*.7));if(vol<.03)return;
  }
  AU.last[kind]=now;AU.winN++;
  const out=c.createGain();out.gain.value=vol;
  if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;out.connect(p);p.connect(AU.sfx)}else out.connect(AU.sfx);
  const sn=c.createGain();sn.gain.value=.22;out.connect(sn);sn.connect(AU.rev);
  SFX[kind](c,now+.005,out,arg);
}

// ================= input =================
const ptrs=new Map();let G={m:null};
const tileAt=(sx,sy)=>[Math.floor(s2wx(sx)),Math.floor(s2wy(sy))];
cv.addEventListener('pointerdown',e=>{COACH.pan=null;
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size>1)flushStroke();
  if(e.pointerType==='mouse'&&e.button!==0){G={m:'pan',lx:e.clientX,ly:e.clientY};return}
  if(ptrs.size===1)G={m:'pend',id:e.pointerId,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY};
  else if(ptrs.size===2){const [a,b]=[...ptrs.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;G={m:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:cam.z,wx:s2wx(mx),wy:s2wy(my)}}
});
cv.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){hover=(B[tool]&&!ptrs.size)?tileAt(e.clientX,e.clientY):(G.m==='paint'?null:hover)}
  if(!ptrs.has(e.pointerId))return;
  const p=ptrs.get(e.pointerId);p.x=e.clientX;p.y=e.clientY;
  switch(G.m){
    case 'pend':
      if(Math.hypot(e.clientX-G.sx,e.clientY-G.sy)>8){
        if(tool==='belt'&&beltMode==='line'){G.m='line';G.a=tileAt(G.sx,G.sy);G.b=tileAt(e.clientX,e.clientY)}
        else if(tool==='select'){G.m='sel';G.a=tileAt(G.sx,G.sy);G.b=tileAt(e.clientX,e.clientY)}
        else if(tool==='belt'&&beltMode==='free'){G.m='paint';G.mine=new Set();G.stroke=[];const t=tileAt(G.sx,G.sy);G.lt=t;const sb=at(t[0],t[1]);if(sb&&sb.t==='belt')G.mine.add(sb.id);ensureBelt(t[0],t[1],rot);paintTo(e.clientX,e.clientY)}
        else if(tool==='rail'&&beltMode==='line'){G.m='rline';G.a=tileAt(G.sx,G.sy);G.b=tileAt(e.clientX,e.clientY)}
        else if(tool==='rail'&&beltMode==='free'){G.m='rpaint';G.lt=tileAt(G.sx,G.sy);G.rt=[G.lt.slice()];railTo(e.clientX,e.clientY)}
        else if(tool==='remove'){G.m='erase';G.lt=tileAt(G.sx,G.sy);eraseTile(...G.lt);eraseTo(e.clientX,e.clientY)}
        else{G.m='pan';G.lx=e.clientX;G.ly=e.clientY}
      }break;
    case 'pan':cam.x-=(e.clientX-G.lx)/cam.z;cam.y-=(e.clientY-G.ly)/cam.z;G.lx=e.clientX;G.ly=e.clientY;clampCam();break;
    case 'paint':paintTo(e.clientX,e.clientY);break;
    case 'line':case 'sel':G.b=tileAt(e.clientX,e.clientY);break;
    case 'erase':eraseTo(e.clientX,e.clientY);break;
    case 'rpaint':railTo(e.clientX,e.clientY);break;
    case 'rline':G.b=tileAt(e.clientX,e.clientY);break;
    case 'pinch':{
      if(ptrs.size<2)break;const [a,b]=[...ptrs.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,d=Math.hypot(a.x-b.x,a.y-b.y)||1;
      cam.z=Math.max(zMin(),Math.min(84,G.z*d/G.d));cam.x=G.wx-(mx-VW/2)/cam.z;cam.y=G.wy-(my-VH/2)/cam.z;clampCam();break;}
  }
});
function flushStroke(){if(G.stroke&&G.stroke.length)S.pq.push(G.stroke);G.stroke=null}
function endPtr(e){
  if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
  if(G.m==='paint'&&e.pointerId===G.id)flushStroke();
  if(G.m==='rpaint'&&e.pointerId===G.id&&e.type==='pointerup')layRail(G.rt);
  if(G.m==='rline'&&e.pointerId===G.id&&e.type==='pointerup')layRail(lineTiles(G.a,G.b).map(([x,y])=>[x,y]));
  if(G.m==='line'&&e.pointerId===G.id&&e.type==='pointerup'){const tl=lineTiles(G.a,G.b),n=layTiles(tl);sfx(n?'place':'err');if(n<tl.length)showToast(`Laid ${n} of ${tl.length} conveyors`);hudTick(true)}
  if(G.m==='sel'&&e.pointerId===G.id&&e.type==='pointerup')selectRect(G.a,G.b);
  if(G.m==='pend'&&e.pointerId===G.id&&e.type==='pointerup')tap(e.clientX,e.clientY);
  if(G.m==='pinch'&&ptrs.size<2)G={m:'none'};
  if(!ptrs.size)G={m:null};
  else if(G.m==='paint'||G.m==='rpaint'||G.m==='rline'||G.m==='erase'||G.m==='pend'||G.m==='pan'||G.m==='line'||G.m==='sel'){if(e.pointerId===G.id||G.m==='pan')G={m:'none'}}
}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hover=null});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();const wx=s2wx(e.clientX),wy=s2wy(e.clientY);cam.z=Math.max(zMin(),Math.min(84,cam.z*Math.exp(-e.deltaY*.0015)));cam.x=wx-(e.clientX-VW/2)/cam.z;cam.y=wy-(e.clientY-VH/2)/cam.z;clampCam()},{passive:false});
window.addEventListener('keydown',e=>{
  if(e.target.closest&&e.target.closest('input,textarea'))return;
  if((e.key==='r'||e.key==='R')&&tool==='paste'&&PASTE){const rb=elPB.querySelector('[data-pb="rot"]');if(rb)rb.click()}
  else if(e.key==='r'||e.key==='R'){if(sel&&B[sel.t].dir&&tool==='inspect'){sel.d=(sel.d+1)&3;dirty=true}else{rot=(rot+1)&3;rotTurns++;updateRot();elRot.querySelector('svg').style.transform=`rotate(${rotTurns*90}deg)`}}
  else if(e.key==='Escape'){if(!elModal.hidden)closeModal();else{setTool('inspect');closeSheet()}}
  else if(/^[0-9]$/.test(e.key)){const i=(+e.key+9)%10;if(TOOLS[i])setTool(TOOLS[i])}
  else if(e.key==='x'||e.key==='X')setTool('remove');
  else if((e.key==='c'||e.key==='C')&&SELB){CLIP=captureLayout(SELB.map(id=>S.bs.get(id)));startPaste(CLIP)}
  else if((e.key==='v'||e.key==='V')&&CLIP)startPaste(CLIP);
});

function ensureBelt(x,y,d){
  const b=at(x,y),mine=G.mine;
  if(b){
    if(b.t==='junction')return true;
    if(b.t!=='belt')return false;
    if(mine&&!mine.has(b.id)&&(b.d&1)!==(d&1)){
      if(!canAfford(B.junction.cost)){showToast('Need '+missing(B.junction.cost)+' more for a Crossing');return false}
      removeB(b);place('junction',x,y,0);tapFx={x,y,t:.4,c:'#6fe0c0'};return true;
    }
    if(b.d!==d){b.d=d;dirty=true}
    if(mine)mine.add(b.id);return true;
  }
  const r=place('belt',x,y,d);
  if(r==='cost')showToast('Out of iron ingots for conveyors');
  if(typeof r==='object'){if(mine)mine.add(r.id);sfx('lay');return true}
  return false;
}
function paintTo(sx,sy){
  const [tx,ty]=tileAt(sx,sy);let [lx,ly]=G.lt,guard=0;
  while((lx!==tx||ly!==ty)&&guard++<200){
    const dx=tx-lx,dy=ty-ly,d=Math.abs(dx)>=Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
    const pb=at(lx,ly);if(pb&&pb.t==='belt'&&pb.d!==d&&G.mine&&G.mine.has(pb.id)){pb.d=d;dirty=true}
    lx+=DIRS[d][0];ly+=DIRS[d][1];ensureBelt(lx,ly,d);
    if(d!==rot)syncRot(d);
  }
  G.lt=[lx,ly];
}
function railTo(sx,sy){const [tx,ty]=tileAt(sx,sy);let [lx,ly]=G.lt,guard=0;while((lx!==tx||ly!==ty)&&guard++<200){const dx=tx-lx,dy=ty-ly;if(Math.abs(dx)>=Math.abs(dy))lx+=Math.sign(dx);else ly+=Math.sign(dy);const L=G.rt[G.rt.length-2];if(L&&L[0]===lx&&L[1]===ly)G.rt.pop();else G.rt.push([lx,ly])}G.lt=[lx,ly]}
function eraseTile(x,y){if(removeRail(x,y)){sfx('remove');tapFx={x,y,t:.4,c:'#ff7378'};return}const b=at(x,y);if(b&&b.t!=='core'){removeB(b);sfx('remove');tapFx={x,y,t:.4,c:'#ff7378'}}}
function eraseTo(sx,sy){
  const [tx,ty]=tileAt(sx,sy);let [lx,ly]=G.lt,guard=0;
  while((lx!==tx||ly!==ty)&&guard++<200){const dx=tx-lx,dy=ty-ly;if(Math.abs(dx)>=Math.abs(dy))lx+=Math.sign(dx);else ly+=Math.sign(dy);eraseTile(lx,ly)}
  G.lt=[lx,ly];
}
// ================= research =================
// Spare power fills a Charge bank (MJ). Research draws Charge and items from storage together; it finishes when both are paid.
// Ongoing research ("rep:<id>") can be done again and again; each level costs more and it keeps going on its own.
let RES_OPEN=false,resN=0;
function chargeCap(){const c=RSC.cc;if(c!==undefined)return c;return RSC.cc=chargeCap0()}
// every Capacitor Bank shows the charge level, so the total capacity is cached with the other totals (see relStat)
function chargeCap0(){let n=0;if(countOf('capacitor'))for(const b of S.bs.values())if(b.t==='capacitor'&&!b.bp)n++;return chargeCapN(n)}
function chargeCapN(n){return Math.round((200+n*B.capacitor.cap)*rp('cap'))}
// Overcharge pushes machines harder: +10% power draw per level (not Deep Drills, Incinerators or the Spaceport)
function ocPw(){return (1+.1*repLv('overcharge'))*runePw()}
function repLv(k){return (S.res&&S.res.lv&&S.res.lv[k])||0}
function isRep(id){return id.startsWith('rep:')}
function techName(id){if(isRep(id)){const k=id.slice(4);return `${REPEAT[k].n} ${repLv(k)+1}`}return TECH[id].n}
function techCost(id){
  const md=1-Math.min(.5,relStat('mj')/100);
  if(!isRep(id))return{mj:Math.round(TECH[id].mj*md),items:TECH[id].items};
  const k=id.slice(4),R=REPEAT[k],n=repLv(k),SL=n>=20&&R.sets20?R.sets20:n>=15&&R.sets15?R.sets15:R.sets,set=SL[n%SL.length],m=Math.pow(R.igrow,n),items={};
  for(const i in set)items[i]=Math.max(1,Math.round(set[i]*m));
  return{mj:Math.round(R.mj*Math.pow(R.grow,n)*md),items};
}
function techOpen(N){return S.ms>=MS.length&&S.gt>=N.t-1}
function techReady(id){if(isRep(id))return S.ms>=MS.length&&!!REPEAT[id.slice(4)];const N=TECH[id];return !S.res.done[id]&&(!N.late||late())&&techOpen(N)&&(N.req||[]).every(r=>S.res.done[r])}
function techProg(id){return S.res.p[id]||(S.res.p[id]={c:0,it:{}})}
function techFrac(id){const C=techCost(id),p=S.res.p[id]||{c:0,it:{}};let f=Math.min(1,p.c/C.mj),n=1;for(const k in C.items){f+=Math.min(1,(p.it[k]||0)/C.items[k]);n++}return f/n}
function researchTick(){
  const id=S.res.cur;if(!id)return;if(!(isRep(id)?REPEAT[id.slice(4)]:TECH[id])||!techReady(id)){S.res.cur=null;return}
  const C=techCost(id),p=techProg(id);
  if(p.c<C.mj){const pay=Math.min(C.mj-p.c,S.charge||0);S.charge-=pay;p.c+=pay}
  const f=Math.min(1,p.c/C.mj);let done=p.c>=C.mj-1e-6;
  for(const k in C.items){const need=C.items[k],want=Math.min(need,Math.ceil(need*f))-(p.it[k]||0);if(want>0){const take=Math.min(want,Math.floor(S.inv[k]||0));if(take>0){S.inv[k]-=take;p.it[k]=(p.it[k]||0)+take}}if((p.it[k]||0)<need)done=false}
  if(done)completeTech(id);
}
function grantTech(id){const N=TECH[id];S.res.done[id]=1;(N.unl||[]).forEach(t=>{if(!S.unl.includes(t)){S.unl.push(t);S.newT.push(t)}});(N.rec||[]).forEach(k=>{if(!S.rec.includes(k))S.rec.push(k)})}
function completeTech(id){
  {const C=techCost(id);dAdd(costVal(C.items)+C.mj/10,'u')}
  if(isRep(id)){const k=id.slice(4);delete S.res.p[id];S.res.lv[k]=repLv(k)+1;sfx('build');showToast(`${REPEAT[k].n} reached level ${S.res.lv[k]}. Level ${S.res.lv[k]+1} has started.`);if(RES_OPEN&&!elModal.hidden)showResearch();return}
  const N=TECH[id];grantTech(id);S.res.cur=null;delete S.res.p[id];burst(CX,CY,'#7ff0d0',40);sfx('fanfare');showBanner('Research complete · '+N.n,N.d+' Pick the next one from the top bar.');buildDock();save();if(RES_OPEN&&!elModal.hidden)showResearch();
}
// Compact research requirements for the top bar: Charge first, then each item, with short numbers
function techHudChips(id){
  const C=techCost(id),p=S.res.p[id]||{c:0,it:{}};
  return `<span class="req${p.c>=C.mj?' done':''}">${BOLT}${fmtN(p.c)}/${fmtN(C.mj)}<i style="width:${Math.min(100,p.c/C.mj*100)}%"></i></span>`+
    Object.keys(C.items).map(k=>{const h=p.it[k]||0,n=C.items[k],have=S.inv[k]||0;return `<span class="req${h>=n?' done':h+have<n?' short':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(h)}/${fmtN(n)}<i style="width:${Math.min(100,h/n*100)}%"></i></span>`}).join('');
}
function techCostChips(id){
  const C=techCost(id),p=S.res.p[id]||{c:0,it:{}};
  return `<span class="req${p.c>=C.mj?' done':''}">${BOLT}${fmtN(Math.floor(p.c))}/${fmtN(C.mj)} MJ<i style="width:${Math.min(100,p.c/C.mj*100)}%"></i></span>`+
    Object.keys(C.items).map(k=>{const h=p.it[k]||0,n=C.items[k];return `<span class="req${h>=n?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(h)}/${fmtN(n)}<i style="width:${h/n*100}%"></i></span>`}).join('');
}
function techCard(id,title,desc,status,cls,canGo){
  const cur=S.res.cur===id,started=!!S.res.p[id];
  return `<div class="ms ${cls}"><div class="ms-top"><h4>${title}</h4><span class="st">${status}</span></div><div class="ms-unl">${desc}</div>`+
    (cls==='done'?'':`<div class="ms-req" id="tq-${id.replace(':','_')}">${techCostChips(id)}</div>`)+
    (canGo?`<button class="btn${cur?'':' primary'}" data-tech="${id}">${cur?'Pause':started?'Resume':'Research'}</button>`:'')+`</div>`;
}
function showResearch(){
  const tiers=[...new Set(Object.values(TECH).filter(N=>!N.late||late()).map(N=>N.t))].sort((a,b)=>a-b),open=S.ms>=MS.length;
  let h=`<div class="card-head"><h3>Research</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>
  ${chal()?`<div class="ms cur"><div class="ms-top"><h4>Challenge · ${chal().n}</h4><span class="st">${S.chWon?'Won':S.chFail?'Out of time':chProgress()}</span></div><div class="actions" style="align-items:center"><div class="ms-unl" style="flex:1">${chGoalText(chal())}</div><button class="btn" style="flex:none;padding:0 14px" data-chgoal>Goal</button></div></div>`:''}
  <div class="ms cur"><div class="ms-top"><h4>Charge</h4><span class="st" id="rsRate"></span></div><div class="meter"><b id="rsBar"></b></div><div class="ms-unl" id="rsCharge"></div></div>
  <p>Research spends stored Charge and items from storage. Spare power refills Charge, so a bigger grid researches faster. Progress is kept if you switch.</p><div class="ms-list">`;
  if(!open)h+='<p><strong>Research opens with the Grid Charter milestone.</strong></p>';
  h+=orbSection();
  h+=`<div class="sec-label">Ongoing · repeats on its own, every level stronger</div>`;
  for(const k in REPEAT){const R=REPEAT[k],id='rep:'+k,lv=repLv(k);h+=techCard(id,`${R.n} · level ${lv}`,R.d,S.res.cur===id?`Researching level ${lv+1}`:`Next: level ${lv+1}`,S.res.cur===id?'cur':open?'':'future',open)}
  for(const t of tiers){
    const gate=t>1?rung(t-2):null,topen=open&&S.gt>=t-1;
    h+=`<div class="sec-label">Tier ${t}${topen||!gate?'':` · opens at ${gate.n}, ${fmtW(gate.kw)} sustained`}</div>`;
    for(const id in TECH){const N=TECH[id];if(N.t!==t||(N.late&&!late()))continue;
      const done=S.res.done[id],cur=S.res.cur===id,ready=techReady(id),miss=(N.req||[]).filter(r=>!S.res.done[r]).map(r=>TECH[r].n);
      h+=techCard(id,N.n,N.d+(miss.length&&!done?` <b>Needs ${miss.join(', ')}.</b>`:''),done?'Done':cur?'Researching':ready?(S.res.p[id]?'Paused':'Available'):'Locked',done?'done':cur?'cur':ready?'':'future',ready&&!done);
    }
  }
  openModal(h+'</div>');RES_OPEN=true;updateResearch();
}
// Orbital research lives in the same panel once Rocketry is done
function orbChips(id){const C=orbCost(id),p=S.orb.p[id]||{};return Object.keys(C).map(k=>{const h=Math.floor(p[k]||0),n=C[k];return `<span class="req${h>=n?' done':''}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(h)}/${fmtN(n)}<i style="width:${Math.min(100,h/n*100)}%"></i></span>`}).join('')}
function orbSection(){
  if(!late()||!S.res.done.rocketry)return '';const O=S.orb,K=O.kits||{};
  let h=`<div class="sec-label">Orbital research · ${O.mods||0} lab module${O.mods===1?'':'s'}</div>
  <div class="ms cur"><div class="ms-top"><h4>Kits in orbit</h4><span class="st">${O.mods?fmtRate(labRate())+' kits/s':'No labs yet'}</span></div><div class="ms-req">${KITS.map(k=>`<span class="req"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(Math.floor(K[k]||0))}</span>`).join('')}</div><div class="ms-unl">${O.mods?'Labs study the chosen project using kits already in orbit. Send more with a Spaceport Kit run.':'Launch a Lab module from a Spaceport first, then send kits up with Kit runs.'}</div></div>`;
  const card=(id,title,desc,st,cls,go)=>`<div class="ms ${cls}"><div class="ms-top"><h4>${title}</h4><span class="st">${st}</span></div><div class="ms-unl">${desc}</div>${cls==='done'?'':`<div class="ms-req" id="oq-${id.replace(':','_')}">${orbChips(id)}</div>`}${go?`<button class="btn${O.cur===id?'':' primary'}" data-orb="${id}">${O.cur===id?'Pause':O.p[id]?'Resume':'Study'}</button>`:''}</div>`;
  h+=`<div class="sec-label">Orbital · repeats</div>`;
  for(const k in ORB_REP){const id='rep:'+k,R=ORB_REP[k],mx=R.max&&orbLv(k)>=R.max;h+=card(id,`${R.n} · level ${orbLv(k)}`,R.d,mx?'Maxed':O.cur===id?`Studying level ${orbLv(k)+1}`:`Next: level ${orbLv(k)+1}`,mx?'done':O.cur===id?'cur':'',!mx)}
  // projects: what you can study now first, then locked, then done
  const ids=Object.keys(ORB),rank=id=>orbDone(id)?2:orbReady(id)?0:1;
  h+=`<div class="sec-label">Orbital · projects</div>`;
  for(const id of ids.sort((a,b)=>rank(a)-rank(b))){const N=ORB[id],dn=orbDone(id),rd=orbReady(id),miss=(N.req||[]).filter(r=>!orbDone(r)).map(r=>ORB[r].n);h+=card(id,N.n,N.d+(miss.length&&!dn?` <b>Needs ${miss.join(', ')}.</b>`:''),dn?'Done':O.cur===id?'Studying':!rd?'Locked':O.p[id]?'Paused':'Available',dn?'done':O.cur===id?'cur':rd?'':'future',rd)}
  return h;
}
function updateResearch(){
  const a=$('#rsCharge');if(!a)return;const cap=chargeCap(),rate=Math.max(0,PW.gen-PW.demand)/1000;
  a.textContent=`${fmtN(Math.floor(S.charge||0))} of ${fmtN(cap)} MJ stored`;
  $('#rsRate').textContent=S.ms>=MS.length?`+${rate.toFixed(2)} MJ/s spare`:'';$('#rsBar').style.width=Math.min(100,(S.charge||0)/cap*100)+'%';
  if(S.res.cur){const q=$('#tq-'+S.res.cur.replace(':','_'));if(q)q.innerHTML=techCostChips(S.res.cur)}
  if(S.orb&&S.orb.cur){const q=$('#oq-'+S.orb.cur.replace(':','_'));if(q)q.innerHTML=orbChips(S.orb.cur)}
}

// ================= offline progress =================
// While you're away the factory earns a share of what it was delivering to the Core, without using ore or fuel.
let AWAY=null,LAUNCHED=0,LAUNCHED_L=0,LAUNCHED_K={};
// Night shift tops out at 100%; offline-output Relics and runes add on top of that, so they can push it past 100%
function offEff(){return Math.max(.05,Math.min(1,.2+.1*((S.up&&S.up.night)||0))+relStat('off')/100)}
function offCapH(){return 8+4*((S.up&&S.up.haul)||0)+relStat('haul')+(nupLv('lantern')?4:0)+(S.asc&&S.asc.fore?4:0)}
function trackRates(d){
  // rolling ~3 minute average of deliveries to the Core and of spare power, per game-second
  const a=1/180;S.dr=S.dr||{};
  for(const k of new Set([...Object.keys(S.dr),...Object.keys(d)])){const v=(S.dr[k]||0)*(1-a)+(d[k]||0)*a;if(v<1e-4)delete S.dr[k];else S.dr[k]=v}
  S.lr=(S.lr||0)*(1-a)+LAUNCHED*a;LAUNCHED=0;if(S.lr<1e-5)S.lr=0;
  S.llr=(S.llr||0)*(1-a)+LAUNCHED_L*a;LAUNCHED_L=0;if(S.llr<1e-5)S.llr=0;
  S.klr=S.klr||{};for(const k of KITS){const v=(S.klr[k]||0)*(1-a)+(LAUNCHED_K[k]||0)*a;if(v<1e-5)delete S.klr[k];else S.klr[k]=v}LAUNCHED_K={};
  S.dch=(S.dch||0)*(1-a)+(S.ms>=MS.length?Math.max(0,PW.gen-PW.demand)/1000:0)*a;
}
function fmtAway(s){s=Math.round(s);const h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?`${h}h ${m}m`:`${m} min`}
function grantOffline(sec){
  if(!S||sec<60||!isCamp())return;
  const t=Math.min(sec,offCapH()*3600)*paceMul(),e=offEff(),got={};let any=false;
  for(const k in (S.dr||{})){const n=Math.floor(S.dr[k]*t*e);if(n>0){addInv(k,n);got[k]=n;any=true}}
  let ch=0;if(S.ms>=MS.length&&S.dch>0){ch=Math.max(0,Math.min(chargeCap()-(S.charge||0),S.dch*t*e));S.charge=(S.charge||0)+ch;if(ch>=1)any=true}
  // Launch Rings keep flinging petals at the same share of their recent rate
  let pl=0,cg=0;if(S.lr>0){pl=Math.floor(S.lr*t*e);if(pl>0){const c0=constN(S.petals);S.petals+=pl;cg=constN(S.petals)-c0;any=true;
    const m=MS[S.ms];if(m&&m.launch){S.prog.petal=Math.min(PET_GOAL,(S.prog.petal||0)+pl);checkMs()}}}
  let ll=0;if(S.llr>0){ll=Math.floor(S.llr*t*e);if(ll>0){S.lat=(S.lat||0)+ll;any=true}}
  // seeds keep regrowing ore while you're away
  if(SEEDS.length){seedAcc=0;seedTick(t)}
  // barges already out finish their trips; what they bring home waits in the dock and unloads once you're back
  let bh=0;if(countOf('dock')){const sp=bargeSpd(true);for(const b of S.bs.values()){if(b.t!=='dock'||b.bp||!b.bar)continue;
    for(const g of b.bar){if(!(g.t>0))continue;g.t-=t*(g.v===2?sp:1);if(g.t<=0){g.t=0;bargeHome(b,g);bh++}}}if(bh)any=true}
  // Matrioshka: orbital labs and kit launches keep going at 10% of their usual rate
  let orbP=0;if(megaLv('matrioshka')>0&&S.orb&&S.orb.mods){const ot=t*.1,O=S.orb;O.kits=O.kits||{};for(const k in (S.klr||{}))O.kits[k]=(O.kits[k]||0)+Math.floor(S.klr[k]*ot);
    const before=JSON.stringify(O.p)+JSON.stringify(O.done)+JSON.stringify(O.lv);let rem=ot,n=0;while(rem>0&&n<400){const d=Math.min(30,rem);orbTick(d);rem-=d;n++}if(JSON.stringify(O.p)+JSON.stringify(O.done)+JSON.stringify(O.lv)!==before){orbP=Math.round(ot/60);any=true}}
  if(!any)return;
  const keys=ITEM_ORDER.filter(k=>got[k]);
  openModal(`<span class="eyebrow">Welcome back</span><h1>Your factory kept going</h1>
  <p>You were away <strong>${fmtAway(sec)}</strong>. It ran at <strong>${Math.round(e*100)}%</strong> while you were gone, without using up ore or fuel.${sec>offCapH()*3600?` Offline time counts up to ${offCapH()} hours; Long haul raises that.`:''}</p>
  <div class="ms-req">${keys.map(k=>`<span class="req done"><img src="${ICON[k]}" alt="${ITEMS[k].n}">+${fmtN(got[k])}</span>`).join('')}${ch>=1?`<span class="req done">${BOLT}+${fmtN(Math.floor(ch))} MJ</span>`:''}</div>
  ${bh?`<p>${bh===1?'A barge':bh+' barges'} came home while you were away. The hold${bh===1?'':'s'} unload from your docks now.</p>`:''}
  ${orbP>0?`<p>The Matrioshka Core kept your orbital labs working: about <strong>${fmtN(orbP)} minute${orbP===1?'':'s'}</strong> of research.</p>`:''}
  ${ll>0?`<p><strong>${fmtN(ll)}</strong> Lattice core${ll===1?' was':'s were'} launched into orbit (${fmtN(S.lat)} now).</p>`:''}
  ${pl>0?`<p><strong>${fmtN(pl)}</strong> sail petal${pl===1?' was':'s were'} launched into orbit (${fmtN(S.petals)} now).${cg>0?` <strong>${cg===1?'A Constellation':cg+' Constellations'}</strong> completed: +${cg} Commander point${cg===1?'':'s'} in Menu → Powers.`:''}</p>`:''}
  <button class="btn primary" data-close>Collect</button>`);
  hudTick(true);save();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){AWAY=Date.now()}else if(AWAY){const s=(Date.now()-AWAY)/1000;AWAY=null;grantOffline(s)}});

// ================= production stats, save codes, minimap =================
// Counts are kept per game-second for the last minute; power is sampled every 5 seconds for the last 10 minutes.
const STAT={acc:0,pacc:0,cur:{p:{},c:{},d:{}},hist:[],pw:[]};
// A new moon (or a loaded slot) starts its tallies from zero. Without this, the last second of the old moon's
// deliveries and launches leaked into the new moon's offline rates: go offline right after Ascending and you were
// paid hours of your old factory's output.
function statReset(){STAT.acc=0;STAT.pacc=0;STAT.cur={p:{},c:{},d:{}};STAT.hist=[];STAT.pw=[];LAUNCHED=0;LAUNCHED_L=0;LAUNCHED_K={}}
let STATS_OPEN=false,bneck=true;try{bneck=localStorage.getItem('halo-foundry-bneck')!=='0'}catch(_){}
function stat(k,t,n){STAT.cur[k][t]=(STAT.cur[k][t]||0)+(n||1);if(k==='p'&&S)S.seen[t]=1}
function statTick(dt){
  STAT.acc+=dt;STAT.pacc+=dt;
  if(STAT.acc>=1){STAT.acc-=1;trackRates(STAT.cur.d);STAT.hist.push(STAT.cur);if(STAT.hist.length>60)STAT.hist.shift();STAT.cur={p:{},c:{},d:{}};
    for(const b of S.bs.values())if(b.t==='belt'){b.rate=(b.rate||0)*.6+(b.fc||0)*.4;b.fc=0}}
  if(STAT.pacc>=5){STAT.pacc-=5;STAT.pw.push([PW.gen,PW.demand,PW.cap]);if(STAT.pw.length>120)STAT.pw.shift()}
}
function rates(){const n=Math.max(1,STAT.hist.length),m=60/n,a={};for(const h of STAT.hist)for(const k of ['p','c','d'])for(const t in h[k]){(a[t]=a[t]||{p:0,c:0,d:0})[k]+=h[k][t]}for(const t in a)for(const k of ['p','c','d'])a[t][k]*=m;return a}
function fmtDur(s){if(!isFinite(s))return 'forever';s=Math.round(s);if(s>=3600)return `${Math.floor(s/3600)}h ${Math.round(s%3600/60)}m`;if(s>=60)return `${Math.floor(s/60)}m ${s%60}s`;return s+'s'}
function showStats(){
  openModal(`<div class="card-head"><h3>Production</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>
  <div class="sec-label">Power · last 10 minutes</div><canvas id="pwChart" width="800" height="300" style="width:100%;height:auto;display:block"></canvas>
  <div class="legend"><span><i style="background:#f3c25a"></i>Generated</span><span><i style="background:#ff8fb6"></i>Used</span><span><i style="background:#6fe0c0"></i>Available</span></div>
  <div class="sec-label" id="stLabel">Items per minute</div><div class="stbl" id="stBody"></div>`);
  STATS_OPEN=true;updateStats();
}
function updateStats(){
  const a=rates(),keys=ITEM_ORDER.filter(k=>a[k]&&(a[k].p||a[k].c||a[k].d)),f=v=>v?(v>=100?fmtN(Math.round(v)):v.toFixed(1)):'·';
  $('#stLabel').textContent=`Items per minute · last ${STAT.hist.length} s of game time`;
  $('#stBody').innerHTML=`<div class="sr sh"><span>Item</span><span>Made</span><span>Used</span><span>To Core</span></div>`+(keys.length?keys.map(k=>`<div class="sr"><span><img src="${ICON[k]}" alt="">${ITEMS[k].n}</span><span>${f(a[k].p)}</span><span>${f(a[k].c)}</span><span>${f(a[k].d)}</span></div>`).join(''):'<p>Nothing has been made in the last minute.</p>');
  const c=$('#pwChart');if(!c)return;const g=c.getContext('2d'),Wc=c.width,Hc=c.height,P={l:84,r:12,t:14,b:34},pw=STAT.pw;
  g.clearRect(0,0,Wc,Hc);g.font='22px '+fontF();g.fillStyle='#b5b0d4';
  if(pw.length<2){g.fillText('Collecting data… check back in a few seconds.',P.l,Hc/2);return}
  const mx=Math.max(1,...pw.map(q=>Math.max(q[0],q[1],q[2])))*1.12,X=i=>P.l+(Wc-P.l-P.r)*i/119,Y=v=>Hc-P.b-(Hc-P.t-P.b)*v/mx,off=120-pw.length;
  g.strokeStyle='rgba(185,175,245,.18)';g.lineWidth=1;for(let i=0;i<=4;i++){const y=Y(mx*i/4);g.beginPath();g.moveTo(P.l,y);g.lineTo(Wc-P.r,y);g.stroke();g.textAlign='right';g.fillText(fmtW(mx*i/4),P.l-10,y+7)}
  g.textAlign='left';g.fillText('10 min ago',P.l,Hc-6);g.textAlign='right';g.fillText('now',Wc-P.r,Hc-6);g.textAlign='left';
  const line=(k,col,w,dash)=>{g.beginPath();pw.forEach((q,i)=>i?g.lineTo(X(i+off),Y(q[k])):g.moveTo(X(i+off),Y(q[k])));g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.stroke();g.setLineDash([])};
  g.beginPath();pw.forEach((q,i)=>i?g.lineTo(X(i+off),Y(q[0])):g.moveTo(X(i+off),Y(q[0])));g.lineTo(X(pw.length-1+off),Y(0));g.lineTo(X(off),Y(0));g.closePath();g.fillStyle='rgba(243,194,90,.14)';g.fill();
  line(2,'#6fe0c0',3,[10,8]);line(1,'#ff8fb6',3);line(0,'#f3c25a',4);
  const last=pw[pw.length-1];g.fillStyle='#f3c25a';g.beginPath();g.arc(X(pw.length-1+off),Y(last[0]),7,0,7);g.fill();
}
function badOf(b){
  if(b.bp)return null;
  switch(b.t){
    case 'drill':case 'deepdrill':return b.rm?null:b.dep||b.out>=drillCap(b)?'block':null;
    case 'smelter':case 'foundry':return b.run?null:b.outN>=(b.t==='foundry'?16:4)?'block':!b.inN?'starve':null;
    case 'fab':case 'fab2':case 'assembler':{if(!b.rec||b.run)return null;const r=RECIPES[b.rec];return b.outN+r.out>Math.max(4,r.out*2)?'block':'starve'}
    case 'refinery':return b.outN>=2?'block':null;
    case 'separator':return !b.run&&b.nx&&sepTot(b)>0?'block':null;
    case 'combustor':case 'turbine':case 'reactor':case 'fusion':return !b.fuel&&b.energy<=0?'starve':null;
  }
  return null;
}
async function encodeSave(raw){
  const json=raw||JSON.stringify(serialize());
  const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
  if(window.CompressionStream){try{const st=new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));return 'HF2:'+b64(new Uint8Array(await new Response(st).arrayBuffer()))}catch(_){}}
  return 'HF1:'+b64(new TextEncoder().encode(json));
}
async function decodeSave(code){
  code=code.trim();const raw=atob(code.slice(4)),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
  if(code.startsWith('HF2:')){const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));return JSON.parse(await new Response(st).text())}
  if(code.startsWith('HF1:'))return JSON.parse(new TextDecoder().decode(u));
  throw new Error('bad');
}
// ---------- Saves: account, cloud code, files, automatic backups and codes (logic in backup.js) ----------
// The game's home is halofoundry.io, where accounts live (the API is the Worker at api.halofoundry.io). The old
// GitHub Pages address still runs the game and offers to move everything over.
const ON_IO=/(^|\.)halofoundry\.io$/.test(location.hostname),ON_LOCAL=/^(localhost|127\.)/.test(location.hostname),ON_OLD=/github\.io$/.test(location.hostname);
const API=ON_IO?'https://api.halofoundry.io':(ON_LOCAL&&(()=>{try{return localStorage.getItem('halo-foundry-api')}catch(_){return null}})())||LB_URL;
const ACCT_ON=ON_IO||ON_LOCAL;
const CLOUD_URL=API;
const CLOUD={busy:false,msg:'',up:0,pend:null,cfg:null,amsg:''};
function whenStr(at){return new Date(at).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function agoStr(at){const s=(Date.now()-at)/1000;return s<50?'just now':s<3600?`${Math.max(1,Math.round(s/60))} min ago`:s<86400?`${Math.round(s/3600)} h ago`:'on '+whenStr(at)}
function cloudErr(r){return r.error==='offline'?'Couldn’t reach the server. Check your connection and try again.':r.error==='old-server'?'That isn’t switched on on the server yet.':r.error==='No save under that code'?'There’s no cloud save under that code. Check it and try again.':r.error}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Write a full backup in and reload (a backup of what's here now is made first)
async function restoreFull(d,why){save();await backupNow(why||'Before loading a backup');RESTORING=true;writeAll(d.keys);location.reload()}
// Where automatic saving goes: the account if signed in, else the cloud code if one is on
function syncTarget(){const a=ACCT_ON&&acctState();
  if(a)return {kind:'acct',st:a,set:setAcctState,put:(code,o)=>acct.putSave(API,code,o),get:()=>acct.getSave(API),meta:async()=>{const r=await acct.me(API);return r.error?r:(r.save||{at:0,dev:''})}};
  const c=cloudState();if(c&&CLOUD_URL)return {kind:'code',st:c,set:setCloudState,put:(code,o)=>cloudPut(CLOUD_URL,c.k,code,o),get:()=>cloudGet(CLOUD_URL,c.k),meta:()=>cloudMeta(CLOUD_URL,c.k)};
  return null}
function acctBox(){
  if(!ACCT_ON)return `<p>Accounts live at Halo Foundry’s new home, <strong>halofoundry.io</strong>. Move your game there with one tap, then sign in to keep it safe on every device.</p><button class="btn primary" data-moveio>Move my game to halofoundry.io</button><p id="moveMsg" class="sub"></p>`;
  const a=acctState(),cfg=CLOUD.cfg;
  if(!cfg)return '<p class="sub">Checking…</p>';
  if(cfg.error)return `<p class="sub">${cfg.error==='offline'?'Couldn’t reach the server. Check your connection.':'Accounts aren’t switched on yet.'}</p>`;
  if(a)return `<p>Signed in as <strong>${esc(a.email)}</strong>. Your game saves to your account by itself every few minutes and whenever you leave. Sign in on any other device to pick it up there.</p>
    <p id="acMsg" class="sub">${CLOUD.amsg||(a.at?'':'Not saved to your account yet.')}</p>
    <div class="actions"><button class="btn primary" data-acsync>Save now</button><button class="btn" data-acout>Sign out</button></div>
    <details class="acmore"><summary>Account settings</summary>
      ${cfg.google&&!a.google?'<p>Add Google, so you can sign in with it too:</p><div id="gsiLink"></div>':''}
      <p>${a.hasPassword?'Change your password':'Set a password, so you can also sign in with your email'}:</p>
      ${a.hasPassword?'<input id="acOld" class="field" type="password" placeholder="Current password" autocomplete="current-password">':''}
      <input id="acNew" class="field" type="password" placeholder="New password (8 or more characters)" autocomplete="new-password"><button class="btn" data-acpw>${a.hasPassword?'Change password':'Set password'}</button>
      <p style="margin-top:14px">Delete your account and the game saved in it. The game on this device stays.</p><button class="btn danger" data-acdel>Delete my account</button>
    </details>`;
  const up=TAB.acct==='up';
  return `${cfg.google?'<div id="gsiBtn" class="gsi"></div><div class="or">or with your email</div>':''}
    ${tabs('acct',[['in','Sign in'],['up','Create account']])}
    <input id="acEmail" class="field" type="email" placeholder="Email" autocomplete="email" autocapitalize="off" spellcheck="false" value="${esc(CLOUD.em||'')}">
    <div class="pwrow"><input id="acPw" class="field" type="password" placeholder="${up?'Choose a password, 8+ characters':'Password'}" autocomplete="${up?'new-password':'current-password'}"><button class="show" data-pwshow>Show</button></div>
    <div class="actions"><button class="btn primary" data-${up?'acup':'acin'}>${up?'Create account':'Sign in'}</button></div>
    ${!up&&cfg.reset?'<button class="linkbtn" data-acforgot>Forgot your password?</button>':''}
    <p id="acMsg" class="sub">${CLOUD.amsg||''}</p>`}
// Where the game is saved, in one line (Menu, title screen and Saves)
function saveLine(){const a=ACCT_ON&&acctState(),c=!a&&cloudState();
  if(a)return `<button class="savestat ok" data-savecode><i class="dot"></i><span>Saved to your account <b>${esc(a.email)}</b>${a.at?' · '+agoStr(a.at):''}</span><span class="go">Saves</span></button>`;
  if(c)return `<button class="savestat ok" data-savecode><i class="dot"></i><span>Saving to the cloud with your code${c.at?' · '+agoStr(c.at):''}</span><span class="go">Saves</span></button>`;
  if(ON_OLD)return `<button class="savestat" data-savecode><i class="dot"></i><span>Halo Foundry now lives at <b>halofoundry.io</b>. Move your game there to keep it safe.</span><span class="go">Move</span></button>`;
  return `<button class="savestat" data-savecode><i class="dot"></i><span>Saved on this device only${ACCT_ON?'. Sign in to keep it safe everywhere.':'.'}</span><span class="go">${ACCT_ON?'Sign in':'Saves'}</span></button>`}
const FILE_IN='<input type="file" id="fileIn" accept=".hfsave,.txt,text/plain" hidden>';
function fileHook(){const fi=$('#fileIn');if(fi)fi.onchange=()=>{const f=fi.files&&fi.files[0],m=$('#fileMsg');if(!f)return;f.text().then(async t=>{t=t.trim();
    if(isFull(t)){const d=await unpack(t);if(deviceFresh()){restoreFull(d,'Before loading a file');return}CLOUD.pend={d,why:'Before loading a file'};m.innerHTML=`This file holds: ${describe(d.keys)}, saved ${whenStr(d.at)}.<br><button class="btn danger" data-pendok style="margin-top:8px">Replace this device’s game with it</button>`}
    else if(/^HF[12]:/.test(t)){const d=await decodeSave(t);if(!d||d.seed==null)throw 0;CLOUD.pend={one:d};m.innerHTML=`This file holds one save slot.<br><button class="btn danger" data-pendok style="margin-top:8px">Load it into this slot</button>`}
    else throw 0}).catch(()=>{m.textContent='That file isn’t a Halo Foundry save.'});fi.value=''}}
// Nothing here worth keeping yet: a brand-new game (a few minutes into the first goal) and no other progress
function deviceFresh(){const ks=gatherKeys(),sl=SLOT_KEYS.filter(k=>ks[k]);
  if(sl.some(k=>k!==CUR)||ks[DAILY_KEY]||ks[CH_KEY]||Object.keys(META.ch||{}).length||Object.keys(META.daily||{}).length)return false;
  return !sl.length||!!(S&&isCamp()&&S.ms===0&&!ascN()&&(S.time||0)<900)}
// After the first goal (and once more after the tutorial), offer to sign in while there's something worth keeping
async function signNudge(last){
  if(!ACCT_ON||acctState()||cloudState()||META.signNo||(META.signAsk||0)>=2||!isCamp())return;
  if(!CLOUD.cfg)CLOUD.cfg=await acct.config(API);if(!CLOUD.cfg||CLOUD.cfg.error)return;
  setTimeout(()=>whenIdle(()=>{if(acctState()||cloudState())return;META.signAsk=(META.signAsk||0)+1;saveMeta();CLOUD.ctx='nudge';TAB.acct='up';CLOUD.amsg='';
    openModal(`<span class="eyebrow">${last?'Tutorial complete':'First goal done'}</span><h1>Keep this moon safe</h1><p>Right now your game is saved on this device only. Sign in and it saves to your account as you play, so you can pick it up on any phone or computer, and nothing is lost if this one breaks.</p><div id="acctBox">${acctBox()}</div><div class="actions"><button class="btn" data-close>Not now</button>${last?'<button class="btn" data-signno>Don’t ask again</button>':''}</div><p class="sub" style="text-align:center">You can sign in any time from the save line at the top of the menu.</p>`);gsiMount()}),last?2500:3500)}
function showSaves(){
  const st=cloudState(),inAcct=ACCT_ON&&acctState();
  const cloud=!CLOUD_URL?'<p class="sub">Cloud saves aren’t available in this copy of the game.</p>':inAcct?'<p class="sub">You’re signed in, so your game saves to your account instead.</p>':st?`<p>Cloud save is on. Your game saves to the cloud by itself every few minutes while you play. This is your cloud code: enter it on another device to play there. Keep it private, since anyone with the code can load or overwrite your save.</p>
    <div class="cloudcode">${fmtKey(st.k)}</div><p id="cloudMsg" class="sub">${CLOUD.msg||(st.at?`Last saved to the cloud ${agoStr(st.at)}.`:'Not saved to the cloud yet.')}</p>
    <div class="actions"><button class="btn primary" data-cloudsync>Save now</button><button class="btn" data-cloudcopy>Copy code</button></div><div class="actions"><button class="btn" data-cloudoff>Turn off on this device</button></div>`
   :`<p>A private code instead of an account. Enter it on another device to pick up where you left off. While it’s on, your game saves to the cloud every few minutes.</p>
    <button class="btn" data-cloudon>Turn on cloud save</button>
    <p style="margin-top:14px">Have a cloud code from another device?</p><input id="cloudIn" class="code1" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn" data-cloudlink>Load my cloud save</button><p id="cloudMsg" class="sub">${CLOUD.msg||''}</p>`;
  CLOUD.ctx='saves';const more=CLOUD.more;CLOUD.more=false;
  openModal(`<div class="card-head"><h3>Saves</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>
  ${saveLine().replace('<button','<div').replace(/<\/button>$/,'</div>').replace(/<span class="go">.*?<\/span>/,'')}
  <div class="sec-label">${ACCT_ON?'Account':'Move to halofoundry.io'}</div>${ACCT_ON&&!acctState()?'<p>Sign in to keep your game safe and play it on any device. From then on it saves to your account by itself.</p>':''}<div id="acctBox">${acctBox()}</div>
  <details class="acmore"${more?' open':''}><summary>More ways to move your game</summary>
  <p class="guide">Every one of these holds everything: all your save slots, runes, challenge wins, daily bests, blueprints and settings.</p>
  <div class="sec-label">Cloud code</div>${cloud}
  <div class="sec-label">Files</div><p>Save a backup file to your phone or computer, and load it on any device.</p><div class="actions"><button class="btn" data-savefile>Save to a file</button><button class="btn" data-loadfile>Load a file</button></div>${FILE_IN}<p id="fileMsg" class="sub"></p>
  <div class="sec-label">Save code</div><p>Copy this code to carry your game somewhere else, or paste a code below to load it. Older one-slot codes still work.</p>
  <textarea id="codeOut" class="code" rows="3" readonly>Making your code…</textarea><button class="btn" data-copycode>Copy code</button>
  <textarea id="codeIn" class="code" rows="3" placeholder="Paste a save code here" style="margin-top:12px"></textarea>
  <button class="btn danger" data-loadcode>Load this code</button><p id="codeMsg" class="sub">Loading replaces the game on this device. A backup of it is made first.</p>
  </details>
  <details class="acmore"><summary>Automatic backups</summary><div id="bakList"><p class="sub">Looking…</p></div></details>`);
  save();packAll().then(c=>{const o=$('#codeOut');if(o)o.value=c});
  listBackups().then(list=>{const el=$('#bakList');if(!el)return;el.innerHTML=(list.length?list.map(b=>`<div class="bak"><div><b>${whenStr(b.at)}</b>${b.why!=='auto'?` · ${b.why}`:''}<br><span class="sub">${b.sum}</span></div><button class="btn" data-bakrestore="${b.id}">Restore</button></div>`).join(''):'<p class="sub">None yet.</p>')+'<p class="sub">One is made when you open the game, every hour you play, and before every Voyage and Supernova. The last 8 are kept on this device.</p>'});
  fileHook();
  if(ACCT_ON){if(!CLOUD.cfg)acct.config(API).then(c=>{CLOUD.cfg=c;acctRefresh()});else gsiMount()}
}
function acctRefresh(){const el=$('#acctBox');if(!el)return;el.innerHTML=acctBox();gsiMount()}
function savesMsg(id,t){const m=$('#'+id);if(m)m.textContent=t}
// ---------- Sign in with Google (Google Identity Services, loaded only when needed) ----------
let GSI=null;
function gsiLoad(){if(GSI)return GSI;GSI=new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.id)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res();s.onerror=()=>{GSI=null;rej()};document.head.appendChild(s)});return GSI}
function gsiMount(){const cfg=CLOUD.cfg,el=$('#gsiBtn')||$('#gsiLink');if(!cfg||!cfg.google||!el)return;
  gsiLoad().then(()=>{if(!el.isConnected)return;google.accounts.id.initialize({client_id:cfg.google,callback:r=>acctGoogle(r.credential),ux_mode:'popup',auto_select:false});
    google.accounts.id.renderButton(el,{theme:'filled_black',size:'large',shape:'pill',text:'continue_with',width:Math.min(320,el.clientWidth||300)})}).catch(()=>{el.innerHTML='<p class="sub">Couldn’t load Sign in with Google.</p>'})}
async function acctGoogle(cred){const a=acctState();CLOUD.amsg=a?'Adding Google…':'Signing in…';acctRefresh();
  const r=a?await acct.linkGoogle(API,cred):await acct.google(API,cred);
  if(r.error){CLOUD.amsg=cloudErr(r);acctRefresh();return}
  if(a){setAcctState({...a,google:true});CLOUD.amsg='Google added. You can sign in with it from now on.';acctRefresh();return}
  acctSignedIn(r.user)}
// Just signed in: if the account already holds a game, choose which one to keep
async function acctSignedIn(user){const st={email:user.email,google:!!user.google,hasPassword:!!user.hasPassword,dev:newDev(),at:0,h:''};setAcctState(st);CLOUD.amsg='';
  const me=await acct.me(API);
  if(me.save&&me.save.at){const r=await acct.getSave(API);if(r.error){CLOUD.amsg=cloudErr(r);showSaves();return}const d=await unpack(r.data);
    if(deviceFresh()){st.at=r.at;setAcctState(st);restoreFull(d,'Before loading your account');return}
    CLOUD.pend={d,why:'Before loading your account',acctAt:r.at};
    openModal(`<div class="card-head"><h3>Welcome back</h3></div><p>Your account already has a game: ${describe(d.keys)}, saved ${whenStr(r.at)}.</p><p>Load it on this device, or keep this device’s game and save it to your account instead?</p><div class="actions"><button class="btn primary" data-acpull>Load my account’s game</button><button class="btn" data-acpush>Keep this device’s game</button></div><p class="sub">Either way, a backup of this device’s game is made first.</p>`);return}
  const res=await cloudSync(true),ctx=CLOUD.ctx;CLOUD.ctx='';
  if(ctx==='first'){openModal(`<div class="card-head"><h3>Signed in</h3></div><p>There’s no game in your account yet, so the one on this device will save there as you play.</p><p>If you played at the old address, open it on that device and tap <strong>Move my game</strong>, then sign in there too.</p><button class="btn primary" data-first="play">Start playing</button>`);return}
  if(ctx==='saves')showSaves();else closeModal();
  showToast(res==='ok'?'Signed in. Your game now saves to your account as you play.':'Signed in')}
// Upload if anything changed since the last upload (force: overwrite a newer copy from another device)
async function cloudSync(force){
  const T=syncTarget();if(!T||CLOUD.busy||RESTORING||CRASHED)return;CLOUD.busy=true;const st=T.st;
  try{save();const keys=gatherKeys(),h=hash(JSON.stringify(keys));if(!force&&h===st.h){CLOUD.up=Date.now();return 'same'}
    const r=await T.put(await packAll(keys),{dev:st.dev,prev:st.at,force});
    if(r.error==='conflict'){cloudConflict(r);return 'conflict'}
    if(r.status===401&&T.kind==='acct'){setAcctState(null);CLOUD.amsg='You were signed out. Sign in again to keep saving to your account.';return 'error'}
    if(r.error){if(T.kind==='acct')CLOUD.amsg=cloudErr(r);else CLOUD.msg=cloudErr(r);return 'error'}
    const n=(T.kind==='acct'?acctState():cloudState())||st;n.at=r.at;n.h=h;T.set(n);CLOUD.msg='';CLOUD.amsg='';CLOUD.up=Date.now();return 'ok'}
  finally{CLOUD.busy=false}}
function cloudConflict(r){CLOUD.conflict=r;if(!elModal.hidden||CUT)return;const where=syncTarget()&&syncTarget().kind==='acct'?'account':'cloud save';
  openModal(`<div class="card-head"><h3>Two versions of your game</h3></div><p>Your ${where} was changed on another device (${whenStr(r.at)}) since this device last saw it. Which one do you want to keep?</p><div class="actions"><button class="btn primary" data-cloudpull>Load the one from your ${where}</button><button class="btn" data-cloudpush>Keep this device’s game</button></div><p class="sub">Either way, a backup of this device’s game is made first.</p>`)}
// Is the new home open yet? Both the site and the server's save route must answer (so nobody is sent to a dead address)
let IO_READY=null;
function ioReady(){if(IO_READY)return IO_READY;IO_READY=(async()=>{try{await fetch('https://halofoundry.io/manifest.webmanifest',{mode:'no-cors',cache:'no-store'});const r=await cloudMeta(LB_URL,'00000000000000000000');return r.error==='No save under that code'}catch(_){return false}})();IO_READY.then(ok=>{if(!ok)IO_READY=null});return IO_READY}
// Moving from the old address: upload everything under a one-time code and open the new site with it
async function moveToIo(){savesMsg('moveMsg','Checking the new home…');if(!await ioReady()){savesMsg('moveMsg','halofoundry.io isn’t open yet. Your game is safe here; try again soon.');return}savesMsg('moveMsg','Packing up your game…');save();const k=newKey(),code=await packAll();
  const r=await cloudPut(LB_URL,k,code,{dev:newDev()});
  if(r.error){savesMsg('moveMsg',r.error==='old-server'||r.error==='offline'?'Couldn’t send your game just now. You can still move it with Save to a file here, then Load a file at halofoundry.io.':cloudErr(r));return}
  try{localStorage.setItem('halo-foundry-moved','1')}catch(_){}location.href='https://halofoundry.io/#move='+k}
// On opening the game: arriving from the old site, a password-reset link, a newer save elsewhere, and the timers
async function savesBoot(){
  const hm=location.hash.match(/^#(move|reset)=([A-Za-z0-9_-]+)$/);if(hm)history.replaceState(null,'',location.pathname+location.search);
  if(hm&&hm[1]==='move'&&CLOUD_URL){const r=await cloudGet(CLOUD_URL,hm[2]);if(!r.error){const d=await unpack(r.data);
      if(deviceFresh()){restoreFull(d,'Before moving in');return}
      CLOUD.pend={d,why:'Before moving in'};openModal(`<div class="card-head"><h3>Your game has arrived</h3></div><p>Here’s the game you moved from the old address: ${describe(d.keys)}.</p><p>This device already has a game at halofoundry.io. Replace it with the one you moved?</p><div class="actions"><button class="btn danger" data-pendok>Replace it</button><button class="btn" data-close>Keep this one</button></div>`)}
    else showToast('Couldn’t bring your game over. Use Save to a file on the old site, then Load a file here.')}
  if(hm&&hm[1]==='reset'&&ACCT_ON){CLOUD.reset=hm[2];openModal(`<div class="card-head"><h3>Choose a new password</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div><input id="rsPw" class="field" type="password" placeholder="New password (8 or more characters)" autocomplete="new-password"><button class="btn primary" data-acreset>Save new password</button><p id="rsMsg" class="sub"></p>`)}
  if(ON_OLD&&!hm){let moved=false;try{moved=localStorage.getItem('halo-foundry-moved')==='1'||sessionStorage.getItem('halo-foundry-movenag')==='1';sessionStorage.setItem('halo-foundry-movenag','1')}catch(_){}
    if(!moved&&await ioReady())whenIdle(()=>openModal(`<span class="eyebrow">Halo Foundry has moved</span><h1>A new home: halofoundry.io</h1><p>The game now lives at <strong>halofoundry.io</strong>, with accounts so your game is safe on every device. Everything moves with one tap: all your save slots, runes, challenge wins, blueprints and settings.</p><div class="actions"><button class="btn primary" data-moveio>Move my game</button><button class="btn" data-close>Later</button></div><p id="moveMsg" class="sub">This address keeps working, and your game here stays put.</p>`))}
  try{const list=await listBackups();if(!list.length||Date.now()-list[0].at>30*60e3)await backupNow('auto')}catch(_){}
  setInterval(()=>{if(!document.hidden)backupNow('auto')},60*60e3);
  if(ACCT_ON&&acctState()){const r=await acct.me(API);if(r.status===401){setAcctState(null);showToast('You were signed out. Sign in from Saves to keep saving to your account.')}else if(!r.error){const a=acctState();setAcctState({...a,email:r.user.email,google:r.user.google,hasPassword:r.user.hasPassword});if(r.save&&r.save.at&&r.save.at!==a.at&&r.save.dev!==a.dev)cloudConflict(r.save)}}
  else{const st=cloudState();if(st&&CLOUD_URL){const r=await cloudMeta(CLOUD_URL,st.k);if(!r.error&&r.at&&r.at!==st.at&&r.dev!==st.dev)cloudConflict(r)}}
  setInterval(()=>{if(!syncTarget()||document.hidden)return;if(CLOUD.conflict){cloudConflict(CLOUD.conflict);return}if(Date.now()-CLOUD.up>3*60e3)cloudSync()},30e3);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&syncTarget()&&!CLOUD.conflict)cloudSync()});
}
async function cloudOn(){
  const st={k:newKey(),dev:newDev(),at:0,h:''};savesMsg('cloudMsg','Saving to the cloud…');save();
  const keys=gatherKeys(),code=await packAll(keys),r=await cloudPut(CLOUD_URL,st.k,code,{dev:st.dev});
  if(r.error){savesMsg('cloudMsg',cloudErr(r));return}
  st.at=r.at;st.h=hash(JSON.stringify(keys));setCloudState(st);CLOUD.msg='';CLOUD.up=Date.now();sfx('fanfare');showSaves();showToast('Cloud save is on')}
// Two taps for anything that replaces the game here
function arm(b,label){if(Date.now()-(b._arm||0)>4000){b._arm=Date.now();b._lbl=b._lbl||b.textContent;b.textContent=label||'Tap again to confirm';return false}return true}
function savesClick(b){const ds=b.dataset,val=id=>(($('#'+id)||{}).value||'');
  // account
  if(b.hasAttribute('data-acin')||b.hasAttribute('data-acup')){const up=b.hasAttribute('data-acup'),e=val('acEmail').trim(),pw=val('acPw');if(!e||!pw){savesMsg('acMsg','Enter your email and a password.');return true}
    savesMsg('acMsg',up?'Creating your account…':'Signing in…');(up?acct.signup(API,e,pw):acct.login(API,e,pw)).then(r=>{if(r.error){CLOUD.amsg='';savesMsg('acMsg',cloudErr(r));return}acctSignedIn(r.user)});return true}
  if(b.hasAttribute('data-acforgot')){const e=val('acEmail').trim();if(!e){savesMsg('acMsg','Enter your email above first.');return true}acct.forgot(API,e).then(r=>savesMsg('acMsg',r.error?cloudErr(r):'If there’s an account with that email, a reset link is on its way. It works for an hour.'));return true}
  if(b.hasAttribute('data-acreset')){const pw=val('rsPw');savesMsg('rsMsg','Saving…');acct.reset(API,CLOUD.reset,pw).then(r=>{if(r.error){savesMsg('rsMsg',cloudErr(r));return}closeModal();acctSignedIn(r.user)});return true}
  if(b.hasAttribute('data-acsync')){savesMsg('acMsg','Saving…');cloudSync(false).then(r=>{if(r!=='conflict')acctRefresh()});return true}
  if(b.hasAttribute('data-acout')){if(!arm(b,'Tap again to sign out'))return true;cloudSync(false).finally(()=>acct.logout(API).finally(()=>{setAcctState(null);CLOUD.amsg='';showSaves();showToast('Signed out. Your game stays on this device.')}));return true}
  if(b.hasAttribute('data-acpw')){const a=acctState();acct.password(API,val('acOld'),val('acNew')).then(r=>{if(r.error){CLOUD.amsg=cloudErr(r);acctRefresh();return}setAcctState({...a,hasPassword:true});CLOUD.amsg=a.hasPassword?'Password changed. Other devices will need to sign in again.':'Password set. You can sign in with your email too.';acctRefresh()});return true}
  if(b.hasAttribute('data-acdel')){if(!arm(b,'Tap again: delete your account for good'))return true;acct.del(API).then(r=>{if(r.error){CLOUD.amsg=cloudErr(r);acctRefresh();return}setAcctState(null);CLOUD.amsg='';showSaves();showToast('Account deleted. Your game is still on this device.')});return true}
  if(b.hasAttribute('data-acpull')){const P=CLOUD.pend,a=acctState();if(!P||!a)return true;setAcctState({...a,at:P.acctAt,h:''});restoreFull(P.d,P.why);return true}
  if(b.hasAttribute('data-acpush')){closeModal();backupNow('Before overwriting your account').then(()=>cloudSync(true)).then(r=>showToast(r==='ok'?'This device’s game is saved to your account':CLOUD.amsg||'Couldn’t save to your account'));return true}
  if(b.hasAttribute('data-moveio')){moveToIo();return true}
  if(b.hasAttribute('data-pwshow')){const i=$('#acPw');if(i){const h=i.type==='password';i.type=h?'text':'password';b.textContent=h?'Hide':'Show'}return true}
  if(b.hasAttribute('data-signno')){META.signNo=1;saveMeta();closeModal();showToast('Got it. Sign in any time from the menu.');return true}
  if(ds.first){const f=ds.first;
    if(f==='play'){closeModal();coachFrameStart();sfx('tick')}
    else if(f==='back')showReturning();
    else if(f==='home')showWelcome();
    else if(f==='codes'){CLOUD.more=true;showSaves()}
    return true}
  // cloud code
  if(b.hasAttribute('data-cloudon')){cloudOn();return true}
  if(b.hasAttribute('data-cloudsync')){savesMsg('cloudMsg','Saving…');cloudSync(false).then(r=>{if(r!=='conflict'){CLOUD.msg=r==='error'?CLOUD.msg:'';showSaves()}});return true}
  if(b.hasAttribute('data-cloudcopy')){const st=cloudState();if(st)navigator.clipboard?.writeText(fmtKey(st.k)).then(()=>showToast('Cloud code copied'),()=>{});return true}
  if(b.hasAttribute('data-cloudoff')){if(!arm(b,'Tap again: this device stops saving to the cloud'))return true;setCloudState(null);CLOUD.msg='';showSaves();showToast('Cloud save is off on this device. Your cloud copy stays under its code.');return true}
  if(b.hasAttribute('data-cloudlink')){const k=normKey(($('#cloudIn')||{}).value);if(!k){savesMsg('cloudMsg','A cloud code is 20 letters and numbers, like ABCDE-12345-FGHJK-67890.');return true}
    savesMsg('cloudMsg','Looking for your save…');cloudGet(CLOUD_URL,k).then(async r=>{if(r.error){savesMsg('cloudMsg',cloudErr(r));return}const d=await unpack(r.data);CLOUD.pend={d,why:'Before loading your cloud save',link:{k,at:r.at}};
      const m=$('#cloudMsg');if(m)m.innerHTML=`Found it: ${describe(d.keys)}, saved ${whenStr(r.at)}.<br><button class="btn danger" data-pendok style="margin-top:8px">Replace this device’s game with it</button>`}).catch(()=>savesMsg('cloudMsg','That cloud save couldn’t be read.'));return true}
  if(b.hasAttribute('data-pendok')){const P=CLOUD.pend;if(!P)return true;if(!arm(b,'Tap again to replace this device’s game'))return true;
    if(P.one){backupNow('Before loading a file').then(()=>{P.one.fromCode=1;start(P.one);save();closeModal();showToast('Game loaded')});return true}
    if(P.link)setCloudState({k:P.link.k,dev:newDev(),at:P.link.at,h:''});restoreFull(P.d,P.why);return true}
  if(b.hasAttribute('data-cloudpull')){const T=syncTarget();if(!T)return true;b.textContent='Loading…';T.get().then(async r=>{if(r.error){showToast(cloudErr(r));return}const d=await unpack(r.data);const st=T.st;st.at=r.at;st.h='';T.set(st);CLOUD.conflict=null;restoreFull(d,'Before loading your saved game')});return true}
  if(b.hasAttribute('data-cloudpush')){CLOUD.conflict=null;closeModal();backupNow('Before overwriting your saved game').then(()=>cloudSync(true)).then(r=>showToast(r==='ok'?'Saved':CLOUD.msg||CLOUD.amsg||'Couldn’t save'));return true}
  if(b.hasAttribute('data-savefile')){save();packAll().then(code=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=`halo-foundry-${new Date().toISOString().slice(0,10)}.hfsave`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);savesMsg('fileMsg','Saved. Keep the file somewhere safe, and use Load a file on any device to bring the game back.')});return true}
  if(b.hasAttribute('data-loadfile')){const fi=$('#fileIn');if(fi)fi.click();return true}
  if(ds.bakrestore){if(!arm(b,'Tap again to restore'))return true;getBackup(+ds.bakrestore).then(x=>unpack(x.code)).then(d=>restoreFull(d,'Before restoring a backup')).catch(()=>showToast('That backup couldn’t be read'));return true}
  return false}
// Two views: your frontier up close, or the whole moon with the asteroids passing around it
function showMap(){
  const sp=isCamp()&&(isUnl('dock')||countOf('dock')||(S.ast&&S.ast.length));if(sp&&!TAB.map)TAB.map=countOf('dock')?'moon':'front';
  const moon=sp&&TAB.map==='moon',L=mapLim(),M=moon?56:0,lo=moon?-M:192-L,n=moon?W+2*M:2*L;
  openModal(`<div class="card-head"><h3>Map</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div>${sp?tabs('map',[['front','Frontier'],['moon','Whole moon']]):''}<canvas id="mm" width="${n}" height="${n}"></canvas><p>${moon?'Tap anywhere to jump there. Asteroids drift past all four edges of the moon (tap one out in space to see what’s left in it); build Barge Docks hanging off the edge nearest the ones you want, and their trips are shorter. The dashed box is your frontier, the teal box your view.':'Tap anywhere to jump there. The teal box is your current view.'}</p>`);
  const c=$('#mm'),g=c.getContext('2d'),img=g.createImageData(n,n),d=img.data,hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const OC={};ORE_KEYS.forEach((k,i)=>{if(k)OC[i]=hex(ORE_COL[k][0])});const ground=hex(BI().base),spent=hex(BI().spent),core=hex('#f3c25a'),dockC=hex('#7fd7ff'),cache={},sky=[8,7,18];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const wx=lo+x,wy=lo+y,k=(y*n+x)*4;let col;
    if(wx<0||wy<0||wx>=W||wy>=H)col=sky;
    else{const i=wy*W+wx,id=S.grid[i];
      if(id){const b=S.bs.get(id);col=b.t==='core'?core:b.t==='dock'?dockC:(cache[b.t]=cache[b.t]||hex(BP_COL[b.t]||'#8c82c8'))}else col=ORE[i]&&OC[ORE[i]]?OC[ORE[i]]:RES0[i]>0?spent:ground;
      if(moon&&!inLim(wx,wy)&&!id)col=[col[0]*.42|0,col[1]*.42|0,col[2]*.42|0]}
    d[k]=col[0];d[k+1]=col[1];d[k+2]=col[2];d[k+3]=255}
  g.putImageData(img,0,0);
  if(moon){g.save();g.setLineDash([6,5]);g.strokeStyle='rgba(127,240,208,.55)';g.lineWidth=1.5;g.strokeRect(192-L-lo,192-L-lo,2*L,2*L);g.restore();
    // docks over the edge, as bright squares so they're easy to spot
    for(const b of S.bs.values())if(b.t==='dock'){g.fillStyle='#7fd7ff';g.fillRect(b.x-lo-1,b.y-lo-1,b.w+2,b.w+2);
      for(const [i,q] of (b.bar||[]).entries())if(q.t>0&&q.T){const p=bargeAt(b,q,i);g.fillStyle='#e8ecff';g.fillRect(p.x-lo-1.5,p.y-lo-1.5,3,3)}}
    g.font='600 11px system-ui,sans-serif';g.textAlign='center';
    for(const a of astLiveList()){const [ax,ay]=astPos(a),x=ax-lo,y=ay-lo,c=AST_COL[a.kind]||AST_COL.metal,r=Math.max(3,astRad(a)*2.2);
      g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c[0];g.fill();g.lineWidth=1.5;g.strokeStyle=c[2];g.stroke();
      const dd=astDir(a),ty=dd===2?y-r-4:y+r+11;g.fillStyle='rgba(232,236,255,.85)';g.fillText(a.n,Math.max(20,Math.min(n-20,x)),Math.max(10,Math.min(n-3,ty)))}}
  const vw=VW/cam.z,vh=VH/cam.z;g.strokeStyle='#7ff0d0';g.lineWidth=Math.max(1,n/160);g.strokeRect(cam.x-vw/2-lo,cam.y-vh/2-lo,vw,vh);
  c.addEventListener('click',e=>{const r=c.getBoundingClientRect();cam.x=lo+(e.clientX-r.left)/r.width*n;cam.y=lo+(e.clientY-r.top)/r.height*n;clampCam();closeModal();sfx('tick')});
}

// ================= selection, copy/paste, blueprints, conveyor routing =================
let SELB=null,PASTE=null,ROUTE=null,CLIP=null;
let beltMode='line';try{beltMode=localStorage.getItem('halo-foundry-beltmode')||'line'}catch(_){}
const BELT_MODES={
  line:{n:'Line',d:'Drag to lay one straight line of conveyor.'},
  route:{n:'Route',d:'Tap where the line starts, then where it ends. It finds a way around buildings and adds Crossings.'},
  free:{n:'Free',d:'Drag and the conveyor follows your finger, turning with it.'}
};
function lineTiles(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],h=Math.abs(dx)>=Math.abs(dy),n=h?Math.abs(dx):Math.abs(dy),d=h?(dx>=0?1:3):(dy>=0?2:0),o=[];for(let i=0;i<=n;i++)o.push([a[0]+DIRS[d][0]*i,a[1]+DIRS[d][1]*i,d]);return o}
function layTiles(tiles){
  if(!tiles.length)return 0;
  G.mine=new Set();G.stroke=[];let n=0;
  const s0=at(tiles[0][0],tiles[0][1]);if(s0&&s0.t==='belt')G.mine.add(s0.id);
  for(const [x,y,d] of tiles){if(ensureBelt(x,y,d))n++;else{const q=at(x,y);if(!q||q.t==='belt')break}}
  flushStroke();G.mine=null;syncRot(tiles[tiles.length-1][2]);return n;
}
// Shortest conveyor route that prefers straight runs, avoids buildings and crosses other lines when it must
function routePath(a,b){
  const [ax,ay]=a,[bx,by]=b,gq=at(bx,by),goalB=gq&&gq.t!=='belt'&&gq.t!=='junction'?gq:null;
  const pad=18,x0=Math.max(0,Math.min(ax,bx)-pad),y0=Math.max(0,Math.min(ay,by)-pad),x1=Math.min(W-1,Math.max(ax,bx)+pad),y1=Math.min(H-1,Math.max(ay,by)+pad),bw=x1-x0+1,N=bw*(y1-y0+1)*4;
  const dist=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),heap=[];
  const id=(x,y,d)=>((y-y0)*bw+(x-x0))*4+d;
  const push=(c,i)=>{heap.push([c,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
  const cost=(x,y,d)=>{if(!inLim(x,y))return -1;const q=at(x,y);if(!q)return 0;if(goalB&&q===goalB)return 0;if(q.t==='junction')return 2;if(q.t==='belt'&&!q.bp&&(q.d&1)!==(d&1))return 8;return -1};
  for(let d=0;d<4;d++){const i=id(ax,ay,d);dist[i]=0;push(0,i)}
  let goal=-1,pops=0;
  while(heap.length&&pops++<300000){
    const [c,i]=pop();if(c>dist[i])continue;const d=i&3,cell=i>>2,x=cell%bw+x0,y=((cell/bw)|0)+y0;
    if(goalB?at(x,y)===goalB:(x===bx&&y===by)){goal=i;break}
    for(let k=0;k<4;k++){
      if(k===opp(d)&&!(x===ax&&y===ay))continue;const nx=x+DIRS[k][0],ny=y+DIRS[k][1];if(nx<x0||ny<y0||nx>x1||ny>y1)continue;
      const tc=cost(nx,ny,k);if(tc<0)continue;const nc=c+10+tc+(k!==d?4:0),j=id(nx,ny,k);if(nc<dist[j]){dist[j]=nc;prev[j]=i;push(nc,j)}
    }
  }
  if(goal<0)return null;
  const cells=[];for(let i=goal;i>=0;i=prev[i]){const cell=i>>2;cells.push([cell%bw+x0,((cell/bw)|0)+y0,i&3])}cells.reverse();
  const out=cells.map((c0,j)=>[c0[0],c0[1],j+1<cells.length?cells[j+1][2]:c0[2]]);
  if(goalB)out.pop();
  return out;
}
function routeTap(x,y){
  if(!ROUTE){
    let s=[x,y];const q=at(x,y);
    if(q&&q.t!=='belt'&&q.t!=='junction'){if(!B[q.t].dir||q.t==='core'){showToast('Start on open ground, a conveyor, or a machine');sfx('err');return}s=outTile(q,q.d);const o=at(s[0],s[1]);if(o&&o.t!=='belt'&&o.t!=='junction'){showToast('That machine’s output is blocked');sfx('err');return}}
    ROUTE={a:s};tipOverride='Now tap where the conveyor should end. Tap the start again to cancel.';tipUntil=performance.now()+9000;sfx('tick');hudTick(true);return;
  }
  if(x===ROUTE.a[0]&&y===ROUTE.a[1]){ROUTE=null;tipUntil=0;showToast('Route cancelled');return}
  const path=routePath(ROUTE.a,[x,y]);ROUTE=null;tipUntil=0;
  if(!path||!path.length){sfx('err');showToast('No clear route there. Try a closer end point.');return}
  const n=layTiles(path);sfx(n?'place':'err');if(n<path.length)showToast(`Laid ${n} of ${path.length} conveyors`);hudTick(true);
}
function setRecipe(b,k){if(b.rec===k)return;for(const q in b.buf)addInv(q,b.buf[q]);if(b.rec&&b.outN)addInv(b.rec,b.outN);if(b.run)for(const q in RECIPES[b.rec].in)addInv(q,RECIPES[b.rec].in[q]);b.rec=k;b.buf={};b.outN=0;b.run=false;b.prog=0}
function batUnq(b){(b.q||[]).forEach(a=>a.forEach(t=>b.st[t]=(b.st[t]||0)+1));b.q=[[],[]]}
function setRatio(b,k){batUnq(b);b.ratio=Object.assign({},RECIPES[k].in);for(const q in b.st)if(!b.ratio[q]&&b.st[q]>0){addInv(q,b.st[q]);b.st[q]=0}}
function selectRect(a,b){
  const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),y0=Math.min(a[1],b[1]),y1=Math.max(a[1],b[1]),ids=[];
  for(const q of S.bs.values())if(q.t!=='core'&&q.x>=x0&&q.y>=y0&&q.x+q.w-1<=x1&&q.y+q.w-1<=y1)ids.push(q.id);
  if(!ids.length){SELB=null;closeSheet();showToast('Nothing inside that box');return}
  SELB=ids;openSelSheet();sfx('tick');
}
function openSelSheet(keep){
  if(!keep)sheetAt=performance.now();sel=null;const bs=SELB.map(id=>S.bs.get(id)).filter(Boolean),cnt={};bs.forEach(q=>cnt[q.t]=(cnt[q.t]||0)+1);
  const dm=bs.filter(q=>DM.includes(q.t)&&!q.bp),so=bs.filter(q=>q.t==='sorter'),tn=bs.filter(q=>B[q.t].dir&&q.t!=='belt');
  const n=t=>bs.filter(q=>q.t===t).length,fr=S.rec.filter(k=>!RECIPES[k].at),ar=S.rec.filter(k=>RECIPES[k].at==='asm');
  const recBtns=(list,kind)=>`<div class="grid">${list.map(k=>`<button class="opt sm" data-srec="${k}" data-kind="${kind}"><img src="${ICON[k]}" alt=""><span class="t"><b>${ITEMS[k].n}</b><small>${Object.keys(RECIPES[k].in).map(i=>RECIPES[k].in[i]+' '+ITEMS[i].s).join(' + ')}</small></span></button>`).join('')}</div>`;
  const grp=(t,list,label)=>n(t)&&list.length?`<div class="sec-label">${label} for ${n(t)} ${B[t].n}${n(t)>1?'s':''}</div>${recBtns(list,t)}`:'';
  elSheet.innerHTML=`<div class="sh-head"><div class="sh-title"><h2>Selection</h2><span class="pill ok">${bs.length} building${bs.length===1?'':'s'}</span></div><button class="x" data-sx="close" aria-label="Close">${SVG.x}</button></div>
  <div class="sh-body"><div class="flow">${Object.keys(cnt).map(t=>`<span class="chip"><img src="${ICON_B[t]}" alt="${B[t].n}">${cnt[t]}</span>`).join('')}</div>
  <div class="actions"><button class="btn primary" data-sx="copy">Copy</button><button class="btn" data-sx="save">Save blueprint</button></div>
  ${dm.length&&(ssLv('dense')||minDn())&&dnOpts().length>1?`<div class="sec-label">Mode for ${dm.length} drill${dm.length>1?'s':''} and machine${dm.length>1?'s':''}</div><div class="seg">${dnOpts().map(v=>[String(v),['Normal','Dense ×2','Packed ×4','Crystal ×8'][v]]).map(([v,l])=>`<button data-sdn="${v}" class="${dm.every(q=>(q.dn|0)===+v)?'on':''}">${l}</button>`).join('')}</div>`:''}
  ${grp('fab',fr,'Recipe')}${grp('fab2',fr,'Recipe')}${grp('assembler',ar,'Recipe')}${grp('batcher',S.rec,'Ratio')}
  ${so.length?`<div class="sec-label">Chosen item for ${so.length} Sorter${so.length>1?'s':''}</div><div class="grid items"><button class="opt${so.every(q=>!q.filter)?' on':''}" data-sflt="" aria-label="Everything">All</button>${ITEM_ORDER.filter(k=>!BASE_OF[k]&&S.seen[k]).map(k=>`<button class="opt${so.every(q=>q.filter===k)?' on':''}" data-sflt="${k}" aria-label="${ITEMS[k].n}"><img src="${ICON[k]}" alt=""></button>`).join('')}</div>`:''}
  ${tn.length?`<div class="actions"><button class="btn" data-sx="rot">Turn all a quarter turn</button></div>`:''}
  <div class="actions"><button class="btn danger" data-sx="del">${SVG.trash}Remove all</button></div></div>`;
  elSheet.hidden=false;
}
elSheet.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el||!SELB)return;if(sheetFresh()&&el.dataset.sx!=='close')return;const bs=SELB.map(id=>S.bs.get(id)).filter(Boolean);
  if(el.dataset.sx==='close')closeSheet();
  else if(el.dataset.sx==='copy'){CLIP=captureLayout(bs);startPaste(CLIP)}
  else if(el.dataset.sx==='save')saveBlueprint(captureLayout(bs));
  else if(el.dataset.sx==='del'){if(Date.now()-(el._arm||0)<3000){bs.forEach(q=>removeB(q));sfx('remove');showToast(`Removed ${bs.length}, cost refunded`);closeSheet()}else{el._arm=Date.now();el.innerHTML=SVG.trash+'Tap again to remove'}}
  else if(el.dataset.sdn!==undefined){const v=+el.dataset.sdn;let c=0;bs.forEach(q=>{if(DM.includes(q.t)&&!q.bp&&(q.dn|0)!==v){setDense(q,v);c++}});sfx('tick');showToast(`${DN_NAME[v]} mode set on ${c} building${c===1?'':'s'}`);openSelSheet(true)}
  else if(el.dataset.sflt!==undefined){const k=el.dataset.sflt||null;bs.forEach(q=>{if(q.t==='sorter')q.filter=k});sfx('tick');openSelSheet(true)}
  else if(el.dataset.sx==='rot'){bs.forEach(q=>{if(B[q.t].dir&&q.t!=='belt')q.d=(q.d+1)&3});dirty=true;sfx('tick')}
  else if(el.dataset.srec){const k=el.dataset.srec,kind=el.dataset.kind;let c=0;bs.forEach(q=>{if(q.t!==kind)return;if(kind==='batcher')setRatio(q,k);else setRecipe(q,k);c++});sfx('tick');showToast(`${ITEMS[k].n} set on ${c} ${B[kind].n}${c>1?'s':''}`)}
});
function captureLayout(bs){
  bs=bs.filter(q=>q&&q.t!=='core'&&q.t!=='wreck');let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  bs.forEach(q=>{x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x+q.w);y1=Math.max(y1,q.y+q.w)});
  return{w:x1-x0,h:y1-y0,items:bs.map(q=>({t:q.t,dx:q.x-x0,dy:q.y-y0,d:q.d,w:q.w,rec:q.rec||null,filter:q.filter||null,sd:q.sd||0,pri:q.pri!=null?q.pri:null,ratio:q.ratio&&Object.keys(q.ratio).length?Object.assign({},q.ratio):null}))};
}
function rotLayout(L){return{w:L.h,h:L.w,items:L.items.map(e=>Object.assign({},e,{dx:L.h-(e.dy+e.w),dy:e.dx,d:(e.d+1)&3}))}}
function loadBPS(){try{return JSON.parse(localStorage.getItem('halo-foundry-bps')||'[]')}catch(_){return[]}}
function storeBPS(a){try{localStorage.setItem('halo-foundry-bps',JSON.stringify(a))}catch(_){}}
function saveBlueprint(L){const a=loadBPS(),n=a.reduce((m,x)=>Math.max(m,x.no||0),0)+1;a.unshift({no:n,name:bpAutoName(L,n),L});storeBPS(a.slice(0,40));sfx('tick');closeSheet();showBpName(n,true)}
// A starting name from what the blueprint makes, e.g. "Circuits ×4" or "Smelting line"
function bpAutoName(L,n){const rec={};let sm=0,dr=0;for(const e of L.items){if(e.rec)rec[e.rec]=(rec[e.rec]||0)+1;if(e.t==='smelter'||e.t==='foundry')sm++;if(e.t==='drill'||e.t==='deepdrill')dr++}
  const ks=Object.keys(rec).sort((a,b)=>rec[b]-rec[a]);if(ks.length)return ITEMS[ks[0]].n+(rec[ks[0]]>1?' ×'+rec[ks[0]]:'')+(ks.length>1?' +'+(ks.length-1):'');
  if(sm)return 'Smelting line';if(dr)return 'Mining outpost';return 'Blueprint '+n}
function showBpName(no,fresh){const x=loadBPS().find(q=>q.no===no);if(!x)return;
  openModal(`<span class="eyebrow">${fresh?'Blueprint saved':'Rename blueprint'}</span><h1>Name it</h1><form id="bpNameForm" data-no="${no}"><input id="bpNameIn" maxlength="40" autocomplete="off" value="${escAttr(x.name)}" style="width:100%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--raise);color:var(--text);padding:0 12px;font:inherit;font-size:16px"><div class="actions"><button type="button" class="btn" data-bplist>Skip</button><button type="submit" class="btn primary">Save name</button></div></form><p style="font-size:14px">Find it under Blueprints in the toolbar.</p>`);
  setTimeout(()=>{const i=$('#bpNameIn');if(i){i.focus();i.select()}},50)}
function escAttr(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}
function escHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
// What's inside: buildings with counts, recipes set, sorter filters, batcher ratios, and the cost to place it
function bpContents(L){
  const bc={},rec={},filt={},rat=[];
  for(const e of L.items){bc[e.t]=(bc[e.t]||0)+1;if(e.rec)rec[e.rec]=(rec[e.rec]||0)+1;if(e.t==='sorter'&&e.filter)filt[e.filter]=1;if(e.t==='batcher'&&e.ratio)rat.push(e.ratio)}
  const conv=(bc.belt||0)+(bc.junction||0),order=TOOLS.filter(t=>bc[t]&&t!=='belt'&&t!=='junction');
  const lock=order.filter(t=>!isUnl(t));
  const bchip=t=>`<span class="chip${isUnl(t)?'':' lockchip'}" title="${B[t].n}"><img src="${ICON_B[t]}" alt="${B[t].n}">${bc[t]}<span class="cn">${B[t].n}</span></span>`;
  let h=`<div class="bprow">${order.map(bchip).join('')}${conv?`<span class="chip" title="Conveyors and crossings"><img src="${ICON_B.belt}" alt="Conveyors">${conv}<span class="cn">Conveyors</span></span>`:''}</div>`;
  const rk=Object.keys(rec);if(rk.length)h+=`<div class="bprow"><span class="lbl">Makes</span>${rk.map(k=>chip(k,'×'+rec[k])).join('')}</div>`;
  const fk=Object.keys(filt);if(fk.length)h+=`<div class="bprow"><span class="lbl">Sorts</span>${fk.map(k=>chip(k,'')).join('')}</div>`;
  if(rat.length)h+=`<div class="bprow"><span class="lbl">Batches</span>${rat.slice(0,3).map(r=>Object.keys(r).map(k=>chip(k,r[k])).join('')).join('<span class="lbl">·</span>')}</div>`;
  const c=layoutCost(L),ok=canAfford(c);
  h+=`<div class="bprow"><span class="lbl">Cost</span>${Object.keys(c).map(k=>`<span class="chip${(S.inv[k]||0)>=c[k]?'':' short'}"><img src="${ICON[k]}" alt="${ITEMS[k].n}">${fmtN(c[k])}</span>`).join('')}</div>`;
  if(lock.length)h+=`<p class="bpwarn">Not unlocked yet: ${lock.map(t=>B[t].n).join(', ')}. Those pieces will be skipped.</p>`;
  else if(!ok)h+=`<p class="bpwarn">Not enough in storage to place all of it right now.</p>`;
  return h;
}
const BP_COL={foundry:'#ff7a45',fab2:'#b0a6f0',filmarray:'#3d5ac0',capacitor:'#7ff0d0',belt:'#6d66a0',junction:'#9890c8',drill:'#e08a3c',deepdrill:'#f0a050',smelter:'#ff9a45',fab:'#9f95e6',assembler:'#c4baff',refinery:'#c99bff',reactor:'#d8b4ff',combustor:'#ff7a3a',turbine:'#ff8a45',solar:'#5a74d0',collector:'#a6dcff',splitter:'#f3c25a',sorter:'#f3c25a',batcher:'#f3c25a',uplink:'#62d8ff',relay:'#7ff0d0',ring:'#ffd77a',pylon:'#8a83b8',separator:'#e0b866',incinerator:'#ff6a3d',spaceport:'#d8dcea',railterm:'#9fe8ff',rail:'#5a8aa0'};
function bpThumb(L){
  const cs=Math.max(3,Math.min(12,Math.floor(240/Math.max(L.w,L.h,1)))),c=document.createElement('canvas');c.width=L.w*cs+8;c.height=L.h*cs+8;const g=c.getContext('2d');
  g.fillStyle='#262342';g.fillRect(0,0,c.width,c.height);
  for(const e of L.items){const x=4+e.dx*cs,y=4+e.dy*cs,s=e.w*cs;g.fillStyle=BP_COL[e.t]||'#7d75b4';
    if(e.t==='belt'){const v=DIRS[e.d];g.fillRect(x+cs*.3,y+cs*.3,cs*.4,cs*.4);g.fillRect(x+cs*.5+v[0]*cs*.25-cs*.15,y+cs*.5+v[1]*cs*.25-cs*.15,cs*.3,cs*.3)}else{g.fillRect(x+.5,y+.5,s-1,s-1);const it=e.rec||(e.t==='sorter'&&e.filter);if(it&&SPR[it]&&s>=8){const q=Math.max(6,s*.8);g.drawImage(SPR[it],x+s/2-q/2,y+s/2-q/2,q,q)}}}
  return c.toDataURL();
}
function showBlueprints(){
  const a=loadBPS();
  const card=(title,L,btns)=>`<div class="ms"><div class="ms-top"><h4>${title}</h4><span class="st">${L.w}×${L.h} tiles</span></div><img class="bpimg" src="${bpThumb(L)}" alt="">${bpContents(L)}<div class="actions">${btns}</div></div>`;
  openModal(`<div class="card-head"><h3>Blueprints</h3><button class="x" data-close aria-label="Close">${SVG.x}</button></div><div class="ms-list">
  ${CLIP?card('Clipboard',CLIP,'<button class="btn primary" data-bpclip>Paste</button>'):''}
  ${a.length?a.map((x,i)=>card(escHtml(x.name),x.L,`<button class="btn primary" data-bpuse="${i}">Place</button><button class="btn" data-bpren="${x.no}">Rename</button><button class="btn danger" data-bpdel="${i}">Delete</button>`)).join(''):'<p>No saved blueprints yet. Pick <strong>Select</strong>, drag a box around buildings, then tap <strong>Save blueprint</strong>.</p>'}</div>`);
}
function startPaste(L){PASTE={L:JSON.parse(JSON.stringify(L)),ax:null,ay:null};closeModal();closeSheet();tool='paste';ROUTE=null;buildDock();updateRot();hudTick(true);showToast('Tap where it should go, then tap Place')}
function layoutCost(L){const c={},cnt={};for(const e of L.items){const k=costOf(e.t,countOf(e.t)+(cnt[e.t]||0));cnt[e.t]=(cnt[e.t]||0)+1;for(const i in k)c[i]=(c[i]||0)+k[i]}return c}
function updatePasteBar(){
  const on=tool==='paste'&&PASTE;elPB.hidden=!on;if(!on)return;
  $('#pasteInfo').textContent=PASTE.ax==null?'Tap the ground to position':costStr(layoutCost(PASTE.L));
}
function placeLayout(){
  const L=PASTE.L,ax=PASTE.ax,ay=PASTE.ay;if(ax==null){showToast('Tap the ground first to position it');return}
  let ok=0;const fail={};G.stroke=[];
  const cv=t=>t==='belt'||t==='junction'||t==='pylon',order=[...L.items].sort((p,q)=>(cv(p.t)?1:0)-(cv(q.t)?1:0));
  for(const e of order){const r=place(e.t,ax+e.dx,ay+e.dy,e.d);if(typeof r==='object'){ok++;if(e.rec&&(e.t==='fab'||e.t==='fab2'||e.t==='assembler'))r.rec=e.rec;if(e.filter&&e.t==='sorter')r.filter=e.filter;if(e.t==='sorter'&&e.sd)r.sd=e.sd;if(e.t==='splitter'&&e.pri!=null)r.pri=e.pri;if(e.ratio&&e.t==='batcher')r.ratio=Object.assign({},e.ratio)}else fail[r]=(fail[r]||0)+1}
  if(ssLv('bpstock')&&G.stroke){for(const id of G.stroke){const q=S.bs.get(id);if(q)q.bp=false}G.stroke=[];dirty=true}
  flushStroke();sfx(ok?'place':'err');
  const why={deep:'needs a Deep Drill',banned:'not allowed',cap:'building limit',seed:'seed tile',blocked:'no room',cost:'not enough materials',ore:'no ore in reach',frontier:'beyond the frontier'};
  const sk=Object.keys(fail).map(k=>`${fail[k]} ${why[k]||k}`).join(', ');
  showToast(`Placed ${ok} of ${L.items.length}`+(sk?` · skipped: ${sk}`:''));
  PASTE.ax=null;updatePasteBar();hudTick(true);
}
const elPB=$('#pasteBar');
elPB.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!PASTE)return;const k=b.dataset.pb;
  if(k==='rot'){const cx=PASTE.ax!=null?PASTE.ax+Math.floor(PASTE.L.w/2):null,cy=PASTE.ay!=null?PASTE.ay+Math.floor(PASTE.L.h/2):null;PASTE.L=rotLayout(PASTE.L);if(cx!=null){PASTE.ax=cx-Math.floor(PASTE.L.w/2);PASTE.ay=cy-Math.floor(PASTE.L.h/2)}sfx('tick');updatePasteBar()}
  else if(k==='place')placeLayout();
  else if(k==='cancel')setTool('inspect');
});
function drawOverlays(g,z){
  if(G.m==='line'&&G.a&&G.b){
    const tl=lineTiles(G.a,G.b),bl=tl.map(([x,y,d])=>[{t:'belt',x,y,d,w:1,vin:opp(d),items:[]},w2sx(x),w2sy(y)]);
    g.globalAlpha=.6;drawBeltLayer(g,bl,z,BELT_PH);g.globalAlpha=1;
    g.strokeStyle='rgba(255,115,120,.9)';g.lineWidth=2;tl.forEach(([x,y])=>{const q=at(x,y);if((q&&q.t!=='belt'&&q.t!=='junction')||!inLim(x,y))g.strokeRect(w2sx(x)+1,w2sy(y)+1,z-2,z-2)});
    const e=tl[tl.length-1];g.font='600 13px '+fontF();g.fillStyle='#ece9f7';g.fillText(String(tl.length),w2sx(e[0])+z+4,w2sy(e[1])+z*.5+4);
  }
  if(G.m==='rline'&&G.a&&G.b){const tl=lineTiles(G.a,G.b).map(([x,y])=>[x,y]);drawRailPlan(g,z,tl,planRail(tl))}
  if(G.m==='rpaint'&&G.rt&&G.rt.length)drawRailPlan(g,z,G.rt,planRail(G.rt));
  if(RROUTE){const [x,y]=RROUTE.a,p=2+2*Math.sin(S.time*6);g.strokeStyle='#9fe8ff';g.lineWidth=2.5;g.strokeRect(w2sx(x)-p,w2sy(y)-p,z+p*2,z+p*2)}
  if(ROUTE){const [x,y]=ROUTE.a,p=2+2*Math.sin(S.time*6);g.strokeStyle='#7ff0d0';g.lineWidth=2.5;g.strokeRect(w2sx(x)-p,w2sy(y)-p,z+p*2,z+p*2)}
  if(G.m==='sel'&&G.a&&G.b){const x0=Math.min(G.a[0],G.b[0]),y0=Math.min(G.a[1],G.b[1]),w=Math.abs(G.a[0]-G.b[0])+1,h=Math.abs(G.a[1]-G.b[1])+1;g.fillStyle='rgba(127,240,208,.12)';g.fillRect(w2sx(x0),w2sy(y0),w*z,h*z);g.save();g.setLineDash([6,4]);g.strokeStyle='rgba(127,240,208,.9)';g.lineWidth=1.5;g.strokeRect(w2sx(x0),w2sy(y0),w*z,h*z);g.restore()}
  if(SELB){g.strokeStyle='rgba(127,240,208,.9)';g.lineWidth=2;for(const id of SELB){const q=S.bs.get(id);if(q)g.strokeRect(w2sx(q.x)+1,w2sy(q.y)+1,q.w*z-2,q.w*z-2)}}
  if(tool==='paste'&&PASTE){
    const L=PASTE.L,ax=PASTE.ax!=null?PASTE.ax:(hover?hover[0]-Math.floor(L.w/2):null),ay=PASTE.ay!=null?PASTE.ay:(hover?hover[1]-Math.floor(L.h/2):null);
    if(ax!=null){
      const bl=[],sv=GL;GL=[];g.globalAlpha=.55;
      for(const e of L.items){const X=ax+e.dx,Y=ay+e.dy,fake=Object.assign({t:e.t,x:X,y:Y,d:e.d,w:e.w},init(e.t),{ore:oreAt(X,Y)||'ferrite',vin:opp(e.d),rec:e.rec||null,heat:0,items:[]});if(e.t==='belt')bl.push([fake,w2sx(X),w2sy(Y)]);else drawMachine(g,fake,w2sx(X),w2sy(Y),z)}
      if(bl.length)drawBeltLayer(g,bl,z,0);g.globalAlpha=1;GL=sv;
      g.strokeStyle='rgba(255,115,120,.9)';g.lineWidth=2;
      for(const e of L.items){let ok=true;for(let j=0;j<e.w;j++)for(let i=0;i<e.w;i++){const xx=ax+e.dx+i,yy=ay+e.dy+j;if(xx<0||yy<0||xx>=W||yy>=H||at(xx,yy)||!inLim(xx,yy))ok=false}if(B[e.t].r&&!drillType(ax+e.dx,ay+e.dy,drillR(e.t),B[e.t].w)&&!nearRemains(ax+e.dx,ay+e.dy,B[e.t].w))ok=false;if(!ok)g.strokeRect(w2sx(ax+e.dx)+1,w2sy(ay+e.dy)+1,e.w*z-2,e.w*z-2)}
      g.save();g.setLineDash([6,5]);g.strokeStyle='rgba(127,240,208,.8)';g.lineWidth=1.5;g.strokeRect(w2sx(ax)-2,w2sy(ay)-2,L.w*z+4,L.h*z+4);g.restore();
    }
  }
}

function tap(sx,sy){
  {const [x,y]=tileAt(sx,sy);if((x<0||y<0||x>=W||y>=H)&&tool!=='paste'&&isCamp()){const a=astAt(x,y);if(a){showAst(a);sfx('tick');return}}}
  const [x,y]=tileAt(sx,sy),b=at(x,y)||(x<0||y<0||x>=W||y>=H||tool==='inspect'||tool==='dock'||tool==='select'?dockNear(x,y):null);
  if(tool==='paste'&&PASTE){PASTE.ax=x-Math.floor(PASTE.L.w/2);PASTE.ay=y-Math.floor(PASTE.L.h/2);updatePasteBar();sfx('tick');return}
  if(tool==='select'){if(b&&b.t!=='core'){SELB=[b.id];openSelSheet();sfx('tick')}else closeSheet();return}
  if(tool==='belt'&&beltMode==='route'){routeTap(x,y);return}
  if(tool==='rail'){railTap(x,y);return}
  if(tool==='inspect'){if(b)openSheet(b);else if(railTile(x,y)){closeSheet();showToast('Mag-rail · raised track. Pylons hold it up at least every '+(RAIL_GAP+1)+' tiles.')}else{closeSheet();const o=oreAt(x,y);if(o)showToast(ITEMS[o].n+' · about '+Math.round(RES[y*W+x]*veinMul(o))+' left on this tile')}return}
  if(tool==='remove'){if(removeRail(x,y)){sfx('remove');tapFx={x,y,t:.4,c:'#ff7378'};return}if(b){if(b.t==='core')showToast('The Core stays');else{removeB(b);sfx('remove');tapFx={x,y,t:.4,c:'#ff7378'}}}return}
  if(b){
    if(b.t===tool&&B[tool].dir&&b.t!=='dock'){b.d=(b.d+1)&3;syncRot(b.d);dirty=true;tapFx={x:b.x,y:b.y,t:.4,c:'#f3c25a'}}
    else openSheet(b);
    return;
  }
  const w=B[tool].w||1,px=x-Math.floor((w-1)/2),py=y-Math.floor((w-1)/2);
  const r=place(tool,px,py,rot);sfx(typeof r==='object'?'place':'err');
  if(r==='blocked')showToast('No room here');
  else if(r==='ore')showToast('Drills need ore within reach');
  else if(r==='one')showToast('You can only have one '+B[tool].n);
  else if(r==='edge')showToast('Barge Docks hang off the edge: place it partly past the edge of the frontier');
  else if(r==='deep')showToast('Voidstone is too deep for a basic Drill. Use a Deep Drill.');
  else if(r==='banned')showToast(`${B[tool].n} can’t be used ${chal()?'in this challenge':'on this moon'}`);
  else if(r==='cap')showToast(`Building limit reached: ${chal().cap} buildings, not counting conveyors`);
  else if(r==='seed')showToast('That’s a seed tile. Nothing can be built on it, but drills next to it can mine the ore it regrows.');
  else if(r==='frontier')showToast('Beyond the frontier. Climb grid tiers to open more of the moon.');
  else if(r==='cost')showToast('Need '+missing(costOf(tool))+' more');
  else{tapFx={x,y,t:.4,c:'#f3c25a'};if(B[tool].cost&&B[tool].cost.ember){tipOverride=toolTip(tool);tipUntil=performance.now()+6000}if(w===1&&tool!=='belt'&&tool!=='solar')hudTick()}
}

// ================= save / load =================
function serialize(){
  const bs=[];for(const b of S.bs.values()){if(b.t==='core')continue;const a=[b.t,b.x,b.y,b.d];if(B[b.t].r)a.push(b.rm?'rm':b.ore);if(b.t==='fab'||b.t==='fab2'||b.t==='assembler')a.push(b.rec||0);if(b.t==='sorter')a.push(b.filter||0);if(b.t==='batcher')a.push(b.bp?{r:b.ratio}:{r:b.ratio,st:b.st,q:b.q});if(b.t==='splitter')a.push(b.pri==null?-1:b.pri);if(!b.bp){if(b.t==='stock')a.push({it:b.it,n:b.n});else if(b.t==='separator')a.push({n:b.n,oq:b.oq,nx:b.nx});else if(b.t==='spaceport')a.push({m:b.m,h:b.h,st:b.st,p:Math.round(b.p*1000)/1000,go:b.go});else if(b.t==='railterm')a.push({r:b.role,q:[...b.q,...b.sh.load],l:b.lab,dt:b.dest,f:b.flt})}if(B[b.t].burn&&!b.bp)a.push({f:b.fuel||0,e:Math.round((b.energy||0)*100)/100,m:b.ember||0,h:b.husk||0,i:b.t==='fusion'?Math.round((b.ign||0)*100)/100:undefined});if(b.bp){while(a.length<5)a.push(0);a.push(1)}if(b.t==='sorter'&&b.sd){while(a.length<6)a.push(0);a.push(b.sd)}bs.push(a)}
  return {v:1,wv:3,bpq:1,refined:S.refined||0,seed:S.seed,inv:S.inv,ms:S.ms,prog:S.prog,petals:S.petals,rsh:S.res,dr:S.dr,dch:S.dch,lr:S.lr||0,savedAt:Date.now(),charge:S.charge,gt:S.gt,gavg:S.gavg,ft:S.ft||0,favg:S.favg||0,lat:S.lat||0,aburn:S.aburn||0,crown:S.crown||{},crownBank:S.crownBank||0,crownSpent:S.crownSpent||0,llr:S.llr||0,cmd:S.cmd||{},cmdBank:S.cmdBank||0,cmdSpent:S.cmdSpent||0,asc:S.asc,dd2:1,ss:S.ss||{},nup:S.nup||{},relics:S.relics||[],relicPick:S.relicPick||null,msHold:S.msHold?1:0,irid:S.irid||0,voy:S.voy||null,sn:S.sn||null,landed:S.landed||[],ast:S.ast||[],astT:S.astT,landT:S.landT,astId:S.astId||0,starOffer:S.starOffer||null,starlight:S.starlight||0,sl:S.sl||{},boreWins:S.boreWins||0,ark:S.ark||{},arkN:S.arkN||0,mega:S.mega||{},past:S.past||[],gal:S.gal||null,mods:S.mods||[],moon:S.moon||null,stormWon:S.stormWon||0,stormLost:S.stormLost||0,arrLv:S.arrLv||0,banes:S.banes||[],banePick:S.banePick||null,ach:S.ach||{},mk:S.mk||null,mkRep:S.mkRep||{},mkTot:S.mkTot||0,mkComm:S.mkComm||0,mkCommSkip:S.mkCommSkip||0,mkTimed:S.mkTimed||0,mkHuge:S.mkHuge||0,mkB:S.mkB||{},mkSeed:S.mkSeed||0,obj:S.obj||null,objAll:S.objAll||0,relicRR:S.relicRR||0,relicExtra:S.relicExtra||0,relicExtraR:S.relicExtraR||0,orb:S.orb,free:S.free||{},ringWins:S.ringWins||0,trk:S.trk||{},dku:S.dku||{},xs:[...S.bs.values()].filter(b=>!b.bp&&XS[b.t]).map(b=>[b.t,b.x,b.y,XS[b.t].save(b)]),mode:mode(),mod:S.mod||null,ch:S.ch||null,daily:S.daily||null,dscore:S.dscore||0,dsrc:S.dsrc||{},dEnd:!!S.dEnd,chWon:!!S.chWon,chFail:!!S.chFail,chOffer:S.chOffer||null,chd:S.chd||{},up:S.up,time:S.time,flags:S.flags,unl:S.unl,rec:S.rec,seen:S.seen,speed,newT:S.newT,cam:{x:cam.x,y:cam.y,z:cam.z},rail:[...S.rail],dn:[...S.bs.values()].filter(b=>b.dn||b.t==='compressor'&&b.mode).map(b=>[b.x,b.y,b.t==='compressor'?b.mode:b.dn]),bs,res:resDiff()};
}
function save(){if(CRASHED||RESTORING)return;try{localStorage.setItem(CUR,JSON.stringify(serialize()))}catch(_){}if(S&&isCamp()&&JSON.stringify(META.cmd||{})!==JSON.stringify(S.cmd||{})){META.cmd=Object.assign({},S.cmd||{});saveMeta()}}
function load(){try{const s=localStorage.getItem(CUR);return s?JSON.parse(s):null}catch(_){return null}}
function start(data,forceNew){
  statReset();relFresh();
  let d=forceNew?null:(data&&data.v?data:load());
  const seed=d?d.seed:(Math.random()*1e9|0);
  S=fresh(seed);if(d){if(d.asc&&typeof d.asc==='object')S.asc=d.asc;S.mode=d.mode||'campaign';S.mod=d.mod&&MODS[d.mod]?d.mod:null;S.mods=Array.isArray(d.mods)?d.mods.filter(k=>MODS[k]):[];S.moon=d.moon&&typeof d.moon==='object'?d.moon:null;S.ch=d.ch&&CHALLENGES[d.ch]?d.ch:null;S.daily=d.daily||null;S.voy=d.voy&&typeof d.voy==='object'?d.voy:null;S.sn=d.sn&&typeof d.sn==='object'?d.sn:null;ROADFIX=fixRoads(S.voy);if(S.voy&&S.voy.helm&&S.voy.helm.ancestry){delete S.voy.helm.ancestry;S.voy.charts=(S.voy.charts||0)+60;HELMREF=60}S.landed=Array.isArray(d.landed)?d.landed.filter(q=>q&&ORE_KEYS[q.k]):[]}applyGrav();genWorld(seed);
  place('core',191,191,0,true);
  if(d){
    Object.assign(S,{inv:d.inv||{},ms:d.ms||0,prog:d.prog||{},petals:d.petals||0,gt:d.gt||0,gavg:d.gavg||0,up:d.up||{belt:0,vein:0},time:d.time||0,flags:d.flags||{del:0},unl:d.unl||S.unl,rec:d.rec||[],seen:d.seen||{},newT:d.newT||[]});
    for(let i=0;i<Math.min(S.ms,MS.length);i++){MS[i].unl.forEach(t=>{if(!S.unl.includes(t))S.unl.push(t)});MS[i].rec.forEach(k=>{if(!S.rec.includes(k))S.rec.push(k)})}
    for(let i=0;i<S.gt;i++){const q=rung(i);(q.unl||[]).forEach(t=>{if(!S.unl.includes(t))S.unl.push(t)});(q.rec||[]).forEach(k=>{if(!S.rec.includes(k))S.rec.push(k)})}
    {const R0=d.rsh&&d.rsh.done?d.rsh:d.res&&d.res.done?d.res:null;S.res=R0||{done:{},cur:null,p:{},lv:{}};S.res.p=S.res.p||{};S.res.lv=S.res.lv||{}}S.dr=d.dr||{};S.dch=d.dch||0;S.lr=+d.lr||0;S.charge=d.charge||0;S.ft=d.ft||0;S.favg=d.favg||0;S.cmd=d.cmd&&typeof d.cmd==='object'?d.cmd:{};S.cmdBank=+d.cmdBank||0;S.lat=+d.lat||0;S.aburn=+d.aburn||0;S.crown=d.crown&&typeof d.crown==='object'?d.crown:{};S.crownBank=+d.crownBank||0;S.crownSpent=+d.crownSpent||0;S.llr=+d.llr||0;S.cmdSpent=d.cmdSpent!=null?+d.cmdSpent:cmdLevels(S.cmd);S.asc=d.asc&&typeof d.asc==='object'?d.asc:{n:0,seeds:0,total:0};const ob=(v,f)=>v&&typeof v==='object'?v:f;S.ss=ob(d.ss,{});S.nup=ob(d.nup,{});S.relics=Array.isArray(d.relics)?d.relics.filter(k=>RELICS[k]):[];S.relicPick=Array.isArray(d.relicPick)?d.relicPick.filter(k=>RELICS[k]):null;S.relicRR=+d.relicRR||0;S.relicExtra=+d.relicExtra||0;S.relicExtraR=+d.relicExtraR||0;S.mega=ob(d.mega,{});S.past=Array.isArray(d.past)?d.past.filter(m=>m&&typeof m==='object'):[];S.ark=ob(d.ark,{});S.irid=+d.irid||0;S.msHold=!!d.msHold;S.ast=Array.isArray(d.ast)?d.ast.filter(a=>a&&AST_KINDS[a.kind]):[];S.astT=d.astT;S.landT=d.landT;S.astId=+d.astId||0;S.starOffer=Array.isArray(d.starOffer)?d.starOffer.filter(k=>STARS[k]):null;S.starlight=+d.starlight||0;S.sl=ob(d.sl,{});S.boreWins=+d.boreWins||0;S.arkN=+d.arkN||0;S.gal=d.gal&&typeof d.gal.seed==='number'&&Array.isArray(d.gal.vis)?d.gal:null;S.stormWon=+d.stormWon||0;S.stormLost=+d.stormLost||0;S.arrLv=+d.arrLv||0;GALP=null;S.banes=Array.isArray(d.banes)?d.banes.filter(k=>BANES[k]):[];S.banePick=Array.isArray(d.banePick)?d.banePick.filter(k=>BANES[k]):null;S.ach=ob(d.ach,{});S.mk=d.mk&&Array.isArray(d.mk.open)?d.mk:null;S.mkRep=ob(d.mkRep,{});S.mkTot=+d.mkTot||0;S.mkComm=+d.mkComm||0;S.mkCommSkip=+d.mkCommSkip||0;S.mkTimed=+d.mkTimed||0;S.mkHuge=+d.mkHuge||0;S.mkB=ob(d.mkB,{});S.mkSeed=+d.mkSeed||0;S.obj=d.obj&&Array.isArray(d.obj.list)?d.obj:null;S.objAll=+d.objAll||0;if(!S.relicPick&&isCamp())nextPick();S.free=ob(d.free,{});S.ringWins=+d.ringWins||0;
    {const O=ob(d.orb,{}),F=orbFresh();S.orb={mods:Math.max(0,Math.min(4,+O.mods||0)),kits:ob(O.kits,{}),cur:typeof O.cur==='string'?O.cur:null,p:ob(O.p,{}),done:ob(O.done,{}),lv:ob(O.lv,{}),ring:Math.max(0,Math.min(12,+O.ring||0)),swarm:Math.max(0,Math.min(24,+O.swarm||0))}||F}
    for(const id in S.res.done){const N=TECH[id];if(!N)continue;(N.unl||[]).forEach(t=>{if(!S.unl.includes(t))S.unl.push(t)});(N.rec||[]).forEach(k=>{if(!S.rec.includes(k))S.rec.push(k)})}
    for(const id in S.orb.done)(ORB[id]&&ORB[id].unl||[]).forEach(t=>{if(!S.unl.includes(t))S.unl.push(t)});S.trk=ob(d.trk,{});S.dku=ob(d.dku,{});S.dscore=+d.dscore||0;S.dsrc=ob(d.dsrc,{});S.dEnd=!!d.dEnd;S.chWon=!!d.chWon;S.chFail=!!d.chFail;S.chOffer=Array.isArray(d.chOffer)?d.chOffer.filter(k=>RELICS[k]):null;S.chd=d.chd&&typeof d.chd==='object'?d.chd:{};refreshSeeds();
    // players who earned buildings from the old grid ladder get the matching research for free
    for(const id in TECH){const N=TECH[id];if(S.res.done[id]||(!(N.unl||[]).length&&!(N.rec||[]).length))continue;if((N.unl||[]).every(t=>S.unl.includes(t))&&(N.rec||[]).every(k=>S.rec.includes(k)))S.res.done[id]=1}
    S.refined=d.refined||0;speed=testerOK()?(d.speed||1):1;
    const OFF=d.wv?0:128,mapI=k=>OFF?(((k/128)|0)+128)*W+(k%128)+128:k;
    if(d.res)for(let i=0;i<d.res.length;i+=2){const k=mapI(d.res[i]);RES[k]=d.res[i+1];if(RES[k]<=0&&ORE[k])deplete(k)}
    const BL=(d.bs||[]).slice();if(!d.dd2)BL.sort((p,q)=>(p[0]==='deepdrill')-(q[0]==='deepdrill'));
    for(const a of BL){if(a[0]==='rail'){const x=a[1]+OFF,y=a[2]+OFF;S.rail.add(y*W+x);place('pylon',x,y,0,true);continue}if(!B[a[0]])continue;let b=place(a[0],a[1]+OFF,a[2]+OFF,a[3],true,B[a[0]].r?(a[4]==='rm'?'ferrite':a[4]):null);if(a[4]==='rm'&&typeof b==='object')b.rm=1;if(a[0]==='deepdrill'&&!d.dd2)for(const [ox,oy] of [[-1,0],[0,-1],[-1,-1]]){if(typeof b==='object')break;b=place(a[0],a[1]+OFF+ox,a[2]+OFF+oy,a[3],true,a[4])}if(typeof b!=='object'&&B[a[0]].cost){pay(B[a[0]].cost,1);S.flags.refunded=(S.flags.refunded||0)+1}if(typeof b==='object'){if((a[0]==='fab'||a[0]==='fab2'||a[0]==='assembler')&&a[4])b.rec=a[4];if(a[0]==='sorter'&&a[4])b.filter=a[4];if(a[0]==='sorter'&&a[6])b.sd=a[6];if(a[0]==='batcher'&&a[4]&&typeof a[4]==='object'){const X=a[4];if(X.r)b.ratio=X.r;else b.ratio=X;
      if(X.st&&typeof X.st==='object')for(const k in X.st)if(ITEMS[k]&&X.st[k]>0)b.st[k]=Math.min(batCap(),X.st[k]|0);
      if(Array.isArray(X.q))b.q=[0,1].map(i=>Array.isArray(X.q[i])?X.q[i].filter(k=>ITEMS[k]):[])}if(a[0]==='splitter'&&typeof a[4]==='number'&&a[4]>=0&&a[5]!==1)b.pri=a[4];if(B[a[0]].burn&&a[4]&&typeof a[4]==='object'&&a[5]!==1){const F=a[4],mx=a[0]==='combustor'?8:a[0]==='turbine'?20:a[0]==='fusion'?6:4;if(a[0]==='fusion')b.ign=Math.max(0,Math.min(1,+F.i||0));b.fuel=Math.max(0,Math.min(mx,F.f|0));b.energy=Math.max(0,+F.e||0);if(a[0]==='combustor')b.ember=Math.max(0,Math.min(5,F.m|0));if(a[0]==='reactor')b.husk=Math.max(0,Math.min(4,F.h|0))}if(a[5]!==1&&a[4]&&typeof a[4]==='object'){const X=a[4];if(a[0]==='stock'){if(ITEMS[X.it]){b.it=X.it;b.n=Math.max(0,Math.min(STOCK_CAP,X.n|0));if(!b.n)b.it=null}}else if(a[0]==='separator'){b.n=Math.max(0,Math.min(1200,X.n|0));if(X.oq&&typeof X.oq==='object')for(const k in X.oq)if(ITEMS[k]&&X.oq[k]>0)b.oq[k]=X.oq[k]|0;b.nx=ITEMS[X.nx]&&b.oq[X.nx]?X.nx:null}else if(a[0]==='spaceport'){b.m=MISSIONS[X.m]?X.m:null;if(X.h&&typeof X.h==='object')for(const k in X.h)if(ITEMS[k]&&X.h[k]>0)b.h[k]=X.h[k]|0;b.st=X.st?1:0;b.p=Math.max(0,Math.min(1,+X.p||0));b.go=!!X.go}else if(a[0]==='railterm'){b.role=X.r?1:0;if(Array.isArray(X.q))b.q=X.q.filter(k=>ITEMS[k]).slice(0,2000);if(typeof X.l==='number')b.lab=X.l;if(typeof X.dt==='number')b.dest=X.dt;if(Array.isArray(X.f))b.flt=X.f.filter(k=>ITEMS[k])}}if(a[5]===1)b.bp=true}}
    if(Array.isArray(d.xs))for(const [t,x,y,v] of d.xs){const q=[...S.bs.values()].find(b=>b.t===t&&b.x===x+OFF&&b.y===y+OFF);if(q&&XS[t]&&v&&typeof v==='object')XS[t].load(q,v)}
    if(Array.isArray(d.dn))for(const [x,y,v] of d.dn){const q=at(x+OFF,y+OFF)||dockNear(x+OFF+1,y+OFF+1);if(!q)continue;if(q.t==='compressor')q.mode=Math.max(0,Math.min(2,v|0));else if(DM.includes(q.t))q.dn=Math.max(1,minDn(),Math.min(3,v|0))}
    // The Compressor building was retired: remove any that were built, refunding their cost and contents
    for(const q of [...S.bs.values()])if(q.t==='compressor'){for(const t of contents(q))addInv(t);pay(costOf('compressor'),1);S.bs.delete(q.id);for(let j=0;j<(q.w||1);j++)for(let i=0;i<(q.w||1);i++)S.grid[(q.y+j)*W+q.x+i]=0}
    S.unl=S.unl.filter(t=>t!=='compressor');
    if(Array.isArray(d.rail))for(const k of d.rail)if(k>=0&&k<W*H)S.rail.add(k|0);
    if(d.cam){cam.x=d.cam.x+OFF;cam.y=d.cam.y+OFF;cam.z=d.cam.z}
  }else{cam.x=CX;cam.y=CY;cam.z=Math.max(18,Math.min(36,Math.min(VW,VH)/20))}
  // Saves from before conveyor runs were regrouped: finish their waiting conveyors and Crossings outright (one time)
  if(d&&!d.bpq)for(const b of S.bs.values())if(b.bp&&(b.t==='belt'||b.t==='junction')){b.bp=false;delete b.mat}
  queueOrphans(new Set());
  if(isCamp()&&!S.obj)S.obj=objRoll();
  growCore();tool='inspect';sel=null;elSheet.hidden=true;recalc();dirty=false;buildDock();updateRot();hudTick(true);
  if(d&&d.savedAt&&!d.fromCode){const away=(Date.now()-d.savedAt)/1000;whenIdle(()=>grantOffline(away))}
  return !d;
}

// ================= the Tarrasque =================
// Reaching the Bore's heart the first time wakes it (encounter 1: it walks to the Core and the moon is lost).
// After that Artillery unlocks and the Bore's last stage waits for loaded shells (encounter 2: it falls). It comes back
// every time a Bore reaches the heart, and each kill makes the next one take 20% more shells (10K, 12K, 14.4K…).
// The state is kept per save slot: 0 asleep, 1 woke once (artillery known), 2 slain at least once; META.tqK counts kills.
const SHELLS_BASE=10000;
function tqKills(){const k=(META.tqK&&META.tqK[CUR])||0;return Math.max(k,tqState()===2?1:0)}
function shellsNeed(){return Math.round(SHELLS_BASE*Math.pow(1.2,tqKills()))}
// the cutscenes can be skipped once you've watched each one through
function tqSeen(k){return !!(META.tqSeen&&META.tqSeen[k])}
let CUT=null,TQ_PEND=0,TQ_TEST=false;
function tqState(){return (META.tq&&META.tq[CUR])||0}
function setTq(v){META.tq=META.tq||{};META.tq[CUR]=v;saveMeta();if(v>=1&&S&&S.rec&&!S.rec.includes('shell'))S.rec.push('shell')}
function shellsLoaded(){let n=0;for(const b of S.bs.values())if(b.t==='artillery'&&!b.bp)n+=b.n||0;return n}
function boreLocked(){return isCamp()&&tqState()>=1&&shellsLoaded()<shellsNeed()}
function artilleryNews(){if(!isCamp()||tqState()!==1||S.flags.tqArt)return;S.flags.tqArt=1;save();
  whenIdle(()=>openModal(`<span class="eyebrow">After the Tarrasque</span><h1>We’ve developed artillery</h1><p>The thing that came up the Bore is still down there, and it will come again when a Bore reaches the heart.</p><p>This time we can fight back. <strong>Artillery</strong> batteries hold 100 shells each and can hit anything on the moon. Assemblers can now make <strong>Artillery shells</strong> from steel, slagcrete, Heavy metal and Iridium.</p><p>The Deep Core Bore won’t dig its last stage until <strong>${fmtN(shellsNeed())} shells</strong> are loaded, about 100 batteries’ worth. Blueprints help.</p><button class="btn primary" data-close>We’ll be ready</button>`))}
// where it comes up: beside the Bore, or (tester) some way off from the Core
function tqStart(kind,tester){
  const core=[...S.bs.values()].find(b=>b.t==='core'),bo=[...S.bs.values()].find(b=>b.t==='bore');
  const cx=core?core.x+core.w/2:CX,cy=core?core.y+core.w/2:CY;let sx,sy;
  if(bo){const a=Math.atan2(bo.y+2.5-cy,bo.x+2.5-cx);sx=bo.x+2.5+Math.cos(a)*5;sy=bo.y+2.5+Math.sin(a)*5}
  else{const a=Math.random()*6.283;sx=cx+Math.cos(a)*26;sy=cy+Math.sin(a)*26}
  if(Math.hypot(sx-cx,sy-cy)<14){const a=Math.atan2(sy-cy,sx-cx)||1;sx=cx+Math.cos(a)*16;sy=cy+Math.sin(a)*16}
  const guns=[...S.bs.values()].filter(b=>b.t==='artillery'&&!b.bp).map(b=>[b.x+1.5,b.y+1.5,b]);
  // no batteries yet (tester runs): stand up a temporary gun line beside the Core so there's something to watch
  if(!guns.length&&kind===2){const a0=Math.atan2(sy-cy,sx-cx)+2.2,bx=cx+Math.cos(a0)*16,by=cy+Math.sin(a0)*16;
    for(let k=0;k<12;k++){const gx=Math.round(bx+(k%4)*4-6),gy=Math.round(by+Math.floor(k/4)*4-4),fb={t:'artillery',x:gx,y:gy,w:3,d:0,n:100,id:'ghost'+k,ghost:1};guns.push([gx+1.5,gy+1.5,fb])}}
  const barges=[];for(const b of S.bs.values())if(b.t==='dock'&&!b.bp)for(let i=0;i<Math.max(1,(b.bar||[]).length);i++)if(barges.length<14)barges.push({x:b.x+1.5,y:b.y+1.5,ph:i});
  if(tester&&!barges.length&&kind===1)for(let k=0;k<5;k++){const a=k*1.3;barges.push({x:cx+Math.cos(a)*40,y:cy+Math.sin(a)*40,ph:k})}
  CUT={kind,tester:!!tester,t:0,sx,sy,cx,cy,coreId:core?core.id:-1,mon:{x:sx,y:sy,ang:Math.atan2(cy-sy,cx-sx),sc:0,hp:1,hit:0,burn:0,dead:0,step:0},
    gone:new Set(),rub:[],prints:[],booms:[],mf:new Map(),lastPrint:0,fx:[],barges,guns,caps:[],shells:[],fired:0,cap:'',capT:0,shake:0,flash:0,fade:0,cam:{x:sx,y:sy,z:cam.z},cam0:{x:cam.x,y:cam.y,z:cam.z},ev:{}};
  CUT.need=kind===2?(tester?shellsNeed():shellsNeed()):0;
  document.body.classList.add('cutscene');closeModal&&closeModal();cutUI(true);sfx('fanfare')}
// timeline: [time, caption] — the script for each encounter
const TQ_CAP={1:[[0,'The ground is trembling.'],[4.5,'…'],[7,'An earthquake? A volcano?'],[11,'Something is coming up the Bore.'],[15.5,'It’s heading for the Core!'],[22,'We have to try something. Every barge, attack!'],[28,'They’re just bouncing off it…'],[33.5,'Build capacitors round it, then overload them!'],[40,'It barely noticed.'],[45.5,'Turn the halo on it! Focus every petal and Lattice core!'],[51.5,'Is it… working?'],[56,'It’s still coming.'],[60,'No…']],
  2:[[0,'The ground is trembling again.'],[4.5,'This time we’re ready.'],[7,'Here it comes.'],[13,'Artillery, take aim…'],[15.5,'Fire!'],[24,'Keep firing!'],[32,'It’s going down!'],[36,'The Tarrasque is slain.']]};
// how far along its walk it is at time t (encounter 1), with a pause while the capacitors go up
const TQ_WALK=[[15,0],[22,.2],[31,.35],[34,.45],[41,.45],[46,.62],[57,.88],[60,1]];
function lerpTab(T,t){if(t<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(t<=T[i][0]){const [a,x]=T[i-1],[b,y]=T[i];return x+(y-x)*(t-a)/(b-a)}return T[T.length-1][1]}
function cutUI(on){let el=$('#cutUI');if(!on){if(el)el.remove();document.body.classList.remove('cutscene');return}
  if(!el){el=document.createElement('div');el.id='cutUI';el.innerHTML='<div class="cut-cap" id="cutCap"></div><div class="cut-hp" id="cutHp" hidden><span>Tarrasque</span><b id="cutHpB"></b></div><div class="cut-sh" id="cutSh" hidden></div><button class="btn cut-skip" id="cutSkip"'+(CUT&&(CUT.tester||tqSeen(CUT.kind))?'':' hidden')+'>Skip</button>';document.body.appendChild(el);
    $('#cutSkip').onclick=()=>{if(CUT)CUT.t=Math.max(CUT.t,CUT.kind===1?60:36)}}}
function cutStep(rdt){const C=CUT,M=C.mon,t0=C.t;C.t+=rdt;const t=C.t;
  // captions
  const caps=TQ_CAP[C.kind];let cap='';for(const [ts,c] of caps)if(t>=ts)cap=c;
  if(C.kind===1&&t>=22&&t<33&&!C.barges.length)cap=t<28?'Our barges… we don’t have any.':'Nothing we have can reach it.';
  if(cap!==C.cap){C.cap=cap;const e=$('#cutCap');if(e){e.textContent=cap;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}}
  // ground shaking
  C.shake=t<4?.25+.15*Math.sin(t*9):t<7?0:t<12?.9:t<15?.6:0;
  if(t>=11&&t<15){if(!C.ev.crack){C.ev.crack=1;sfx('launch',C.sx,C.sy)}if(Math.random()<.5)PARTS.push({k:'smoke',x:C.sx+(Math.random()-.5)*4,y:C.sy+(Math.random()-.5)*4,vx:(Math.random()-.5)*1.5,vy:-.4,life:2.2,max:2.2,r:.6})}
  // it bursts out
  if(t>=12.5&&!C.ev.out){C.ev.out=1;burst(C.sx,C.sy,'#ffb070',90);for(let k=0;k<30;k++){const a=Math.random()*6.283;PARTS.push({k:'smoke',x:C.sx,y:C.sy,vx:Math.cos(a)*(2+Math.random()*4),vy:Math.sin(a)*(2+Math.random()*4),life:2.6,max:2.6,r:.8})}C.flash=.6;sfx('fanfare')}
  M.sc=t<12.5?0:Math.min(1,(t-12.5)/1.6);
  if(C.kind===1)tqWalk1(C,t,rdt);else tqFight2(C,t,rdt);
  // camera: watch the Bore, then follow the beast with the Core in view
  // keep the beast in the middle of the screen whatever its shape: zoom by the shorter side, lead only a little toward the Core
  const pan=C.kind===2&&t>=13&&t<17.6&&C.panAt,short=Math.min(VW,VH),look=t<12?[C.sx,C.sy]:pan?C.panAt:[M.x+(C.cx-M.x)*.08,M.y+(C.cy-M.y)*.08],zz=Math.max(8,Math.min(40,short/(t<12?16:20)));
  const pr=pan?2.2:4;C.cam.x+=(look[0]-C.cam.x)*Math.min(1,rdt*pr);C.cam.y+=(look[1]-C.cam.y)*Math.min(1,rdt*pr);C.cam.z+=(zz-C.cam.z)*Math.min(1,rdt*1.5);
  const sh=C.shake*(.6+.4*Math.random());cam.x=C.cam.x+(Math.random()-.5)*sh;cam.y=C.cam.y+(Math.random()-.5)*sh;cam.z=C.cam.z;
  C.flash=Math.max(0,C.flash-rdt*1.2);
  if(C.kind===1&&t>=61)C.fade=Math.min(1,(t-61)/2.5);if(C.kind===2&&t>=37)C.fade=Math.min(1,(t-37)/2);
  if((C.kind===1&&t>=64)||(C.kind===2&&t>=39.5))tqEnd()}
// walking: crush whatever it steps on
const TQ_SPARE=new Set(['core','artillery','remains',...ONE_OF]);
function tqStomp(C,r){const M=C.mon;for(const b of S.bs.values()){if(C.gone.has(b.id)||TQ_SPARE.has(b.t)||b.bp)continue;const w=b.w||1;
  if(Math.hypot(b.x+w/2-M.x,b.y+w/2-M.y)<r+w*.45){C.gone.add(b.id);C.rub.push({x:b.x,y:b.y,w,sd:b.id*7919%997,belt:b.t==='belt'});if(w>1||Math.random()<.35){burst(b.x+w/2,b.y+w/2,'#ffb070',w>1?26:8);if(Math.random()<.6)PARTS.push({k:'smoke',x:b.x+w/2,y:b.y+w/2,vx:(Math.random()-.5),vy:-.3,life:2,max:2,r:.5*w})}}}}
function tqPrints(C){const M=C.mon;if(M.sc<1)return;const d=Math.hypot(M.x-(C.lpx||M.x),M.y-(C.lpy||M.y));C.trav=(C.trav||0)+d;C.lpx=M.x;C.lpy=M.y;
  if(C.trav>=1.3){C.trav=0;C.side=-(C.side||1);const ca=Math.cos(M.ang),sa=Math.sin(M.ang),u=1.25,fw=(C.side>0?1.6:-1.5)*u,lat=C.side*2.1*u;
    C.prints.push({x:M.x+ca*fw-sa*lat,y:M.y+sa*fw+ca*lat,a:M.ang});if(C.prints.length>80)C.prints.shift()}}
function tqWalk1(C,t,rdt){tqPrints(C);const M=C.mon,f=lerpTab(TQ_WALK,t),nx=C.sx+(C.cx-C.sx)*f,ny=C.sy+(C.cy-C.sy)*f,mv=Math.hypot(nx-M.x,ny-M.y);
  // a little sway so it doesn't walk on rails
  const sw=Math.sin(t*.7)*1.2*f*(1-f);M.x=nx+Math.cos(M.ang+1.571)*sw;M.y=ny+Math.sin(M.ang+1.571)*sw;M.step+=mv*1.6;if(M.sc>=1)tqStomp(C,2.6);
  M.hit=Math.max(0,M.hit-rdt*2);
  // barges dive in, sting it, get swatted
  if(t>=22&&t<33)for(const [i,B0] of C.barges.entries()){const k=(t-22)/11,o=B0.o=B0.o||{x:B0.x,y:B0.y,dead:0},ring=4.5+((i%3)*.7),a=t*1.6+i*6.283/C.barges.length;
    if(k<.25){const e=k/.25;o.x=B0.x+(M.x+Math.cos(a)*ring-B0.x)*e;o.y=B0.y+(M.y+Math.sin(a)*ring-B0.y)*e}
    else if(k<.6+((((a-M.ang+Math.PI)%6.283)+6.283)%6.283)/6.283*.08){if(!C.swipe&&k>=.58)C.swipe=t;o.x=M.x+Math.cos(a)*ring;o.y=M.y+Math.sin(a)*ring;if(Math.random()<.15){C.fx.push({k:'tracer',x:o.x,y:o.y,tx:M.x+(Math.random()-.5)*2,ty:M.y+(Math.random()-.5)*2,life:.18});M.hit=.3}}
    else if(!o.dead){C.swipe=C.swipe||t;o.dead=1;o.vx=Math.cos(a)*14;o.vy=Math.sin(a)*14;o.spin=0;burst(o.x,o.y,'#ffd27a',22);sfx('tick')}
    else{o.x+=o.vx*rdt;o.y+=o.vy*rdt;o.vx*=1-rdt;o.vy*=1-rdt;o.spin+=rdt*12;if(!o.boom&&Math.hypot(o.vx,o.vy)<5){o.boom=1;burst(o.x,o.y,'#ff7a3a',30)}}}
  // capacitors: pulses build a ring of banks, they charge, then blow
  if(t>=33.5&&t<41&&!C.ev.boom){if(!C.caps.length)for(let k=0;k<8;k++){const a=k/8*6.283;C.caps.push({x:M.x+Math.cos(a)*4.2-1,y:M.y+Math.sin(a)*4.2-1,p:0})}
    for(const [k,c] of C.caps.entries()){const due=33.8+k*.35;if(t>=due&&c.p<1){c.p=Math.min(1,(t-due)/1.2);if(Math.random()<.4)C.fx.push({k:'pulse',x:C.cx+(c.x+1-C.cx)*c.p,y:C.cy+(c.y+1-C.cy)*c.p,life:.25})}}
    if(t>=38.6&&!C.ev.boom){C.ev.boom=1;for(const c of C.caps){burst(c.x+1,c.y+1,'#7ff0d0',40);PARTS.push({k:'smoke',x:c.x+1,y:c.y+1,vx:0,vy:-.3,life:2.4,max:2.4,r:1})}C.caps.length=0;C.flash=.8;M.hit=1;sfx('launch',M.x,M.y)}}
  // the halo lens: petals and Lattice cores pour down into a lens, and a burning beam hits it
  if(t>=45.5&&t<58){const lx=M.x,ly=M.y-7;C.lens=Math.min(1,(t-45.5)/3)*(t>56.5?Math.max(0,(58-t)/1.5):1);M.burn=t>48?Math.min(1,(t-48)/3)*C.lens:0;
    if(Math.random()<.3){const a=Math.random()*6.283,r=14+Math.random()*6;PARTS.push({k:Math.random()<.35?'lattice':'petal',x:lx+Math.cos(a)*r,y:ly+Math.sin(a)*r*.5-6,vx:-Math.cos(a)*r/1.6,vy:-(Math.sin(a)*r*.5-6)/1.6+5,life:1.6,max:1.6})}
    if(M.burn>.2&&Math.random()<.5)burst(M.x+(Math.random()-.5)*2,M.y+(Math.random()-.5)*2,'#ff9a45',3)}else C.lens=0;
  // the Core
  if(t>=60&&!C.ev.core){C.ev.core=1;const core=S.bs.get(C.coreId);if(core){C.gone.add(core.id);burst(C.cx,C.cy,'#f3c25a',160);burst(C.cx,C.cy,'#c99bff',120);for(let k=0;k<40;k++){const a=Math.random()*6.283;PARTS.push({k:'smoke',x:C.cx,y:C.cy,vx:Math.cos(a)*(3+Math.random()*5),vy:Math.sin(a)*(3+Math.random()*5),life:3,max:3,r:1.2})}}C.flash=1;C.shake=1.5;sfx('launch',C.cx,C.cy)}
  if(t>=60)C.shake=Math.max(0,1.5-(t-60)*.6)}
function tqFight2(C,t,rdt){const M=C.mon;tqPrints(C);
  if(!C.panAt){const real=C.guns.filter(g=>g[2]);const G=real.length?real:C.guns;let best=G[0],bn=-1;for(const g of G){let n=0;for(const h of G)if(Math.hypot(h[0]-g[0],h[1]-g[1])<10)n++;if(n>bn){bn=n;best=g}}C.panAt=[best[0],best[1]]}
  // it keeps marching on the Core under fire, crushing what it steps on, until the shells bring it down well short
  // of the Core (pulses rebuild the wreckage afterwards)
  if(C.fmax==null){const D=Math.hypot(C.cx-C.sx,C.cy-C.sy);C.fmax=Math.max(0,Math.min(.8,(D-10)/D))}
  const f=t<14?0:Math.min(C.fmax,C.fmax*(t-14)/20);
  if(!M.dead){const nx=C.sx+(C.cx-C.sx)*f,ny=C.sy+(C.cy-C.sy)*f,mv=Math.hypot(nx-M.x,ny-M.y),sw=Math.sin(t*.7)*.8*f;M.x=nx+Math.cos(M.ang+1.571)*sw;M.y=ny+Math.sin(M.ang+1.571)*sw;M.step+=mv*1.6+rdt*.3;if(M.sc>=1)tqStomp(C,2.6)}
  M.hit=Math.max(0,M.hit-rdt*2.5);
  // twelve volleys from every battery; each shell arcs over the moon and lands on it
  // twelve volleys; every battery fires in each (up to 200 shown at once), and each shell drawn stands for its share
  // of the real total, so the counter ends exactly on the shells this kill uses
  const V=12,NV=Math.max(36,Math.min(C.guns.length,200)),TOT=V*NV;
  if(t>=15.5&&!M.dead){const k=Math.floor((t-15.5)/1.45);if(k<V&&!C.ev['v'+k]){C.ev['v'+k]=1;
      for(let i=0;i<NV;i++){const g=C.guns[(i+k*13)%C.guns.length],dl=(i%20)*.04,idx=k*NV+i,rep=Math.round(C.need*(idx+1)/TOT)-Math.round(C.need*idx/TOT);C.shells.push({x0:g[0],y0:g[1],t:-dl,T:(k===0?2.4:1.1)+Math.random()*.4,ox:(Math.random()-.5)*3,oy:(Math.random()-.5)*3,rep});if(g[2])C.mf.set(g[2].id,t+dl)}
      sfx('launch',C.cx,C.cy)}}
  for(let i=C.shells.length-1;i>=0;i--){const s0=C.shells[i];const was=s0.t;s0.t+=rdt;if(was<0&&s0.t>=0)C.fired=Math.min(C.need,C.fired+(s0.rep||0));if(s0.t>=s0.T){C.shells.splice(i,1);if(C.booms.length<70)C.booms.push({x:M.x+s0.ox,y:M.y+s0.oy,t:0,r:.8+Math.random()*.7});burst(M.x+s0.ox,M.y+s0.oy,Math.random()<.5?'#ffd27a':'#ff7a3a',10);if(Math.random()<.25)PARTS.push({k:'smoke',x:M.x+s0.ox,y:M.y+s0.oy,vx:(Math.random()-.5),vy:-.4,life:1.6,max:1.6,r:.6});M.hit=.6;if(!M.dead)M.hp=Math.max(0,M.hp-1/TOT)}}
  C.shake=Math.max(C.shake,C.shells.length?.35:0);
  if(M.hp<=0&&!M.dead){M.dead=t;C.flash=.7;burst(M.x,M.y,'#ffb070',140);for(let k=0;k<36;k++){const a=Math.random()*6.283;PARTS.push({k:'smoke',x:M.x,y:M.y,vx:Math.cos(a)*(2+Math.random()*3),vy:Math.sin(a)*(2+Math.random()*3),life:3,max:3,r:1})}sfx('fanfare')}
  for(let i=C.booms.length-1;i>=0;i--){C.booms[i].t+=rdt;if(C.booms[i].t>.7)C.booms.splice(i,1)}
  if(t>=34&&!M.dead){M.hp=0;C.fired=C.need}
  const hp=$('#cutHp'),hb=$('#cutHpB'),shl=$('#cutSh');if(hp){hp.hidden=t<15.5;hb.style.width=(M.hp*100)+'%'}if(shl){shl.hidden=t<15.5;shl.textContent=`Shells fired ${fmtN(C.fired)} / ${fmtN(shellsNeed())}`}}
function tqEnd(){const C=CUT;CUT=null;TQ_TEST=C.tester;if(!C.tester){META.tqSeen=META.tqSeen||{};META.tqSeen[C.kind]=1;saveMeta()}cutUI(false);cam.x=C.cam0.x;cam.y=C.cam0.y;cam.z=C.cam0.z;clampCam();
  if(C.kind===1){
    if(!C.tester&&tqState()<1)setTq(1);
    tqLost()}
  else{
    if(!C.tester){setTq(2);META.tqK=META.tqK||{};META.tqK[CUR]=tqKills()+1;saveMeta();
      // the shells this kill used come out of the batteries, fullest first
      let need=C.need;const bats=[...S.bs.values()].filter(b=>b.t==='artillery'&&!b.bp).sort((a,b)=>(b.n||0)-(a.n||0));for(const b of bats){if(need<=0)break;const u=Math.min(b.n||0,need);b.n=(b.n||0)-u;need-=u}}
    let wreck=0;if(!C.tester){for(const id of C.gone){const b=S.bs.get(id);if(!b||b.bp)continue;b.bp=true;delete b.mat;if(b.t==='belt')b.items=[];if(b.lanes)b.lanes=b.lanes.map(()=>[]);wreck++}if(wreck)dirty=true}
    S.relics=S.relics||[];const fang=!C.tester&&!S.relics.includes('slayer');if(fang)S.relics.push('slayer');const lrune=!C.tester&&runeAge()?runeGrant():null;
    const spot=C.tester?null:tqRemainsSpot(C.mon.x,C.mon.y);if(spot&&!C.tester){const r=place('remains',spot[0],spot[1],0,true);if(r&&typeof r==='object')r.bp=false}
    save();openModal(`<span class="eyebrow">Victory</span><h1>The Tarrasque is slain</h1><p>${fmtN(C.need)} shells, and it finally fell. It will be back when a Bore next reaches the heart, harder to kill: ${fmtN(shellsNeed())} shells next time.</p>${wreck?`<p>It crushed ${wreck} building${wreck===1?'':'s'} on its way in. Pulses are already rebuilding ${wreck===1?'it':'them'}, free of charge.</p>`:''}${spot?'<p>Its <strong>remains</strong> lie where it fell. Every Drill touching them mines Starseeds and Nova shards straight to the Core.</p>':''}${fang?`<p>And for the slayer, a Relic like no other:</p><div class="ms-list">${relicCard('slayer','')}</div>`:''}${lrune?`<p>From its hoard, a rune: <strong>${runeName(lrune)}</strong>.</p>`:''}${C.tester?'<p class="desc">Tester run: nothing was spent or given.</p>':''}<button class="btn primary" data-tq="win">Onward</button>`);
    if(!C.tester)setTimeout(heartReward,600)}}
function tqLost(){openModal(`<span class="eyebrow">Deep Core Bore</span><h1>The moon is lost</h1><p>The Tarrasque crushed the Core and slid back into the deep. Nothing we built could stop it.</p><p>You can <strong>Ascend</strong> and start fresh on a new moon, with your Starseeds as usual. There, we’ll have artillery ready to develop.</p><p>Or you can <strong>turn back time</strong> to just before the Bore reached the heart and keep this moon. The Bore drops back a stage, and Artillery is yours to build right here.</p>
      <div class="actions">${TQ_TEST?'<button class="btn primary" data-tq="win">Back to the game (tester run)</button>':'<button class="btn primary" data-tq="asc">Ascend</button><button class="btn" data-tq="back">Turn back time</button>'}</div>`);TQ_PEND=TQ_TEST?0:1}
function tqRemainsSpot(x,y){for(let r=0;r<30;r++)for(let a=0;a<Math.max(1,r*6);a++){const an=a/Math.max(1,r*6)*6.283,px=Math.round(x+Math.cos(an)*r-2.5),py=Math.round(y+Math.sin(an)*r-2.5);let ok=true;
  for(let j=0;j<5&&ok;j++)for(let i=0;i<5;i++){const xx=px+i,yy=py+j;if(!inLim(xx,yy)||S.grid[yy*W+xx]){ok=false;break}}if(ok)return [px,py]}return null}
function tqChoice(k){closeModal();
  if(k==='back'){const G=S.mega&&S.mega.bore;if(G&&G.st>=MEGA.bore.stages){G.st=MEGA.bore.stages-1;G.have={}}save();artilleryNews();showToast('Time turned back. The Bore is a stage short of the heart.')}
  else if(k==='asc'){showAscension()}}
// the Remains: Drills touching it mine Starseeds and Nova shards straight to the Core
function remainsTick(b,dt){b.acc=(b.acc||0)+dt;if(b.acc<1)return;const t=b.acc;b.acc=0;let n=0;
  for(const q of S.bs.values()){if((q.t!=='drill'&&q.t!=='deepdrill')||q.bp)continue;const w=q.w||1;if(q.x+w>=b.x&&q.x<=b.x+5&&q.y+w>=b.y&&q.y<=b.y+5&&!(q.x+w<=b.x&&q.y+w<=b.y))n+=q.t==='deepdrill'?4:1}
  b.dn2=n;if(!n)return;S.asc=S.asc||{n:0,seeds:0,total:0};b.sf=(b.sf||0)+.5*n*t;const sd=Math.floor(b.sf);if(sd){b.sf-=sd;S.asc.seeds=(S.asc.seeds||0)+sd;S.asc.total=(S.asc.total||0)+sd;b.sd=(b.sd||0)+sd}b.nv=(b.nv||0)+n*t/600;if(b.nv>=1){const k=Math.floor(b.nv);b.nv-=k;addInv('nova',k)}}
// the beast itself, drawn from above: armoured shell, spined back, heavy tail, four stamping legs and a horned head
function drawTarr(g,z){const C=CUT;if(!C)return;const M=C.mon;
  // rubble where buildings stood, and the beast's three-toed prints
  for(const r of C.rub){const x0=w2sx(r.x),y0=w2sy(r.y),W0=r.w*z;if(x0>VW||y0>VH||x0+W0<0||y0+W0<0)continue;g.fillStyle='rgba(18,12,10,.45)';g.fillRect(x0+W0*.05,y0+W0*.05,W0*.9,W0*.9);
    const n=r.belt?2:3+r.w*2;for(let k=0;k<n;k++){const a=((r.sd*31+k*97)%100)/100,b0=((r.sd*17+k*53)%100)/100,q=W0*(.12+.18*(((r.sd+k*13)%10)/10));g.fillStyle=k%3===0?'#6a6380':k%3===1?'#4a4560':'#8a7a68';g.save();g.translate(x0+W0*(.15+.7*a),y0+W0*(.15+.7*b0));g.rotate(a*6);g.fillRect(-q/2,-q/2,q,q*.7);g.restore()}}
  for(const q of C.guns)if(q[2]&&q[2].ghost)drawMachine(g,q[2],w2sx(q[2].x),w2sy(q[2].y),z);
  for(const p of C.prints){const x0=w2sx(p.x),y0=w2sy(p.y);if(x0<-z*2||y0<-z*2||x0>VW+z*2||y0>VH+z*2)continue;g.save();g.translate(x0,y0);g.rotate(p.a);g.fillStyle='rgba(14,10,8,.5)';g.beginPath();g.ellipse(0,0,z*.55,z*.4,0,0,7);g.fill();for(const c of [-.4,0,.4]){g.beginPath();g.ellipse(z*.7,z*c,z*.18,z*.1,c*.6,0,7);g.fill()}g.restore()}
  if(M.sc<=0)return;
  const sx=w2sx(M.x),sy=w2sy(M.y),u=z*1.25*M.sc,T=C.t,dying=M.dead?Math.min(1,(T-M.dead)/2.5):0;
  g.save();g.translate(sx,sy);g.rotate(M.ang);
  if(dying){g.globalAlpha=1-dying*.4;g.scale(1,1-dying*.25)}
  // shadow
  g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(u*.4,u*.5,u*4.6,u*2.6,0,0,7);g.fill();
  // tail: a curving chain of plates
  const sw=C.swipe&&T>C.swipe?Math.sin((T-C.swipe)*7)*2.4*Math.exp(-(T-C.swipe)*1.4):0,tw=Math.sin(T*2+M.step*.3)*.35+sw;let px=-u*2.6,py=0,pa=Math.PI;
  for(let k=0;k<7;k++){pa+=tw*.18;px+=Math.cos(pa)*u*.75;py+=Math.sin(pa)*u*.75;const r=u*(.85-k*.1);g.fillStyle=k%2?'#3e3122':'#4b3b28';g.beginPath();g.ellipse(px,py,r*1.1,r,pa,0,7);g.fill();g.strokeStyle='#1c140c';g.lineWidth=u*.08;g.stroke();
    g.fillStyle='#d9ccb2';g.beginPath();g.moveTo(px+Math.cos(pa+1.571)*r*.2,py+Math.sin(pa+1.571)*r*.2);g.lineTo(px-Math.cos(pa+1.571)*r*.2,py-Math.sin(pa+1.571)*r*.2);g.lineTo(px+Math.cos(pa)*r*.9,py+Math.sin(pa)*r*.9);g.fill()}
  // legs, stamping in turn
  for(const [lx,side,ph] of [[1.6,1,0],[1.6,-1,Math.PI],[-1.5,1,Math.PI],[-1.5,-1,0]]){const st=Math.sin(M.step+ph)*.45,ly=side*u*2.1;
    g.fillStyle='#35291c';g.beginPath();g.ellipse(u*(lx+st),ly,u*.85,u*.6,0,0,7);g.fill();g.strokeStyle='#1c140c';g.lineWidth=u*.08;g.stroke();
    g.fillStyle='#d9ccb2';for(const c of [-.35,0,.35]){g.beginPath();g.moveTo(u*(lx+st+.6),ly+u*c);g.lineTo(u*(lx+st+1.05),ly+u*c*1.2);g.lineTo(u*(lx+st+.6),ly+u*(c+.12));g.fill()}}
  // body: a great domed carapace
  const gr=g.createRadialGradient(-u*.6,-u*.6,u*.4,0,0,u*3.4);gr.addColorStop(0,'#7a6244');gr.addColorStop(.6,'#55432e');gr.addColorStop(1,'#2e2418');
  g.fillStyle=gr;g.beginPath();g.ellipse(0,0,u*3.3,u*2.2,0,0,7);g.fill();g.strokeStyle='#1c140c';g.lineWidth=u*.12;g.stroke();
  // overlapping plates
  g.strokeStyle='rgba(28,20,12,.75)';g.lineWidth=u*.07;for(let k=-2;k<=2;k++){g.beginPath();g.ellipse(u*k*1.05,0,u*.9,u*1.9-Math.abs(k)*u*.3,0,-1.4,1.4);g.stroke()}
  // spines down the back
  for(let k=-3;k<=3;k++){const x0=u*k*.85,h=u*(.75-Math.abs(k)*.08);for(const sd of [-1,1]){g.fillStyle='#e6dcc6';g.beginPath();g.moveTo(x0-u*.25,sd*u*.25);g.lineTo(x0+u*.25,sd*u*.25);g.lineTo(x0+u*.05,sd*(u*.25+h));g.closePath();g.fill();g.strokeStyle='#5b4c36';g.lineWidth=u*.05;g.stroke()}}
  // head: wedge, horns, glowing eyes, jaw that opens when it roars
  const roar=(T>12.5&&T<15)||(C.kind===1&&T>60)||(M.dead&&dying<.6)?.6:.15+.1*Math.sin(T*3);
  g.fillStyle='#4b3b28';g.beginPath();g.moveTo(u*2.9,-u*1.05);g.quadraticCurveTo(u*4.9,-u*.9,u*5.4,-u*roar*.4);g.lineTo(u*5.4,u*roar*.4);g.quadraticCurveTo(u*4.9,u*.9,u*2.9,u*1.05);g.closePath();g.fill();g.strokeStyle='#1c140c';g.lineWidth=u*.1;g.stroke();
  if(roar>.3){g.fillStyle='#2a0f0a';g.beginPath();g.moveTo(u*4.3,0);g.lineTo(u*5.4,-u*roar*.38);g.lineTo(u*5.4,u*roar*.38);g.fill()}
  g.fillStyle='#e6dcc6';for(const sd of [-1,1]){g.beginPath();g.moveTo(u*3.4,sd*u*.75);g.quadraticCurveTo(u*3.3,sd*u*1.9,u*2.4,sd*u*2.3);g.lineTo(u*3.0,sd*u*.95);g.closePath();g.fill();g.strokeStyle='#5b4c36';g.lineWidth=u*.06;g.stroke()}
  const ey=dying?Math.max(0,1-dying*1.5):1;for(const sd of [-1,1]){const ex=u*4.25,eyy=sd*u*.48;g.globalCompositeOperation='lighter';const R=u*.7;g.globalAlpha=.8*ey;g.drawImage(glowSpr('#ff5a2a'),ex-R,eyy-R,R*2,R*2);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=`rgba(255,${180*ey|0},90,${ey})`;g.beginPath();g.ellipse(ex,eyy,u*.2,u*.12,0,0,7);g.fill()}
  // hit flashes and burning from the lens
  if(M.hit>0||M.burn>0){g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(.45,M.hit*.4+M.burn*.35);g.fillStyle=M.burn>M.hit?'#ff6a2a':'#ffffff';g.beginPath();g.ellipse(0,0,u*3.3,u*2.2,0,0,7);g.fill();g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  g.restore();
  // barges (encounter 1)
  for(const [i,B0] of C.barges.entries()){const o=B0.o;if(!o||o.boom&&Math.hypot(o.vx,o.vy)<5)continue;drawShuttle(g,z*1.7,w2sx(o.x),w2sy(o.y),o.dead?o.spin:Math.atan2(M.y-o.y,M.x-o.x),i,!o.dead,false)}
  // capacitor banks
  for(const c of C.caps){if(c.p<=0)continue;g.globalAlpha=Math.min(1,c.p*1.5);drawMachine(g,{t:'capacitor',x:c.x,y:c.y,w:2,d:0},w2sx(c.x),w2sy(c.y),z);if(C.t>37){const R=z*(1+((C.t-37)/1.6)*1.4);g.globalCompositeOperation='lighter';g.globalAlpha=.25+.5*Math.random();g.drawImage(glowSpr('#7ff0d0'),w2sx(c.x+1)-R,w2sy(c.y+1)-R,R*2,R*2);g.globalCompositeOperation='source-over'}g.globalAlpha=1}
  // short-lived effects: tracers and pulses
  g.globalCompositeOperation='lighter';for(let i=C.fx.length-1;i>=0;i--){const e=C.fx[i];e.life-=1/60;if(e.life<=0){C.fx.splice(i,1);continue}
    if(e.k==='tracer'){g.strokeStyle='rgba(255,220,140,.9)';g.lineWidth=Math.max(1,z*.08);g.beginPath();g.moveTo(w2sx(e.x),w2sy(e.y));g.lineTo(w2sx(e.tx),w2sy(e.ty));g.stroke()}
    else{const R=z*.35;g.drawImage(glowSpr('#7ff0d0'),w2sx(e.x)-R,w2sy(e.y)-R,R*2,R*2)}}
  // the lens and its beam
  if(C.lens>0){const lx=w2sx(M.x),ly=w2sy(M.y-7),R=z*2.6*C.lens;g.globalAlpha=.3*C.lens;g.drawImage(glowSpr('#fff0c0'),lx-R,ly-R,R*2,R*2);g.globalAlpha=1;
    g.strokeStyle=`rgba(255,240,200,${.6*C.lens})`;g.lineWidth=z*.15;g.beginPath();g.ellipse(lx,ly,z*2.4,z*.8,0,0,7);g.stroke();
    if(M.burn>0){g.strokeStyle=`rgba(255,200,120,${.45+.4*Math.random()})`;g.lineWidth=z*(.3+.5*M.burn);g.beginPath();g.moveTo(lx,ly);g.lineTo(sx,sy);g.stroke();g.strokeStyle='rgba(255,255,240,.9)';g.lineWidth=z*.12;g.stroke()}}
  // shells arcing in (encounter 2)
  // shells: a hot white core with a fiery, fading trail along its arc
  const arc=(s0,k)=>[s0.x0+(M.x+s0.ox-s0.x0)*k,s0.y0+(M.y+s0.oy-s0.y0)*k-Math.sin(k*Math.PI)*12];
  for(const s0 of C.shells){if(s0.t<0)continue;const k=s0.t/s0.T,[x,y]=arc(s0,k);
    for(let j=6;j>=1;j--){const [ax,ay]=arc(s0,Math.max(0,k-j*.018)),[bx,by]=arc(s0,Math.max(0,k-(j-1)*.018));g.strokeStyle=`rgba(255,${150+j*12},${60+j*10},${.55*(1-j/7)})`;g.lineWidth=Math.max(1,z*(.3-j*.035));g.beginPath();g.moveTo(w2sx(ax),w2sy(ay));g.lineTo(w2sx(bx),w2sy(by));g.stroke()}
    const R=z*.7;g.drawImage(glowSpr('#ffb070'),w2sx(x)-R,w2sy(y)-R,R*2,R*2);g.fillStyle='#fffbe8';g.beginPath();g.arc(w2sx(x),w2sy(y),Math.max(1.5,z*.12),0,7);g.fill()}
  // impacts: a fireball, a white flash core and a shock ring racing outward
  for(const b0 of C.booms){const k=b0.t/.7,x=w2sx(b0.x),y=w2sy(b0.y),R=z*b0.r*(.6+k*1.4);
    const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(255,250,230,${.9*(1-k)})`);gr.addColorStop(.35,`rgba(255,170,70,${.75*(1-k)})`);gr.addColorStop(1,'rgba(200,60,20,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,R,0,7);g.fill();
    g.strokeStyle=`rgba(255,230,190,${.6*(1-k)})`;g.lineWidth=Math.max(1,z*.12*(1-k));g.beginPath();g.arc(x,y,z*b0.r*(.4+k*2.6),0,7);g.stroke()}
  g.globalCompositeOperation='source-over';
  // flash and fade
  if(C.flash>0){g.fillStyle=`rgba(255,250,235,${C.flash*.7})`;g.fillRect(0,0,VW,VH)}
  if(C.fade>0){g.fillStyle=`rgba(6,4,12,${C.fade})`;g.fillRect(0,0,VW,VH)}}

// ================= boot =================
let lastT=performance.now(),acc=0,hudAcc=0,orAcc=0,saveAcc=0,playAcc=0;
// play time: real seconds with the game open and visible, per save slot (offline time isn't counted)
function playTick(rdt){if(document.hidden)return;playAcc+=rdt;if(playAcc>=15){META.play=META.play||{};META.play[CUR]=(META.play[CUR]||0)+playAcc;playAcc=0;saveMeta()}}
function playTime(k){const P=META.play||{};return k?(P[k]||0)+(k===CUR?playAcc:0):Object.values(P).reduce((a,b)=>a+b,0)+playAcc}
// frame timing: a rolling average of how long the simulation and the drawing take, for the tester readout
const PERF={fps:60,sim:0,ren:0,steps:0,parts:0};
function perfNote(rdt,n,ms,mr){const k=.05;if(rdt>0)PERF.fps+=(1/rdt-PERF.fps)*k;PERF.sim+=(ms-PERF.sim)*k;PERF.ren+=(mr-PERF.ren)*k;PERF.steps+=(n-PERF.steps)*k;PERF.parts=PARTS.length}
function frame(now){
  if(STOPPED)return;relFresh();
  const rdt=Math.min(.1,(now-lastT)/1000);lastT=now;playTick(rdt);
  if(DEF.isOpen){DEF.frame(rdt);requestAnimationFrame(frame);return}
  if(CUT){try{cutStep(rdt);if(CUT)render(rdt)}catch(e){CUT=null;cutUI(false);crashed(e)}requestAnimationFrame(frame);return}
  acc+=rdt*speed*paceMul();const STEP=STEP_DT;let n=0;const pt0=performance.now();
  try{while(acc>=STEP&&n<15){sim(STEP);acc-=STEP;n++}if(n>=15)acc=0}catch(e){acc=0;crashed(e)}
  const pt1=performance.now();
  try{
  if(dirty){recalc();dirty=false}
  render(rdt);perfNote(rdt,n,pt1-pt0,performance.now()-pt1);coachFrame(rdt);
  hudAcc+=rdt;if(hudAcc>.25){hudAcc=0;hudTick()}
  orAcc+=rdt;if(orAcc>.08){orAcc=0;drawOrrery()}
  saveAcc+=rdt;if(saveAcc>8){saveAcc=0;save()}
  }catch(e){crashed(e)}
  requestAnimationFrame(frame);
}
// Test hook, only on a local dev server
if(/^(localhost|127\.)/.test(location.hostname))window.__hf={get COACH(){return COACH},tileAt:(x,y)=>tileAt(x,y),get tool(){return tool},get PERF(){return PERF},photoStart,photoEnd,photoShot,get PHOTO(){return PHOTO},late,ascGate,showSaves,cloudSync,ascTab:t=>{TAB.asc=t;showAscension()},ascSeeds,dustGain,canNova,snOpen,runeSlots,voyN,snCharts,minDn,PARTS,worth,setDense,minDn,get TT(){return TT},accept,save,serialize,grantOffline,astLiveList,renderSheet,mkAccept,deliver,get STAT(){return STAT},dupP:()=>dupP(),drillMult,startPaste,get PASTE(){return PASTE},tq:(k,real)=>tqStart(k,!real),get tqS(){return tqState()},get DEF(){return DEF},gridMul,relicOffer,baneN,deliver,get TIN(){return TIN},refRatio,costOf,solarMul,isUnl,doVoyage,showStarPick,astTick,landfall,get ORE(){return ORE},voyCharts,batIn:(b,t)=>accept(b,t,3),sim,removeB,get BV(){return BV},dVal,get PW(){return PW},showHalo,selIds:ids=>{SELB=ids;openSelSheet()},padNeed,padLaunch,padAccept,swarmUp,cargoN,showAscension,openSheet,padFuel,megaAccept,megaLv,showGalaxy,galNodes,galReach,galPerk,modSeedMul,showCandyShop,showTitle,saveBlueprint,captureLayout,showBlueprints,dailyToday,VAL,get META(){return META},get CUR(){return CUR},relStat,get S(){return S},place,cam,at,novaFound,doAscend,refRatio,refreshSeeds,growCore,get SEEDS(){return SEEDS},get RES(){return RES},get RES0(){return RES0},get ORE(){return ORE},dupP,veinMul,coreKW,cmdPts,drillR,setSpeed:v=>{speed=v},TECH,showResearch,showAscension,showDailyEnd,claimDaily,readSlot,startRun:(k,d)=>startRun(k,d),dailyData:()=>dailyData(),padLoad,ringUp,labRate,grantTech,setTool,buildDock,railRoutes,showMilestones,showRelicPick,orbDone,late,openSheet,renderSheet,recalc,MISSIONS};
const DEF=makeDefense({quiet:on=>defAudio(on),sfx:k=>sfx(k),sfxV:(k,v,p)=>sfxV(k,v,p),toast:t=>showToast(t),META,saveMeta,cmdLv:k=>(META.cmd||{})[k]||0,candyFor:evCandy,onExit:()=>{lastT=performance.now();showTitle()},showCandyShop:()=>showCandyShop()});
// If something throws, stop autosaving (so a half-loaded game never overwrites a good save), keep the game
// drawing, and show what went wrong with a way to copy the save as it was on this device.
var CRASHED=null;
function crashed(e){if(CRASHED)return;CRASHED=e;try{console.error(e)}catch(_){}
  const at=((e&&e.stack)||'').split('\n').slice(1,3).map(l=>l.trim().replace(/^at /,'').replace(/https?:\/\/[^ )]*\//g,'')).join(' ← ');
  const d=document.createElement('div');d.id='crash';d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:9999;background:#3a1626;color:#fff;border:2px solid #ff7a8a;border-radius:14px;padding:12px 14px;font:14px/1.4 system-ui,sans-serif;max-height:70vh;overflow:auto';
  d.innerHTML=`<b>Something went wrong.</b> Saving is paused, so your last good save on this device is untouched.<br><span style="font-family:monospace;font-size:12px;opacity:.85;word-break:break-word">${String(e&&e.message||e).replace(/</g,'&lt;')}<br>${at.replace(/</g,'&lt;')}</span><br>Please copy your save code and send it with this message. <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button id="crashCopy" style="flex:1;min-height:40px;border-radius:10px;border:0;background:#ffd77a;font-weight:700">Copy save code</button><button id="crashReload" style="flex:1;min-height:40px;border-radius:10px;border:0;background:#fff">Reload</button></div><textarea id="crashCode" readonly style="width:100%;margin-top:8px;height:60px;display:none;font-size:11px"></textarea>`;
  document.body.appendChild(d);
  d.querySelector('#crashReload').onclick=()=>location.reload();
  d.querySelector('#crashCopy').onclick=async()=>{let raw=null;try{raw=localStorage.getItem(CUR)}catch(_){}const c=await encodeSave(raw||undefined);const ta=d.querySelector('#crashCode');ta.style.display='block';ta.value=c+'\n\n'+String(e&&e.message)+' | '+at;ta.select();try{await navigator.clipboard.writeText(ta.value);d.querySelector('#crashCopy').textContent='Copied'}catch(_){d.querySelector('#crashCopy').textContent='Select the text below and copy it'}};
}
window.addEventListener('error',ev=>{if(/\/src\//.test(ev.filename||''))crashed(ev.error||ev.message)});
let booted=false;
function boot(data){
  if(booted)return;booted=true;
  resize();makeStars();makeSprites();makeBuildingIcons();onArt(()=>{CHUNKS.clear();makeBuildingIcons();if(S&&S.bs)buildDock()});loadArt();
  let hadAny=false;try{hadAny=Object.keys(localStorage).some(k=>k.startsWith('halo-foundry'))}catch(_){}
  let isNew=false;try{isNew=start(data)}catch(e){crashed(e)}
  if(!hadAny){try{if(!localStorage.getItem('halo-foundry-beltmode')){beltMode='route';localStorage.setItem('halo-foundry-beltmode','route')}}catch(_){}
    if(ON_OLD)ioReady().then(ok=>{if(!ok)return;RESTORING=true;try{Object.keys(localStorage).filter(k=>k.startsWith('halo-foundry')).forEach(k=>localStorage.removeItem(k))}catch(_){}location.replace('https://halofoundry.io/')})}
  let seenIntro=false;try{seenIntro=!!localStorage.getItem(SAVE_KEY+'-intro')}catch(_){}
  if(isNew&&!seenIntro){showWelcome();try{localStorage.setItem(SAVE_KEY+'-intro','1')}catch(_){}}
  else showTitle();
  if(S.relicPick)whenIdle(()=>{if(S.relicPick)showRelicPick()});
  // a save whose road record had dropped an earlier Voyage: say what was added back
  if(HELMREF){const n=HELMREF;HELMREF=0;save();whenIdle(()=>openModal(`<span class="eyebrow">The Helm</span><h1>Ancestral shop refunded</h1><p>Ancestral shop has left the Helm: Voyages now always start the Starseed shop over. Its <strong>${n} Starcharts</strong> are back for you to spend (Powers → Ascension → Voyage).</p><button class="btn primary" data-close>Got it</button>`))}
  if(ROADFIX&&ROADFIX.length){const ks=ROADFIX.slice();ROADFIX=null;save();whenIdle(()=>openModal(`<span class="eyebrow">Voyage roads</span><h1>Road record repaired</h1><p>Your save had lost track of an earlier Voyage, so some roads were counted too few times. From your Voyage history you now carry: <strong>${Object.keys(voyRoads()).filter(k=>PATHS[k]&&roadLv(k)).map(k=>PATHS[k].n+(roadLv(k)>1?' ×'+roadLv(k):'')).join(', ')}</strong>.</p>${ks.includes('float')&&minDn()>=2?'<p>Low-gravity twice makes <strong>Packed</strong> the minimum: every drill, machine and dock now runs Packed.</p>':''}<p>Rewards for a road taken more than once double each time, so those count too.</p><button class="btn primary" data-close>Got it</button>`))}
  if(S.chOffer)whenIdle(showChReward);
  const sn=seenN();
  if(isNew||sn>=LATEST)markSeen();
  else setTimeout(()=>{const go=()=>{if(!elModal.hidden){setTimeout(go,1000);return}showNews(sn||LATEST-1)};go()},900);
  setTimeout(()=>{savesBoot().catch(()=>{})},4000);
  requestAnimationFrame(t=>{lastT=t;frame(t)});
}
window.addEventListener('resize',()=>{resize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.addEventListener('pagehide',save);
window.claude?.hot?.snapshot?.(()=>S?serialize():{});
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
})();

// Offline support once the game is installed from the hosted site
if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})})}
