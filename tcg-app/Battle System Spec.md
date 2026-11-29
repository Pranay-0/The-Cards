# Battle System Spec

Nov 30, 2026 · @Pranay

## Overview

A battle is six slot duels (card 1 vs card 1, through card 6 vs card 6), and the deck that wins more duels wins the battle. Every random value comes from one shared seed, so both phones compute the same result over Bluetooth alone.

- Each player brings an ordered battle deck of exactly 6 cards, within the deck cost cap.
- Each duel is a short seeded fight. A win scores 1 point, a draw 0.5 each.
- More than 3 points wins the battle. At exactly 3–3, the deck with the higher total Speed wins. If that is also equal, the battle is a draw and no card changes hands.
- The winner takes one random card from the loser's battle deck. It is deleted from the loser's collection.

## Rarities and deck cost cap

A battle deck may cost at most 20 points, and each rarity has a fixed stat budget and cost. Rarer cards cost far more per stat point, so a legendary is a spike in one slot, not an upgrade across the deck.

| Rarity | Stat budget (HP + ATK + DEF + SPA + SPDEF + SPE) | Deck cost | Budget per cost point |
| --- | --- | --- | --- |
| Common | 330 | 1 | 330 |
| Uncommon | 380 | 2 | 190 |
| Rare | 430 | 3 | 143 |
| Epic | 490 | 5 | 98 |
| Legendary | 560 | 8 | 70 |

Deck rules, checked on both phones before a battle starts:

- Exactly 6 cards, total cost 20 or less, at most 2 copies of the same card.
- Each stat is between 10 and 150, and a card's six stats must not add up to more than its rarity budget.

By hand, the strongest legal decks come out close: 5 rare + 1 epic (cost 20) totals 2,640 stat points, and 1 legendary + 1 epic + 3 uncommon + 1 common (cost 20) totals 2,520. Confirm this with a simulator before locking the numbers.

## Duel formulas

Each duel is a fight of alternating hits. Damage uses percent reduction, and each card hits with whichever attacking stat is higher. Stat names: HP, ATK, DEF, SPA (sp. attack), SPDEF (sp. defense), SPE (speed).

1. **Damage type (fixed per card):** physical if ATK ≥ SPA, otherwise special.
2. **Attack value A** = max(ATK, SPA). **Defense value D** = the defender's DEF against a physical hit, or SPDEF against a special hit.
3. **Damage per hit:**

```latex
\text{damage} = \max\!\left(1,\ \operatorname{round}\!\left(A \cdot \frac{100}{100 + D} \cdot P \cdot (1 + r)\right)\right), \quad r \sim U(-0.08,\ 0.08)
```

P = 0.35 is the damage scale. r is the ±8% variance, drawn from the seeded generator once per hit. A defense of 100 halves damage, and no defense value makes a card immune.

4. **Order inside a duel:** each round the higher SPE card hits first, then the other card hits if it is still alive. Equal SPE is settled by a seeded coin flip.
5. **Duel end:** when a card's HP reaches 0 or after 20 rounds.
6. **Duel winner:** the card still standing. At the round cap, the higher remaining HP percentage (remaining ÷ starting HP) wins, then the higher SPE. If those are equal too, the duel is a draw.

## Battle flow

A battle runs in seven steps, and the same steps run on both phones.

1. **Validate** both decks against the deck rules (6 cards, cost 20 or less, 2 copies at most, stats within rarity budget).
2. **Lock the order:** each player fixes their slot order 1–6 before seeing the opponent's.
3. **Reveal** the orders and seeds, then combine the seeds into the battle seed (see the sync section).
4. **Run six duels,** slot 1 to slot 6, each drawing from the same seeded generator in a fixed order: the coin flip first (drawn even when unused), then one variance value per hit in the order the hits happen.
5. **Score:** duel win = 1, draw = 0.5 each.
6. **Decide the battle:** more than 3 points wins. At exactly 3, the higher sum of SPE across the six cards wins. Equal again is a draw, with no prize.
7. **Prize:** the winner takes one card chosen by a seeded draw (a number 0–5) from the loser's six battle cards. It is removed from the loser's collection and added to the winner's.

Duel logic in pseudocode:

```
resolveDuel seed (a, b) =
  coin = drawCoin seed                      -- always drawn
  for round in 1..20:
    (first, second) = order by SPE, coin if equal
    hit first -> second                     -- draws r
    if second.hp > 0: hit second -> first   -- draws r
    stop when either hp <= 0
  winner = card alive
           else higher hp%, else higher SPE, else draw
```

## Seeded RNG and Bluetooth sync

Both phones run the identical battle function, so neither player has to trust the other's result, and neither can bias the randomness.

1. **Version check:** the handshake includes a rule version (formulas, constants, rarity table, RNG library). A mismatch aborts the battle.
2. **Deck exchange:** send each card's ID, rarity and stats, and check them against the local card database.
3. **Commit:** each phone generates a random seed and a nonce, then sends a hash of the seed, the nonce and its slot order.
4. **Reveal:** once both commits arrive, each phone sends its seed, nonce and order. Each side verifies the other's hash.
5. **Battle seed** = seed A XOR seed B, used to initialise the generator.
6. **Result check:** both phones run `resolveBattle` and swap a hash of the result (score, winner, prize index). A mismatch aborts with no card transfer.

### Prize transfer

The transfer must survive a dropped connection, and a lost card is better than a duplicated one:

1. The loser's phone records a transaction ID, removes the card from the collection and holds it in an outbox.
2. The winner's phone adds the card and replies with a confirmation for that transaction ID.
3. The loser clears the outbox entry on confirmation. If the link drops first, the outbox entry stays and is re-sent at the next contact.

Open decision: what happens if the winner never reconnects. Restoring the card after a timeout risks a duplicate if the winner did receive it.

Offline validation only catches tampered card stats. It cannot fully stop someone editing their own save file.

## Tuning parameters and worked example

All balance levers live in a handful of constants, so you can tune without touching the logic.

| Parameter | Value | Effect of raising it |
| --- | --- | --- |
| P (damage scale) | 0.35 | Shorter duels |
| Defense constant | 100 | Defense matters less |
| Variance | ±8% | More upsets |
| Max rounds per duel | 20 | Fewer round-cap decisions |
| Deck size | 6 | More duels per battle |
| Deck cost cap | 20 | Room for more legendaries |
| Max copies per card | 2 | More stacking of one card |
| Stat range | 10–150 | Wider spread between cards |

**Worked example.** A card with ATK 90 and SPA 60 is physical, so A = 90. It hits a defender with DEF 70 and SPDEF 40, so D = 70.

- Base: 90 × 100 ÷ 170 = 52.9, times P = 18.5.
- With a variance roll of +5%: 19.5, which rounds to 19 damage.
- A card with SPA 100 and ATK 60 is special and uses the same defender's SPDEF of 40: 100 × 100 ÷ 140 × 0.35 = 25 damage with no variance. A low SPDEF is a weakness to special attackers.

**Acceptance targets** to check with a simulator before shipping (my proposals, not measured results):

- Equal-rarity mirror matches: each side wins 45–55% of the time.
- Different max-cost deck compositions: none wins more than 55% against the others.
- Median duel length 4–8 rounds, with under 5% reaching the 20-round cap.
- Draw rate under 3%.
