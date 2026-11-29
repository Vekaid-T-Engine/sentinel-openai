import {collections,enums,score,level,metrics,parseBackup,serializeBackup,MAX_BYTES} from './model.js';
import {loadState,commit} from './storage.js';
import {messages} from './i18n.js';
let lang='fr';try{lang=localStorage.getItem('sentinel-language')==='en'?'en':'fr';}catch{}
let state,view='dashboard',query='',filter='',page=1,offlineState='offlinePreparing',toastTimer;
const app=document.querySelector('#app'),editor=document.querySelector('#editor'),confirmDialog=document.querySelector('#confirm');
const t=k=>messages[lang][k]||k;
const paths={shield:'M12 3 3 7v6c0 5 9 9 9 9s9-4 9-9V7l-9-4Z M8 12l3 3 5-6',dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',assets:'M3 4h18v13H3z M8 21h8 M12 17v4',risks:'M12 3 2 21h20L12 3Z M12 9v5 M12 17h.01',incidents:'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M8 8l8 8 M16 8l-8 8',tasks:'M9 5h12 M9 12h12 M9 19h12 M2 5l2 2 3-4 M2 12l2 2 3-4 M2 19l2 2 3-4',report:'M5 2h10l4 4v16H5z M14 2v5h5 M9 12h6 M9 16h6',settings:'M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4',plus:'M12 5v14 M5 12h14',close:'M5 5l14 14 M19 5 5 19',lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3',check:'M4 12l5 5L20 6'};
function el(tag,attrs={},...children){const n=document.createElement(tag);for(const [k,v]of Object.entries(attrs)){if(v===undefined||v===null)continue;if(k==='class')n.className=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2).toLowerCase(),v);else n.setAttribute(k,String(v));}for(const c of children.flat(Infinity)){if(c===undefined||c===null)continue;n.append(c instanceof Node?c:document.createTextNode(String(c)));}return n;}
function icon(name){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const[k,v]of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',class:'icon'}))n.setAttribute(k,v);const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',paths[name]||paths.shield);n.append(p);return n;}
function button(text,handler,style='',symbol){return el('button',{type:'button',class:`button ${style}`,onClick:handler},symbol?icon(symbol):null,text);}
function link(label,target,style='',symbol){return el('a',{href:`#${target}`,class:`button ${style}`},symbol?icon(symbol):null,label);}
function notify(message){const toast=document.querySelector('#toast');toast.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.textContent='',6500);}
function formatDate(d){if(!d)return '—';return new Intl.DateTimeFormat(lang==='fr'?'fr-FR':'en-GB',{dateStyle:'medium'}).format(new Date(d.length===10?`${d}T12:00:00`:d));}
function errorText(e){return t(e.code||'storageError');}
function assetName(id){return state.assets.find(x=>x.id===id)?.name||t('none');}
function riskName(id){return state.risks.find(x=>x.id===id)?.title||t('missing');}
function badge(key){return el('span',{class:`badge ${['low','medium','high','critical'].includes(key)?key:''}`},t(key));}
function isEmpty(){return collections.every(k=>state[k].length===0);}
function dateToday(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
let keyboardInput=false;
document.addEventListener('keydown',event=>{
 if(!event.metaKey&&!event.ctrlKey&&!event.altKey)keyboardInput=true;
},true);
document.addEventListener('pointerdown',()=>{
 keyboardInput=false;
 const target=document.activeElement;
 if(target?.matches('#main, #main h1, #records[tabindex]'))target.dataset.contextFocus='pointer';
},true);
function focusContext(target=document.querySelector('#main h1')){
 if(!target)return;
 target.dataset.contextFocus=keyboardInput?'keyboard':'pointer';
 target.focus({preventScroll:true});
}
function route({focus=true}={}){
 const next=location.hash.slice(1);
 view=[...collections,'dashboard','report','settings'].includes(next)?next:'dashboard';
 query='';filter='';page=1;
 render();
 if(focus)focusContext();
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',()=>route());
document.querySelector('#skip').addEventListener('click',event=>{
 const main=document.getElementById('main');
 if(!main)return;
 event.preventDefault();
 focusContext(main);
 main.scrollIntoView({block:'start'});
});
function statusNode(){return el('div',{class:'connection',id:'connection'},el('span',{class:`dot ${navigator.onLine?'':'offline'}`}),t(navigator.onLine?'online':'offline'));}
function render(){
 document.documentElement.lang=lang;document.title=`SENTINEL — ${t(view)}`;document.querySelector('#skip').textContent=t('skip');
 const sidebar=el('aside',{class:'sidebar'},el('a',{class:'brand',href:'#dashboard','aria-label':'SENTINEL'},icon('shield'),'SENTINEL'),el('p',{class:'tagline'},t('tagline')),el('p',{class:'nav-caption'},t('workspace')));
 const nav=el('nav',{class:'nav','aria-label':t('workspace')});for(const key of ['dashboard',...collections])nav.append(el('a',{href:`#${key}`,'aria-current':view===key?'page':null},icon(key),el('span',{},t(key))));sidebar.append(nav,el('div',{class:'sidebar-foot'},el('div',{class:'privacy-symbol'},icon('lock'),t('local')),el('p',{id:'offline-status'},t(offlineState))));
 const language=el('select',{class:'lang','aria-label':t('language'),onChange:e=>{lang=e.target.value;try{localStorage.setItem('sentinel-language',lang);}catch{}render();document.querySelector('.lang').focus();}},el('option',{value:'fr'},'FR'),el('option',{value:'en'},'EN'));language.value=lang;
 const top=el('header',{class:'topbar'},el('div',{class:'breadcrumb'},matchMedia('(max-width:700px)').matches?'SENTINEL':`${t('workspace')} / ${t(view)}`),el('div',{class:'top-actions'},statusNode(),el('a',{href:'#report',class:'button text',title:t('report'),'aria-label':t('report')},icon('report'),el('span',{class:'label'},t('report'))),el('a',{href:'#settings',class:'button text',title:t('settings'),'aria-label':t('settings')},icon('settings'),el('span',{class:'label'},t('settings'))),language));
 const main=el('main',{id:'main',class:'content',tabindex:'-1'});if(view==='dashboard')dashboard(main);else if(collections.includes(view))register(main);else if(view==='report')report(main);else settings(main);
 main.append(el('div',{class:'privacy-note'},icon('lock'),el('p',{},t('privacy'))),el('p',{class:'footer'},t('footer')));
 app.replaceChildren(el('div',{class:'shell'},sidebar,el('div',{class:'workspace'},top,main)));
}
function intro(root,title,description,action,eyebrow){root.append(el('div',{class:'intro'},el('div',{},eyebrow?el('p',{class:'eyebrow'},eyebrow):null,el('h1',{tabindex:'-1'},t(title)),el('p',{},t(description))),action));}
function dashboard(root){
 intro(root,'overviewTitle','overviewIntro',button(t('newRisk'),()=>openEditor('risks'),'primary','plus'),t('overviewEyebrow'));
 const m=metrics(state,dateToday());
 const stats=el('div',{class:'stats'});
 const metricsToShow=[
  ['trackedAssets',m.assets],
  ['activeRisks',m.risks,`${m.critical} ${t(m.critical===1?'criticalCountOne':'criticalCount')}`],
  ['openIncidents',m.incidents],
  ['pendingTasks',m.tasks,`${m.overdue} ${t('overdue')}`]
 ];
 for(const [label,value,detail] of metricsToShow){
  stats.append(el('div',{class:'stat'},el('p',{class:'stat-label'},t(label)),
   el('p',{class:'stat-value'},value),detail?el('p',{class:'stat-foot'},detail):null));
 }
 root.append(stats);
 const matrixPanel=el('section',{class:'panel'},el('div',{class:'panel-head'},el('div',{},el('h2',{},t('matrix')),el('p',{class:'subtle'},t('matrixHelp'))),badge('open')));
 const grid=el('div',{class:'matrix',role:'img','aria-label':`${t('matrix')}: ${m.risks} ${t('activeRisks')}. ${t('scaleHelp')}`});for(let l=5;l>=1;l--)for(let i=1;i<=5;i++){const count=state.risks.filter(r=>r.status!=='closed'&&r.likelihood===l&&r.impact===i).length;grid.append(el('div',{class:`cell ${level(l*i)} ${count?'has-count':''}`,title:`${t('likelihood')} ${l} × ${t('impact')} ${i}: ${count}`,'aria-hidden':'true'},count||'·'));}
 matrixPanel.append(el('div',{class:'map'},el('div',{class:'y-label'},t('probabilityAxis')),grid,el('div',{class:'x-label'},t('impactAxis'))),el('div',{class:'legend'},...['low','medium','high','critical'].map(k=>el('span',{},el('i',{class:k}),t(k)))));
 if(!m.risks)matrixPanel.append(el('p',{class:'subtle'},t('matrixEmpty')));else matrixPanel.append(link(t('loadMore'),'risks','text'));
 const priorities=el('section',{class:'panel'},el('div',{class:'panel-head'},el('h2',{},t('priorities')),el('span',{class:'badge'},`${m.tasks} ${t('tasks').toLowerCase()}`)));
 const rows=state.tasks.filter(x=>x.status!=='done').sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')).slice(0,4);
 if(!rows.length)priorities.append(el('div',{class:'empty-priority'},icon('tasks'),el('h3',{},t('noPriority')),button(t(state.risks.length?'add':'newRisk'),()=>openEditor(state.risks.length?'tasks':'risks'),'','plus')));
 else for(const r of rows)priorities.append(el('div',{class:'priority'},el('a',{href:'#tasks'},r.title),el('p',{},`${riskName(r.riskId)} · ${r.due?formatDate(r.due):t(r.status)}`),r.due&&r.due<dateToday()?badge('overdue'):null));
 root.append(el('div',{class:'dashboard-grid'},matrixPanel,priorities));
 if(!state.assets.length)root.append(el('section',{class:'onboard'},el('div',{},el('h2',{},t('startTitle')),el('p',{},t('startText'))),button(t('newAsset'),()=>openEditor('assets'),'primary','plus')));
 root.append(el('div',{class:'guide'},...['assets','risks','tasks'].map((k,i)=>el('div',{class:'guide-item'},icon(k),el('div',{},el('h3',{},t(`guide${i+1}`)),el('p',{},t(`guide${i+1}text`)))))));
}
function register(root){
 const k=view;intro(root,{assets:'inventory',risks:'risksTitle',incidents:'incidentsTitle',tasks:'tasksTitle'}[k],`${k}Intro`,button(`${t('add')} · ${t(k)}`,()=>openEditor(k),'primary','plus'));
 const search=el('input',{class:'control',type:'search',value:query,placeholder:`${t('search')}…`,'aria-label':t('search'),maxlength:'120',onInput:e=>{query=e.target.value;page=1;drawRecords();}});
 const toolbar=el('div',{class:'toolbar'},el('div',{class:'search-wrap'},search));
 if(k!=='assets'){const options=k==='risks'?enums.riskStatus:k==='incidents'?enums.incidentStatus:enums.taskStatus;const sel=el('select',{class:'control','aria-label':t('status'),onChange:e=>{filter=e.target.value;page=1;drawRecords();}},el('option',{value:''},t('all')),...options.map(v=>el('option',{value:v},t(v))));sel.value=filter;toolbar.append(sel);}
 root.append(toolbar,el('div',{id:'records','aria-live':'polite'}));drawRecords(root.querySelector('#records'));
}
function drawRecords(target=document.querySelector('#records')){
 if(!target)return;const k=view;const rows=state[k].filter(r=>[r.title||r.name,r.owner||'',r.notes].join(' ').toLocaleLowerCase(lang).includes(query.toLocaleLowerCase(lang))&&(!filter||r.status===filter));
 target.replaceChildren();if(!rows.length){const searching=query||filter;target.append(el('div',{class:'empty-state'},icon(k),el('h2',{},t(searching?'noMatch':'empty')),el('p',{},searching?'':t(`empty${k[0].toUpperCase()+k.slice(1)}`)),searching?button(t('clear'),()=>{query='';filter='';page=1;render();}):button(t('add'),()=>openEditor(k),'primary','plus')));return;}
 const max=Math.ceil(rows.length/20);page=Math.min(page,max);const list=el('div',{class:'record-list'});
 for(const r of rows.slice((page-1)*20,page*20)){
 const meta=el('div',{class:'record-meta'});
 if(k==='assets')meta.append(badge(r.type),el('span',{},`${t('owner')}: ${r.owner||'—'}`));
 if(k==='risks')meta.append(badge(level(score(r.likelihood,r.impact))),el('span',{class:'score'},`${score(r.likelihood,r.impact)}/25`),badge(r.status),el('span',{},assetName(r.assetId)));
 if(k==='incidents')meta.append(badge(r.severity),badge(r.status),el('span',{},formatDate(r.date)),el('span',{},assetName(r.assetId)));
 if(k==='tasks')meta.append(badge(r.status),el('span',{},`${t('risk')}: ${riskName(r.riskId)}`),el('span',{},`${t('due')}: ${formatDate(r.due)}`),el('span',{},`${t('owner')}: ${r.owner||'—'}`));
 const edit=button(t('edit'),()=>openEditor(k,r),'');edit.setAttribute('aria-label',`${t('edit')} ${r.name||r.title}`);const del=button(t('delete'),()=>removeRecord(k,r),'text danger');del.setAttribute('aria-label',`${t('delete')} ${r.name||r.title}`);
 list.append(el('article',{class:'record'},el('div',{class:'record-main'},el('h2',{},r.name||r.title),meta,r.notes?el('p',{class:'record-notes'},r.notes):null),el('div',{class:'record-actions'},edit,del)));
 }
 target.append(el('p',{class:'subtle'},`${rows.length} ${t(rows.length===1?'resultOne':'results')}`),list);
 if(max>1){const prev=button(t('prev'),()=>{page--;drawRecords();target.setAttribute('tabindex','-1');focusContext(target);});prev.disabled=page===1;const next=button(t('next'),()=>{page++;drawRecords();target.setAttribute('tabindex','-1');focusContext(target);});next.disabled=page===max;target.append(el('div',{class:'pagination'},prev,el('span',{},`${t('page')} ${page} ${t('of')} ${max}`),next));}
}
function choose(options,current,required=false){const s=el('select',{class:'control'});if(required)s.required=true;for(const [value,label]of options)s.append(el('option',{value},label));s.value=current;return s;}
function openEditor(kind,record){
 if(kind==='tasks'&&!state.risks.length){notify(t('needsRisk'));location.hash='risks';return;}
 const revision=state.revision,trigger=document.activeElement;const defaults={assets:{name:'',type:'device',owner:'',notes:''},risks:{title:'',assetId:'',likelihood:3,impact:3,status:'open',notes:''},incidents:{title:'',assetId:'',severity:'medium',date:dateToday(),status:'open',notes:''},tasks:{title:'',riskId:state.risks[0]?.id||'',owner:'',due:'',status:'todo',notes:''}};
 const values=record||defaults[kind];const controls={};const form=el('form',{noValidate:''});const fields=el('div',{class:'form-grid'});const error=el('p',{class:'error',role:'alert',id:'form-error'});
 function add(key,control,required=false,full=false){control.id=`field-${key}`;control.name=key;if(required)control.required=true;control.setAttribute('aria-describedby',`error-${key}`);controls[key]=control;fields.append(el('div',{class:`field ${full?'full':''}`},el('label',{for:control.id},t(key),el('small',{},t(required?'required':'optional'))),control,el('p',{class:'error',id:`error-${key}`})));}
 function text(key,required=false,full=true){const n=el(key==='notes'?'textarea':'input',{class:'control',maxlength:key==='notes'?4000:120,type:key==='notes'?null:'text'});n.value=values[key]||'';add(key,n,required,full);}
 text(kind==='assets'?'name':'title',true);
 if(kind==='assets'){add('type',choose(enums.type.map(v=>[v,t(v)]),values.type),true);text('owner',false,false);}
 if(kind==='risks'||kind==='incidents')add('assetId',choose([['',t('none')],...state.assets.map(r=>[r.id,r.name])],values.assetId),false,true);
 if(kind==='risks'){
 for(const key of ['likelihood','impact'])add(key,choose([1,2,3,4,5].map(v=>[v,`${v} — ${t(v===1?'low':v===2?'medium':v===3?'medium':v===4?'high':'critical')}`]),values[key]),true);
 const output=el('strong',{});const preview=el('div',{class:'score-preview','aria-live':'polite'},el('span',{},t('scoreLabel')),output);const update=()=>output.textContent=`${score(Number(controls.likelihood.value),Number(controls.impact.value))}/25`;controls.likelihood.addEventListener('change',update);controls.impact.addEventListener('change',update);update();fields.append(preview,el('p',{class:'subtle field full'},t('scaleHelp')));
 }
 if(kind==='incidents'){add('severity',choose(enums.severity.map(v=>[v,t(v)]),values.severity),true);const d=el('input',{class:'control',type:'date',value:values.date});add('date',d,true);}
 if(kind==='tasks'){add('riskId',choose(state.risks.map(r=>[r.id,r.title]),values.riskId),true,true);text('owner',false,false);add('due',el('input',{class:'control',type:'date',value:values.due}),false);}
 if(kind!=='assets')add('status',choose((kind==='risks'?enums.riskStatus:kind==='incidents'?enums.incidentStatus:enums.taskStatus).map(v=>[v,t(v)]),values.status),true,true);
 text('notes');const save=el('button',{type:'submit',class:'button primary'},t('save'));
 let saving=false,refreshOnClose=false;
 const close=()=>{if(!saving)editor.close();};
 const cancel=button(t('cancel'),close);
 const closeButton=button(t('close'),close,'text','close');
 function setSaving(value){
  saving=value;
  save.disabled=cancel.disabled=closeButton.disabled=value;
  save.textContent=t(value?'saving':'save');
 }
 form.append(fields,error,el('div',{class:'dialog-actions'},cancel,save));
 form.addEventListener('submit',async e=>{e.preventDefault();error.textContent='';let invalid;
 for(const [key,c]of Object.entries(controls)){c.removeAttribute('aria-invalid');document.querySelector(`#error-${key}`).textContent='';if(!c.checkValidity()||(c.required&&!c.value.trim())){c.setAttribute('aria-invalid','true');document.querySelector(`#error-${key}`).textContent=t('invalidField');invalid??=c;}}
 if(invalid){invalid.focus();return;}
 const row={id:record?.id||crypto.randomUUID()};for(const[key,c]of Object.entries(controls))row[key]=['likelihood','impact'].includes(key)?Number(c.value):c.value.trim();
 if(saving)return;
 setSaving(true);
 try{
  state=await commit(revision,{type:'save',kind,id:record?.id,record:row});
  editor.close();render();notify(t('saved'));broadcast();
 }catch(err){
  error.textContent=errorText(err);
  if(controls[err.field]){
   controls[err.field].setAttribute('aria-invalid','true');
   document.querySelector(`#error-${err.field}`).textContent=errorText(err);
   controls[err.field].focus();
  }
  refreshOnClose=err.code==='conflict';
 }finally{setSaving(false);}
 });
 editor.replaceChildren(el('div',{class:'dialog-inner'},el('div',{class:'dialog-head'},el('h2',{id:'editor-title'},`${t(record?'edit':'add')} · ${t(kind)}`),closeButton),form));
 editor.oncancel=event=>{if(saving)event.preventDefault();};
 editor.onclose=()=>{
  if(trigger?.isConnected)trigger.focus();else focusContext();
  if(refreshOnClose||syncPending)void sync();
 };
 editor.showModal();controls[kind==='assets'?'name':'title'].focus();
}
function ask(title,body,action=t('confirm')){return new Promise(resolve=>{let answer=false;confirmDialog.replaceChildren(el('div',{class:'dialog-inner'},el('h2',{id:'confirm-title'},title),el('p',{class:'confirm-body'},body),el('div',{class:'dialog-actions'},button(t('cancel'),()=>confirmDialog.close()),button(action,()=>{answer=true;confirmDialog.close();},'primary'))));confirmDialog.onclose=()=>resolve(answer);confirmDialog.showModal();confirmDialog.querySelector('button').focus();});}
async function removeRecord(kind,r){if(kind==='risks'&&state.tasks.some(x=>x.riskId===r.id)){await ask(t('deleteBlocked'),t('linked'),t('close'));return;}
 const revision=state.revision;if(!await ask(t('deleteTitle'),`${r.name||r.title}. ${t('deleteText')} ${kind==='assets'?t('deleteAsset'):''}`,t('delete')))return;
 try{state=await commit(revision,{type:'delete',kind,id:r.id});render();focusContext();notify(t('deleted'));broadcast();}catch(e){notify(errorText(e));if(e.code==='conflict'){state=await loadState();render();}}}
function download(contents,type,name){const url=URL.createObjectURL(new Blob([contents],{type}));const a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
async function exportBackup(){try{state=await loadState();}catch(e){notify(errorText(e));return;}download(serializeBackup(state),'application/json',`sentinel-backup-${dateToday()}.json`);try{localStorage.setItem('sentinel-exported',new Date().toISOString());}catch{}notify(t('exported'));if(view==='settings'){render();focusContext();}}
async function restoreFile(file){if(!file)return;try{if(file.size>MAX_BYTES)throw {code:'size'};const candidate=parseBackup(await file.text());const revision=state.revision;const counts=collections.map(k=>`${candidate[k].length} ${t(k).toLowerCase()}`).join(' · ');if(!await ask(t('restoreTitle'),`${t('restoreText')} ${t('restoreCounts')}: ${counts}`))return;state=await commit(revision,{type:'restore',state:candidate});render();focusContext();notify(t('restored'));broadcast();}catch(e){notify(`${t('invalidBackup')} ${errorText(e)}`);}}
function settings(root){intro(root,'backupTitle','backupIntro');const file=el('input',{type:'file',accept:'.json,application/json','aria-label':t('restore'),onChange:e=>{restoreFile(e.target.files[0]);e.target.value='';}});let last;try{last=localStorage.getItem('sentinel-exported');}catch{}
 root.append(el('div',{class:'panel-stack'},el('section',{class:'panel'},el('h2',{},t('settings')),el('p',{class:'subtle'},t('backupFormat')),el('div',{class:'notice'},t('backupReminder')),button(t('export'),exportBackup,'primary','settings'),el('label',{class:'button file-label'},file,t('restore')),el('p',{class:'subtle'},`${t('lastExport')}: ${last?formatDate(last):t('never')}`)),el('section',{class:'panel'},el('h2',{},t('installTitle')),el('p',{class:'subtle'},t('installText')),el('p',{class:'notice',id:'settings-offline'},t(offlineState))),el('section',{class:'panel'},el('h2',{},t('limitsTitle')),el('p',{class:'subtle'},t('limitsText')))));
}
function reportContent(){const paper=el('article',{class:'report-paper'},el('p',{class:'report-brand'},'SENTINEL'),el('h2',{},t('report')),el('p',{class:'subtle'},`${t('generated')} ${new Intl.DateTimeFormat(lang==='fr'?'fr-FR':'en-GB',{dateStyle:'long',timeStyle:'short'}).format(new Date())}`),el('p',{class:'subtle'},t('reportDisclaimer')),el('div',{class:'report-summary'},...['assets','risks','incidents','tasks'].map(k=>el('p',{},t(k),el('strong',{},state[k].length)))));
 for(const kind of collections){const section=el('section',{},el('h2',{},t(kind)));if(!state[kind].length)section.append(el('p',{class:'subtle'},t('noRecords')));else{const table=el('table',{},el('thead',{},el('tr',{},el('th',{scope:'col'},t(kind==='assets'?'name':'title')),el('th',{scope:'col'},t(kind==='assets'?'type':'status')),el('th',{scope:'col'},kind==='risks'?t('scoreLabel'):t(kind==='assets'?'owner':kind==='incidents'?'date':'due')))));const body=el('tbody');for(const r of state[kind])body.append(el('tr',{},el('td',{},r.name||r.title,r.assetId?el('p',{},assetName(r.assetId)):null,r.riskId?el('p',{},`${t('risk')}: ${riskName(r.riskId)}`):null,r.notes?el('p',{},r.notes):null),el('td',{},t(r.status||r.type),kind==='incidents'?el('p',{},t(r.severity)):null),el('td',{},kind==='risks'?`${r.likelihood} × ${r.impact} = ${score(r.likelihood,r.impact)}/25`:kind==='assets'?r.owner||'—':formatDate(r.date||r.due),kind==='tasks'?el('p',{},r.owner):null)));table.append(body);section.append(table);}paper.append(section);}return paper;}
async function exportReport(){try{state=await loadState();}catch(e){notify(errorText(e));return;}const doc=document.implementation.createHTMLDocument(`SENTINEL — ${t('report')}`);doc.documentElement.lang=lang;doc.head.append(el('meta',{charset:'utf-8'}),el('meta',{name:'viewport',content:'width=device-width,initial-scale=1'}),el('meta',{'http-equiv':'Content-Security-Policy',content:"default-src 'none'; style-src 'unsafe-inline'; img-src 'none'; base-uri 'none'; form-action 'none'"}));const style=el('style',{},'body{font:16px system-ui;line-height:1.5;max-width:1000px;margin:32px auto;padding:16px;color:#173641}table{border-collapse:collapse;width:100%;table-layout:fixed}td,th{border-bottom:1px solid #ccd6dd;padding:12px;text-align:left;overflow-wrap:anywhere;vertical-align:top}section{margin-top:32px}p{white-space:pre-wrap;overflow-wrap:anywhere}.report-summary{display:flex;gap:24px;flex-wrap:wrap}.report-summary strong{display:block}@media print{tr{break-inside:avoid}}');doc.head.append(style);doc.body.append(reportContent());download('<!doctype html>\n'+new XMLSerializer().serializeToString(doc),'text/html',`sentinel-report-${dateToday()}-${lang}.html`);}
function report(root){intro(root,'reportTitle','reportIntro');root.append(el('div',{class:'report-actions'},button(t('print'),()=>window.print(),'primary','report'),button(t('downloadReport'),exportReport),button(t('export'),exportBackup)),el('p',{class:'subtle print-help'},t('printHelp')),reportContent());}
let channel,syncPending=false;
try{channel=new BroadcastChannel('sentinel-updates');channel.onmessage=sync;}catch{}
function broadcast(){channel?.postMessage('changed');}
async function sync(){
 if(!state)return;
 if(document.visibilityState!=='visible'||editor.open||confirmDialog.open){syncPending=true;return;}
 try{
  const updated=await loadState();
  if(editor.open||confirmDialog.open){syncPending=true;return;}
  syncPending=false;
  if(updated.revision<=state.revision)return;
  const focused=document.activeElement;
  state=updated;
  render();
  if(focused&&!focused.isConnected)focusContext();
 }catch(e){notify(errorText(e));}
}
document.addEventListener('visibilitychange',sync);
function connectionChanged(){document.querySelector('#connection')?.replaceWith(statusNode());}window.addEventListener('online',connectionChanged);window.addEventListener('offline',connectionChanged);
function setOfflineStatus(value){offlineState=value;for(const id of ['offline-status','settings-offline']){const n=document.getElementById(id);if(n)n.textContent=t(value);}}
async function prepareOffline(){
 const workers=navigator.serviceWorker;
 if(!workers){setOfflineStatus('offlineError');return;}
 const workerUrl=new URL('./sw.js',location.href).href;
 const controlsApp=()=>workers.controller?.scriptURL===workerUrl;
 function updateStatus(){
  setOfflineStatus(controlsApp()?'offlineReady':'offlinePreparing');
 }
 try{
  const registration=await workers.register(workerUrl);
  workers.addEventListener('controllerchange',updateStatus);
  updateStatus();
  function watchInstallation(){
   const installing=registration.installing;
   if(!installing)return;
   installing.addEventListener('statechange',()=>{
    if(installing.state==='redundant'&&!controlsApp())setOfflineStatus('offlineError');
   });
  }
  registration.addEventListener('updatefound',watchInstallation);
  watchInstallation();
 }catch{setOfflineStatus(controlsApp()?'offlineReady':'offlineError');}
}
async function start(){try{state=await loadState();route({focus:false});void prepareOffline();}catch{app.replaceChildren(el('main',{class:'content'},el('h1',{},'SENTINEL'),el('p',{class:'error'},t('loadError')),button(t('retry'),start,'primary')));}}
start();
