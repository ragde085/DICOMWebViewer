#!/usr/bin/env node
// Post-build hardening for ./dist (run by scripts/build.sh).
//
// 1. Finds every inline <script> in the built HTML pages and computes its SHA-256, then
//    writes those hashes into dist/_headers in place of {{SCRIPT_HASHES}}. That lets the
//    Content-Security-Policy allow exactly these scripts without 'unsafe-inline'.
// 2. Fails the build if the placeholder is missing, or if the CSP would still contain
//    'unsafe-inline' / 'unsafe-eval' for scripts.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2] || new URL('../dist', import.meta.url).pathname);

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      yield* htmlFiles(p);
    } else if (name.endsWith('.html')) {
      yield p;
    }
  }
}

const hashes = new Set();
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  // inline scripts only: <script> without a src attribute
  for (const m of html.matchAll(/<script(?![^>]*\bsrc\s*=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    if (/type\s*=\s*["']?(application\/(ld\+)?json|importmap)/i.test(attrs)) {
      continue; // data blocks are not executed
    }
    hashes.add(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
}

const headersPath = join(dist, '_headers');
let headers = readFileSync(headersPath, 'utf8');
if (!headers.includes('{{SCRIPT_HASHES}}')) {
  throw new Error('dist/_headers has no {{SCRIPT_HASHES}} placeholder');
}
headers = headers.split('{{SCRIPT_HASHES}}').join([...hashes].join(' '));
if (headers.includes('{{')) {
  throw new Error('dist/_headers still contains an unreplaced {{placeholder}}');
}

const csp = headers.split('\n').find(l => l.trim().startsWith('Content-Security-Policy:')) || '';
const scriptSrc = (csp.match(/script-src [^;]*/) || [''])[0];
if (!csp || !hashes.size || ![...hashes].every(h => scriptSrc.includes(h))) {
  throw new Error(`CSP line is missing the inline-script hashes: ${scriptSrc}`);
}
if (/'unsafe-inline'|'unsafe-eval'/.test(scriptSrc)) {
  throw new Error(`script-src must not allow unsafe-inline/unsafe-eval: ${scriptSrc}`);
}
writeFileSync(headersPath, headers);
console.log(`postbuild: ${hashes.size} inline script hash(es) written to dist/_headers`);
