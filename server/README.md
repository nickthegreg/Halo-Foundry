# Daily moon leaderboard

A tiny Cloudflare Worker with a D1 database. Free tier is plenty.

1. Sign up at dash.cloudflare.com (free).
2. **Storage & Databases → D1 → Create** a database named `halo-daily`. Open its **Console**, paste `schema.sql`, run it.
3. **Workers & Pages → Create → Worker** (Hello World), name it `halo-daily`, **Deploy**, then **Edit code**:
   replace everything with `worker.js` and **Deploy**.
4. In the Worker: **Settings → Bindings → Add → D1 database**, variable name `DB`, database `halo-daily`. Save / deploy.
5. Put the Worker's address (`https://halo-daily.<you>.workers.dev`) in `src/data/leaderboard.js` as `LB_URL`.

Only each player's first attempt of the day is posted. The server checks the date, the name and that the score is in a
sane range, and allows a few entries per network per day; it can't fully stop a determined cheater.

## Cloud saves

The same Worker keeps cloud saves (Menu → Saves → Cloud save) in a `saves` table.

1. In D1, open the `halo-daily` database's **Console**, paste the `saves` part of `schema.sql` (from `-- Cloud saves` down), run it.
2. In the Worker, **Edit code**, replace everything with the new `worker.js`, **Deploy**.

A cloud code is 20 random characters and is the only key to a save, so anyone with the code can load or overwrite it.
Each save is capped at 1.9 MB, a network can create 10 new cloud saves a day, and one save can't be rewritten more
often than every 10 seconds. If two devices both save, the second gets a conflict and the player chooses which to keep.
