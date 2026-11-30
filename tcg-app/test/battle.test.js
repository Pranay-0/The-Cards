import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveBattle, validateDeck } from '../src/battle.js';

const makeCard = (id, name, rarity, stats) => ({ id, name, rarity, stats });

const balancedStats = (offset = 0) => ({
  health: 70 + offset,
  attack: 55 - offset,
  defense: 50,
  specialAttack: 55,
  specialDefense: 50,
  speed: 50,
});

const legalDeck = (rarity = 'Common', count = 6) =>
  Array.from({ length: count }, (_, index) =>
    makeCard(`card-${index}`, `Fighter ${index}`, rarity, balancedStats()));

test('deck validation enforces deck size, cost, copy limit, stat range, and rarity budget', () => {
  assert.deepEqual(validateDeck(legalDeck()), []);
  assert.match(validateDeck(legalDeck('Legendary'))[0], /cost 42 exceeds/);
  assert.deepEqual(validateDeck(legalDeck('Legendary'), { Legendary: 3 }), []);
  assert.match(validateDeck(legalDeck('Common', 5))[0], /exactly 6 cards/);

  const repeated = legalDeck();
  repeated[2].name = repeated[0].name;
  repeated[3].name = repeated[0].name;
  assert.ok(validateDeck(repeated).some((error) => error.includes('at most 2 copies')));

  const illegalStats = legalDeck();
  illegalStats[0].stats.speed = 9;
  assert.ok(validateDeck(illegalStats).some((error) => error.includes('between 10 and 150')));

  const overBudget = legalDeck();
  overBudget[0].stats.health = 150;
  assert.ok(validateDeck(overBudget).some((error) => error.includes('allows 330')));
});

test('the same seed and ordered decks always produce the same battle and prize', () => {
  const deckA = legalDeck();
  const deckB = legalDeck().map((card, index) => ({
    ...card,
    id: `other-${index}`,
    name: `Rival ${index}`,
    stats: { ...card.stats, health: 60, speed: 60 },
  }));
  assert.deepEqual(resolveBattle(123456, deckA, deckB), resolveBattle(123456, deckA, deckB));
});

test('margin-scored mirror battles remain side-symmetric', () => {
  const deckA = legalDeck();
  const deckB = legalDeck().map((card, index) => ({
    ...card,
    id: `mirror-${index}`,
    name: `Mirror ${index}`,
  }));
  let winsA = 0;
  let winsB = 0;
  for (let sample = 1; sample <= 1000; sample += 1) {
    const seed = Math.imul(sample, 0x9e3779b1) >>> 0;
    const winner = resolveBattle(seed, deckA, deckB).winner;
    if (winner === 'A') {
      winsA += 1;
    } else if (winner === 'B') {
      winsB += 1;
    }
  }
  assert.ok(Math.abs(winsA - winsB) / 1000 < 0.05);
});

test('battle resolves six duels, awards a valid prize slot, and keeps scores balanced', () => {
  const deckA = legalDeck();
  const deckB = legalDeck().map((card, index) => ({
    ...card,
    id: `other-${index}`,
    name: `Rival ${index}`,
    stats: { ...card.stats, attack: 60, speed: 45 },
  }));
  const result = resolveBattle(0, deckA, deckB);
  assert.equal(result.duels.length, 6);
  assert.ok(result.prizeIndex >= 0 && result.prizeIndex < 6);
  assert.ok(Math.abs(result.scoreA + result.scoreB - 6) < 1e-10);
  assert.ok(result.duels.every((duel) => duel.rounds >= 1 && duel.rounds <= 20));
  result.duels.forEach((duel, index) => {
    let expectedA = 0.5;
    let expectedB = 0.5;
    if (duel.winner === 'A') {
      expectedA = 0.5 + 0.5 * duel.hpA / deckA[index].stats.health;
      expectedB = 1 - expectedA;
    } else if (duel.winner === 'B') {
      expectedB = 0.5 + 0.5 * duel.hpB / deckB[index].stats.health;
      expectedA = 1 - expectedB;
    }
    assert.ok(Math.abs(duel.scoreA - expectedA) < 1e-10);
    assert.ok(Math.abs(duel.scoreB - expectedB) < 1e-10);
  });
});
