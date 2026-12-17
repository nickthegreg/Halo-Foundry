-- Daily moon leaderboard: one row per player per day (their first attempt)
CREATE TABLE IF NOT EXISTS scores (
  day   TEXT    NOT NULL,   -- the daily moon's date, YYYY-MM-DD
  cid   TEXT    NOT NULL,   -- random id kept in the player's browser
  name  TEXT    NOT NULL,
  score INTEGER NOT NULL,
  mod   TEXT,               -- that day's moon modifier
  ver   INTEGER,            -- game update number
  iph   TEXT,               -- hashed IP, only for the per-day entry limit
  at    INTEGER,            -- posted at (ms)
  PRIMARY KEY (day, cid)
);
CREATE INDEX IF NOT EXISTS scores_by_day ON scores (day, score DESC);

-- Cloud saves: one full backup ("HF3:" code) per cloud code
CREATE TABLE IF NOT EXISTS saves (
  k    TEXT    PRIMARY KEY, -- the player's 20-character cloud code
  data TEXT    NOT NULL,    -- the backup
  at   INTEGER NOT NULL,    -- last saved (ms); also the version number for conflict checks
  dev  TEXT,                -- random id of the device that saved it
  size INTEGER,
  iph  TEXT,                -- hashed IP, only for the new-saves-per-day limit
  made INTEGER              -- created (ms)
);
CREATE INDEX IF NOT EXISTS saves_by_iph ON saves (iph, made);

-- Accounts
CREATE TABLE IF NOT EXISTS users (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT    UNIQUE NOT NULL,  -- lower case
  pw    TEXT,                     -- "pbkdf2$rounds$salt$hash", or null for Google-only accounts
  gsub  TEXT    UNIQUE,           -- Google account id, if linked
  made  INTEGER,
  last  INTEGER
);
CREATE TABLE IF NOT EXISTS sessions (
  h    TEXT    PRIMARY KEY,       -- SHA-256 of the session token (the token itself is only in the player's cookie)
  uid  INTEGER NOT NULL,
  exp  INTEGER NOT NULL,
  made INTEGER
);
CREATE INDEX IF NOT EXISTS sessions_by_uid ON sessions (uid);
CREATE TABLE IF NOT EXISTS user_saves (
  uid  INTEGER PRIMARY KEY,       -- one full backup per account
  data TEXT    NOT NULL,
  at   INTEGER NOT NULL,
  dev  TEXT,
  size INTEGER
);
CREATE TABLE IF NOT EXISTS attempts (k TEXT NOT NULL, at INTEGER NOT NULL);   -- sign-in and sign-up rate limits
CREATE INDEX IF NOT EXISTS attempts_by_k ON attempts (k, at);
CREATE TABLE IF NOT EXISTS resets (h TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL);   -- password-reset links (hashed)
