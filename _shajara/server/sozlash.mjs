// Bir martalik sozlash (noutbukda): D1 bazasini ochadi, jadval yaratadi, Worker'ni joylaydi va manzilini saytga yozadi.
// Ishlatish: SOZLASH.cmd ni ikki marta bosing. Qayta ishga tushirish xavfsiz.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const shu = dirname(fileURLToPath(import.meta.url)), repo = resolve(shu, '..', '..');
const TOML = resolve(shu, 'wrangler.toml'), SOZLAMA = resolve(repo, 'shajara', 'kod', 'sozlama.js');
const wr = (args, kor) => spawnSync('npx', ['--yes', 'wrangler@4', ...args], { cwd: shu, shell: true, encoding: 'utf8', stdio: kor ? 'inherit' : ['inherit', 'pipe', 'inherit'] });
const toxta = (s) => { console.error(`\n${s}`); process.exit(1); };

console.log('1/4  Cloudflare hisobi...');
const kim = wr(['whoami']);
if ((kim.status !== 0 || /not (authenticated|logged)/i.test(kim.stdout || '')) && wr(['login'], true).status !== 0) toxta('Cloudflare hisobiga kirilmadi. Qayta urinib ko‘ring.');

console.log('2/4  Baza (D1)...');
const bazalar = () => { const s = wr(['d1', 'list', '--json']).stdout || ''; try { return JSON.parse(s.slice(s.indexOf('['))); } catch { return []; } };
let b = bazalar().find((x) => x.name === 'shajara');
if (!b) { wr(['d1', 'create', 'shajara'], true); b = bazalar().find((x) => x.name === 'shajara'); }
if (!b) toxta('Baza ochilmadi. Yuqoridagi xabarni Claude’ga yuboring.');
writeFileSync(TOML, readFileSync(TOML, 'utf8').replace(/database_id = ".*"/, `database_id = "${b.uuid}"`));
if (wr(['d1', 'execute', 'shajara', '--remote', '--yes', '--file=jadval.sql'], true).status !== 0) toxta('Jadval yaratilmadi.');

console.log('3/4  Worker joylanmoqda...');
const d = wr(['deploy']); process.stdout.write(d.stdout || '');
const manzil = /https:\/\/[\w.-]+\.workers\.dev/.exec(d.stdout || '')?.[0];
if (d.status !== 0 || !manzil) toxta('Worker joylanmadi.');

console.log('4/4  Manzil saytga yozilmoqda...');
writeFileSync(SOZLAMA, readFileSync(SOZLAMA, 'utf8').replace(/SERVER = '.*'/, `SERVER = '${manzil}'`));
const git = (...a) => spawnSync('git', a, { cwd: repo, stdio: 'inherit' }).status;
git('add', 'shajara/kod/sozlama.js', '_shajara/server/wrangler.toml');
git('commit', '-m', 'Shajara: qisqa havola serveri ulandi');
if (git('push') !== 0) toxta(`Server tayyor (${manzil}), lekin GitHub’ga yuborilmadi. GitHub Desktop’da Push bosing.`);
console.log(`\nTayyor! Qisqa havolalar 1-2 daqiqada ishlaydi: ${manzil}`);
