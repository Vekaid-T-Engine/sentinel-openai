import {emptyState, validateState, mutate, ValidationError} from './model.js';
let connection;
export function openDB() {
  if(connection)return Promise.resolve(connection);
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('sentinel-workspace-v1',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('workspace');
    request.onerror=()=>reject(new ValidationError('storage'));
    request.onblocked=()=>reject(new ValidationError('blocked'));
    request.onsuccess=()=>{connection=request.result;connection.onversionchange=()=>{connection.close();connection=null;};resolve(connection);};
  });
}
export async function loadState() {
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('workspace','readonly');const req=tx.objectStore('workspace').get('current');
    req.onsuccess=()=>{try{resolve(req.result===undefined?emptyState():validateState(req.result));}catch(e){reject(e);}};
    req.onerror=()=>reject(new ValidationError('storage'));
  });
}
// Read, compare revision, validate and write within ONE serializable transaction.
export async function commit(expectedRevision, operation) {
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('workspace','readwrite');const store=tx.objectStore('workspace');const req=store.get('current');let result,error;
    req.onsuccess=()=>{try{
      const current=req.result===undefined?emptyState():validateState(req.result);
      if(current.revision!==expectedRevision)throw new ValidationError('conflict');
      if(operation.type==='restore'){
        const restored=validateState(operation.state);
        restored.revision=current.revision+1;
        result=validateState(restored);
      }
      else result=mutate(current,operation);
      store.put(result,'current');
    }catch(e){error=e;tx.abort();}};
    tx.oncomplete=()=>resolve(result);
    tx.onerror=tx.onabort=()=>reject(error||new ValidationError('storage'));
  });
}
