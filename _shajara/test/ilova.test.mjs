import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ichkiYol } from '../../shajara/kod/ilova.js';
test('ilova faqat oʻz havolalarini ochadi', () => {
  assert.equal(ichkiYol('https://talaba.me/shajara/daraxt/?yozuv=krill#k=abc.def-_1'), '/shajara/daraxt/?yozuv=krill#k=abc.def-_1');
  assert.equal(ichkiYol('https://talaba.me/shajara/daraxt/'), '/shajara/daraxt/');
  for (const x of ['https://talaba.me.yomon.uz/shajara/daraxt/#k=a', 'https://talaba.me/admin/', 'javascript:alert(1)', 'https://talaba.me/shajara/daraxt/#k=<img>', '', undefined]) assert.equal(ichkiYol(x), '');
});
