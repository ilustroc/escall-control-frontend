import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
async function load(name) {
  const source = fs.readFileSync(new URL(`../src/services/${name}.ts`, import.meta.url), 'utf8').replaceAll('import.meta.env', '({ PROD: true, VITE_API_BASE_URL: "/api" })');
  return import(`data:text/javascript;base64,${Buffer.from(ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText).toString('base64')}`);
}
test('route dependencies exclude unopened modules and preserve documents', async () => {
  const { moduleEndpoints } = await load('moduleRequests');
  assert.deepEqual(moduleEndpoints('/dashboard'), ['/api/catalogs/carteras', '/api/catalogs/asesores']);
  assert.deepEqual(moduleEndpoints('/plantillas-documentales'), ['/api/admin/templates']);
  assert.deepEqual(moduleEndpoints('/historial-documental'), ['/api/documents']);
  assert.deepEqual(moduleEndpoints('/gestiones'), []);
});
test('HTTP reads: concurrency two, deduplication, cancellation and typed errors', async () => {
  const { apiFetch, cancelRouteRequests } = await load('apiConfig');
  let running = 0, peak = 0, calls = 0;
  globalThis.fetch = async (_url, { signal }) => {
    calls++; running++; peak = Math.max(peak, running);
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, 15);
        signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('cancel', 'AbortError')); }, { once: true });
      });
      return new Response('{"data":[]}', { headers: { 'Content-Type': 'application/json' } });
    } finally { running--; }
  };
  await Promise.all([apiFetch('/one'), apiFetch('/one'), apiFetch('/two'), apiFetch('/three')]);
  assert.equal(calls, 3); assert.equal(peak, 2);
  const pending = [apiFetch('/a'), apiFetch('/b'), apiFetch('/c')];
  await new Promise((resolve) => setTimeout(resolve, 1));
  cancelRouteRequests();
  const results = await Promise.allSettled(pending);
  assert.ok(results.every((r) => r.status === 'rejected' && r.reason.name === 'AbortError'));
  for (const status of [401, 403, 500]) {
    globalThis.fetch = async () => new Response('{}', { status, headers: { 'Content-Type': 'application/json' } });
    await assert.rejects(apiFetch(`/status/${status}`), (err) => err.status === status);
  }
  globalThis.fetch = async (_url, { signal }) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(new DOMException('timeout', 'AbortError'))));
  await assert.rejects(apiFetch('/timeout', { timeoutMs: 5 }), (err) => err.status === 408);
});
