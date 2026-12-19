import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { randomBytes, randomInt, pbkdf2Sync, createCipheriv } from 'node:crypto';
import ts from 'typescript';

const src = readFileSync(new URL('../src/features/koi/study.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(src, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ES2020 } }).outputText;
const { unlock, choiceOrder, makeRound } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const envelope = JSON.parse(readFileSync(new URL('../src/features/koi/bank.enc.json', import.meta.url), 'utf8'));

test('Shipping envelope contains only cipher parameters and authenticated ciphertext', () => {
  assert.deepEqual(Object.keys(envelope).sort(), ['data', 'iv', 'rounds', 'salt']);
  assert.ok(envelope.rounds >= 600000);
  assert.equal(Buffer.from(envelope.salt, 'base64').length, 16);
  assert.equal(Buffer.from(envelope.iv, 'base64').length, 12);
});
test('Browser decryptor preserves a leading zero and rejects wrong PIN or changed content', async () => {
  const pin = '0' + String(randomInt(100000)).padStart(5, '0');
  const salt = randomBytes(16), iv = randomBytes(12), rounds = 1000;
  const key = pbkdf2Sync(pin, salt, rounds, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([cipher.update('{"fixture":true}'), cipher.final(), cipher.getAuthTag()]);
  const file = { rounds, salt: salt.toString('base64'), iv: iv.toString('base64'), data: data.toString('base64') };
  assert.deepEqual(await unlock(pin, file), { fixture: true });
  await assert.rejects(unlock('9' + pin.slice(1), file));
  data[0] ^= 1;
  await assert.rejects(unlock(pin, { ...file, data: data.toString('base64') }));
});
test('Shuffling keeps four choices and associates the key with its text even when it moves', t => {
  t.mock.method(Math, 'random', () => 0);
  const card = { options: ['17 g', '12 g', '20 g', '25 g'] };
  assert.deepEqual(choiceOrder(card), [
    { text: '12 g', correct: false },
    { text: '20 g', correct: false },
    { text: '25 g', correct: false },
    { text: '17 g', correct: true }
  ]);
  assert.deepEqual(card.options, ['17 g', '12 g', '20 g', '25 g']);
});
test('Round prioritizes misses then new cards without repeats or changing the source', () => {
  const cards = ['a','b','c'].map(id => ({ id }));
  assert.deepEqual(makeRound(cards, { c: { isCorrect: false }, a: { isCorrect: true } }, 2).map(c => c.id), ['c','b']);
  assert.deepEqual(cards.map(c => c.id), ['a','b','c']);
});
