import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const R = new URL('../../shajara/', import.meta.url);
const s = readFileSync(new URL('sw.js', R), 'utf8');
const ASOS = new Function(`${s.slice(s.indexOf('const ASOS'), s.indexOf('self.addEventListener'))}; return ASOS;`)();
test('oflayn roʻyxatidagi hamma fayl bor', () => { for (const f of ASOS) assert.ok(existsSync(new URL(f.endsWith('/') ? `${f}index.html` : f, R)), f); });
test('kod/ dagi hamma fayl oflayn roʻyxatida', () => { for (const f of readdirSync(new URL('kod/', R)).filter((x) => /\./.test(x))) assert.ok(ASOS.includes(`kod/${f}`), f); });
