import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const code = readFileSync(new URL('../src/features/ta3/practice.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ES2020 } }).outputText;
const { checkAnswer, normalizeAnswer, filterCards, makeSession } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const { cards, grammar, pending } = JSON.parse(readFileSync(new URL('../src/data/ta3.json', import.meta.url), 'utf8'));
const find = (id) => cards.find((card) => card.id === id);

test('All 222 cards have unique IDs, real answer keys and explanations', () => {
  assert.equal(cards.length, 222);
  assert.equal(new Set(cards.map((card) => card.id)).size, cards.length);
  for (const card of cards) {
    assert.ok(card.prompt && card.answer && card.explanation && card.grammarNote, card.id);
    assert.ok(checkAnswer(card, card.answer), card.id);
    assert.equal(checkAnswer(card, ''), false, card.id);
    if (card.options) {
      assert.equal(card.options.filter((option) => checkAnswer(card, option)).length, 1, card.id);
    }
  }
  assert.equal(grammar.length, 12);
  assert.equal(grammar.reduce((sum, topic) => sum + topic.items.length, 0), 24);
});

test('Jessica 26-bookshops statement is corrected to False, with audio evidence', () => {
  const card = find('tf-1-6');
  assert.equal(card.status, 'verified');
  assert.equal(card.answer, 'False');
  assert.ok(card.explanation.includes('16'));
  assert.ok(card.source.includes('01:34'));
  assert.equal(checkAnswer(card, 'True'), false);
});

test('Do not turn missing or incomplete notes into graded questions', () => {
  assert.equal(pending.length, 2);
  assert.equal(find('memory-10-5'), undefined);
  assert.equal(find('tf-3-5'), undefined);
  assert.equal(cards.filter((card) => card.status === 'verified').length, 14);
  assert.equal(cards.filter((card) => card.kind === 'memory').length, 63);
  assert.equal(cards.filter((card) => card.kind === 'tf').length, 111);
});

test('Typed recall accepts time, currency, spelling and contraction variants', () => {
  for (const [id, value] of [
    ['memory-1-1', 'THE TELEVISION!'],
    ['memory-1-3', 'He’ll play football.'],
    ['memory-2-3', '12.45 train'],
    ['memory-2-4', '£160'],
    ['memory-4-2', '06:30'],
    ['memory-7-3', '€18'],
    ['memory-12-5', 'ten to eight'],
    ['memory-14-5', 'Fruit, some change & colored pencils']
  ]) assert.equal(checkAnswer(find(id), value), true, `${id}: ${value}`);
  assert.equal(checkAnswer(find('memory-12-5'), '7:15'), false);
  assert.equal(checkAnswer(find('memory-2-4'), '16 pounds'), false);
  assert.notEqual(normalizeAnswer('must'), normalizeAnswer('must not'));
});

test('Filters keep verified audio, lesson groups and grammar separate', () => {
  assert.equal(filterCards(cards, 'tf', '', true).length, 14);
  assert.equal(filterCards(cards, 'tf', 'tf-2', true).length, 8);
  assert.equal(filterCards(cards, 'memory', 'memory-7', false).length, 5);
  assert.equal(filterCards(cards, 'grammar', 'grammar-12', false).length, 4);
  assert.equal(filterCards(cards, 'memory', '', true).length, 0);
});

test('Sessions prioritize mistakes, have no duplicates and preserve the source bank', () => {
  const source = filterCards(cards, 'memory', 'memory-1', false);
  const original = source.map((card) => card.id);
  const answers = { [source[0].id]: { isCorrect: true }, [source[2].id]: { isCorrect: false } };
  const session = makeSession(source, answers, 3, false, () => 0.5);
  assert.equal(session[0].id, source[2].id);
  assert.equal(session.length, 3);
  assert.equal(new Set(session.map((card) => card.id)).size, 3);
  assert.deepEqual(source.map((card) => card.id), original);
  assert.deepEqual(makeSession(source, answers, 10, true).map((card) => card.id), [source[2].id]);
  assert.deepEqual(makeSession(source, {}, 10, true), []);
});
