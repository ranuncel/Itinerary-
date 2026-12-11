// Packt die Daten aus der Claude-App (ArtifactData-Export) verschlüsselt in data.enc.
// Aufruf: node tools/pack.mjs <db-export-ordner> <ausgabe data.enc>
// Gibt "SKIP kein Tourtag" aus und schreibt nichts, wenn heute kein Tour-Tag ist.
import fs from 'fs';import path from 'path';import {webcrypto as C} from 'crypto';
const [,,dir,out]=process.argv;
const rd=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}};
const ls=d=>{try{return fs.readdirSync(d).filter(f=>f.endsWith('.json')).map(f=>rd(path.join(d,f))).filter(Boolean)}catch{return[]}};
const tplDoc=rd(path.join(dir,'templates','main.json'))||{};const key=tplDoc.syncKey;
if(!key){console.log('FEHLER kein syncKey');process.exit(2)}
const shows=ls(path.join(dir,'shows')).map(d=>d.data).filter(Boolean);
// Tour-Tag? heute (Europe/Berlin) = Show-Datum ±1 oder Tag mit Reise
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin'}).format(new Date());
const add=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const days=new Set();shows.forEach(s=>{const d=String(s.date||'').slice(0,10);if(d){days.add(d);days.add(add(d,-1));days.add(add(d,1))}(s.legs||[]).forEach(l=>{if(l.start)days.add(String(l.start).slice(0,10))})});
if(!days.has(today)&&!process.env.FORCE){console.log('SKIP kein Tourtag',today);process.exit(0)}
const {syncKey,...tplRest}=tplDoc;
const gl=rd(path.join(dir,'templates','gl.json'));
const marks=(rd(path.join(dir,'marks','main.json'))||{}).m||{};
const exp=ls(path.join(dir,'expenses')).map(x=>{const y={...x};delete y.url;delete y.assetId;return y});
const pay={v:1,at:Date.now(),shows,tpl:{list:tplRest.list||[],sender:tplRest.sender||'',artistP:tplRest.artistP||'',tmP:tplRest.tmP||'',...(tplRest.adv?{adv:tplRest.adv}:{})},marks,gl:gl&&gl.shows?gl:undefined,exp,skin:tplRest.skin,lang:tplRest.lang};
const b64u=b=>Buffer.from(b).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub=s=>Buffer.from(s.replace(/-/g,'+').replace(/_/g,'/'),'base64');
const k=await C.subtle.importKey('raw',ub(key),'AES-GCM',false,['encrypt']);const iv=C.getRandomValues(new Uint8Array(12));
const ct=await C.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(pay)));
fs.writeFileSync(out,JSON.stringify({v:1,at:pay.at,iv:b64u(iv),ct:b64u(new Uint8Array(ct))}));
console.log('OK',shows.length,'Shows',today);
