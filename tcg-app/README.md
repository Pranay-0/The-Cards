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

For battles, stats must each be 10–150 and their total must not exceed
the rarity budget: Common 330, Uncommon 380, Rare 430, Epic 490, or
Legendary 560. Keep both players' `www/cards.json` catalogs in sync if
you want them to use the same custom card definitions.

Set `artUrl` to `null` or leave it out to use the built-in card
placeholder. The card collection reads the catalog at app startup;
restart the app after editing it. Existing cards already in a saved
collection keep their saved names, stats, and artwork, while newly
drawn cards use the catalog. For Android, run `npm run build` and
`npx cap copy android` after changing the catalog or images so they are
included in the app.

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
notifiable GATT characteristic. Transfers are acknowledged: cards stay
in the sender's collection until the receiver confirms delivery, and
pending transfers retry when the same player reconnects. Battle decks
are validated locally, then players commit and reveal their ordered
decks and seeds before both devices independently resolve and compare
the result. The winner's prize is removed into a durable outbox and
delivered with the same acknowledgement flow.

The repository currently has a generated Android target only. The BLE
central path is prepared for an iOS app connecting to an Android host,
but an iOS target must first be generated on macOS and tested on-device.
iOS peripheral mode is not implemented, so iOS-to-iOS play is not
supported. Keep both apps in the foreground and nearby during play.
Physical-device testing is required; emulators cannot verify BLE
interoperability.

## Source map

- `src/Main.elm` — game state, pack generation, cooldown/token economy,
  collection UI, battle rules workflow, and trade UI.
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
