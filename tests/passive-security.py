"""Read-only HTTP checks, strictly limited to the isolated loopback preview."""
import json, urllib.request, urllib.parse, datetime, sys
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
u=urllib.parse.urlparse(base)
if u.hostname not in ('127.0.0.1','localhost') or u.scheme!='http':
 raise SystemExit('Only isolated localhost HTTP targets are authorized by this script.')
paths=['','app.js','model.js','storage.js','i18n.js','style.css','sw.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','robots.txt']
result={'timestamp':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':base,'method':'passive GET only','responses':[],'warnings':[]}
for path in paths:
 try:
  with urllib.request.urlopen(base+path,timeout=10) as r:
   raw=r.read(); result['responses'].append({'path':path or '/', 'status':r.status,'bytes':len(raw),'content_type':r.headers.get('Content-Type')})
   if not path:
    result['headers']={k:r.headers.get(k) for k in ['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy','X-Frame-Options','Permissions-Policy']}
 except Exception as e:result['responses'].append({'path':path,'error':str(e)})
for k,v in result.get('headers',{}).items():
 if not v:result['warnings'].append(k+' absent from local preview HTTP response; deployed headers require separate verification.')
result['pass']=all(x.get('status')==200 for x in result['responses'])
print(json.dumps(result,ensure_ascii=False,indent=2))
sys.exit(0 if result['pass'] else 1)
