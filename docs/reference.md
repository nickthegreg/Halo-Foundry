# Halo Foundry reference

Base numbers from `src/data/game.js`, before any bonuses (grid and furnace tiers, Overcharge, Commander, Crowns,
relics, Starseeds). In-game, machine info panels show the live numbers with every bonus applied.
Regenerate with `node tests/reference.mjs`.

## Buildings

| Building | Size | Cost | Power | Speed |
|---|---|---|---|---|
| Conveyor | 1×1 | 1 Iron ingot | – |  |
| Crossing | 1×1 | 3 Iron ingot, 2 Copper ingot | – |  |
| Drill | 1×1 | 8 Iron ingot, 4 Copper ingot | uses 12 kW |  |
| Deep Drill | 2×2 | 6 Steel, 4 Circuit, 1 Ember shard | uses 40 kW | ×2.5 |
| Smelter | 1×1 | 10 Iron ingot | uses 25 kW |  |
| Fabricator | 1×1 | 12 Iron ingot, 8 Copper ingot | uses 35 kW |  |
| Fabricator Mk II | 2×2 | 10 Composite plate, 4 Servo, 30 Circuit | uses 110 kW | ×2.5 |
| Foundry | 3×3 | 20 Composite plate, 20 Frame, 100 Steel | uses 160 kW | ×4 |
| Splitter | 1×1 | 4 Iron ingot, 2 Copper ingot | – |  |
| Sorter | 1×1 | 4 Iron ingot, 2 Circuit | – |  |
| Stockpile | 2×2 | 40 Steel, 6 Frame, 20 Gear | – |  |
| Batcher | 2×2 | 10 Iron ingot, 6 Gear, 2 Circuit | – |  |
| Combustor | 1×1 | 14 Iron ingot, 6 Copper ingot | makes up to 150 kW |  |
| Sun Leaf | 1×1 | 6 Glass, 3 Circuit | makes up to 45 kW |  |
| Uplink | 1×1 | 8 Steel, 6 Circuit | uses 60 kW |  |
| Launch Ring | 3×3 | 30 Steel, 10 Motor, 20 Lens | uses 120 kW |  |
| Turbine Hall | 3×3 | 40 Steel, 10 Motor, 30 Circuit | makes up to 1.2 MW |  |
| Film Array | 2×2 | 30 Solar film, 6 Frame, 15 Circuit | makes up to 300 kW |  |
| Capacitor Bank | 2×2 | 30 Copper coil, 6 Composite plate, 20 Steel | – |  |
| Prism Collector | 3×3 | 12 Prism, 30 Lens, 20 Steel | makes up to 400 kW |  |
| Pulse Relay | 1×1 | 10 Steel, 10 Circuit, 4 Lens | uses 30 kW |  |
| Assembler | 3×3 | 20 Frame, 40 Circuit, 10 Motor | uses 150 kW |  |
| Refinery | 3×3 | 30 Frame, 60 Steel, 10 Processor | uses 200 kW |  |
| Aether Reactor | 3×3 | 20 Servo, 40 Processor, 60 Frame | makes up to 40 MW |  |
| Fusion Reactor | 5×5 | 3000 Iridium, 60 Quantum chip, 600 Void glass, 2500 Slagcrete, 800 Frame | makes up to 1000 MW |  |
| Separator | 3×3 | 40 Frame, 20 Servo, 80 Composite plate, 200 Steel | uses 400 kW |  |
| Incinerator | 1×1 | 20 Steel, 10 Circuit | uses 1 GW while burning |  |
| Spaceport | 7×7 | 10000 Servo, 5000 Slagcrete, 2000 Magnet, 1000 Frame, 200 Guidance unit, 2000 Void glass | uses 1 GW standing, 10 GW while building a rocket |  |
| Rail Terminal | 3×3 | 200 Magnet, 50 Gyro, 100 Void glass | uses 300 kW |  |
| Mag-rail | 1×1 | 4 Magnet, 2 Slagcrete | – |  |
| Pylon | 1×1 | 10 Slagcrete, 10 Steel | – |  |
| Space Elevator | 5×5 | 4000 Slagcrete, 1000 Magnet, 1500 Composite plate, 800 Frame | uses 200 MW |  |
| Matrioshka Core | 5×5 | 1200 Composite plate, 40 Quantum chip, 600 Frame, 800 Processor | uses 150 MW |  |
| Artillery | 3×3 | 400 Steel, 60 Composite plate, 60 Frame, 40 Motor | – |  |
| Tarrasque remains | 5×5 |  | – |  |
| Deep Core Bore | 5×5 | 5000 Steel, 3000 Slagcrete, 800 Motor, 500 Servo | uses 300 MW |  |
| Barge Dock | 3×3 | 300 Steel, 60 Motor, 40 Frame, 200 Circuit | uses 2 MW |  |
| Starship | 5×5 | 3000 Composite plate, 3000 Slagcrete, 1500 Frame, 800 Processor | uses 500 MW |  |
| Star Lance | 5×5 | 8000 Composite plate, 8000 Slagcrete, 3000 Frame, 2000 Processor | uses 2 GW |  |
| Market Uplink | 5×5 | 40 Frame, 200 Circuit, 30 Motor | uses 500 kW |  |
| Compressor | 1×1 | 20 Steel, 20 Circuit, 4 Motor | uses 60 kW |  |
| Core | 3×3 | – | makes 120 kW |  |

Deep Drill cost in Ember shards climbs 1, 1, 2, 3, 5, 8… with each one you own.

## Moving items

| What | Rate |
|---|---|
| Conveyor / Crossing | 1.75 tiles/s, about 5.1 items/s per line |
| Uplink | 4 items/s beside the Core, slower farther away; uses 60 kW + 3 kW per tile from the Core |
| Launch Ring | 1 sail petal every 2.5 s, or 1 Lattice core every 5 s |
| Batcher | holds up to 50 of each item; two outputs |

## Mining

| Ore | Drill | Deep Drill | Ore per tile (before bonuses) |
|---|---|---|---|
| Ferrite ore | 1.2/s | 3/s | 220–340 |
| Cuprite ore | 1.8/s | 4.5/s | 110–190 |
| Silica sand | 0.4/s | 1/s | 250–350 |
| Carbon | 0.22/s | 0.55/s | 3500–5000 |
| Voidstone | – (Deep Drill only) | 0.1/s | 4000–6000 |
| Starsand | 0.6/s | 1.5/s | 400–600 |

Drill reach: 3×3 around it. Deep Drill: 6×6 around its 2×2 body, mines 2.5× as fast and uses up ore half as fast.

## Smelting (1 ore → 1 product)

| Ore | Makes | Time | Smelter | Foundry (×4) |
|---|---|---|---|---|
| Ferrite ore | Iron ingot | 0.8 s | 1.25/s | 5/s |
| Cuprite ore | Copper ingot | 0.45 s | 2.22/s | 8.89/s |
| Silica sand | Glass | 1.6 s | 0.63/s | 2.5/s |
| Voidstone | Void glass | 8 s | – (Foundry only) | 0.5/s |

## Recipes

| Item | Inputs | Time | Made in | Fabricator | Fab Mk II (×2.5) | Assembler |
|---|---|---|---|---|---|---|
| Gear | 2 Iron ingot | 0.6 s | Fabricator, Mk II | 1.67/s | 4.17/s | – |
| Wire ×3 | 1 Copper ingot | 0.4 s | Fabricator, Mk II | 7.5/s | 18.75/s | – |
| Circuit | 1 Iron ingot + 4 Wire | 1.2 s | Fabricator, Mk II | 0.83/s | 2.08/s | – |
| Steel | 3 Iron ingot + 1 Carbon | 2.5 s | Fabricator, Mk II | 0.4/s | 1/s | – |
| Lens | 2 Glass | 1.6 s | Fabricator, Mk II | 0.63/s | 1.56/s | – |
| Motor | 3 Gear + 1 Steel + 8 Wire | 3 s | Fabricator, Mk II | 0.33/s | 0.83/s | – |
| Prism | 1 Lens + 2 Circuit | 3 s | Fabricator, Mk II | 0.33/s | 0.83/s | – |
| Sail petal | 1 Motor + 1 Prism + 2 Steel | 5 s | Fabricator, Mk II | 0.2/s | 0.5/s | – |
| Frame | 2 Steel + 4 Gear | 2 s | Fabricator, Mk II | 0.5/s | 1.25/s | – |
| Processor | 4 Circuit + 2 Glass + 12 Wire | 4 s | Assembler | – | – | 0.25/s |
| Servo | 1 Motor + 1 Processor + 1 Frame | 6 s | Assembler | – | – | 0.17/s |
| Silicon wafer | 2 Glass + 1 Carbon | 2 s | Fabricator, Mk II | 0.5/s | 1.25/s | – |
| Solar film ×2 | 1 Silicon wafer + 2 Glass | 2 s | Fabricator, Mk II | 1/s | 2.5/s | – |
| Composite plate | 2 Steel + 3 Glass | 3 s | Fabricator, Mk II | 0.33/s | 0.83/s | – |
| Copper coil | 4 Copper ingot + 1 Iron ingot | 1.5 s | Fabricator, Mk II | 0.67/s | 1.67/s | – |
| Photonic chip | 2 Silicon wafer + 6 Wire + 1 Lens | 4 s | Assembler | – | – | 0.25/s |
| Lattice core | 2 Photonic chip + 2 Composite plate + 1 Servo + 1 Aether husk | 8 s | Assembler | – | – | 0.13/s |
| Slagcrete | 4 Slag + 1 Carbon | 1.5 s | Fabricator, Mk II | 0.67/s | 1.67/s | – |
| Magnet | 2 Rare earth + 1 Copper coil | 5 s | Fabricator, Mk II | 0.2/s | 0.5/s | – |
| Void lens | 4 Void glass + 1 Prism | 10 s | Fabricator, Mk II | 0.1/s | 0.25/s | – |
| Void cell | 4 Void glass + 2 Copper coil + 1 Processor | 12 s | Assembler | – | – | 0.08/s |
| Gyro | 2 Magnet + 1 Servo + 1 Void lens | 8 s | Assembler | – | – | 0.13/s |
| Hull plate | 4 Composite plate + 6 Slagcrete + 2 Frame | 6 s | Assembler | – | – | 0.17/s |
| Artillery shell | 4 Steel + 2 Slagcrete + 1 Heavy metal + 1 Iridium | 4 s | Assembler | – | – | 0.25/s |
| Guidance unit | 1 Gyro + 2 Photonic chip + 1 Void cell | 10 s | Assembler | – | – | 0.1/s |
| Field kit | 2 Circuit + 2 Gear + 1 Magnet | 4 s | Fabricator, Mk II | 0.25/s | 0.63/s | – |
| Void kit | 1 Void lens + 1 Processor + 2 Slagcrete | 6 s | Assembler | – | – | 0.17/s |
| Stellar kit | 2 Photonic chip + 2 Magnet + 2 Void glass + 1 Gyro | 10 s | Assembler | – | – | 0.1/s |
| Quantum chip | 2 Photonic chip + 1 Void cell + 4 Rare earth + 2 Magma glass | 20 s | Assembler | – | – | 0.05/s |
| Fusion cell | 4 Helium-3 + 6 Heavy metal + 2 Void glass | 16 s | Assembler | – | – | 0.06/s |

Inputs per second = output per second ÷ output count × each input amount.

## Late game (main game, from ascension 2)

Separator: 1,000 Starsand → 100 Rare earth, 250 ferrite, 200 cuprite, 200 silica, 250 Slag, in 20 s (Rare earth +25% per Rich sand level, +50% from 6 Halo Ring segments, taken from the Slag share).

### Spaceport missions
Every launch needs a rocket (30 Hull plate + 4 Guidance unit, assembled in 60 s) and Aether fuel.

| Mission | Payload | Aether fuel | Notes |
|---|---|---|---|
| Lab module | 300 Processor + 200 Photonic chip + 50 Gyro + 100 Void lens + 50 Void cell | 1000 | Adds an orbital lab. Each one studies 1 Experiment kit a second. You start with room for one; orbital research opens a second, third and fourth. |
| Kit run | 500 Experiment kits (1,000 with Launch logistics) | 500 | Carries Experiment kits up to your labs: 500 a launch, or 1,000 with Launch logistics. |
| Ring segment | 400 Void glass + 200 Magnet + 100 Gyro + 300 Composite plate + 50 Lattice core + 100 Void cell | 3000 | One of the 12 segments of the Halo Ring. Each costs 25% more than the last. |
| Deep Array dish | 400 Void lens + 300 Photonic chip + 120 Gyro + 60 Guidance unit | 2000 | A dish for the Deep Array telescope. Each one lets you see one link farther on the galaxy map, and with all three you can travel to moons up to two links away. Dishes stay up for good, through every ascension. Up to 3; each costs twice the last. |
| Swarm node | 60 Quantum chip + 60 Fusion cell + 800 Void glass + 60 Lattice core | 4000 | A collector node for a Dyson swarm around the star. Each one adds 5% power and 4% Starseeds on this moon. Every 8 nodes close a shell and earn a Starlight, spent on permanent perks in the Ascension panel. Up to 24 per moon; each costs 12% more. |
| Seed Ark module | 600 Composite plate + 120 Void cell + 400 Servo + 300 Frame | 1500 | A cargo pod for your next moon. Besides the module itself, belt in up to 5,000 items of anything as cargo (dense and packed items count as one each), then launch. When you Ascend, the cargo is waiting at your new Core. Up to 5 per moon; each costs 40% more than the last. |

### Orbital research (paid in Experiment kits)

| Research | Kits | Effect |
|---|---|---|
| Second lab | 500 Field kit | You can launch a second Lab module. |
| Orbital survey | 1,500 Field kit | Voidstone and Starsand patches hold 50% more ore. |
| Launch logistics | 3,000 Field kit | Rockets assemble in 30 seconds instead of 60, and kit runs carry 1,000 kits instead of 500. |
| Third lab | 500 Void kit | You can launch a third Lab module. |
| Zero-g casting | 2,000 Void kit | Foundries smelt Voidstone twice as fast. |
| Void sieve | 2,500 Void kit | Separators work through Starsand twice as fast. |
| Fourth lab | 500 Stellar kit | You can launch a fourth Lab module. |
| Stellar weave | 1,500 Stellar kit | Sail petals and Lattice cores in orbit make 25% more power. |
| Mag-rail | 1,000 Field kit + 1,000 Void kit | Rail Terminals and Mag-rail: a shuttle hauls 200 items at a time from far fields. |
| Deep tap | 2,000 Void kit + 1,000 Stellar kit | Every Starsand patch gets a seed tile that never runs out and regrows the sand around it. |
| Ring design | 3,000 Field kit + 3,000 Void kit + 3,000 Stellar kit | The Spaceport can build and launch segments of the Halo Ring. |
| Wider shuttles | 4,000 Field kit + 4,000 Void kit | Mag-rail shuttles carry 300 instead of 200. |
| Rail express | 6,000 Field kit + 6,000 Void kit | Mag-rail shuttles move 50% faster. |
| Big terminals | 5,000 Void kit | Rail Terminals hold twice as much. |
| Survey drones | 6,000 Field kit | Every ore patch holds 25% more ore. |
| Prefab pulses | 4,000 Field kit | Construction pulses travel 50% faster. |
| Bulk logistics | 6,000 Field kit | Batchers hold twice as much and Uplinks beam 50% faster. |
| Field kit lines | 8,000 Field kit | Field kits are made 2 at a time. |
| Void tempering | 6,000 Void kit | Void glass smelts and Void lenses craft 50% faster. |
| Rare sieve | 6,000 Void kit | Separators give 10 more Rare earth in every 100 Starsand, taken from the Slag. |
| Void kit lines | 8,000 Void kit | Void kits are made 2 at a time. |
| Solar sails | 6,000 Stellar kit | Each sail petal in orbit gives 32 kW instead of 24. |
| Star tether | 8,000 Stellar kit | Sun Leaves, Film Arrays and Prism Collectors keep at least half their output at night. |
| Stellar kit lines | 10,000 Stellar kit | Stellar kits are made 2 at a time. |
| Hardened hulls | 5,000 Field kit + 5,000 Void kit | Rockets need 20 Hull plates instead of 30. |
| Ring efficiency | 8,000 Void kit + 8,000 Stellar kit | Ring segments need 20% fewer parts. |
| Stellar refining | 8,000 Void kit + 8,000 Stellar kit | Refineries need 25% less ore. |
| Aether condensers | 6,000 Void kit + 6,000 Stellar kit | Aether Reactors make 25% more power. |
| Orbital relays | 5,000 Field kit + 5,000 Stellar kit | Construction pulses travel twice as fast everywhere. |
| Sky trickle | 6,000 Field kit + 6,000 Stellar kit | Trickle items arrive twice as fast. |
| Launch cadence | 4,000 Field kit + 4,000 Stellar kit | Launch Rings fling petals and Lattice cores twice as fast. |
| Relic attunement | 15,000 Field kit + 15,000 Void kit + 15,000 Stellar kit | Every Relic choice shows one more option. |
| Deep core | 10,000 Field kit + 10,000 Void kit + 10,000 Stellar kit | The Deep Drill power climb grows half as fast. |
| Orbital overcharge (repeats) | 1,000 Field kit + 1,000 Void kit + 1,000 Stellar kit ×1.25 per level | Every machine works 5% faster per level. |
| Husk reclaim (repeats) | 2,000 Void kit + 1,000 Stellar kit ×1.4 per level | Gets Aether husks back from Lattice cores: for every Lattice core you make, including duplicates and compressed bundles, a 10% chance per level that its husk comes back to storage, up to 100%. |
| Orbital flow (repeats) | 2,000 Field kit + 1,000 Stellar kit ×1.25 per level | Conveyors move items 5% faster per level. |
| Deep harvest (repeats) | 2,000 Field kit + 1,000 Void kit ×1.25 per level | Every drill mines 10% faster per level. |
| Stellar yield (repeats) | 1,000 Void kit + 2,000 Stellar kit ×1.25 per level | All power sources make 10% more per level. |
| Starseed bloom (repeats) | 3,000 Field kit + 3,000 Void kit + 3,000 Stellar kit ×1.5 per level | +5% Starseeds when you Ascend, per level. |

### Halo Ring
Each segment: +10% power from every source, +2% machine speed, +10% Starseeds when you Ascend.

| Segments | Reward |
|---|---|
| 3 | Pulses travel at full speed everywhere on the moon. |
| 6 | Separators give 50% more Rare earth. |
| 9 | Starseeds ×2 when you Ascend from this moon. |
| 12 | Ring closed: a unique Relic the first time, a Relic choice every time after. |

### Megaprojects (belted in, one of each per moon)

| Project | Stages | Stage 1 needs | Growth per stage | Effect |
|---|---|---|---|---|
| Space Elevator | 8 | 1,500 Slagcrete + 600 Magnet + 800 Composite plate + 600 Void glass | ×1.3 | −6% launch Aether per stage |
| Matrioshka Core | 5 | 200 Lattice core + 80 Quantum chip + 1,500 Processor + 1,200 Void glass + 400 Iridium | ×1.5 | Brings up items (below); last stage: Moonheart Relic, then a Relic choice |
| Star Lance | 6 | 2,000 Helium-3 + 400 Fusion cell + 400 Quantum chip + 500 Lattice core + 5,000 Iridium | ×1.6 | Brings up items (below); last stage: Moonheart Relic, then a Relic choice |
| Starship | 5 | 1,500 Iridium + 150 Fusion cell + 150 Quantum chip + 200 Lattice core + 4,000 Composite plate | ×1.5 | Brings up items (below); last stage: Moonheart Relic, then a Relic choice |
| Deep Core Bore | 6 | 3,000 Steel + 400 Motor + 1,500 Slagcrete + 80 Void cell | ×1.5 | Brings up items (below); last stage: Moonheart Relic, then a Relic choice |

Deep Core Bore output from all sides (before machine speed bonuses):

| Item | From stage | Per second per stage |
|---|---|---|
| Heavy metal | 1 | 0.4 |
| Magma glass | 3 | 0.25 |
| Helium-3 | 5 | 0.15 |

Starlight (1 per 8-node Dyson swarm shell; level n costs n): Captured sun (max 4): +25% power from every source per level. Star forge (max 4): Every machine works 5% faster per level. Stellar bloom (max 4): +15% Starseeds when you Ascend per level. Deep holds (max 3): Seed Ark modules carry 5,000 more items per level.

## Power and fuel

| Generator | Output | Fuel |
|---|---|---|
| Core | 120 kW | none |
| Combustor | up to 150 kW | 1 carbon per 6 s at full output (0.9 MJ each); about 1 in 50 leaves an Ember shard |
| Turbine Hall | up to 1.2 MW | 1 carbon per 1.5 s at full output (1.8 MJ each) |
| Aether Reactor | 40 MW | 1 Aether per 10 s; leaves an Aether husk each; about 1 in 1,200 leaves a Nova shard; +25% power per touching reactor |
| Sun Leaf | up to 45 kW | daylight only |
| Film Array | up to 300 kW | daylight, 40% at night |
| Prism Collector | up to 400 kW | daylight, 25% at night |
| Sail petal in orbit | 8 kW (24 with Halo mirrors) | launched |
| Lattice core in orbit | 1 MW | launched |

Refinery: turns 1,000 ore of any kind into 1 Aether (3 s), needing 1 ore less for every 1,000 Aether ever made, down to 50.
