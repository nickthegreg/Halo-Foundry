# Autopilot: automation unlocks (design, 2026-12-10)

Not built yet. Companion doc: `docs/ideas-supernova.md`.

## The goal

Running ten times more Ascensions should mean making ten times the decisions that matter, not ten times the taps. Today, every Ascension costs the same chores:

1. Pick a moon on the galaxy map.
2. Pick the Relic, the bane, and any extra Relics, with rerolls.
3. Choose runes, then wait out the 5-minute lock.
4. Start each research, one at a time, every time one finishes.
5. Re-place the same opening blueprints around the Core.
6. Accept market orders and start the Tarrasque fight.
7. Decide when to leave: watch the Starseed number and guess when it's stopped being worth staying.

Autopilot takes over each chore once you've set a rule for it. Every rule is off until you turn it on, and you can always step in by hand. It only runs while the game is open, except for Autopilot II (bought with Stardust), which works offline.

## Where it lives

- **Autopilot I:** a new Helm branch, paid in Starcharts. This gives Starcharts a use now that the rest of the Helm is nearly maxed.
- **Settings:** a new Autopilot tab in Powers → Ascension, using `tabs()`, where you set the rules.
- **Status line:** while a rule is active, a small "Autopilot" chip in the HUD shows what it will do next, e.g. "Ascends at 120M" or "Next research: Reactor II". Tapping it opens the tab.

## Autopilot I (Helm, Starcharts)

| Unlock | Cost | What it does |
|---|---|---|
| Research queue | 20 | Line up research in order; when one finishes, the next starts. An "Auto" option picks the cheapest open research when the queue is empty. Repeating research (Ongoing) can sit at the end of the queue for good. |
| Standing orders | 30 | Relic, bane and moon picks follow rules you set: Relics by rarity first, then your favourite stats in order (e.g. machine speed > Starseeds > ore); banes by least harmful, from a list you rank; moons by highest Starseed multiplier, or a moon trait you prefer, avoiding ones you exclude. Rerolls are used when nothing in the offer matches your top 3 stats. |
| Rune loadout | 15 | After each Ascension, your last moon's runes go back on automatically (if you still own them), and the 5-minute lock starts at once. |
| Landing plan | 40 | Mark up to 3 blueprints as your landing plan. On every new moon, they're placed as ghosts at the same offset from the Core, skipping blocked tiles, and they build as resources arrive. With Blueprint stock, the conveyors appear at once. |
| Steady trade | 20 | Market orders you can fill from storage are accepted and delivered automatically, keeping a reserve you set (e.g. never below 20% of each item). Timed orders stay manual. |
| Artillery crew | 10 | When the Bore reaches the heart and the shells are loaded, the Tarrasque fight starts by itself. The cutscene plays if you're watching; if you've seen it before and the tab is hidden, it resolves instantly. |
| Auto-ascend | 60 | Leave when a rule is met. Pick one rule: <br>• **Target:** Ascend at X Starseeds. <br>• **Peak rate:** Ascend when Starseeds per minute (this moon) drops below Y% of its best, the classic "leave at the peak" rule. Default 80%. <br>• **Time:** Ascend after Z minutes on the moon. <br>It uses Standing orders for the moon and Relic picks. Without them, it stops and waits for you. |

Total cost: 195 Starcharts. That's affordable on the next Voyage, without making Starcharts pointless.

### Guard rails
- Auto-ascend never fires in Challenges, the Daily moon, or during a Voyage launch, Tarrasque fight or Star Lance cutscene.
- Before it fires, a 10-second banner shows "Ascending in 10s · Cancel". A cancel pauses Autopilot until you turn it back on.
- Auto-ascend can't Voyage or Supernova. Those stay manual in Autopilot I.
- The offline-exploit rule still applies: a fresh moon earns no offline output from the moon before it.

## Autopilot II (Remnant, Stardust)

| Unlock | Cost | What it does |
|---|---|---|
| Dreaming fleet | 12 | **Offline Ascending.** While you're away, your fleet keeps running. It banks Starseeds at 25% of your best Starseeds-per-hour from your last 5 moons, for up to your offline-hours cap. The moon you come back to is the one you left, so nothing is skipped or rebuilt; you just have more Starseeds to spend. Each level adds +25% (max 4 levels, so up to 100%). |
| Auto-voyage | 15 | Adds a Voyage rule: once the Starship is built and the payout reaches N Starcharts, launch on a road you've pre-chosen. The road choice is never automatic for a hard road. |
| Helm standing orders | 6 | Starcharts are spent on the Helm automatically, by a priority list. |
| Shop standing orders | 6 | Same for the Starseed shop: it buys the cheapest level among the upgrades you've ticked, keeping a reserve. |

Dreaming fleet is the idle-game payoff: closing the game still moves your biggest number forward. It's tied to your real recent rate, so it can't exceed what you'd earn by playing.

## UI sketch (390×844)

Powers → Ascension → **Autopilot** tab:

```
Autopilot                              [ On ]
──────────────────────────────────────────────
Research queue          Auto · cheapest  ›
  1 Reactor II   2 Lens array   3 + Add
Standing orders                            ›
  Relics: Legendary first · speed, seeds, ore
  Moons: best Starseeds, avoid Long night
Rune loadout                          [ On ]
Landing plan             Starter line, Smelt row ›
Steady trade            keep 20% reserve [ On ]
Artillery crew                        [ On ]
Auto-ascend        Peak rate · below 80% ›
  Now: 4.1M/min, peak 4.6M/min (89%)
```

## Build order

1. Research queue, Rune loadout and Artillery crew. These are the smallest pieces, and they test the Helm branch and the Autopilot tab.
2. Standing orders and Auto-ascend, together, since Auto-ascend needs the picks. This includes the Starseeds-per-minute tracker, which the Peak rate rule and Dreaming fleet both need.
3. Landing plan and Steady trade.
4. Autopilot II, alongside Supernova.

## Save notes

- Autopilot settings live in `S.ap = {on, q:[], auto:'cheap', relic:{rar:1, stats:[]}, bane:[], moon:{by:'seeds', avoid:[]}, runes:1, plan:[], trade:{on, keep:.2}, tq:1, asc:{by:'peak', v:.8}}`.
- They're carried through Ascend, Voyage and Supernova; they're settings, not progress.
- Ownership of each unlock comes from Helm levels (`helm.ap_*`), so a Supernova that resets the Helm also locks Autopilot I again unless Helm echo keeps it. **Open question:** Autopilot I could instead be made permanent once bought, so a Supernova never takes automation away. That's my lean; losing it would feel like a chore coming back.
- Seed rate history: `S.rate = [{t, seeds}]`, sampled once a minute, last 60 samples. Per-moon bests go into `past[]`, which Dreaming fleet reads.
