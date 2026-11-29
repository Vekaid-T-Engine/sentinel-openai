import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState, validateState, parseBackup, mutate, score, level, metrics, MAX_BYTES, LIMIT, ValidationError} from '../dist/model.js';

// Independent acceptance fixtures: no application UI builders or sample data used.
const asset=(id='asset-a')=>({id,name:'Ordinateur comptabilité',type:'device',owner:'Équipe finance',notes:'Inventaire de recette, non production.'});
const risk=(id='risk-a')=>({id,title:'Sauvegarde non vérifiée',assetId:'asset-a',likelihood:4,impact:5,status:'open',notes:''});
const incident=(id='incident-a')=>({id,title:'Accès indisponible',assetId:'asset-a',severity:'high',date:'2026-11-28',status:'open',notes:''});
const task=(id='task-a')=>({id,title:'Tester la restauration',riskId:'risk-a',owner:'Responsable IT',due:'2026-12-01',status:'todo',notes:''});
function fixture(){return {...emptyState(),assets:[asset()],risks:[risk()],incidents:[incident()],tasks:[task()]};}
function bad(change, code){const state=fixture();change(state);assert.throws(()=>validateState(state),e=>e instanceof ValidationError&&(!code||e.code===code));}
function operation(kind,record,id){return {type:'save',kind,record,...(id?{id}: {})};}

test('empty workspace is valid, fresh on every call and contains no fabricated records',()=>{
 const state=emptyState(); assert.deepEqual(validateState(state),state);
 for(const key of ['assets','risks','incidents','tasks'])assert.deepEqual(state[key],[]);
 state.assets.push(asset()); assert.equal(emptyState().assets.length,0);
});
test('complete versioned backup round-trips Unicode without normalizing user content',()=>{
 const state=fixture(); state.assets[0].notes='Français 中文 العربية 😀\nLine 2';
 assert.deepEqual(parseBackup(JSON.stringify(state)),state);
});
test('validation returns a deep copy rather than exposing mutable internal state',()=>{
 const state=fixture();const copy=validateState(state);copy.tasks[0].title='Changed';assert.notEqual(state.tasks[0].title,copy.tasks[0].title);
});
test('all 25 likelihood × impact cells use the exact product',()=>{
 for(let l=1;l<=5;l++)for(let i=1;i<=5;i++)assert.equal(score(l,i),l*i);
});
test('risk score rejects zeros, negatives, fractions, strings, infinities and NaN',()=>{
 for(const value of [0,6,-1,1.5,'5',null,undefined,NaN,Infinity,{},true]){
  assert.throws(()=>score(value,1),ValidationError);assert.throws(()=>score(1,value),ValidationError);
 }
});
test('risk severity thresholds preserve 4/5, 9/10 and 15/16 boundaries',()=>{
 assert.deepEqual([1,4,5,9,10,15,16,25].map(level),['low','low','medium','medium','high','high','critical','critical']);
});
test('wrong format and unknown future schema versions are rejected',()=>{
 for(const version of [0,2,'1',null])bad(s=>{s.version=version},'version');
 bad(s=>{s.format='other-app'},'version');
});
test('root and record unknown fields are rejected, including prototype-pollution keys',()=>{
 bad(s=>{s.extra=true},'schema');bad(s=>{s.assets[0].isAdmin=true},'schema');
 for(const key of ['__proto__','constructor','prototype']){
  const raw=JSON.stringify(fixture());
  assert.throws(()=>parseBackup(raw.replace('{',`{"${key}":{},`)),ValidationError);
 }
 assert.equal({}.polluted,undefined);
});
test('missing root keys and record fields are rejected',()=>{
 bad(s=>{delete s.tasks},'schema');bad(s=>{delete s.assets[0].owner},'schema');
});
test('null, array, primitive and wrong collection shapes are rejected',()=>{
 for(const value of [null,[],42,'{}',true])assert.throws(()=>validateState(value),ValidationError);
 for(const value of [null,{},'[]',1])bad(s=>{s.risks=value},'limit');
});
test('revision must be a nonnegative safe integer',()=>{
 for(const value of [-1,1.1,Infinity,Number.MAX_SAFE_INTEGER+1,'0'])bad(s=>{s.revision=value},'schema');
});
test('IDs must be bounded safe identifiers and unique across all record types',()=>{
 for(const id of ['', 'space id','<script>','a'.repeat(81),1])bad(s=>{s.assets[0].id=id},'id');
 bad(s=>{s.risks[0].id=s.assets[0].id},'id');
});
test('required names and titles reject whitespace while notes can be empty',()=>{
 bad(s=>{s.assets[0].name=' \n\t '},'field');bad(s=>{s.risks[0].title=''},'field');
 assert.equal(validateState(fixture()).risks[0].notes,'');
});
test('field lengths and prohibited control characters are enforced',()=>{
 bad(s=>{s.assets[0].name='a'.repeat(121)},'field');bad(s=>{s.tasks[0].owner='a'.repeat(121)},'field');
 bad(s=>{s.incidents[0].notes='a'.repeat(4001)},'field');bad(s=>{s.assets[0].notes='a\u0000b'},'field');
 const state=fixture();state.assets[0].notes='a'.repeat(4000);assert.doesNotThrow(()=>validateState(state));
});
test('wrong field types and unrecognized enum values are rejected',()=>{
 for(const [kind,field,value] of [['assets','owner',{}],['assets','type','server'],['risks','status','complete'],['incidents','severity','urgent'],['tasks','status','closed']])bad(s=>{s[kind][0][field]=value},'field');
});
test('calendar dates reject normalization, malformed values and missing incident dates',()=>{
 for(const value of ['2026-02-29','2026-02-30','2026-13-01','2026-00-01','2026-1-01','2026-11-28T00:00:00Z',''])bad(s=>{s.incidents[0].date=value},'field');
 const state=fixture();state.incidents[0].date='2024-02-29';state.tasks[0].due='';assert.doesNotThrow(()=>validateState(state));
});
test('dangling asset references and required task risk references are rejected',()=>{
 bad(s=>{s.risks[0].assetId='missing'},'reference');bad(s=>{s.incidents[0].assetId=null},'reference');
 bad(s=>{s.tasks[0].riskId=''},'reference');bad(s=>{s.tasks[0].riskId='missing'},'reference');
 const state=fixture();state.risks[0].assetId='';state.incidents[0].assetId='';assert.doesNotThrow(()=>validateState(state));
});
test('collection limit and UTF-8 byte limit are enforced',()=>{
 bad(s=>{s.assets=Array.from({length:LIMIT+1},(_,i)=>asset(`a-${i}`))},'limit');
 assert.throws(()=>parseBackup(' '.repeat(MAX_BYTES+1)),e=>e.code==='size');
 const state=emptyState();state.assets=Array.from({length:200},(_,i)=>({...asset(`a-${i}`),notes:'界'.repeat(4000)}));
 assert.throws(()=>validateState(state),e=>e.code==='size');
});
test('invalid JSON, unsupported backups and malicious additions never alter existing in-memory data',()=>{
 const existing=fixture(),snapshot=structuredClone(existing);
 for(const raw of ['{','null','[]','{"version":2}',JSON.stringify({...existing,untrusted:true})])assert.throws(()=>parseBackup(raw),ValidationError);
 assert.deepEqual(existing,snapshot);
});
test('malicious text is preserved as text data; rendering safety must be verified separately in browser',()=>{
 const state=fixture();state.assets[0].name='<img src=x onerror=alert(1)>';state.assets[0].notes='<script>globalThis.pwned=true</script>';
 const actual=parseBackup(JSON.stringify(state));assert.equal(actual.assets[0].name,state.assets[0].name);assert.equal(globalThis.pwned,undefined);
});
test('create, update and delete each record type with revision advancement and no input mutation',()=>{
 let state=emptyState();
 for(const [kind,record] of [['assets',asset()],['risks',risk()],['incidents',incident()],['tasks',task()]]){
  const before=structuredClone(state);const added=mutate(state,operation(kind,record));assert.deepEqual(state,before);assert.equal(added.revision,state.revision+1);
  const edited={...record,notes:'Revised'};state=mutate(added,operation(kind,edited,record.id));assert.equal(state[kind][0].notes,'Revised');
 }
 for(const [kind,id] of [['tasks','task-a'],['incidents','incident-a'],['risks','risk-a'],['assets','asset-a']])state=mutate(state,{type:'delete',kind,id});
 for(const key of ['assets','risks','incidents','tasks'])assert.equal(state[key].length,0);
 assert.equal(state.revision,12);
});
test('deleting an asset preserves associated risk and incident and clears only their asset reference',()=>{
 const state=mutate(fixture(),{type:'delete',kind:'assets',id:'asset-a'});
 assert.equal(state.assets.length,0);assert.equal(state.risks.length,1);assert.equal(state.incidents.length,1);assert.equal(state.tasks.length,1);
 assert.equal(state.risks[0].assetId,'');assert.equal(state.incidents[0].assetId,'');assert.equal(state.tasks[0].riskId,'risk-a');
});
test('risk deletion with linked tasks is restricted without any data loss',()=>{
 const state=fixture(),before=structuredClone(state);assert.throws(()=>mutate(state,{type:'delete',kind:'risks',id:'risk-a'}),e=>e.code==='linked');assert.deepEqual(state,before);
});
test('reassigning a task permits deletion of its old risk',()=>{
 let state=fixture();state.risks.push({...risk('risk-b'),title:'Second risk'});
 state=mutate(state,operation('tasks',{...task(),riskId:'risk-b'},'task-a'));
 state=mutate(state,{type:'delete',kind:'risks',id:'risk-a'});
 assert.deepEqual(state.risks.map(x=>x.id),['risk-b']);assert.equal(state.tasks[0].riskId,'risk-b');
});
test('invalid edit, nonexistent edit/delete, ID substitution and duplicate create do not change original',()=>{
 const state=fixture(),before=structuredClone(state);
 for(const op of [operation('risks',{...risk(),likelihood:99},'risk-a'),operation('assets',asset(),'missing'),{type:'delete',kind:'tasks',id:'missing'},operation('assets',asset('other'),'asset-a'),operation('assets',asset()),{type:'unknown',kind:'assets'}])assert.throws(()=>mutate(state,op),ValidationError);
 assert.deepEqual(state,before);
});
test('all dashboard counts derive from current records and statuses with explicit due-date boundary',()=>{
 const state=fixture();state.tasks[0].due='2026-11-27';
 assert.deepEqual(metrics(state,'2026-11-28'),{assets:1,risks:1,critical:1,incidents:1,tasks:1,overdue:1});
 state.risks[0].status='closed';state.incidents[0].status='resolved';state.tasks[0].status='done';
 assert.deepEqual(metrics(state,'2026-11-28'),{assets:1,risks:0,critical:0,incidents:0,tasks:0,overdue:0});
 state.tasks[0].status='todo';state.tasks[0].due='2026-11-28';assert.equal(metrics(state,'2026-11-28').overdue,0);
});

test('French and English dictionaries expose the same complete set of nonempty messages',async()=>{
 const {messages}=await import('../dist/i18n.js');
 assert.deepEqual(Object.keys(messages.fr).sort(),Object.keys(messages.en).sort());
 for(const [locale,entries] of Object.entries(messages))for(const [key,value] of Object.entries(entries))assert.ok(typeof value==='string'&&value.trim(),`${locale}.${key}`);
});

test('a full 4,000-record workspace remains valid and backup-restorable at collection limits',()=>{
 const state=emptyState();
 state.assets=Array.from({length:1000},(_,i)=>asset(`asset-${i}`));
 state.risks=Array.from({length:1000},(_,i)=>({...risk(`risk-${i}`),assetId:`asset-${i}`}));
 state.incidents=Array.from({length:1000},(_,i)=>({...incident(`incident-${i}`),assetId:`asset-${i}`}));
 state.tasks=Array.from({length:1000},(_,i)=>({...task(`task-${i}`),riskId:`risk-${i}`}));
 const raw=JSON.stringify(state);assert.ok(Buffer.byteLength(raw)<MAX_BYTES);assert.deepEqual(parseBackup(raw),state);
 assert.deepEqual(metrics(state,'2026-11-28'),{assets:1000,risks:1000,critical:1000,incidents:1000,tasks:1000,overdue:0});
});

test('canonical exported backup near 2 MB round-trips every valid collection', async () => {
  const {serializeBackup}=await import('../dist/model.js');
  const state=emptyState();
  state.assets=Array.from({length:1000},(_,i)=>({id:'asset-'+i,name:'Laptop',type:'device',owner:'IT',notes:'a'.repeat(1880)}));
  assert.doesNotThrow(()=>validateState(state));
  const encoded=serializeBackup(state);
  assert.ok(new TextEncoder().encode(encoded).length<=MAX_BYTES);
  assert.deepEqual(parseBackup(encoded),state);
});
