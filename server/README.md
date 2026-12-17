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

## halofoundry.io and accounts

The game's home is **https://halofoundry.io**, served by Cloudflare Pages straight from this repo. The server is this
Worker at **https://api.halofoundry.io**. The old GitHub Pages address keeps running the same game and, once the new
home answers, offers each player a one-tap move of everything they have.

Don't add the custom domain to GitHub Pages: it would redirect the old address and strand players' saves there.

**1. The site (a static Worker built from Git)**
Workers & Pages → Create → Import a repository → pick `nickthegreg/Halo-Foundry`. Project name `halo-foundry` (it must
match `wrangler.jsonc`). Build command: `npm run site`. Deploy command: `npx wrangler deploy`. Deploy.
Then the Worker's **Domains** (Settings → Domains & Routes) **→ Add → Custom domain → `halofoundry.io`**.
(A Pages project works too: build command `npm run site`, output directory `_site`.)

**2. The database**
D1 → `halo-daily` → Console: paste the whole of `schema.sql` and run it (every statement is `IF NOT EXISTS`, so running it
again is safe).

**3. The Worker**
`halo-daily` → Edit code: replace everything with `worker.js`, Deploy.
Settings → Domains & Routes → Add → Custom domain → `api.halofoundry.io`.

**4. Sign in with Google**
console.cloud.google.com → create a project (e.g. "Halo Foundry") → APIs & Services → OAuth consent screen: External, app
name Halo Foundry, your email, authorised domain `halofoundry.io`, publish it. Then Credentials → Create credentials →
OAuth client ID → Web application → Authorised JavaScript origins: `https://halofoundry.io` (and `https://www.halofoundry.io`).
Copy the **Client ID** (not the secret: it isn't needed) into the Worker: Settings → Variables and secrets → Add →
Text, name `GOOGLE_CLIENT_ID`. Deploy.

**5. Password-reset emails (optional)**
Sign up at resend.com, add the domain `halofoundry.io` and add the DNS records it shows (in Cloudflare DNS), create an
API key. In the Worker add a **Secret** `RESEND_KEY` (the key) and a Text variable `MAIL_FROM`, e.g.
`Halo Foundry <noreply@halofoundry.io>`. Without these, everything works except "Forgot your password?", which stays hidden.

### How accounts are kept safe
- Passwords are never stored: only a PBKDF2-SHA256 hash (100,000 rounds, a random salt per account), compared in constant time.
- A sign-in gives a random 256-bit session token in a cookie that is HttpOnly (page scripts can't read it), Secure and
  SameSite=Lax; the database keeps only its SHA-256. Sessions last 60 days from the last visit; signing out ends that
  one, and changing or resetting a password ends all the others.
- Everything that changes state needs the `X-HF: 1` header and an allowed Origin, so other sites can't post forms at it.
- At most 10 failed sign-ins per network and per email in 15 minutes, and 5 new accounts per network an hour.
- Google sign-in is checked on the server: the ID token's RS256 signature against Google's published keys, the
  audience (your Client ID), the issuer and the expiry, and Google must have verified the email. A Google account never
  takes over an existing password account with the same email: the player signs in with the password and adds Google there.
- Reset links are single-use, last an hour and are stored hashed; asking for one gives the same answer whether or not
  the email has an account.
- `node tests/auth-server.mjs` (Node 22+) runs all of this against a real SQLite database.
