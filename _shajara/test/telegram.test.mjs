import test from 'node:test';
import assert from 'node:assert/strict';
import { botHavola, startOqi, boshlangichOqi } from '../../shajara/kod/bot.js';
const ID = 'P3cTVvEKRtNE', V = 'YDGHh16VORNYur6EhSI-yw', J = 'eE0Nz1178ga4Y-5HsHvE_w', S = 'https://talaba.me/shajara/daraxt/';
test('havola botga aylanadi va xuddi oʻzi boʻlib qaytadi', () => {
  for (const [q, h] of [['', `#k=${ID}.${V}`], ['?yozuv=krill', `#k=${ID}.${V}`], ['', `#y=${ID}.${V}.7.${J}`], ['?yozuv=krill', `#y=${ID}.${V}.999999.${J}`], ['', `#b=${ID}.${V}`], ['', '#n=temuriylar']]) {
    const b = botHavola(S + q + h), p = new URL(b).searchParams.get('startapp');
    assert.match(b, /^https:\/\/t\.me\/yettiota_bot\?startapp=/); assert.match(p, /^[\w-]{1,64}$/, 'Telegram 64 belgidan uzunini olmasligi mumkin');
    assert.deepEqual(startOqi(p), { krill: !!q, hash: h });
  }
});
test('bosh admin va uzun havola botga aylantirilmaydi, notoʻgʻri start ochilmaydi', () => {
  for (const x of [`${S}#t=${ID}.${V}`, `${S}#d=abc`, 'https://yomon.uz/shajara/daraxt/#k=1', '']) assert.equal(botHavola(x), '');
  for (const x of ['', 'k123', `t${ID}${V}`, 'n<script>', `k${ID}${V}x`, undefined]) assert.equal(startOqi(x), null);
});
test('kirish maʼlumoti: rang, versiya, start', () => {
  const init = `user=${encodeURIComponent('{"id":1}')}&start_param=ntemuriylar&auth_date=1&hash=a`;
  const h = `#tgWebAppData=${encodeURIComponent(init)}&tgWebAppVersion=8.0&tgWebAppPlatform=ios&tgWebAppThemeParams=${encodeURIComponent('{"bg_color":"#17212b"}')}`;
  assert.deepEqual(boshlangichOqi(h), { init, ver: '8.0', platforma: 'ios', start: 'ntemuriylar', rang: 'tun' });
  assert.equal(boshlangichOqi('#k=abc'), null); assert.equal(boshlangichOqi(''), null);
});
