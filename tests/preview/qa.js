import { commit, loadState } from './qa-storage.js';
import { emptyState, MAX_BYTES, serializeBackup } from './model.js';

const output = document.getElementById('result');
function assert(condition, description) {
  if (!condition) throw new Error(description);
}
function bytes(value) {
  return new TextEncoder().encode(serializeBackup(value)).length;
}
async function rejects(operation, code) {
  try {
    await operation;
  } catch (error) {
    assert(error.code === code, `Expected ${code}, received ${error.code}`);
    return;
  }
  throw new Error(`Expected rejection: ${code}`);
}
async function storage() {
  const old = await loadState();
  const current = await commit(old.revision, { type: 'restore', state: emptyState() });
  // Validate the actual storage module at the first revision width boundary.
  let workspace = current;
  while (!/^9+$/.test(String(workspace.revision))) {
    workspace = await commit(workspace.revision, { type: 'restore', state: emptyState() });
  }
  const base = { id: 'asset-0', name: 'QA device', type: 'device', owner: '', notes: '' };
  const seed = { ...emptyState(), assets: Array.from({ length: 1000 }, (_, i) => ({ ...base, id: `asset-${i}`, notes: 'a'.repeat(1920) })) };
  let remaining = MAX_BYTES - bytes(seed);
  for (const asset of seed.assets) {
    const extra = Math.min(remaining, 4000 - asset.notes.length);
    asset.notes += 'a'.repeat(extra);
    remaining -= extra;
    if (!remaining) break;
  }
  assert(bytes(seed) === MAX_BYTES, 'Exact import byte boundary');
  await rejects(commit(workspace.revision, { type: 'restore', state: seed }), 'size');
  const afterRejectedRestore = await loadState();
  assert(serializeBackup(afterRejectedRestore) === serializeBackup(workspace), 'Rejected restore preserved workspace');
  const one = commit(workspace.revision, { type: 'save', kind: 'assets', record: { ...base, id: 'first' } });
  const two = commit(workspace.revision, { type: 'save', kind: 'assets', record: { ...base, id: 'second' } });
  const results = await Promise.allSettled([one, two]);
  assert(results.filter(result => result.status === 'fulfilled').length === 1, 'Exactly one concurrent writer committed');
  assert(results.find(result => result.status === 'rejected')?.reason.code === 'conflict', 'Stale writer rejected');
  const afterConcurrentWrites = await loadState();
  assert(afterConcurrentWrites.assets.length === 1, 'Winning record preserved');
  output.textContent = JSON.stringify({
    result: 'passed', userAgent: navigator.userAgent,
    importBytes: bytes(seed), previousRevision: workspace.revision,
    rejectedImportPreservedState: true, concurrentWriters: results.map(result => result.status),
    winningRecordCount: afterConcurrentWrites.assets.length
  }, null, 2);
}
async function measure() {
  const started = performance.now();
  const probe = await fetch('./qa-network', { cache: 'no-store' });
  const workerSource = await (await fetch('./sw.js', { cache: 'no-store' })).text();
  const shell = await fetch('./sentinel-openai/', { cache: 'no-store' });
  const documentBytes = (await shell.arrayBuffer()).byteLength;
  output.textContent = JSON.stringify({
    test: 'Controlled origin availability',
    originProbeStatus: probe.status,
    shellStatus: shell.status,
    shellBytes: documentBytes,
    cacheNames: await caches.keys(),
    revisedWorkerAvailable: workerSource.includes('isShellNavigation'),
    serviceWorkerController: navigator.serviceWorker.controller?.scriptURL ?? null,
    elapsedMs: Math.round(performance.now() - started),
    userAgent: navigator.userAgent
  }, null, 2);
}
for (const [id, test] of [['storage', storage], ['network', measure]]) {
  document.getElementById(id).addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    output.textContent = 'Running…';
    try { await test(); }
    catch (error) { output.textContent = `FAILED: ${error.message}`; }
    finally { button.disabled = false; }
  });
}
