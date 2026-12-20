# Southport staff ledger

The other players' companion for the Tourism@Southport campaign: pick your character, punch in, then keep your character sheet and the session log.

- Static site served by GitHub Pages. No build step.
- Data lives in Firebase Firestore (project `southport-ledger`, free Spark plan) under `parties/<passcode>/{chars,sessions,notes}`.
- Players type the party passcode once per device; it is kept in the browser's local storage.
- `firestore.rules` is the copy of the rules published in the Firebase console. Nobody can list parties, so only people who know the passcode can find the data.
- `config.js` holds the Firebase web config (not secret).
- `vendor/` holds the Firebase compat SDK 10.14.1 from npm.
- `tools/seed.py` loads a seed file (kept out of this repo, since it holds the sheets and recaps) into a party: `python3 tools/seed.py <projectId> <apiKey> <passcode> seed.json`.
