import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const J = new URL('../../shajara/', import.meta.url), oqi = (f) => readFileSync(new URL(f, J), 'utf8');
const bogliq = (f, s = new Set([f])) => { for (const [, m] of oqi(`kod/${f}`).matchAll(/(?:from|import) '\.\/([a-z]+\.js)'/g)) if (!s.has(m)) { s.add(m); bogliq(m, s); } return s; };
// Sekin internetda kodlar birin-ketin emas, birdan yuklansin: har sahifa oʻziga kerakli hamma faylni oldindan aytadi.
for (const [sahifa, kirish] of [['index.html', 'bosh.js'], ['daraxt/index.html', 'daraxt.js'], ['nasab/index.html', 'bezak.js']])
  test(`${sahifa}: hamma kod oldindan yuklanadi`, () => assert.deepEqual([...oqi(sahifa).matchAll(/rel="modulepreload" href="(?:\.\.\/)?kod\/([a-z]+\.js)"/g)].map((x) => x[1]).sort(), [...bogliq(kirish)].sort()));
