# Halo Foundry: notes for Claude

- Plain static site: no build step. `npm start` serves it, `npm test` runs the headless smoke test (needs Chromium; set CHROME_PATH).
- Every push to `main` runs the smoke test and deploys to GitHub Pages (https://nickthegreg.github.io/Halo-Foundry/).
- Game data lives in `src/data/game.js` (items, recipes, buildings, milestones, grid ladder) and `src/data/music.js` (playlist). Everything else is in `src/main.js` for now; split it further as features land, keeping the smoke test green.
- Save format: slots are localStorage keys `halo-foundry-v2` (slot 1, the original save), `-s2`, `-s3`, `-daily` and `-ch` (current challenge); `CUR` in main.js is the active one. Account-wide data (challenge wins, challenge Relics, daily bests, last slot) lives in `halo-foundry-meta`. Menu → Saves (src/backup.js) makes full backups ("HF3:" codes: every `halo-foundry*` localStorage key except `halo-foundry-cloud`) for files, codes, automatic IndexedDB backups and cloud saves (Worker routes `/save/CODE`, see server/README.md); old "HF1/HF2" one-slot codes still load. Keep loading old saves working when changing state.
- The player is on mobile first: test at 390×844, touch input, and keep audio quiet by default.
- Every player-facing update adds an entry at the top of `src/data/changelog.js` with the next `n`: that drives the in-game "What's new" card and the "Update ready" banner.
- `docs/reference.md` and `docs/reference.csv` (base building speeds, mining, smelting, recipes, power) are generated from `src/data/game.js`: rerun `node tests/reference.mjs` after changing game data.
- Late-game content (ascension 2+: new ores, Separator, Spaceport, orbital research, Mag-rail, Halo Ring, Starseed branches) is gated by `late()` in main.js; see `docs/ideas-late-game.md`.
- Design ideas for future features live in `docs/` (e.g. `docs/ideas-ascension.md`, `docs/candy-defense.md`). Read them before building those features.
- Player guide text (welcome steps, How to play, FAQ) lives in `src/data/guide.js`. Modal panels with tabs use `tabs(group, list)` and the `TAB` state in main.js. Write descriptions for the player: what a thing is for first, then how it works, in plain second person; update the FAQ when a new system lands.
