import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// Bir marta «Kim kimga kim?» oynasida ekranga "[object HTMLParagraphElement]" chiqib qolgan: sababi replaceChildren ga roʻyxat berilgani.
test('daraxt.js faqat toldir() orqali toʻldiradi', () => { const s = readFileSync(new URL('../../shajara/kod/daraxt.js', import.meta.url), 'utf8'); assert.equal((s.match(/\.replaceChildren\(/g) || []).length, 1); });
