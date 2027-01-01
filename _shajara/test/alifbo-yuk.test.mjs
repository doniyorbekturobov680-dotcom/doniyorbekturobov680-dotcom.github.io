import test from 'node:test';
import assert from 'node:assert/strict';
// Sahifa alifbo.js ni <script> bilan ham, modul orqali ham yuklaydi. Ikkinchi yuklash holatni almashtirib yuborsa, lotinga qaytish ishlamay qolardi.
test('alifbo.js ikki marta yuklansa ham bitta boʻlib qoladi', async () => {
  await import('../../shajara/kod/alifbo.js'); const bir = globalThis.alifbo;
  await import('../../shajara/kod/alifbo.js?ikkinchi'); assert.equal(globalThis.alifbo, bir);
});
