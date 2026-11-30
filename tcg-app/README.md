# Card Vault

Card Vault is an offline trading-card game built with Elm and wrapped
with Capacitor for Android. Game state and UI live in Elm; Bluetooth
and local storage are handled by the JavaScript ports bridge.

## Build and run

Install Node.js, npm, Elm, and Android Studio. From this directory:

```bash
npm install
npm test
npm run build
npx cap sync android
npx cap open android
```

Run on two physical Android devices with Bluetooth enabled. Emulators
cannot test device-to-device BLE trading. The app works offline; the
Bluetooth exchange does not depend on a server.

## Collection rules

- Each draw grants a five-card pack and starts a one-hour cooldown.
- Spend 10 tokens for an early pack; this also starts a fresh one-hour
  timer.
- Dismissing a card earns tokens based on rarity. Otherwise cards stay
  in the local collection, including after app restarts.
- Each card in a pack is selected with these rarity probabilities:
  Common 75%, Uncommon 18%, Rare 5%, Epic 1.8%, and Legendary 0.2%.
  With five independent draws, a pack has about an 8.7% chance to
  contain an Epic and a 1.0% chance to contain a Legendary.

## Customize the cards

Edit `www/cards.json` to define the cards that can appear in future
packs. Each entry has a name, one of the rarities `Common`, `Uncommon`,
`Rare`, `Epic`, or `Legendary`, six whole-number battle stats, and
optionally an artwork path. Add artwork by putting an image in
`www/cards/` and setting `artUrl` to its path relative to the web app,
for example:

```json
{
  "name": "Moonlit Griffin",
  "rarity": "Epic",
  "health": 80,
  "attack": 100,
  "defense": 75,
  "specialAttack": 90,
  "specialDefense": 70,
  "speed": 75,
  "artUrl": "cards/moonlit-griffin.webp"
}
```

You can add as many entries as you like; there is no fixed catalog-size
limit. Adding cards does not change the rarity probabilities while each
rarity remains represented; cards of the same rarity share that rarity's
probability evenly.

For battles, stats must each be 10–150 and their total must not exceed
the rarity budget: Common 330, Uncommon 380, Rare 430, Epic 490, or
Legendary 560. Keep both players' `www/cards.json` catalogs in sync if
you want them to use the same custom card definitions.

Set `artUrl` to `null` or leave it out to use the built-in card
placeholder. The running app loads `www/cards.json` at startup; restart
it after editing the catalog. `src/Main.elm` also defines a small
built-in fallback catalog, which is compiled into `www/elm.js` and used
only if the JSON is missing, invalid, or empty. Do not edit the
generated `elm.js` to change your card list. Existing cards in a saved
collection keep the names, stats, and artwork they had when drawn;
newly drawn cards use the current JSON catalog. For Android, run
`npm run build` and `npx cap copy android` after changing the catalog
or images so they are included in the app.

## Battle scoring and tuning

Each duel gives the winner `0.5 + 0.5 × remaining HP%`; the other
player gets the remainder of that duel's 1 point. A duel draw gives
0.5 points to each player. Higher total points wins; a tie goes to the
higher total Speed, and an equal-Speed tie awards no prize. The damage,
variance, RNG, and rarity stat budgets remain defined in the battle
engine.

The current matrix-derived rarity costs are Common 1, Uncommon 2, Rare
4, Epic 6, and Legendary 7, with a 20-point deck cap. Run
`npm run simulate:balance` to regenerate the rarity matchup matrix and
compare full-cost deck profiles after changing the catalog. For the
current sample cards, the worst sorted max-cost profile matchup still
reaches a 100% win rate in 2,000 simulated seeds. The 55% target is not
met by costs alone; the simulator calls this out rather than claiming
the sample stats are balanced. Card stat profiles need more tuning
before the game can be considered balanced. An identical Common mirror
also drew 4.44% of the time in 10,000 seeds, slightly above the proposed
3% draw target.

## Bluetooth trading and battles

Android devices advertise the same service UUID and provide a writable,
notifiable GATT characteristic. Trades are reciprocal: the initiator
offers one or more cards, the other player chooses a return offer, and
the initiator reviews and confirms both sides before cards move. The
receiver applies the exchange only after confirmation and acknowledges
it; the sender applies its side only after receiving that
acknowledgement. Pending exchanges and cancellations retry when the
same player reconnects. Each Bluetooth message is limited to 512 bytes,
so card names, artwork paths, and card counts can limit the size of one
exchange.

Set an advertising name in the Trading tab and choose **Save & broadcast**.
The name is stored with the local game state and is shared with nearby
players in the Bluetooth scan response. Names are limited to 12 UTF-8
bytes to fit in the Bluetooth advertisement.

Battle decks are validated locally, then players commit and reveal
their ordered decks and seeds before both devices independently resolve
and compare the result. The winner's prize is removed into a durable
outbox and delivered with the same acknowledgement flow.

The Stats tab records packs and cards drawn, completed trades and cards
exchanged, and verified battle wins, losses, and draws. These counters
are saved locally and begin tracking after this update; earlier activity
cannot be reconstructed from existing saves. Collection progress counts
unique card definitions in the current catalog, rather than duplicate
copies. Verified battle results include each slot's matchup, points,
rounds, and remaining health.

The repository currently has a generated Android target only. The BLE
central path is prepared for an iOS app connecting to an Android host,
but an iOS target must first be generated on macOS and tested on-device.
iOS peripheral mode is not implemented, so iOS-to-iOS play is not
supported. Keep both apps in the foreground and nearby during play.
Physical-device testing is required; emulators cannot verify BLE
interoperability.

## Source map

- `src/Main.elm` — game state, pack generation, cooldown/token economy,
  collection and stats UI, battle rules workflow, and trade UI.
- `src/battle.js` — deterministic battle resolution and deck validation.
- `scripts/battle-balance.js` — rarity matchup and deck-cost simulator.
- `src/ports.js` — BLE central calls, battle hashing, persistence, and
  native plugin event wiring.
- `www/cards.json` — editable card names, rarity, stats, and artwork
  paths used for new draws.
- `www/cards/` — place your card art files here.
- `www/styles.css` — responsive fantasy-themed interface.
- `www/index.html` — loads the compiled Elm app and bundled ports once.
- `android/app/src/main/java/com/example/cardvault/TcgPeripheralPlugin.java`
  — Android advertising and GATT write/notification server.

The rule version and formulas are in `src/battle.js`. Bluetooth
commitments and result hashes detect accidental disagreement; they do
not authenticate players or prevent a modified app from forging cards
or manipulating its local save. Battles and trades are intended for
casual play.
