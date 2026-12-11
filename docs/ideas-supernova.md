# Supernova: the third tier (design, 2026-12-10)

Built in update 115 (Fire and Memory branches; the Reach branch, Colonies and Old roads are still to come). Companion doc: `docs/ideas-automation.md` (Autopilot), which Supernova leans on.

## Why now

- Starseeds now reach 90M+ per Ascension. The Ascendant shop branch absorbs them, but every other sink is capped.
- Starcharts are about to stop mattering. Starcharts = ∛(Starseeds) × (1 + 0.1 × Voyages) × road bonus, so 100M Starseeds on a double Low-gravity road pays about 2,200. The whole Helm costs 2,406 to max. After one or two more Voyages, Starcharts have nothing left to buy.
- Roads keep stacking. Low-gravity ×2 already forces Packed, ×3 forces Crystal, and nothing ever clears them. Supernova is the way back to a clean slate, and a reason to want one.

## The shape

| Tier | Action | Currency | Resets |
|---|---|---|---|
| 1 | Ascend | Starseeds | the moon |
| 2 | Voyage | Starcharts | Starseeds, shop, Nova, Commander |
| 3 | **Supernova** | **Stardust** | Voyages, roads, Helm, Starcharts |

### Unlock

- **Requirement:** Voyage 3 or later, plus 2,500 Starcharts earned since the last Supernova, counting the ones already spent (`voy.total`).
- **What happens:** the Remnant tab shows in Powers → Ascension, and a new megaproject, the **Star Lance**, becomes buildable.

### The Star Lance (megaproject)

A 5×5 build fed by conveyor, the same way as the Starship. It has 6 stages, each needing 1.6× the last.

- **Stage 1 needs:** Helium-3 2,000, Fusion cells 400, Quantum chips 400, Lattice cores 500, Iridium 5,000.
- **Helium-3** only comes from a Bore that has reached the heart. That means you need a Tarrasque kill every cycle, which gives the recurring Tarrasque a purpose.
- **Finishing it** plays a cutscene: the lance fires into the sun, the star swells white, the screen flashes, and you wake by a young star. The first time, the cutscene can't be skipped; after that it can (same rule as the Tarrasque).

### Stardust

`Stardust = floor( √(Starcharts earned this cycle ÷ 25) × Dustfire )`

| Starcharts earned this cycle | Stardust |
|---|---|
| 2,500 | 10 |
| 10,000 | 20 |
| 40,000 | 40 |

- Your first Supernova lands around 10.
- Starchart multipliers bought with Stardust push the next cycle's payout up fast. That makes each cycle shorter and richer, which is the classic incremental loop.

### What a Supernova keeps and resets

**Resets:**
- Voyage count, along with its +50% Starseeds and +10% Starcharts per Voyage.
- Roads. Every Low-gravity and Heavy-world stack is cleared, so you're back to Normal mode.
- The Helm and all Starcharts.
- Everything a Voyage already resets: Starseeds, the Starseed shop, Nova, Commander, Ember and Nova shards, Iridium refits, and Starlight.

**Keeps:**
- Stardust and the Remnant shop.
- Achievements and blueprints.
- Autopilot settings and unlocks (see the automation doc; my lean is that automation, once bought, is never taken away).
- Tarrasque kill count. This one is a choice: keeping it means each Lance cycle still needs bigger artillery, and that may be too harsh.
- **Open question: Relics and runes.** My lean is to keep both. They're the long-term collection, and 41 Relics vanishing would feel bad. The alternative is to reset them and add a Remnant upgrade that keeps N Relics of your choice. That's more dramatic, but punishing.

## The Remnant (Stardust shop)

These upgrades are multiplicative and mostly uncapped, so numbers climb by orders of magnitude, not by percentages.

### Fire (uncapped; each level costs double the last)

| Upgrade | Effect per level | Cost of level L (from 0) |
|---|---|---|
| Seedfire | Starseeds ×2 | 1 × 2^L |
| Chartfire | Starcharts ×1.5 | 2 × 2^L |
| Kindling | Machines, drills and conveyor speed ×1.25 (a separate multiplier, not added to %) | 1 × 2^L |
| Hearthfire | All power ×1.5 | 1 × 2^L |
| Dustfire | Stardust ×1.25 | 3 × 2^L |

With 10 Stardust, a first Supernova could buy Seedfire to L3 (cost 7, Starseeds ×8) and Kindling to L2 (cost 3, ×1.56 speed). A fresh Voyage then reaches today's numbers in a fraction of the time.

### Memory (capped; decides what survives the next Supernova)

| Upgrade | Max | Cost | Effect |
|---|---|---|---|
| Helm echo | 5 | 3, 6, 9, 12, 15 | Keep 20% of your Helm levels per level |
| Afterglow | 10 | 2 + 2L | Each Voyage starts with 1% of the last Voyage's lifetime Starseeds per level, already banked |
| Old roads | 1 | 25 | When you Supernova, you may keep one road of your choice, stacked as it was, along with its reward doubling. For deliberate masochists. |
| Starship memory | 1 | 8 | The Starship plans are owned from the start (they cost 300K Starseeds today) |

### Reach (one-offs that add new content)

| Upgrade | Cost | What it opens |
|---|---|---|
| Colonies | 10 | See below |
| Third road | 15 | A third Voyage road, e.g. a tidal-locked moon with permanent day on one side and night on the other |
| Remnant star | 20 | A new star type you can Voyage to: a neutron star, with tiny solar but pulsing power on every machine |
| Autopilot II | 12 | Offline Ascending (see the automation doc) |

## Colonies (a Remnant unlock)

Your worry: colonies could flood the game with stuff. Two rules prevent that:

1. **A colony ships a share of what your *current* moon delivers to the Core, not what that colony once made.** Each colony adds 4% of your live Core delivery rate as free items of the same kinds, with up to 10 colonies (+40%). So colonies scale with where you are now. They can't snowball, and they don't go stale.
2. **The landing kick scales with your Starseeds, not the colony's past output.** When you land on a new moon, each colony sends a one-time crate worth `√(lifetime Starseeds) × 2` items, split across the basics (iron, copper, gears, wire, circuits). At 90M lifetime that's about 19K items per colony. That's a fast first ten minutes, not a free factory, and it doesn't replay the old trickle.

When you Ascend, you choose whether to plant a colony on the moon you're leaving; the 10 slots fill oldest first. A Supernova clears colonies, since the star is gone.

This also covers the shelved idea of revisiting past moons: colonies show as lit dots on the galaxy map.

## Build order

1. **Autopilot I** (Helm branch, paid in Starcharts). It gives Starcharts a job before Supernova exists and makes repeat runs painless. See the automation doc.
2. **Supernova core:** the Star Lance, Stardust, the Remnant's Fire and Memory branches, the reset logic, the cutscene, FAQ and How to play, and loading old saves (see Save notes).
3. **Remnant Reach:** Colonies first, then Autopilot II, then the new road and star.

## Save notes

- New state: `S.sn = {n:0, dust:0, total:0, shop:{}}`. It's carried through Ascend, Voyage and restartMoon the same way `voy` is, and through Supernova with the reset applied.
- Starcharts this cycle are already tracked as `voy.total`. On Supernova, `voy` becomes `null`, so the next Voyage starts at n = 1.
- Old saves lack `sn`, so all multipliers are 1, and nothing changes for them.
