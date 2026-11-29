export const VERSION = 1;
export const LIMIT = 1000;
export const MAX_BYTES = 2000000;
export const collections = ['assets', 'risks', 'incidents', 'tasks'];
export const fields = {
  assets: ['id','name','type','owner','notes'],
  risks: ['id','title','assetId','likelihood','impact','status','notes'],
  incidents: ['id','title','assetId','severity','date','status','notes'],
  tasks: ['id','title','riskId','owner','due','status','notes']
};
export const enums = {
  type: ['device','application','data','service'],
  riskStatus: ['open','mitigating','accepted','closed'],
  incidentStatus: ['open','investigating','resolved'],
  taskStatus: ['todo','doing','done'],
  severity: ['low','medium','high','critical']
};
export class ValidationError extends Error {
  constructor(code, field='') { super(code); this.code=code; this.field=field; }
}
const fail=(code,field)=>{throw new ValidationError(code,field);};
export function emptyState() { return {format:'sentinel',version:VERSION,revision:0,assets:[],risks:[],incidents:[],tasks:[]}; }
function object(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(k=>!keys.includes(k)) || keys.some(k=>!Object.hasOwn(value,k))) fail('schema');
}
function string(value, max, field, required=false) {
  if (typeof value!=='string' || value.length>max || (required&&!value.trim()) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) fail('field',field);
}
function date(value,field,required=false) {
  string(value,10,field,required);
  if(value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)) fail('field',field);
}
function choice(value,options,field) {if(!options.includes(value))fail('field',field);}
export function score(likelihood, impact) {
  if (!Number.isInteger(likelihood)||likelihood<1||likelihood>5) fail('range','likelihood');
  if (!Number.isInteger(impact)||impact<1||impact>5) fail('range','impact');
  return likelihood*impact;
}
export function level(n) { return n>=16?'critical':n>=10?'high':n>=5?'medium':'low'; }
export function validateState(value) {
  object(value,['format','version','revision',...collections]);
  if(value.format!=='sentinel'||value.version!==VERSION)fail('version');
  if(!Number.isSafeInteger(value.revision)||value.revision<0)fail('schema');
  const ids=new Set();
  for(const kind of collections) {
    if(!Array.isArray(value[kind])||value[kind].length>LIMIT)fail('limit');
    for(const r of value[kind]) {
      object(r,fields[kind]);
      if(typeof r.id!=='string'||!/^[-a-zA-Z0-9_]{1,80}$/.test(r.id)||ids.has(r.id))fail('id');
      ids.add(r.id);
      string(r.notes,4000,'notes');
      if(kind==='assets') { string(r.name,120,'name',true);string(r.owner,120,'owner');choice(r.type,enums.type,'type'); }
      else { string(r.title,120,'title',true); }
      if(kind==='risks') {score(r.likelihood,r.impact);choice(r.status,enums.riskStatus,'status');}
      if(kind==='incidents') {choice(r.severity,enums.severity,'severity');choice(r.status,enums.incidentStatus,'status');date(r.date,'date',true);}
      if(kind==='tasks') {choice(r.status,enums.taskStatus,'status');string(r.owner,120,'owner');date(r.due,'due');}
    }
  }
  const assets=new Set(value.assets.map(x=>x.id));const risks=new Set(value.risks.map(x=>x.id));
  for(const r of [...value.risks,...value.incidents]) if(typeof r.assetId!=='string'||(r.assetId&&!assets.has(r.assetId)))fail('reference','assetId');
  for(const r of value.tasks) if(typeof r.riskId!=='string'||!risks.has(r.riskId))fail('reference','riskId');
  if(new TextEncoder().encode(JSON.stringify(value)).length>MAX_BYTES)fail('size');
  return structuredClone(value);
}
export function parseBackup(text) {
  if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)fail('size');
  let parsed;try{parsed=JSON.parse(text);}catch{fail('json');}
  return validateState(parsed);
}
export function mutate(state, op) {
  const next=validateState(state);
  if(!collections.includes(op.kind))fail('schema');
  const records=next[op.kind];const index=records.findIndex(x=>x.id===op.id);
  if(op.type==='save') {
    if(op.id && index===-1)fail('missing');
    const row=structuredClone(op.record);
    if(op.id && row.id!==op.id)fail('id');
    if(index===-1)records.push(row);else records[index]=row;
  } else if(op.type==='delete') {
    if(index===-1)fail('missing');
    // Restrict deletion of a risk while tasks reference it. Never silently destroy work.
    if(op.kind==='risks'&&next.tasks.some(x=>x.riskId===op.id))fail('linked');
    records.splice(index,1);
    if(op.kind==='assets')for(const r of [...next.risks,...next.incidents])if(r.assetId===op.id)r.assetId='';
  } else fail('schema');
  next.revision++;
  return validateState(next);
}
export function metrics(state, today=new Date().toISOString().slice(0,10)) {
  const active=state.risks.filter(x=>x.status!=='closed');
  return {assets:state.assets.length,risks:active.length,critical:active.filter(x=>score(x.likelihood,x.impact)>=16).length,incidents:state.incidents.filter(x=>x.status!=='resolved').length,tasks:state.tasks.filter(x=>x.status!=='done').length,overdue:state.tasks.filter(x=>x.status!=='done'&&x.due&&x.due<today).length};
}

// Canonical compact encoding keeps every valid state within the restore byte limit.
export function serializeBackup(state) { return JSON.stringify(validateState(state)); }
