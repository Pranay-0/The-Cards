import { readFile } from 'node:fs/promises';
import { DECK_COST_CAP, MAX_COPIES, resolveBattle } from '../src/battle.js';

const sampleCount = 2000;
const rarityNames = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
const catalog = JSON.parse(await readFile(new URL('../www/cards.json', import.meta.url), 'utf8'));
const cardsByRarity = Object.fromEntries(
  rarityNames.map((rarity) => [rarity, catalog.filter((card) => card.rarity === rarity)]),
);

for (const rarity of rarityNames) {
  if (cardsByRarity[rarity].length === 0) {
    throw new Error(`The card catalog has no ${rarity} cards to simulate.`);
  }
}

const toBattleCard = (template, id, name) => ({
  id,
  name,
  rarity: template.rarity,
  stats: {
    health: template.health,
    attack: template.attack,
    defense: template.defense,
    specialAttack: template.specialAttack,
    specialDefense: template.specialDefense,
    speed: template.speed,
  },
});

const makeDeck = (target, filler, prefix) => [
  toBattleCard(target, `${prefix}-target`, `${prefix} target`),
  ...Array.from({ length: 5 }, (_, index) =>
    toBattleCard(filler, `${prefix}-filler-${index}`, `${prefix} filler ${index}`)),
];

const matrix = {};
for (let row = 0; row < rarityNames.length; row += 1) {
  const rarityA = rarityNames[row];
  matrix[rarityA] = {};
  for (let column = 0; column < rarityNames.length; column += 1) {
    const rarityB = rarityNames[column];
    let pointsA = 0;
    let winsA = 0;
    let draws = 0;
    let count = 0;
    for (let cardAIndex = 0; cardAIndex < cardsByRarity[rarityA].length; cardAIndex += 1) {
      for (let cardBIndex = 0; cardBIndex < cardsByRarity[rarityB].length; cardBIndex += 1) {
        const deckA = makeDeck(cardsByRarity[rarityA][cardAIndex], cardsByRarity.Common[0], 'a');
        const deckB = makeDeck(cardsByRarity[rarityB][cardBIndex], cardsByRarity.Common[0], 'b');
        for (let sample = 1; sample <= sampleCount; sample += 1) {
          const seed = (Math.imul(sample, 0x9e3779b1) + cardAIndex * 101 + cardBIndex * 13) >>> 0;
          const duel = resolveBattle(seed, deckA, deckB).duels[0];
          pointsA += duel.scoreA;
          if (duel.winner === 'A') {
            winsA += 1;
          } else if (duel.winner === 'draw') {
            draws += 1;
          }
          count += 1;
        }
      }
    }
    matrix[rarityA][rarityB] = {
      points: pointsA / count,
      winRate: winsA / count,
      drawRate: draws / count,
    };
  }
}

console.log(`Rarity matchup matrix (${sampleCount} seeds per catalog-card pair)`);
console.log(`A win rate; duel draws in parentheses. Rows are A, columns are B.`);
console.log(`\t${rarityNames.join('\t')}`);
for (const rarityA of rarityNames) {
  const row = rarityNames.map((rarityB) => {
    const result = matrix[rarityA][rarityB];
    return `${(result.winRate * 100).toFixed(1)}% (${(result.drawRate * 100).toFixed(1)}%)`;
  });
  console.log(`${rarityA}\t${row.join('\t')}`);
}

const meanPoints = Object.fromEntries(
  rarityNames.map((rarityA) => [
    rarityA,
    rarityNames.reduce((sum, rarityB) => sum + matrix[rarityA][rarityB].points, 0) / rarityNames.length,
  ]),
);
console.log('Mean duel points across all rarity opponents:', meanPoints);

const mirrorDeck = (prefix) =>
  Array.from({ length: 6 }, (_, index) =>
    toBattleCard(cardsByRarity.Common[0], `${prefix}-${index}`, `${prefix} mirror ${index}`));
let mirrorWinsA = 0;
let mirrorWinsB = 0;
let mirrorDraws = 0;
const mirrorTrials = 10000;
const mirrorA = mirrorDeck('mirror-a');
const mirrorB = mirrorDeck('mirror-b');
for (let sample = 1; sample <= mirrorTrials; sample += 1) {
  const result = resolveBattle(Math.imul(sample, 0x9e3779b1) >>> 0, mirrorA, mirrorB);
  if (result.winner === 'A') {
    mirrorWinsA += 1;
  } else if (result.winner === 'B') {
    mirrorWinsB += 1;
  } else {
    mirrorDraws += 1;
  }
}
console.log('Identical Common mirror over 10,000 seeds:', {
  winRateA: mirrorWinsA / mirrorTrials,
  winRateB: mirrorWinsB / mirrorTrials,
  drawRate: mirrorDraws / mirrorTrials,
});

const compositionLabel = (counts) =>
  counts.map((count, index) => count ? `${count}${rarityNames[index][0]}` : '').filter(Boolean).join('+');

const enumerateCompositions = (costs) => {
  const compositions = [];
  const build = (index, cardsLeft, totalCost, counts) => {
    if (index === rarityNames.length) {
      if (cardsLeft === 0 && totalCost === DECK_COST_CAP) {
        compositions.push([...counts]);
      }
      return;
    }

    const rarity = rarityNames[index];
    const maxCount = Math.min(cardsByRarity[rarity].length * MAX_COPIES, cardsLeft);
    for (let count = 0; count <= maxCount; count += 1) {
      const nextCost = totalCost + count * costs[index];
      if (nextCost <= DECK_COST_CAP) {
        build(index + 1, cardsLeft - count, nextCost, [...counts, count]);
      }
    }
  };
  build(0, 6, 0, []);
  return compositions;
};

const makeCompositionDeck = (counts, prefix) =>
  counts.flatMap((count, rarityIndex) =>
    Array.from({ length: count }, (_, index) => {
      const rarity = rarityNames[rarityIndex];
      const template = cardsByRarity[rarity][index % cardsByRarity[rarity].length];
      return toBattleCard(template, `${prefix}-${rarity}-${index}`, template.name);
    }));

const estimateWorstExpectedShare = (compositions) => {
  let worst = null;
  for (let first = 0; first < compositions.length; first += 1) {
    const deckA = compositions[first].flatMap((count, rarityIndex) =>
      Array.from({ length: count }, () => rarityIndex));
    for (let second = first + 1; second < compositions.length; second += 1) {
      const deckB = compositions[second].flatMap((count, rarityIndex) =>
        Array.from({ length: count }, () => rarityIndex));
      const pointsA = deckA.reduce((sum, rarityA, index) =>
        sum + matrix[rarityNames[rarityA]][rarityNames[deckB[index]]].points, 0) / 6;
      const record = {
        decks: [compositionLabel(compositions[first]), compositionLabel(compositions[second])],
        pointsA,
      };
      const skew = Math.max(pointsA, 1 - pointsA);
      if (!worst || skew > worst.skew) {
        worst = { ...record, skew };
      }
    }
  }
  return worst;
};

let calibratedCosts = null;
const searchCosts = (costs) => {
  if (costs.length === rarityNames.length) {
    const compositions = enumerateCompositions(costs);
    if (compositions.length < 8) {
      return;
    }

    const worst = estimateWorstExpectedShare(compositions);
    const candidate = { costs: [...costs], compositions: compositions.length, ...worst };
    if (
      !calibratedCosts
      || candidate.skew < calibratedCosts.skew - 1e-9
      || (Math.abs(candidate.skew - calibratedCosts.skew) < 1e-9
        && candidate.compositions > calibratedCosts.compositions)
    ) {
      calibratedCosts = candidate;
    }
    return;
  }

  const minimum = costs.length === 0 ? 1 : costs[costs.length - 1];
  for (let cost = minimum; cost <= 10; cost += 1) {
    searchCosts([...costs, cost]);
  }
};
const requestedCosts = process.argv[2]?.split(',').map(Number);
if (requestedCosts) {
  if (
    requestedCosts.length !== rarityNames.length
    || requestedCosts.some((cost, index) =>
      !Number.isInteger(cost) || cost < 1 || (index > 0 && cost < requestedCosts[index - 1]))
  ) {
    throw new Error('Pass five nondecreasing integer costs, for example: 1,2,4,6,7.');
  }
  const compositions = enumerateCompositions(requestedCosts);
  if (compositions.length < 2) {
    throw new Error('The requested costs do not allow at least two full-cost deck profiles.');
  }
  calibratedCosts = {
    costs: requestedCosts,
    compositions: compositions.length,
    ...estimateWorstExpectedShare(compositions),
  };
} else {
  searchCosts([1]);
}

if (!calibratedCosts) {
  throw new Error('No cost schedule provides at least eight full-cost deck profiles.');
}

console.log('Calibrated rarity costs:', Object.fromEntries(
  rarityNames.map((rarity, index) => [rarity, calibratedCosts.costs[index]]),
));
console.log('Worst full-cost profile score share estimated from the rarity matrix:', {
  count: calibratedCosts.compositions,
  decks: calibratedCosts.decks,
  pointsA: calibratedCosts.pointsA,
  highestShare: calibratedCosts.skew,
});

let maxCostUpset = null;
const compositions = enumerateCompositions(calibratedCosts.costs);
const costOverrides = Object.fromEntries(
  rarityNames.map((rarity, index) => [rarity, calibratedCosts.costs[index]]),
);
for (let first = 0; first < compositions.length; first += 1) {
  for (let second = first + 1; second < compositions.length; second += 1) {
    const deckA = makeCompositionDeck(compositions[first], 'a');
    const deckB = makeCompositionDeck(compositions[second], 'b');
    let winsA = 0;
    let winsB = 0;
    let draws = 0;
    let pointsA = 0;
    for (let sample = 1; sample <= sampleCount; sample += 1) {
      const result = resolveBattle(
        (Math.imul(sample, 0x9e3779b1) + first * 1009 + second * 9176) >>> 0,
        deckA,
        deckB,
        costOverrides,
      );
      pointsA += result.scoreA;
      if (result.winner === 'A') {
        winsA += 1;
      } else if (result.winner === 'B') {
        winsB += 1;
      } else {
        draws += 1;
      }
    }
    const record = {
      decks: [compositionLabel(compositions[first]), compositionLabel(compositions[second])],
      winsA: winsA / sampleCount,
      winsB: winsB / sampleCount,
      draws: draws / sampleCount,
      pointsA: pointsA / (sampleCount * 6),
    };
    const skew = Math.max(record.winsA, record.winsB);
    if (!maxCostUpset || skew > maxCostUpset.skew) {
      maxCostUpset = { ...record, skew };
    }
  }
}

console.log(`Full-cost rarity compositions: ${compositions.length}`);
console.log('Largest observed win rate between the sorted full-cost profiles:', maxCostUpset);
if (maxCostUpset.skew > 0.55) {
  console.warn(
    'The proposed 55% max-cost target is not met for this catalog. '
    + 'Costs alone cannot offset its stat gaps; tune card stat profiles without changing duel formulas.',
  );
}
