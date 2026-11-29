# Card Vault

Card Vault is an offline trading-card game built with Elm and wrapped
with Capacitor for Android. Game state and UI live in Elm; Bluetooth
and local storage are handled by the JavaScript ports bridge.

## Build and run

Install Node.js, npm, Elm, and Android Studio. From this directory:

```bash
npm install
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
`Rare`, `Epic`, or `Legendary`, and integer health, attack, and defense
values. Add artwork by putting an image in `www/cards/` and setting
`artUrl` to its path relative to the web app, for example:

```json
{
  "name": "Moonlit Griffin",
  "rarity": "Epic",
  "health": 48,
  "attack": 19,
  "defense": 14,
  "artUrl": "cards/moonlit-griffin.webp"
}
```

Set `artUrl` to `null` or leave it out to use the built-in card
placeholder. The card collection reads the catalog at app startup;
restart the app after editing it. Existing cards already in a saved
collection keep their saved names, stats, and artwork, while newly
drawn cards use the catalog. For Android, run `npm run build` and
`npx cap copy android` after changing the catalog or images so they are
included in the app.

## Bluetooth trading

Both Android phones advertise the same service UUID and provide a
writable GATT characteristic. The central sends a compact JSON card
record (short field names) in one write using the negotiated link MTU.
A card remains in the sender's collection unless the BLE write
succeeds. The native peripheral implementation is
`android/app/src/main/java/com/example/cardvault/TcgPeripheralPlugin.java`.

Peripheral advertising and GATT writes are currently implemented for
Android only. The central BLE library supports scanning and connecting
on iOS, but iOS peripheral mode still needs a CoreBluetooth GATT server
before iOS-to-Android or iOS-to-iOS trades are available. Keep the app
in the foreground during trading.

## Source map

- `src/Main.elm` — game state, pack generation, cooldown/token economy,
  collection UI, and trade UI.
- `src/ports.js` — BLE central calls, persistence, and native plugin
  event wiring.
- `www/cards.json` — editable card names, rarity, stats, and artwork
  paths used for new draws.
- `www/cards/` — place your card art files here.
- `www/styles.css` — responsive fantasy-themed interface.
- `www/index.html` — loads the compiled Elm app and bundled ports once.
- `android/app/src/main/java/com/example/cardvault/TcgPeripheralPlugin.java`
  — Android advertising and GATT write server.

Card battles and deck building are future work. Trades are currently
unauthenticated and intended for casual play; a modified app can forge
card data.
