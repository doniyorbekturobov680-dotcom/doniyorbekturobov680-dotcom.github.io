// CSS fonlari uchun naqsh fayllarini naqsh.js dan yasaydi: node _shajara/naqsh-yasash.mjs
import { writeFileSync } from 'node:fs';
import { koshinKatak, yaproqla, NAQSH as N } from '../shajara/kod/naqsh.js';
const svg = (w, h, q, ich = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${ich}${q.map((b) => `<path d="${b.d}"${b.tx !== undefined ? ` transform="translate(${b.tx} ${b.ty})"` : ''} fill="${b.fill || 'none'}"${b.stroke ? ` stroke="${b.stroke}" stroke-width="${b.sw}"` : ''}/>`).join('')}</svg>\n`;
writeFileSync('shajara/kod/koshin.svg', svg(28, 28, koshinKatak(28, 14, 14), `<path d="M0 0H28V28H0Z" fill="${N.koshin2}"/>`));
// Tik novda: 96 px da takrorlanadi
const pt = []; for (let y = 0; y <= 288; y += 2) pt.push([13 + 4 * Math.sin((y / 48) * 2 * Math.PI), y]);
const y = yaproqla(pt, { oraliq: 15.9, l: 11, boshlash: 0, oxir: 0 });
const kes = (d) => d.split(/(?=M)/).filter((x) => { const m = /^M[\d.-]+ ([\d.-]+)/.exec(x); return m && +m[1] >= 96 && +m[1] < 192; }).join('');
const q = [{ d: `M${pt.map((p) => p.map((v) => Math.round(v * 100) / 100).join(' ')).join('L')}`, stroke: '#4d8465', sw: 3 }, { d: kes(y.bir), fill: '#5f9f78' }, { d: kes(y.ikki), fill: '#2f8f8c' }];
writeFileSync('shajara/kod/novda.svg', svg(26, 96, q.map((b, i) => (i ? { ...b, tx: 0, ty: -96 } : b))));
console.log('koshin.svg, novda.svg tayyor');
