import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
const root=path.resolve(import.meta.dirname,'..');
const dist=path.join(root,'dist');
const checks=[],warnings=[];
function check(name,condition,detail=''){checks.push({name,status:condition?'passed':'failed',detail});}
const read=(name)=>fs.readFileSync(path.join(dist,name),'utf8');
const files=fs.readdirSync(dist,{recursive:true}).filter(p=>fs.statSync(path.join(dist,p)).isFile());
const required=['index.html','app.js','style.css','i18n.js','model.js','storage.js','sw.js','manifest.webmanifest'];
for(const name of required)check(`Required file: ${name}`,files.includes(name));
if(required.some(f=>!files.includes(f))){console.log(JSON.stringify({checks,status:'failed',reason:'Required application files not yet present'},null,2));process.exit(1);}
const html=read('index.html'),css=read('style.css'),sw=read('sw.js');
check('Semantic document and viewport',/<!doctype html>/i.test(html)&&/<html[^>]+lang=["']fr["']/i.test(html)&&/name=["']viewport["']/i.test(html));
check('Zoom is not disabled',!/user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/i.test(html));
check('Title and description exist',/<title>[^<]+<\/title>/i.test(html)&&/name=["']description["']/i.test(html));
check('Main landmark exists',/<main\b/i.test(html));
check('Referrer policy minimizes disclosure',/name=["']referrer["'][^>]*content=["']no-referrer["']/i.test(html));
check('Manifest is linked',/rel=["']manifest["']/i.test(html));
const cspTag=(html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i)||[])[0]||'';
const csp=(cspTag.match(/content="([^"]+)"/)||cspTag.match(/content='([^']+)'/)||[])[1]||'';
check('Content Security Policy is present',!!csp);
check('CSP scripts restricted to same origin',/(?:^|;)\s*script-src\s+'self'\s*(?:;|$)/.test(csp));
check('CSP blocks objects and base URL changes',/object-src\s+'none'/.test(csp)&&/base-uri\s+'none'/.test(csp));
check('CSP has no unsafe-inline or unsafe-eval',!/unsafe-inline|unsafe-eval/.test(csp));
check('No inline HTML event handlers',!/<[^>]+\son\w+\s*=/i.test(html));
check('No inline script content',![...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].some(([,attrs,body])=>!attrs.includes('src=')&&body.trim()));
check('No externally loaded scripts or styles',!/(?:src|href)=["'](?:https?:)?\/\//i.test(html));
check('Reduced motion preference handled',/@media[^{}]*prefers-reduced-motion\s*:\s*reduce/.test(css));
check('Print stylesheet exists',/@media\s+print/.test(css));
check('Visible keyboard focus styles exist',/:focus-visible|:focus\b/.test(css));
check('Safe area insets handled',/safe-area-inset-/.test(css));
// WCAG formula on declared foreground/background pairs; does not replace rendered-page audit.
function luminance(hex){const rgb=hex.replace('#','').match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];}
const contrastPairs=[['body','#173641','#f3f6f7'],['muted on white','#526b75','#ffffff'],['primary button','#ffffff','#173641'],['active navigation','#173625','#cff480'],['sidebar text','#d2e0e5','#112c37'],['onboarding copy','#49675c','#e4eee8'],['error','#99252d','#ffffff']];
const contrasts=contrastPairs.map(([name,fg,bg])=>{const a=luminance(fg),b=luminance(bg);return {name,foreground:fg,background:bg,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};});
for(const pair of contrasts)check(`Declared text contrast ≥ 4.5: ${pair.name}`,pair.ratio>=4.5,pair.ratio.toFixed(2));
const moduleFiles=files.filter(f=>f.endsWith('.js'));
for(const file of moduleFiles){
 const code=read(file);
 check(`JavaScript syntax: ${file}`,spawnSync(process.execPath,['--check',path.join(dist,file)],{encoding:'utf8'}).status===0);
 check(`No eval/Function constructor/document.write: ${file}`,!/(?:\beval\s*\(|\bnew\s+Function\s*\(|document\.write\s*\()/.test(code));
 check(`No HTML-string injection sinks: ${file}`,!/(?:\.innerHTML\s*=|\.outerHTML\s*=|\.insertAdjacentHTML\s*\()/.test(code));
 for(const m of code.matchAll(/(?:from\s*|import\s*)["'](\.[^"']+)["']/g))check(`Resolved import: ${file} ${m[1]}`,fs.existsSync(path.resolve(dist,path.dirname(file),m[1])));
}
for(const match of html.matchAll(/\b(?:src|href)=["']([^"']+)["']/g)){
 const url=match[1];if(url.startsWith('#')||/^[a-z]+:/i.test(url))continue;
 const file=url.split(/[?#]/)[0].replace(/^\.\//,'').replace(/^\//,'');
 check(`Local HTML resource resolves: ${url}`,fs.existsSync(path.join(dist,file)));
}
let manifest;
try{manifest=JSON.parse(read('manifest.webmanifest'));check('Manifest parses as JSON',true);}catch(e){check('Manifest parses as JSON',false,e.message);}
if(manifest){
 check('Manifest application identity and standalone mode',!!manifest.id&&!!manifest.name&&!!manifest.short_name&&manifest.display==='standalone');
 check('Manifest launch path and scope declared',typeof manifest.start_url==='string'&&typeof manifest.scope==='string');
 for(const size of ['192x192','512x512']){
  const icon=manifest.icons?.find(x=>x.sizes.split(' ').includes(size));
  check(`Manifest icon ${size}`,!!icon);
  if(icon){const iconPath=path.join(dist,icon.src.replace(/^\.\//,'').replace(/^\//,''));const exists=fs.existsSync(iconPath);check(`Icon resource ${icon.src}`,exists);
   if(exists&&icon.type==='image/png'){const bytes=fs.readFileSync(iconPath),dimension=Number(size.split('x')[0]);check(`PNG signature and actual dimensions ${size}`,bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&bytes.readUInt32BE(16)===dimension&&bytes.readUInt32BE(20)===dimension);}
  }
 }
}
check('Service worker install, activate and fetch lifecycle implemented',/addEventListener\(['"]install['"]/.test(sw)&&/addEventListener\(['"]activate['"]/.test(sw)&&/addEventListener\(['"]fetch['"]/.test(sw));
check('Service worker cache versioning declared',/sentinel[^\n]*v?\d/.test(sw));
const secretPatterns=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\bsk-[A-Za-z0-9_-]{24,}/,/\bgh[pousr]_[A-Za-z0-9]{30,}/,/\bAKIA[0-9A-Z]{16}\b/];
check('No obvious secret signatures in shipped text files',!files.filter(f=>/\.(js|html|css|json|webmanifest|txt)$/.test(f)).some(f=>secretPatterns.some(p=>p.test(read(f)))));
const packageJson=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
check('Zero third-party runtime dependencies',Object.keys(packageJson.dependencies||{}).length===0);
const sizes=files.map(file=>{const b=fs.readFileSync(path.join(dist,file));return {file,bytes:b.length,gzipBytes:gzipSync(b).length,sha256:createHash('sha256').update(b).digest('hex')};});
const total=sizes.reduce((sum,x)=>sum+x.bytes,0);
check('Application transfer budget: total uncompressed ≤ 300,000 bytes',total<=300000,`${total} bytes`);
check('Each JavaScript module ≤ 100,000 bytes',sizes.filter(x=>x.file.endsWith('.js')).every(x=>x.bytes<=100000));
check('CSS budget ≤ 50,000 bytes',Buffer.byteLength(css)<=50000);
warnings.push('Static checks are not a penetration test, browser accessibility audit, HTTP-header verification, or offline persistence test.');
warnings.push('Header protections such as X-Content-Type-Options and frame-ancestors require separate observations of served responses.');
const failed=checks.filter(x=>x.status==='failed');
console.log(JSON.stringify({tool:'SENTINEL independent static gate',date:new Date().toISOString(),node:process.version,status:failed.length?'failed':'passed',passed:checks.length-failed.length,failed:failed.length,checks,measurements:{totalUncompressedBytes:total,declaredContrastPairs:contrasts,files:sizes},warnings},null,2));
process.exitCode=failed.length?1:0;
