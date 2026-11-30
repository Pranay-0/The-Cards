export const RULE_VERSION = 3;
export const DECK_SIZE = 6;
export const DECK_COST_CAP = 20;
export const MAX_COPIES = 2;
export const MAX_ROUNDS = 20;

const rarityRules = {
  Common: { cost: 1, budget: 330 },
  Uncommon: { cost: 2, budget: 380 },
  Rare: { cost: 4, budget: 430 },
  Epic: { cost: 6, budget: 490 },
  Legendary: { cost: 7, budget: 560 },
};

const statKeys = ['health', 'attack', 'defense', 'specialAttack', 'specialDefense', 'speed'];

export function rarityCost(rarity) {
  return rarityRules[rarity]?.cost ?? Infinity;
}

export function rarityBudget(rarity) {
  return rarityRules[rarity]?.budget ?? 0;
}

export function validateDeck(deck, costOverrides) {
  const errors = [];
  if (!Array.isArray(deck) || deck.length !== DECK_SIZE) {
    errors.push(`Choose exactly ${DECK_SIZE} cards.`);
    return errors;
  }

  const costFor = (rarity) => costOverrides?.[rarity] ?? rarityCost(rarity);
  const deckCost = deck.reduce((total, card) => total + costFor(card.rarity), 0);
  if (deckCost > DECK_COST_CAP) {
    errors.push(`Deck cost ${deckCost} exceeds the ${DECK_COST_CAP}-point cap.`);
  }

  const copies = new Map();
  deck.forEach((card, index) => {
    const label = card.name || `Card ${index + 1}`;
    copies.set(label, (copies.get(label) || 0) + 1);
    if (!rarityRules[card.rarity]) {
      errors.push(`${label} has an unknown rarity.`);
      return;
    }

    const stats = statKeys.map((key) => card.stats?.[key]);
    if (stats.some((stat) => !Number.isInteger(stat) || stat < 10 || stat > 150)) {
      errors.push(`${label} must have six whole-number stats between 10 and 150.`);
      return;
    }

    const budget = rarityBudget(card.rarity);
    const total = stats.reduce((sum, stat) => sum + stat, 0);
    if (total > budget) {
      errors.push(`${label} uses ${total} stat points; ${card.rarity} allows ${budget}.`);
    }
  });

  for (const [name, count] of copies) {
    if (count > MAX_COPIES) {
      errors.push(`${name} appears ${count} times; at most ${MAX_COPIES} copies are allowed.`);
    }
  }

  return [...new Set(errors)];
}

function nextRandom(state) {
  let value = state >>> 0;
  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;
  value >>>= 0;
  return [value, value / 0x100000000];
}

function seededState(seed) {
  const value = Number(seed) >>> 0;
  return value === 0 ? 0x6d2b79f5 : value;
}

function damageFor(attacker, defender, variance) {
  const physical = attacker.attack >= attacker.specialAttack;
  const attack = Math.max(attacker.attack, attacker.specialAttack);
  const defense = physical ? defender.defense : defender.specialDefense;
  return Math.max(1, Math.round(attack * (100 / (100 + defense)) * 0.35 * (1 + variance)));
}

function resolveDuel(state, originalA, originalB) {
  let next = nextRandom(state);
  state = next[0];
  const coinAFirst = next[1] < 0.5;
  let hpA = originalA.health;
  let hpB = originalB.health;

  for (let round = 1; round <= MAX_ROUNDS; round += 1) {
    const aFirst = originalA.speed === originalB.speed
      ? coinAFirst
      : originalA.speed > originalB.speed;
    const first = aFirst ? originalA : originalB;
    const second = aFirst ? originalB : originalA;
    const firstHp = aFirst ? hpB : hpA;
    const secondHp = aFirst ? hpA : hpB;
    const firstDamageRoll = nextRandom(state);
    state = firstDamageRoll[0];
    const afterFirst = firstHp - damageFor(first, second, firstDamageRoll[1] * 0.16 - 0.08);

    let updatedFirstHp = afterFirst;
    let updatedSecondHp = secondHp;
    if (afterFirst > 0) {
      const secondDamageRoll = nextRandom(state);
      state = secondDamageRoll[0];
      updatedSecondHp -= damageFor(second, first, secondDamageRoll[1] * 0.16 - 0.08);
    }

    if (aFirst) {
      hpA = updatedSecondHp;
      hpB = updatedFirstHp;
    } else {
      hpA = updatedFirstHp;
      hpB = updatedSecondHp;
    }

    if (hpA <= 0 || hpB <= 0) {
      const winner = hpA <= 0 && hpB <= 0 ? 'draw' : hpA > 0 ? 'A' : 'B';
      return [{ winner, rounds: round, hpA: Math.max(0, hpA), hpB: Math.max(0, hpB) }, state];
    }
  }

  const remainingA = hpA * originalB.health;
  const remainingB = hpB * originalA.health;
  const winner = remainingA === remainingB
    ? originalA.speed === originalB.speed ? 'draw' : originalA.speed > originalB.speed ? 'A' : 'B'
    : remainingA > remainingB ? 'A' : 'B';
  return [{ winner, rounds: MAX_ROUNDS, hpA, hpB }, state];
}

export function resolveBattle(seed, deckA, deckB, costOverrides) {
  if (deckA.length !== DECK_SIZE || deckB.length !== DECK_SIZE) {
    throw new Error(`Battle requires two ${DECK_SIZE}-card decks.`);
  }
  const validation = [...validateDeck(deckA, costOverrides), ...validateDeck(deckB, costOverrides)];
  if (validation.length > 0) {
    throw new Error(`Battle deck validation failed: ${validation.join(' ')}`);
  }

  let state = seededState(seed);
  const duels = [];
  let scoreA = 0;
  let scoreB = 0;

  for (let index = 0; index < DECK_SIZE; index += 1) {
    let duel;
    [duel, state] = resolveDuel(state, deckA[index].stats, deckB[index].stats);
    let duelScoreA = 0.5;
    let duelScoreB = 0.5;
    if (duel.winner === 'A') {
      const remainingHealth = duel.hpA / deckA[index].stats.health;
      duelScoreA = 0.5 + 0.5 * remainingHealth;
      duelScoreB = 0.5 - 0.5 * remainingHealth;
    } else if (duel.winner === 'B') {
      const remainingHealth = duel.hpB / deckB[index].stats.health;
      duelScoreB = 0.5 + 0.5 * remainingHealth;
      duelScoreA = 0.5 - 0.5 * remainingHealth;
    }
    duel.scoreA = duelScoreA;
    duel.scoreB = duelScoreB;
    duels.push(duel);
    scoreA += duelScoreA;
    scoreB += duelScoreB;
  }

  const speedA = deckA.reduce((sum, card) => sum + card.stats.speed, 0);
  const speedB = deckB.reduce((sum, card) => sum + card.stats.speed, 0);
  const winner = scoreA > scoreB
    ? 'A'
    : scoreB > scoreA
      ? 'B'
      : speedA === speedB
        ? 'draw'
        : speedA > speedB ? 'A' : 'B';

  const prizeRoll = nextRandom(state);
  return {
    scoreA,
    scoreB,
    winner,
    prizeIndex: Math.floor(prizeRoll[1] * DECK_SIZE),
    duels,
    speedA,
    speedB,
  };
}

export function canonicalResult(result) {
  return JSON.stringify([result.scoreA, result.scoreB, result.winner, result.prizeIndex]);
}

export async function sha256(value) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure SHA-256 is unavailable on this device. Update the app or use a supported Android WebView.');
  }
  const bytes = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
