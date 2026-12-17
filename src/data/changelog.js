// Player-facing update notes, newest first. Bump `n` for every update worth announcing:
// players who have seen an older `n` get a "What's new" card the next time they open the game.
export const CHANGELOG=[
  {n:126,date:'2026-12-17',title:'Halo light, your way',items:[
    'The drifting mirror-ball spots are gone: the halo light over the moon now shows your petals and Lattice cores on its own.',
    'Menu → Settings → <strong>Halo light</strong> turns that glow on or off.'
  ]},
  {n:125,date:'2026-12-17',title:'A better first visit',items:[
    'New players get one clear choice: <strong>Play</strong>, or <strong>I already have a game</strong> to sign in, move from the old address, or load a file or code.',
    'A hands-on tutorial coach replaces the wall of text. It glows on the button to tap and rings the spot to tap on the moon (with an arrow when it’s off screen), turns your drill and smelter to face the Core, and moves on as you go. Later it helps set up your first Fabricators and points out machines that have been stuck a while. Tap ✕ to hide it.',
    'New games lay conveyors in <strong>Route</strong> mode: tap the start, tap the end, and the conveyor finds its own way.',
    'The menu and title screen now show where your game is saved. After your first goal, you’re asked once whether to sign in, so your game is safe on every device.',
    'Saves is simpler: your account comes first, with Sign in and Create account tabs; cloud codes, files, save codes and backups sit under <strong>More ways to move your game</strong>.',
    'Signing in on a new phone or computer loads your game straight away.'
  ]},
  {n:124,date:'2026-12-16',title:'Accounts, and a new home',items:[
    'Halo Foundry’s new home is halofoundry.io. When it opens, the old address offers to move your whole game across with one tap: every slot, runes, challenge wins, blueprints and settings.',
    'Accounts: in Menu → Settings → Saves, sign in with Google or with an email and password. Your game then saves to your account every few minutes, and signing in on another device picks it up. If two devices both changed it, you choose which to keep.',
    'The light on belts moving 30 or more items a second now moves at the speed of the flow above 30, so you can see how fast each line really runs.'
  ]},
  {n:123,date:'2026-12-16',title:'See the whole moon',items:[
    'You can zoom out until the whole moon fits on screen (and, once you have Barge Docks, the space around it). Far out, machines are drawn as simple blocks in their own colours, so even a huge factory stays smooth.',
    'The halo’s sparkles now only show when you’re zoomed in close; further out it’s just the soft glow.'
  ]},
  {n:122,date:'2026-12-16',title:'Your halo, in lights',items:[
    'Everything you launch now lights up the moon: each petal in orbit is a bead of coloured light and each Lattice core lights a whole tile, spreading out from the Core and slowly circling the moon. Close up it sparkles; from afar it’s a soft glow that never washes out the factory. Light effects turns it off.',
    'The running light on conveyors now only shows on belts moving 30 or more items a second.'
  ]},
  {n:121,date:'2026-12-16',title:'Tarrasque runes',items:[
    'Killing the Tarrasque now gives a rune at the usual odds, like an Ascension, instead of a guaranteed Legendary.'
  ]},
  {n:120,date:'2026-12-16',title:'No speed limit, and a Tarrasque that fights back',items:[
    'Conveyors have no speed limit. They used to top out at 30 items a second; now a full belt carries its speed ÷ 0.34 items a second, however fast that is. Splitters, sorters and crossings pass the full flow, and drills, smelters, foundries, fabricators, refineries and the rest hand on as many items a tick as there’s room for.',
    'The Tarrasque keeps marching on the Core while your artillery shells it, crushing whatever is in its way (never your artillery, the Core or megaprojects). After the kill, pulses rebuild everything it broke, free.'
  ]},
  {n:119,date:'2026-12-16',title:'Belts that look fast',items:[
    'Fast conveyors no longer look frozen. Their stripes scroll at a pace you can always follow (still faster on faster belts), and on fast belts that are moving items, a light runs along the line in the direction of travel. A backed-up belt stays still, so you can tell at a glance which lines are flowing.'
  ]},
  {n:118,date:'2026-12-16',title:'Photo mode (testers)',items:[
    'Testers get Photo mode in Settings: every effect at full strength with no caps, belt items drawn in full at any zoom, sharpest rendering, and an option to hide the HUD. It runs for 2 minutes, 10 minutes or until you stop it.',
    'Save a screenshot takes a still of the world at twice your screen’s resolution, without the HUD.'
  ]},
  {n:117,date:'2026-12-16',title:'Faster unlocks after a Voyage',items:[
    'Once you’ve made a Voyage, one Ascension on each new Voyage (or after a Supernova) opens everything that used to wait for your second or third Ascension: deep space and its new ores, the Bore and Star Lance, the Starship plans, Compression and the Ascendant shop.'
  ]},
  {n:116,date:'2026-12-14',title:'Saves',items:[
    'Menu → Settings → Saves replaces Save code. Everything it makes holds your whole game: all three slots, runes, challenge wins, daily bests, blueprints and settings. The old code only carried one slot.',
    'Save to a file and Load a file, to keep a backup on your phone or computer.',
    'Automatic backups: one when you open the game, one every hour you play, and one before every Voyage and Supernova. The last 8 are kept, and you can restore any of them.',
    'Cloud save (switching on shortly): a private code that keeps your game online and lets you pick it up on another device. If two devices both change the game, you choose which to keep.'
  ]},
  {n:115,date:'2026-12-11',title:'Supernova',items:[
    'A third tier above the Voyage. From Voyage 3, with 2,500 Starcharts earned since your last Supernova, you can build the Star Lance: a six-charge megaproject fed with Helium-3, Fusion cells, Quantum chips, Lattice cores and Iridium.',
    'Fire it and your star goes Supernova. Voyages, roads, the Helm and Starcharts reset (so you’re back to Normal mode), and you gather Stardust. Relics, runes, achievements and blueprints stay.',
    'Spend Stardust in the Remnant (Ascension → Supernova): uncapped Fire upgrades that double Starseeds, and multiply speed, power, Starcharts and Stardust, plus Memory upgrades that keep part of the Helm, bank a head start of Starseeds, and give you the Starship plans for free.',
    'Ascension tabs now wrap onto a second row on narrow screens instead of running off the edge.'
  ]},
  {n:114,date:'2026-12-11',title:'Bigger fuel tanks',items:[
    'Barge Docks hold more carbon in compressed modes: 200 loose, 400 Dense, 800 Packed and 1,600 Crystal. Crystal long-range runs need 400 carbon, more than the old 200 tank could hold, so they never launched. Now a full tank covers four runs in any mode.'
  ]},
  {n:113,date:'2026-12-10',title:'Big numbers, the Tarrasque returns, and more',items:[
    'Numbers everywhere now use one style: three significant figures with K, M, B, T, Qa and so on, including the resource bar (hold or hover a chip for the exact count).',
    'Power scales past gigawatts: TW, PW, EW, ZW and beyond.',
    'The Tarrasque comes back every time a Bore reaches the heart, needing 20% more shells after each kill (10K, 12K, 14.4K…). The fight shows the real number of shells as every battery fires, and uses exactly that many. The cutscenes can be skipped once you’ve seen them.',
    'Artillery shells have their own icon on belts and in menus.',
    'Starlight (points and perks) now carries over when you Voyage.',
    'Furnace tiers from 6 on each give both +10% burner power and 10% hotter burning.',
    'Refineries need more ore per Aether on later Voyages: 1,000 at home, 3,000 after the first Voyage, then 1,000 more per Voyage.',
    'Classic art is now the default. Painted art is still available in Settings → Art.'
  ]},
  {n:112,date:'2026-12-09',title:'Capacitors and blueprints draw faster',items:[
    'Capacitor Banks no longer slow the game down. Each one used to recount every building on the moon, every frame, to show its charge level.',
    'Blueprints waiting to be built draw their marching outlines together in one pass, so a big pasted layout no longer drags the frame rate.'
  ]},
  {n:111,date:'2026-12-08',title:'Crystal: a third compression tier',items:[
    'New: Crystal items, worth 8 each. A Crystal machine or drill takes 64 inputs per item and machines take 3.4× as long. Crystal is Compression level 3 in the Starseed shop (25,000 Starseeds).',
    'Taking the Low-gravity road a third time makes Crystal the minimum. Road mastery trims its cost the same way it does for Dense and Packed, down to 38 inputs and 2.4× the time.',
    'Crystal works everywhere Dense and Packed do: drills, Deep Drills, machines, Barge Docks (with an ice-blue mining lance), Launch Rings, the Market, megaprojects and Spaceports. A crystal item fills a Market ask as 2 packed, 4 dense or 8 plain.'
  ]},
  {n:110,date:'2026-12-08',title:'Big factories run fast again',items:[
    'Huge factories simulate about ten times faster. Relic, rune and shop bonuses are now worked out once per step instead of by every machine, again and again.',
    'Drills remember which ore tiles are in reach instead of rescanning their whole area for every dig.',
    'Dense and packed drills take all the digs for an item in one go. They take the same ore from the same tiles as before.'
  ]},
  {n:109,date:'2026-12-03',title:'Restart a moon (tester) and Settler crate fix',items:[
    'Tester: Menu → Settings → This moon → Restart this moon starts the moon you’re on over from landing. You keep the same map, modifiers and roads, and your Relics, banes, Starseeds, Starcharts and shop stay as they are. Buildings, inventory, research and milestones go back to the start, and you can choose your runes again.',
    'The Helm’s Settler crate now gives its free drills, smelters and fabricators on every moon, as it says, not only the first moon of a Voyage.'
  ]},
  {n:108,date:'2026-12-03',title:'No old-moon offline pay',items:[
    'Fixed: going offline right after you Ascend or Voyage could pay you hours of your old factory’s output on the new moon. The last moment of the old moon’s deliveries and launches was leaking into the new moon’s offline rates. A new moon now starts from zero, and so does its Production panel.'
  ]},
  {n:107,date:'2026-12-03',title:'Market takes packed for dense',items:[
    'Market contracts now take a more compressed item for a less compressed ask: a packed item counts as 2 toward a dense ask, or 4 toward a plain one, and a dense item as 2 plain. On a Packed-only moon you can fill every contract.'
  ]},
  {n:106,date:'2026-12-02',title:'Runes after a Voyage, Starseed counting, Helm changes',items:[
    'Runes: the 5 minutes to set your runes now start when you first see the rune picker on a moon, not when the moon begins. After a Voyage the picker used to open behind the Voyage card and lock before you could reach it. If that happened on the moon you’re on now, you can still choose: Powers → Ascension → Runes.',
    'Starseeds mined from the Tarrasque remains now count toward your lifetime Starseeds (and so toward Starcharts), and come in whole numbers.',
    'The Voyage panel shows where your Starcharts come from: Starseeds earned so far plus what you’d get by Ascending from this moon.',
    'Finer Relics no longer guarantees Rare or better: Rare, Epic and Legendary Relics now turn up twice as often.',
    'Ancestral shop has left the Helm. If you bought it, its 60 Starcharts are refunded.'
  ]},
  {n:105,date:'2026-12-02',title:'Voyage fixes: Packed minimum, Helm and Runes',items:[
    'Taking Low-gravity twice makes everything Packed, as it should. New drills, machines and docks used to start Dense whatever your roads said, and new docks started Loose.',
    'Road records repaired: saves from before roads stacked could forget an earlier Voyage’s road. Your Voyage history now fills it back in, and a note on load says what changed.',
    'Mode and Hold pickers only offer the modes your roads allow.',
    'Powers → Ascension is there from the first minute of a Voyage, so you can spend Starcharts in the Helm, wear runes and visit the shop before your first Ascension.'
  ]},
  {n:104,date:'2026-12-02',title:'Barges: mined-out rocks and long-range runs',items:[
    'Asteroids at 0% leave the list. Each barge now claims its hold as it sets off, so a rock’s ore drops as barges go out, and once it’s mined out your docks move straight on to the nearest rock left. Before, a dock could sit idle on a nearly empty rock until it drifted away.',
    'Barges already on the way to a mined-out rock still bring their hold home.',
    'Long-range runs show when each barge is due back, in the dock panel and its status line, and the fuel line shows what a long-range run costs.',
    'Barges out on a trip finish it while you’re away, and their holds unload when you come back. Before, they waited until you returned.',
    'Speed changes during a long-range run now count as they happen: with Tidal Pull, the night half of the trip goes at double speed instead of the whole run keeping the speed it set off with.'
  ]},
  {n:103,date:'2026-12-02',title:'Smoother late game',items:[
    'Big factories run much more smoothly. Launch Rings sending up hundreds of petals a second no longer flood the screen with thousands of sparkles; each petal still gets its glow and a trail, and launches you can’t see cost nothing.',
    'Zoomed out, the ground is drawn from smaller copies and conveyor items become coloured dots, so the whole factory stays smooth at a glance.',
    'Painted buildings are shrunk once for each zoom level instead of every frame, so they also shimmer less.',
    'New in Settings → Performance: Light effects for phones or slower computers, and a frame-rate readout.'
  ]},
  {n:102,date:'2026-12-01',title:'Drills on the remains',items:[
    'Drills and Deep Drills can now be placed touching the Tarrasque remains even where there’s no ore. They mine the corpse for Starseeds and Nova shards and don’t need an output conveyor.'
  ]},
  {n:101,date:'2026-12-01',title:'Offline past 100%',items:[
    'Offline output can now go past 100%. Night shift still tops out at 100%, but offline-output Relics and runes (Night Lantern, Relic of Dreams, Long Dream, Drift Compass, Wanderer, Nightwatch) now add on top of it.',
    'This also applies to the offline hours you win from the Daily moon.',
    'New FAQ entry: how much your factory makes while you’re away.'
  ]},
  {n:100,date:'2026-11-30',title:'Rune families',items:[
    'Six new runes that change the rules: Night Owl (machines twice as fast at night, half by day), Momentum (machines speed up the longer they run without stopping), Gravity Well, Tidal Pull, Hoarder and Echo.',
    'Rune families: wear two or three Fire, Earth, Star, Motion or Twin runes for a set bonus, like Deep Drills digging bedrock twice as fast (Earth) or an extra Relic choice (Star).',
    'Fuse three copies of a rune into a Gilded rune: one rarity higher, with three times the bonus and the same price.',
    'Runes are now picked at the start of each moon: you have 5 minutes, or press Lock in, and they stay set until you Ascend.',
    'Each finished megaproject has a 50% chance to turn up a rune.'
  ]},
  {n:99,date:'2026-11-30',title:'Road mastery reined in',items:[
    'Road mastery now takes away at most half of a road’s penalty at level 5, instead of all of it. Heavy world at mastery 5: conveyors and drills at 80% speed, Uplinks at 75% for twice the power, buildings 25% dearer. Low-gravity Dense: 4 inputs and 1.25× the time at mastery 5. Packed is unchanged: 20 inputs down to 12.'
  ]},
  {n:98,date:'2026-11-30',title:'Roads stack',items:[
    'Voyage roads now stack. Every road you take stays with you: take each once and you live with both. Take the same road twice and it doubles up: Low-gravity II makes Packed the minimum (with four times the rewards), and Heavy world II stacks its slowdowns and costs again.',
    'The road picker shows the roads you carry and exactly what taking one again would mean.',
    'On a computer, R now rotates a blueprint while you’re placing it.'
  ]},
  {n:97,date:'2026-11-30',title:'Runes',items:[
    'New for Voyagers: Runes. 26 trade-offs to collect and wear, from Haste (+15% machine speed, −10% ore) to the Legendary Iron Crown. Each gives a strong bonus and asks something back.',
    'Wear one more rune for each Voyage you’ve made, and buy up to two more slots in the Helm. Find one every time you Ascend during a Voyage, two when you Voyage, and a Legendary for slaying the Tarrasque. Extra copies make a rune’s bonus 1.5× and 2× as strong.',
    'Voyagers get four runes to start. Find them under Ascension → Runes.',
    'Iridium Starcharts now get dearer as you go: the first takes 2,000 Iridium, the second 4,000 more, and so on, up to 20 per Voyage.'
  ]},
  {n:96,date:'2026-11-30',title:'Deep pockets',items:[
    'New Starseed shop branch, Ascendant (from Ascension 3): Starforge, Stellar grid, Deep veins, Steady hands, Twinning, Seed compound and Wellspring. Up to 50 levels each, every level dearer than the last, for when Starseeds pile up into the millions.',
    'Trickle: items goes up to 7 levels: Wafers, Films and Servos, then Composite, Photonic chips and Slagcrete.',
    'Eleven new Relics, from the Common Barnacled Hull to the Legendary Palimpsest and Twin Sun Sigil.',
    'Overcharge and Grid harmonics ask for late parts as they climb: Starsand and Voidstone parts from level 15, then Iridium, the Bore’s finds, Quantum chips and Fusion cells from level 20.',
    'Repeating orbital research is cheaper to keep climbing: each level costs 25% more instead of 50% (Starseed bloom 50% instead of 80%).',
    'Husk reclaim: 10% per level (up to level 10), and it counts every Lattice core you make, duplicates and compressed bundles included.',
    'Duplication from Relics now multiplies with your Starseed duplication instead of adding to it.',
    'Foundries can finish up to three batches a tick and fill all three slots: 30 a second per lane.',
    'A Starchart now takes 2,000 delivered Iridium instead of 5,000.',
    'The Seed Ark can load cargo straight from Core storage: pick an item and load 1,000 or all that fits.',
    'With all three Deep Array dishes up, you can travel to moons two links away on the galaxy map.'
  ]},
  {n:95,date:'2026-11-25',title:'Tester: a gun line to watch',items:[
    'Tester runs of the second Tarrasque encounter with no Artillery built now put up a temporary gun line beside the Core, so the pan, the aiming and the firing all show.'
  ]},
  {n:94,date:'2026-11-25',title:'Refits that stick',items:[
    'Fixed: Iridium refits were never saved, so they vanished whenever the game reloaded. They’re kept now.',
    'Also now kept between sessions: each Barge Dock’s long-range setting, target, compression mode, fuel, held ore and barges in flight, and the shells loaded in Artillery.'
  ]},
  {n:93,date:'2026-11-25',title:'A bigger show',items:[
    'Whatever it crushes now leaves rubble behind, and it leaves a trail of footprints.',
    'It swats the barges away with a sweep of its tail.',
    'When the artillery opens up, the camera pans to your batteries: they swing round, take aim and fire, then you follow the shells back.',
    'Shells streak in with fiery trails and burst into fireballs with shock rings.'
  ]},
  {n:92,date:'2026-11-25',title:'Better seats for the show',items:[
    'The Bore’s big moment now keeps its star in the middle of the screen on wide screens and computers too.',
    'Fixed a ring of capacitors that rebuilt itself after exploding, flooding the screen with light.'
  ]},
  {n:91,date:'2026-11-25',title:'Something under the Bore',items:[
    'Dig the Deep Core Bore all the way to the heart and you may find out what’s been sleeping down there.',
    'New: Artillery, Artillery shells and a very special Relic, for those who live through it.',
    'Settings now shows your play time: this save, all saves, and how long the current moon has run. It counts from this update on, only while the game is open.'
  ]},
  {n:90,date:'2026-11-25',title:'Long-range barges',items:[
    'Barge Docks open from your first Ascension; no need to finish every goal first. Asteroids start passing once you build one.',
    'Long-range runs: switch a dock to send its barges far past the asteroids. About ten minutes a trip and five times the fuel, but they come home with ten holds of mixed ore, need no asteroid and never run out.',
    'Iridium now only turns up in asteroids from Ascension 2 on, or on a Voyage, when you start needing it.',
    'The Matrioshka Core’s stages now each take 400 Iridium.'
  ]},
  {n:89,date:'2026-11-25',title:'More asteroids',items:[
    'Two new Iridium refits in the Barge Dock panel: Survey beacon (asteroids pass 25% more often per level, and one more can be in sight) and Deep scan (asteroids carry 30% more ore per level).',
    'Two new Helm upgrades in the Asteroids branch: Rich rocks (+50% ore per asteroid per level) and Long orbits (asteroids stay 50% longer per level).',
    'Seeds now keep regrowing ore while you’re away.'
  ]},
  {n:88,date:'2026-11-25',title:'Seeds stay put',items:[
    'Fixed: when an asteroid landed, seed tiles could jump to other patches, and seeds stopped regrowing tiles that had been mined out. Patches are now worked out from the moon as it was first made, so seeds stay where they are and keep regrowing every tile of their patch, landings or not.',
    'Which patches have seeds is now tied to the seed tile itself, so it may shuffle once with this update and then stays fixed.'
  ]},
  {n:87,date:'2026-11-25',title:'Seeds and Deep Drills rebalanced',items:[
    'Seed veins: 20% of patches get a seed tile at level 1, then 5% more per level, up to half of them (was 10% per level up to all of them).',
    'Seed regrowth is now a set amount per tile instead of a share of the tile, so richer ore no longer regrows faster too. Level 1 Seed growth puts back about 2 copper a second across a seed’s 5×5, and each level adds 16% (was 50%). Fast-digging ores like copper regrow quicker than slow ones like carbon.',
    'Deep Drills are no longer capped at one dig a tick: they can dig up to four times a tick and fill all four of their slots, up to 120 ore a second. Upgrade them and one outruns four Drills.',
    'Deep Drills never run dry: when the ore in reach is gone they dig bedrock below at 20% speed.',
    'Deep Drill Nova upgrades now carry over in full when you Voyage.'
  ]},
  {n:86,date:'2026-11-23',title:'Daily leaderboard',items:[
    'The Daily moon has a public leaderboard. When your run ends, pick a name and post your score: only your first attempt of the day counts, the same one that sets your rewards.',
    'See today’s and yesterday’s top 50, and your own rank, from the Leaderboard button next to the Daily moon on the title screen.'
  ]},
  {n:85,date:'2026-11-23',title:'Matrioshka Core',items:[
    'New megaproject, the Matrioshka Core: shells of thinking matter wrapped round your sun, raised in 5 stages from a 5×5 ground station. It unlocks once you have orbital labs.',
    'Every stage makes orbital research 20% faster. From the first stage, orbital labs keep researching while you’re away, and kit launches keep arriving, at 10% of their usual rate.',
    'Finish all five shells and every moon after this one keeps 4 more hours of offline progress. The shells show up round the star in the halo view.'
  ]},
  {n:84,date:'2026-11-23',title:'Fusion',items:[
    'New building, the Fusion Reactor (5×5): 1 GW from one Fusion cell every 20 seconds, about five fully stacked Aether Reactors in one. It unlocks with Fusion cells, from the Deep Core Bore’s fifth stage, and its build cost includes 3,000 Iridium.',
    'It has to be lit: ignition draws 200 MW for 20 seconds, and plasma starts chasing round its magnet ring. Let it run out of cells and it cools and must be lit again.'
  ]},
  {n:83,date:'2026-11-23',title:'Belts and refits',items:[
    'New moon type, Asteroid belt: only a few small ore patches near the Core, but asteroids pass and land ten times as often, and Barge Docks are open from the start. It turns up now and then on the galaxy map and when you choose your next moon. Pays 30% more Starseeds.',
    'Iridium refits: spend Iridium from storage in any Barge Dock’s panel for an extra barge, Iridium holds or Iridium engines. They improve every dock on the moon you’re on.',
    'Groundwork for a public Daily moon leaderboard. It switches on once its server is running.'
  ]},
  {n:82,date:'2026-11-23',title:'The Bore opens up',items:[
    'Once the Deep Core Bore reaches the heart it needs no more deliveries, so it now puts out of three sides, the bright edge and both sides beside it, each with a Heavy metal, Magma glass and Helium-3 slot. Up to three times the outflow, and plenty of room to belt it away.'
  ]},
  {n:81,date:'2026-11-23',title:'Pace',items:[
    'New Helm upgrade, Pace: the whole moon runs 1% faster per level, up to 10%. Machines, conveyors, power, days, asteroids and offline progress all speed up together, so it’s the one way to push conveyors past 30 items a second.',
    'Fixed: once you opened the whole moon, the frontier’s fog covered everything and the world looked much darker.'
  ]},
  {n:80,date:'2026-11-21',title:'A painted foundry',items:[
    'Every building has new painted art, each with its own look and colours, so you can tell a Refinery from a Reactor at a glance. The biggest builds got the most care: the Spaceport, Deep Core Bore, Space Elevator, Starship and Market.',
    'The Core has a new look for every size. It grows from a compact heart into a crystal-ringed citadel, with more turning rings, more power flowing in and more sparks at each size.',
    'Ore patches are now painted rock and crystal clusters: rusty iron, green copper, quartz, coal, glowing voidstone and golden starsand.',
    'The halo view has a real star, a nebula behind it, painted moons, golden sail petals and Lattice crystals.',
    'Everything that moves or tells you something still works the same: ports, recipes, progress rings, heat, fuel, charge and build stages are drawn on top of the art.',
    'Prefer the old shapes? Settings → Art → Classic.'
  ]},
  {n:79,date:'2026-11-20',title:'Asteroids up close',items:[
    'Each asteroid now shows how much ore is left under its name, with a bar that empties as your barges mine it.',
    'Tap an asteroid to see what’s in it, how long until it drifts away and which docks are working it, and send every dock there at once.'
  ]},
  {n:78,date:'2026-11-20',title:'Barges, polished',items:[
    'Mining now takes a set time for each kind of asteroid (Carbonaceous 6 s, Glassy 8 s, Metallic 10 s, Void 14 s). Only the flight depends on how far the dock is. Thrusters speed up the flight.',
    'Barges now fly to a spot just off the asteroid’s near face and mine from there, instead of flying into its middle first.',
    'Dense and Packed holds get fancier mining beams: a braided violet twin beam for Dense, and a wide golden lance with rings running down it for Packed.',
    'The Barge Dock’s description is much shorter. The details are in the Guide’s Questions tab.',
    'Docks are easier to select: tap any part of one, including the part over space, or just beside it. Tapping a dock while the Dock tool is held opens it instead of turning it.'
  ]},
  {n:77,date:'2026-11-20',title:'Docks on the edge of the moon',items:[
    'Barge Docks now hang off the moon’s real edge, part on the ground and part over open space, with a gantry reaching out into the dark. Their ports turn to face the moon on their own.',
    'A dock beyond the frontier, where conveyors can’t reach, lifts its hauls straight to the Core. Docks you’ve already built keep working where they are.',
    'Closer is quicker: a barge’s trip now depends on how far the dock is from its asteroid. A dock on the same side as a rock makes short hops; one across the moon makes long hauls. The asteroid list shows each trip’s time, and new docks pick the nearest rock.',
    'Barges now stop at the asteroid and mine it for a while: a cutting beam, and chips of ore drifting up into the hold, before they turn for home.',
    'The map has a Whole moon view showing the asteroids around all four edges, your docks and barges in flight. With docks open you can also pan past the edge of the moon to watch them.'
  ]},
  {n:76,date:'2026-11-20',title:'Asteroids in sight',items:[
    'Asteroids now drift past on all four sides of the moon, and you can see them out beyond the frontier: north, east, south or west, farther out for more distant ones. Iridium-bearing rocks glint.',
    'Barge Docks now hang off the edge: place one partly past the frontier line, half on the moon and half over open space. Barges fly all the way out to the asteroid you picked and back.',
    'The dock’s asteroid list shows which side each one is on.'
  ]},
  {n:75,date:'2026-11-20',title:'Nova shards go straight to storage again',items:[
    'Nova shards from Reactors no longer come out onto conveyors: they go straight to storage again. Any shards waiting inside a Reactor are banked right away, and any still on a belt are banked when they reach the Core.'
  ]},
  {n:74,date:'2026-11-20',title:'Barges take flight, and speed bonuses trimmed',items:[
    'Barge Docks must now be built touching the edge of the frontier, so barges launch straight out into space. You can watch each barge fly off toward its asteroid and come back. Docks you’ve already built stay where they are.',
    'Machine speed bonuses trimmed, since they stacked up to silly levels: Helm Tempo 25% → 15% per level, furnace tiers 5% → 3%, Commander Industrialist and Crown Overdrive 5% → 3% per point, Halo Ring segments 3% → 2%, Orbital overcharge 10% → 5%, Star forge 10% → 5%, Nova forge 2% → 1%.'
  ]},
  {n:73,date:'2026-11-20',title:'Compressed Experiment kits',items:[
    'Field, Void and Stellar kits can now be made Dense or Packed. A Kit run counts a dense kit as 2 and a packed one as 4 toward its hold, so the same belts load a Spaceport 2× or 4× faster.'
  ]},
  {n:72,date:'2026-11-20',title:'Compressed barge holds have a cost',items:[
    'Barges on Dense or Packed still carry 2× or 4× as much per trip at the same speed, but now pay the usual compression cost: each dense item takes 5 ore from the asteroid and each packed one 20, and every trip burns 2× or 4× the carbon. Asteroids drain faster when you compress.'
  ]},
  {n:71,date:'2026-11-20',title:'Compressed petals and Lattice cores',items:[
    'Sail petals and Lattice cores can now be made Dense or Packed. A Launch Ring sends a dense or packed one up whole, as 2 or 4 at once, so compressed launches go 2× or 4× as fast.',
    'Fixed: a machine in Dense or Packed mode making something that can’t be compressed (like Experiment kits) used to eat 5 or 20 times the inputs for a single plain item. It now works at the normal cost for those recipes.'
  ]},
  {n:70,date:'2026-11-19',title:'Build the Starship, and hold a goal',items:[
    'The Starship is a real build again. The Starseed shop now sells the Starship plans (300,000 Starseeds); they unlock the Starship, a 5×5 megaproject with five belt-fed stages of Iridium, Fusion cells, Quantum chips, Lattice cores and composite. When the last stage is in, choose your road and watch it launch for the new star.',
    'Main-game goals can be held: on Progress, tap Hold this goal on Heavy Industry or the Grid Charter, and everything you deliver goes to storage until you resume, so you can spend those early parts first. Great on the Daily moon.'
  ]},
  {n:69,date:'2026-11-19',title:'A bigger Helm',items:[
    'The Helm now has 21 upgrades in six branches, built to match what a Voyage costs. Foundry: Tempo (+25% machine speed per level), Bounty (+50% ore per tile), Dynamo (+50% power), all up to 10 levels; Current (+15% conveyor speed); and Echoes, which grows with every moon you’ve left this Voyage (+2% machine speed and Starseeds per moon per level).',
    'Road mastery: each level takes a fifth off your road’s penalty, down to nothing at level 5. On the Low-gravity moon, Dense drops from 5 inputs to 2; on the Heavy world, conveyors, drills and Uplinks stop being slowed and buildings stop costing extra. The road’s rewards stay.',
    'Ascending: Wider choice (one more Relic to choose from, twice), Finer Relics (every Relic offered is Rare or better) and Absolution (your oldest bane stops counting, up to 3). Starting out: Ship’s stores (iron, copper, gears and wire on every new moon).',
    'Iridium has a purpose: every 5,000 delivered to the Core adds a Starchart to your next Voyage. The Voyage tab shows your running total.',
    'Star sense is gone, since Voyages no longer offer stars.'
  ]},
  {n:68,date:'2026-11-19',title:'Low gravity is the hard road',items:[
    'The Low-gravity moon is now the harder Voyage road, with double Starseeds and Starcharts: Dense is the minimum mode and it has its full cost, so every dig and craft takes 5 inputs and 1.5× the time for an item worth 2.',
    'The Heavy world is now the gentler road (normal rewards): slower conveyors and drills, half-speed Uplinks and 50% dearer buildings.'
  ]},
  {n:67,date:'2026-11-19',title:'Fairer Voyage roads',items:[
    'The Low-gravity moon is now properly the gentler road: Dense mode costs nothing extra there. A dense dig or craft takes just 2 inputs in the normal time for an item worth 2 (instead of 5 inputs in 1.5× the time), so every conveyor and machine carries twice as much for free.',
    'Heavy world: Uplinks work again, but lift half as fast and draw three times the power. Slower conveyors and drills and 50% dearer buildings stay, as do the double rewards.'
  ]},
  {n:66,date:'2026-11-19',title:'Voyage, reworked',items:[
    'The Starship is now bought in the Starseed shop (Voyage, from your second ascension) for 300,000 Starseeds, instead of being built.',
    'Instead of a star to pick, a Voyage now offers two roads, with a warning before you choose. The Low-gravity moon is the gentler one: Dense is the minimum mode for every drill and machine, and Compression is yours from the start. The Heavy world is much harder: conveyors and drills run 40% slower, Uplinks don’t work and every building costs 50% more, but it pays double Starseeds and double Starcharts.',
    'After a Voyage, Refineries start at 3,000 ore per Aether instead of 1,000, and every craft and smelt takes 50% longer per Voyage, so a big factory needs a lot more machines.',
    'Ground solar finally matters late: each Sun Leaf, Film Array and Prism Collector makes 25% more per grid tier, 20% more for every solar building touching it (up to +200%), and 1% more per Lattice core in orbit. Their panels show the multiplier.'
  ]},
  {n:65,date:'2026-11-19',title:'Voyage: leave for a new star',items:[
    'A new tier above Ascending. Close a Halo Ring and a Dyson swarm shell, then build a Starship (5×5, five belt-fed stages that need Iridium, Fusion cells, Quantum chips, Lattice cores and composite). When it’s finished, choose a new star and Voyage.',
    'A Voyage starts the whole game over. You keep your Relics, achievements and blueprints; everything else resets, Starseeds and the Starseed shop included. In return you get Starcharts (the cube root of every Starseed you’ve earned since the last Voyage) and +50% to all Starseeds you earn from then on.',
    'The Helm (Powers → Ascension → Voyage) spends Starcharts on permanent upgrades: more, bigger and faster barges, asteroid survey and landfall, more Starseeds, a fourth star to choose from, a settler crate, Compression from the start, and ways to keep some Nova levels, your Commander or the whole Starseed shop on later Voyages.',
    'Every star plays differently: red dwarfs are dim but ore-rich, blue giants blaze but have few patches, binaries have short days, white dwarfs need burners, rubble stars are full of asteroids. Moons after a Voyage have far fewer ore patches.',
    'Asteroids: big ones pass the moon every few minutes. The new Barge Dock (after the Grid Charter, from your second ascension or after a Voyage) sends barges to mine the one you pick, for carbon fuel, bringing back ore and Iridium. After a Voyage, small asteroids also land on the moon, leaving rich ore patches.',
    'Three new achievements, and two new questions in the Guide.'
  ]},
  {n:64,date:'2026-11-13',title:'Spaceport takes the last dense item',items:[
    'Fixed: a Spaceport could get stuck one or two short (say 624 of 625) when fed dense or packed parts, because the next item would have overfilled it. It now takes that last item and fills the line; the spare is lost, the same as with Market contracts and megaprojects.'
  ]},
  {n:63,date:'2026-11-13',title:'Batchers take dense and packed items',items:[
    'Fixed: a Batcher with a ratio set refused dense and packed items. It now takes them and counts them as 2 and 4, so you can mix plain, dense and packed forms of an item and the sets still come out at the right ratio. Items leave in the form they arrived.'
  ]},
  {n:62,date:'2026-11-13',title:'Every Spaceport mission in view',items:[
    'The Spaceport now lists every mission, including ones you can’t pick yet. Locked ones are dimmed; tap one to see what it needs. For example, Ring segment needs the orbital research Ring design, which has to be done again on each new moon.'
  ]},
  {n:61,date:'2026-11-13',title:'Fixed: game stopped with a new Spaceport mission',items:[
    'Fixed: if a Spaceport was set to one of the new missions (Deep Array dish, Seed Ark module or Swarm node), the game stopped on load: nothing moved and nothing ran. The Spaceport now shows an icon for every mission.'
  ]},
  {n:60,date:'2026-11-13',title:'A safety net',items:[
    'If something in the game breaks, you now see what went wrong instead of a frozen screen. Saving pauses so your last good save is kept, the map stays movable, and a button copies your save code to send in.'
  ]},
  {n:59,date:'2026-11-12',title:'Somewhere to keep things',items:[
    'The Deep Core Bore now keeps what it brings up: up to 5,000 each of Heavy metal, Magma glass and Helium-3, waiting until a conveyor takes them. You don’t have to belt them anywhere until you need them, and nothing is lost when you reload. Its panel also says what each one is for.',
    'New building: the Stockpile (2×2, unlocks with the Batcher). It holds up to 2,000 of one kind of item and feeds them back out of its bright edge whenever something there will take them. Put one after a machine whose output you can’t use yet, or in front of one to keep it supplied.'
  ]},
  {n:58,date:'2026-11-12',title:'Deep Core Bore gets its own output',items:[
    'The Deep Core Bore now has a bright edge, like a Foundry. Heavy metal, Magma glass and Helium-3 each come out of their own colour-marked slot in the middle of it, so each can go straight onto its own conveyor with no sorting.',
    'Stage materials go in on the other three sides; the bright edge no longer takes anything in. A Bore you’ve already built keeps the way it was facing: tap it and use Rotate to point its bright edge where you want it.'
  ]},
  {n:57,date:'2026-11-12',title:'Machines keep up with fast conveyors',items:[
    'Fixed: machines couldn’t load a fast conveyor at its full speed. Anything a machine put onto a belt was capped at 15 items a second per line, however fast your conveyors were, so a full Separator, Foundry or Deep Drill fell well short. Machines now fill a line right up to the conveyor’s speed.'
  ]},
  {n:56,date:'2026-11-12',title:'Commissions, Nova shards to the Core, and a fairer daily score',items:[
    'Market contracts no longer pay Relics. Instead, after every 12 contracts the Patron offers a commission: about a million ore’s worth of your best parts, often dense or packed, for a Relic, 3 Nova shards and a pile of Starseeds. Each commission asks for more than the last.',
    'New contracts arrive a little less often. In exchange, clients have a few unannounced extras: fill an order quickly, keep a regular happy, or please an odd one, and see what happens. Huge timed contracts now pay 2 Nova shards.',
    'Nova shards are now real items. Reactors push them out of their bright edge along with husks: belt or Uplink them to the Core to bank them. Uplinks never duplicate Nova or Ember shards.',
    'The Nova workshop costs more and goes further: most upgrades cost about twice as much and have more levels (Nova bore up to 20, echo, crucible and reactor up to 10, and more). Two long new ones: Nova forge (+2% machine speed per level, 25 levels) and Nova prism (+3% Starseeds per level, 20 levels). Levels you already own are kept.',
    'Daily moon scoring: parts deeper in the recipe tree score more (up to about double), petals and Lattice cores launched score double their value, and every upgrade, research and grid or furnace tier you buy scores what it cost. The results screen shows where your points came from.'
  ]},
  {n:55,date:'2026-11-12',title:'Overcharge has a price, and Nova packs it in',items:[
    'Overcharge research now makes machines draw 10% more power per level, as well as working 5% faster. Deep Drills and Incinerators are left out: they already have their own steep power costs.',
    'Nova press (Nova workshop, needs Compression): Deep Drills in Dense or Packed mode need 15% less ore per dig per level, up to 3 levels. At the top, a dense dig takes 3 ore instead of 5 and a packed one 11 instead of 20.',
    'Nova overpack (needs Compression): each Dense dig of a Deep Drill has a 6% chance per level to come up Packed instead, worth 4 rather than 2, up to 30%.'
  ]},
  {n:54,date:'2026-11-11',title:'The halo, up close',items:[
    'Tap the little star at the top left to see your halo: every sail petal and Lattice core in orbit around the star, your Halo Ring and Dyson swarm, drawn live.',
    'Every moon you build on circles that same star. From now on, when you Ascend, the moon you leave stays on the halo view, with its petals and cores still turned toward it. Tap any moon to see what it left in orbit.',
    'Moons you left before this update show up too, but without their petals, because those weren’t recorded at the time.',
    'Progress is still a tap away, from the goal at the top or the button on the halo view.'
  ]},
  {n:53,date:'2026-11-10',title:'Select more, mis-tap less',items:[
    'Select now sets more things on everything in the box at once: Normal, Dense or Packed mode on drills and machines, the chosen item on Sorters, and a quarter turn for all machines.',
    'Opening a building’s panel no longer presses whatever recipe or option appears under your finger. The panel ignores taps for a moment as it opens.',
    'A drill’s “Runs dry in about…” now accounts for Dense and Packed mode, which use ore 5 and 20 times as fast.'
  ]},
  {n:52,date:'2026-11-10',title:'Tidier menus, a proper guide and an FAQ',items:[
    'The Menu is now four tabs: Factory (this moon’s upgrades, Production, bottleneck markers), Powers (Ascension, Commander, Crown, Nova workshop), Guide and Settings.',
    'New Guide: a rewritten How to play that explains where the game is heading, a Questions tab with answers to the things people get stuck on, and a “What now?” hint that tells you your next step from wherever you are.',
    'Ascension and Progress are tabbed too, so the Starseed shop, Relics, tiers and achievements are a tap away instead of a long scroll. The Ascend button now sits at the top with a plain list of what you keep and what you leave behind.',
    'Every building has a new description that says what it’s for as well as how it works, and the tutorial goals each come with a hint. New players get a short “first five minutes” instead of a wall of rules.'
  ]},
  {n:51,date:'2026-11-10',title:'Galaxy map and new megaprojects',items:[
    'Galaxy map: when you Ascend you now choose your next moon on a map of 60 moons in 5 rings. Travel to any moon next to one you’ve visited. Moons farther out carry two modifiers and pay up to 40% more Starseeds. Some moons are rich in one ore. Open it any time from the Ascension panel.',
    'Special moons: Derelict (wrecks near the Core to salvage for parts), Bazaar (Market pays double, one more contract), Anomaly (a Rare or better Relic when you land) and Storm moon (30% less solar; reach the last milestone within 4 hours for a Rare Relic and +25% Starseeds).',
    'Visit every moon of a band (Near, Mid, Far) in a quadrant for a permanent perk: machine speed, power, ore or Starseeds, +5%, +10% and +15%.',
    'Space Elevator (Spaceport tier, 5×5): built in 8 belt-fed stages. Each stage cuts the Aether that launches burn by 6%.',
    'Deep Core Bore (Separator tier, 5×5): sunk in 6 belt-fed stages. It brings up three new resources from every side: Heavy metal, Magma glass (stage 3) and Helium-3 (stage 5). Reaching the heart earns the Moonheart Relic the first time, a Relic choice after that.',
    'New parts made in the Assembler: Quantum chips (photonic, Void cell, Rare earth, Magma glass) and Fusion cells (Helium-3, Heavy metal, Void glass).',
    'New Spaceport missions. Deep Array dish (up to 3, kept forever): see one link farther on the galaxy map. Seed Ark module (up to 5 per moon): carries up to 5,000 items of cargo to your next moon (dense items count as one). Swarm node (after you’ve closed a Halo Ring): +5% power and +4% Starseeds each, and every 8 nodes earn a Starlight.',
    'Starlight buys permanent perks in the Ascension panel: more power, faster machines, more Starseeds and bigger Ark holds.',
    'Seven new achievements.'
  ]},
  {n:50,date:'2026-11-10',title:'Market Uplink, Moon objectives, banes and achievements',items:[
    'New building after the last milestone: the Market Uplink (5×5, one per moon). Clients post 2 to 5 open contracts for goods you belt in from any side. Fill one and they pay Starseeds plus a bonus: a speed, conveyor, power or drill boost for this moon, extra Starseeds when you Ascend, Ember shards, a load of goods, Nova shards, and now and then a Relic. Clients remember you across moons and come back with bigger orders, and two odd ones want strange things.',
    'Timed contracts: one is offered every hour, from Small to Huge. Accept it and you have an hour to fill it. Bigger ones pay much more, Large ones add a Nova shard and Huge ones a Relic.',
    'Anything the contracts don’t need goes on to the Core, so a finished contract never jams the belt.',
    'Moon objectives: every moon in the main game rolls three goals (Progress panel). Each one done adds 15% to the Starseeds you get when you Ascend, and finishing all three adds another 15%.',
    'Banes: from now on each ascension also asks you to pick one of three permanent drawbacks, such as thinner veins, slower belts or gears that need more iron. They stack, so choose the one that hurts least. Yours are listed in the Ascension panel.',
    '30 achievements, each worth a few Starseeds, at the bottom of the Progress panel. Ones you’ve already earned pay out straight away.'
  ]},
  {n:49,date:'2026-11-10',title:'Compressor retired',items:[
    'The Compressor is gone, so machines and drills do the packing themselves in Dense and Packed mode. Any Compressors you built are removed and their cost refunded.'
  ]},
  {n:48,date:'2026-11-10',title:'Packed items and faster Reactors',items:[
    'Drills in Dense mode now dig at full speed: 5 ore per dig for a dense ore worth 2. Only machines take longer in Dense mode (1.5×).',
    'New second level of Compression (1,200 Starseeds): Packed. A packed item is worth 4 and costs 20. Drills dig 20 ore per packed ore at full speed, and machines take 20× the inputs at 2.25× the time. The Compressor gets a Packed mode, and its Unpack mode handles both.',
    'Machine panels now show the real cost in Dense and Packed mode. A Dense motor reads 15 gears, 5 steel and 40 wire in, 1 dense motor out, with the per-second rates to match.',
    'Aether Reactors burn one Aether every 10 seconds instead of every 2 minutes, make 40 MW instead of 10, and hold 10 Aether. Each one gets +25% for every other Reactor lined up against one of its sides, up to +100%.',
    'Nova shards drop at about the same rate per Reactor as before (1 in 1,200 Aether now that they burn faster).'
  ]},
  {n:47,date:'2026-11-05',title:'Dense items work everywhere',items:[
    'Dense items now act like a stack of 2: every machine takes them as 2 of the plain item, in either mode. That covers Smelters, Foundries, Fabricators, Assemblers, Refineries, Separators, Combustors and Turbines.',
    'Dense mode now only changes what a machine makes. It uses 5× the inputs per batch, plain or dense, runs 1.5× longer, and makes dense output.',
    'Sorter and Rail Terminal filters set to an item also catch its dense version, and the filter lists no longer show dense items separately.'
  ]},
  {n:46,date:'2026-11-05',title:'Compression',items:[
    'New Starseed upgrade from ascension 3: Compression (300 Starseeds). It unlocks the Compressor and a Dense mode on Drills, Deep Drills, Smelters, Foundries, Fabricators and Assemblers.',
    'A dense item is made from 5 and is worth 2 wherever it lands: at the Core, through Uplinks, in machines and in the Spaceport. Each belt slot carries twice as much.',
    'Switch a machine with Normal / Dense ×2 in its panel. In Dense mode, drills use 5 ore per dig, and machines take only dense inputs and make dense output, 1.5× slower. Machines in Dense mode show a small violet dot.',
    'The Compressor (1×1) sits in a conveyor line and packs 5 of an item into 1 dense, or unpacks 1 dense into 2.'
  ]},
  {n:45,date:'2026-11-05',title:'❄️ Winter is here',items:[
    'The Halloween ground has packed up for the year. In its place is a Winter ground: fresh snow and drifts, frozen ice patches, snow-capped pines (some strung with lights and a star), snowmen, wrapped presents and candy canes.',
    'On the Winter ground, snow drifts down across the screen, an aurora glows in the sky beyond the frontier, and the panels get a touch of frost.',
    'Turn it on in Menu → Ground → Winter. If you were using the Halloween ground, you’re on Winter already. It only changes the look: your ore, buildings and save stay the same.'
  ]},
  {n:44,date:'2026-11-02',title:'Smarter Mag-rail, more Nova, more orbital research',items:[
    'Rail Terminals have letters. A sender can go to the nearest receiver that takes its load (Auto) or always to a letter you pick. A receiver can accept only chosen items, so one line can feed several factories.',
    'New Mag-rail research: Wider shuttles (300 a load), Rail express (50% faster) and Big terminals (twice the storage).',
    'Thirteen new Nova workshop upgrades. Nova resonance slows the Deep Drill power climb and Nova grant gives free Deep Drills. Echo, crucible, reactor, still, sparks, haul and silo each add about 10% a level. One-offs: Nova heart (9×9 Core), seed (Voidstone seed tiles), lens, lantern and keystone.',
    'Over 20 new orbital projects, including Survey drones, Prefab pulses, Bulk logistics, Void tempering, Rare sieve, Solar sails, Star tether, kit lines, Hardened hulls, Ring efficiency, Stellar refining, Aether condensers, Orbital relays, Sky trickle, Launch cadence, Relic attunement and Deep core.',
    'New repeating orbital research: Husk reclaim (a growing chance that Lattice cores send their husk back), Orbital flow, Deep harvest, Stellar yield and Starseed bloom.',
    'Orbital research is now grouped: repeats first, then projects you can study, then locked, then done.'
  ]},
  {n:43,date:'2026-11-02',title:'Ladder and Deep Drill changes',items:[
    'Past Overclock 4 the grid ladder alternates: Overclock tiers make machines 8% faster (was 10%), and new Flow tiers make conveyors 5% faster.',
    'Each Deep Drill draws more power than the last, on the same 1, 1, 2, 3, 5, 8… climb as its Ember cost (× 40 kW). Each drill’s panel shows what it draws, and Nova cooling still helps.',
    'When you Ascend, the Ember shards you spent on Deep Drills come back to you.'
  ]},
  {n:42,date:'2026-11-01',title:'Raised Mag-rail',items:[
    'Mag-rail is now raised track. It passes over buildings and conveyors, and Pylons hold it up on open ground at least every 5 tiles. Pylons are placed for you as you lay track.',
    'Lay it like conveyors: Line, Free or Route (the mode button next to the bar). Route finds a path with room for Pylons. While you drag, a preview shows where Pylons go and what it costs.',
    'Removing on a rail tile takes the track off first. A Pylon can only be removed once nothing rests on it.',
    'Existing Mag-rail becomes raised track with a Pylon under every tile it already used.'
  ]},
  {n:41,date:'2026-10-30',title:'Map fix',items:[
    'The map works again on moons with Starsand and Voidstone, and shows both ores.'
  ]},
  {n:40,date:'2026-10-29',title:'Daily moon rewards',items:[
    'You can finish a daily moon run early from the Menu. Your score locks and the results screen opens.',
    'Daily rewards, claimed once a day: playing at all gives 1 hour of offline production for a save of your choice. 100k points adds another hour, and 250k a third hour plus a Nova shard. 500k gives a Relic choice, and at 1M that choice is Rare or better.',
    'Only your first attempt each day counts for the prize, and it’s claimed once. That attempt locks when it finishes or when you restart it; later runs that day are practice. Tiers stack, and Relic choices wait in the save you sent them to.'
  ]},
  {n:39,date:'2026-10-28',title:'Starseeds keep scaling',items:[
    'Lifetime Starseeds no longer flatten out. Past about 1,100 the ore and duplication bonuses keep growing with the square root of your total, with no cap: around +276% ore and 74% duplication at 10,000 Starseeds, +874% ore and 233% duplication at 100,000. Below that, nothing changes.',
    'Duplication over 100% gives guaranteed extra batches from Fabricators and extra items from Uplinks, plus a chance at one more.'
  ]},
  {n:38,date:'2026-10-28',title:'A real launch silo',items:[
    'The Spaceport is now a 7×7 launch silo with fuel tanks, a service gantry and a rocket you can watch being built, then lift off in a plume of smoke.',
    'Rockets take 60 seconds once everything is loaded, and machine speed bonuses don’t change that. Launch logistics halves it. The silo draws 1 GW while it stands and 10 GW while a rocket is being built.',
    'Launches cost more (30 Hull plates and 4 Guidance units per rocket, more Aether), and everything has to be belted in.',
    'You start with room for one orbital lab. Second, Third and Fourth lab research costs 500 Field, Void and Stellar kits. Early orbital research uses one colour of kit; the big projects mix them. New: Void sieve (faster Separators) and Stellar weave (+25% orbital power).',
    'Incinerators draw 1 GW while they burn. Belting or Uplinking spare Slag to the Core is usually better.',
    'Voidstone mines, smelts and crafts much more slowly, and has a new use: Void cells, needed for Guidance units, Lab modules and Ring segments. Magnets take longer to make.',
    'If you had already built a Spaceport, it may not fit at its new size: its cost is refunded so you can place it again.'
  ]},
  {n:37,date:'2026-10-26',title:'Faster full conveyors',items:[
    'Full conveyor lines now actually move as many items as the max they show. Before, fast conveyors lost time at every tile: a line rated 12.4 items/s only moved about 10, and faster ones lost even more.'
  ]},
  {n:36,date:'2026-10-26',title:'The late game: Spaceport, orbital labs and the Halo Ring',items:[
    'From your second ascension on, new moons have two new ores. Starsand goes through a Separator into Rare earth, ores and Slag that you sort with Sorters. Voidstone lies far out, only Deep Drills can mine it, and only Foundries smelt it into Void glass.',
    'New parts: Slagcrete, Magnets, Void lenses, Gyros, Hull plates and Guidance units, plus three Experiment kits. New research at tiers 6 and 7 unlocks them.',
    'The Spaceport builds rockets and launches them with Aether as fuel. Send up Lab modules, then Kit runs, and choose orbital research in the Research panel. It covers Mag-rail, faster rockets, richer far patches, endless Starsand and a repeatable +10% machine speed.',
    'Mag-rail: Rail Terminals joined by track, with a shuttle that hauls 200 items at a time.',
    'The Halo Ring: launch 12 segments for more power, speed and Starseeds. At 9 segments your Starseeds double, and closing the ring earns a unique Relic.',
    'Four new Starseed branches: Logistics, Head start, Fortune and Deep space. They include free Splitters, starting research, Relic rerolls, a Relic forge and cheaper launches.',
    'A Relic you hadn’t chosen yet is no longer lost when you Ascend.'
  ]},
  {n:35,date:'2026-10-26',title:'Hotter burners, tougher ascensions',items:[
    'Bonuses that made fuel burn longer now make burners hotter instead: more power, and fuel burns faster, so you get Ember shards, husks and Nova shards sooner. This covers Kindle, Forge Star, the odd Furnace tiers, the Ember commander tree, and two renamed Relics: Bellows (was Slow Fuse) and Roaring Reactor (was Quiet Reactor).',
    'Each ascension after the first needs a minimum number of Starseeds: 20 for the 2nd, 80 for the 3rd, 180 for the 4th, and so on.',
    'Speedrun challenge: 1 hour now.'
  ]},
  {n:34,date:'2026-10-25',title:'Faster rebuilding after a reload',items:[
    'Unfinished conveyors and Crossings no longer each wait for their own pulse after you reload. Connected runs are built together by one pulse, the way they were when you drew them.',
    'This update also finished every conveyor and Crossing that was still waiting to be built.'
  ]},
  {n:33,date:'2026-10-24',title:'Scrollable storage on PC',items:[
    'On PC, the storage bar at the top now scrolls with the mouse wheel or by clicking and dragging, and shows a thin scrollbar.'
  ]},
  {n:32,date:'2026-10-24',title:'Refund popups',items:[
    'Removing a building now shows a little popup over it with everything that came back to storage: its cost and anything it was holding.'
  ]},
  {n:31,date:'2026-10-23',title:'Real crafting speeds',items:[
    'Fabricators, Fabricator Mk IIs, Assemblers, Smelters and Foundries now show their real speed with every bonus applied: seconds per craft, plus a per-second line of what goes in and what comes out at full power (including duplication).',
    'The recipe picker shows each recipe’s output per second for that machine.'
  ]},
  {n:30,date:'2026-10-22',title:'Candy Defense: bosses and altars',items:[
    'For testers only, for now.',
    'You start with 1,500 sugar. Grunts cost 400, Generators 400, Disc Throwers 200 and Sun Cannons 500.',
    'If your commander falls, the island is lost, just like the candy box.',
    'The Pumpkin King comes every 10th wave. Defeated, it floats where it fell. Grunts haul it home when they can reach it, and your commander can sacrifice it at an Altar for a boon that lasts the rest of the island.',
    'No music in Candy Defense now, just wind, rain and thunder.'
  ]},
  {n:29,date:'2026-10-22',title:'🎃 Candy Defense, rebuilt',items:[
    'Candy Defense is in testing and only shows up for testers for now.',
    'Candy Defense is now its own mode: open it from the main menu. It no longer uses anything from your main game.',
    'You start on a floating island in a thunderstorm, with a candy box to protect. Send your commander and Grunts to mine candy geysers for sugar, and lay free bridge pieces across the sky to reach them.',
    'Build a Sun Workshop to unlock Generators (power), Disc Throwers (hit walkers and flyers) and Sun Cannons (turn to aim; deadly to walkers, poor against flyers). Monsters attack anything in their way, so everything has health.',
    'Your Commander levels from the main game power up your commander here: Industrialist for speed, Stellar for damage, Ember for health, Architect for income.'
  ]},
  {n:28,date:'2026-10-22',title:'🎃 Candy Defense, Aether husks, Starseed balance',items:[
    'Happy Halloween! New event: Candy Defense (now testers only while it’s rebuilt). Skeletons, zombies, bats, ghosts, vampires and the Pumpkin King come for your candy bucket in ever-stronger waves. Build turrets and Ammo Presses from your main game’s storage; presses keep the turrets around them loaded. It runs while you play. When the bucket is emptied you earn Candy for the waves you held, and the field starts over. Spend Candy in the Candy shop when the event ends.',
    'Aether Reactors now leave an Aether husk for each Aether they burn, pushed out of their bright edge. Husks can’t ride Uplinks. Starseeds now count husks in storage: √(Aether + 3 × husks). Lattice cores need a husk each, and later Conveyor speed levels use them too.',
    'Starseeds’ passive bonus now has diminishing returns: about +1% ore and duplication per seed at first, flattening toward +100% ore and +25% duplication.',
    'You now choose a Relic on every ascension, not every third.',
    'Conveyor speed level 5 now costs 10 Aether (was 1,000).'
  ]},
  {n:27,date:'2026-10-22',title:'Lattice Crowns, burning Aether pays, scarcer silica',items:[
    'Launch Rings now take Lattice cores too. Each one in orbit adds 1 MW of solar, and Halo mirrors still boosts petals. Lattice cores have their own tiers, Crowns, at 5, 10, 25, 50 and 100 in orbit (then doubling). Each Crown gives a Crown point for new upgrades in Menu → Crown: Resonance, Forge, Weave, Overdrive and Distill.',
    'Burning Aether now pays: Starseeds = √(Aether stored + 3 × Aether burned in Reactors), and every grid and furnace tier you reach adds 5% more.',
    'Every furnace tier now also makes machines 5% faster, and furnace tiers past Crucible now grow ×3 (was ×4) to stay reachable.',
    'Silica is scarcer: Drills mine it half as fast, tiles hold half as much, and patches are about two thirds the size.',
    'Fixed: Crossings next to Splitters could jam. Crossings now keep a separate queue for each direction, and Splitters and Sorters never send an item back out the side it came in.'
  ]},
  {n:26,date:'2026-10-22',title:'Research fix in challenges',items:[
    'Fixed: in a challenge, tapping the top bar opened the goal instead of Research. It opens Research again, with the challenge goal at the top and a Goal button for the full breakdown.'
  ]},
  {n:25,date:'2026-10-22',title:'Harder challenges',items:[
    'Challenges have real goals now. Solar only, One thread, Speedrun, Deep roots and Minimalist: refine your first Aether. Speedrun still gives you 2 hours.',
    'Hand-fed: deliver 1,000 of every item up to Aether to the Core, 23 kinds including raw ore, all by conveyor. Tap the top bar during the run to see each item’s progress.',
    'One thread now bans Batchers too.',
    'Challenges you’ve already won stay won. Runs in progress switch to the new goal.'
  ]},
  {n:24,date:'2026-10-22',title:'Relic balance',items:[
    'Cinder Charm now gives +25% Ember drops (was +50%). Green Sprout now makes seeds regrow 20% faster (was 25%).',
    'Challenge Relics are half as strong: Sunbound Sigil, Loom of One Thread, Hands of the Maker, Hourglass Eternal, Deep Crown and Minimalist’s Seal. Ones you already own change too.'
  ]},
  {n:23,date:'2026-10-22',title:'Challenge rewards',items:[
    'Each challenge now awards its own Legendary Relic on your first win, with no random picks. The main menu shows which Relic each challenge gives before you start.'
  ]},
  {n:22,date:'2026-10-22',title:'🎃 Happy Halloween!',items:[
    'Happy Halloween from Halo Foundry! A spooky new ground style is here: crooked gravestones, glowing jack-o’-lanterns, dead trees, toadstools, scattered bones, cobwebs, creeping mist, and bats fluttering overhead.',
    'Turn it on in Menu → Ground → Halloween. It only changes the look: your ore, buildings and save stay the same.'
  ]},
  {n:21,date:'2026-10-22',title:'Cheaper first Deep Drills',items:[
    'Deep Drills now start at 1 Ember shard and climb Fibonacci-style: 1, 1, 2, 3, 5, 8, 13… (was 3, 5, 8, 13…).'
  ]},
  {n:20,date:'2026-10-22',title:'Batchers keep their stock',items:[
    'Batchers now keep everything they’re holding when you reload, including sets that were partway out the door.'
  ]},
  {n:19,date:'2026-10-22',title:'Drills only mine what they can send',items:[
    'Drills and Deep Drills now only mine when something is connected to an output and there’s room to send ore on. They hold at most 1 ore (Deep Drills 2) instead of 2 and 4, and show “Nothing to output into” when nothing is connected.',
    'Deep veins no longer applies to carbon. Ferrite, cuprite and silica patches still last 1.5× longer per level.'
  ]},
  {n:18,date:'2026-10-22',title:'Sorter sides and tutorial challenges',items:[
    'Sorters: choose which side your chosen item leaves from: ahead, left or right. Everything else uses the other two sides. The bright arrow shows the chosen side, and blueprints keep the setting.',
    'Challenges now start from the beginning of the tutorial instead of Heavy Industry. Speedrun is still 2 hours.',
    'Deep roots now starts with Deep Drills unlocked and exactly enough for one. Ember shards for the rest come from burning carbon.',
    'Challenges you’ve already started keep going where you left off.'
  ]},
  {n:17,date:'2026-10-21',title:'Building bar on PC',items:[
    'On a computer you can now scroll the building bar with the mouse wheel, click and drag it sideways, or use the ‹ › arrows at its ends.'
  ]},
  {n:16,date:'2026-10-21',title:'Seed fix',items:[
    'Fixed: Drills on a drained seeded patch kept mining at full speed. They now only mine ore that has actually regrown, and show “Waiting for ore to regrow” in between.'
  ]},
  {n:15,date:'2026-10-21',title:'Slower seed regrowth',items:[
    'Seed tiles now regrow ore 80% slower. A mined-out tile takes about 14 hours to refill fully at base speed. Seed growth upgrades still speed it up by 50% per level.'
  ]},
  {n:14,date:'2026-10-21',title:'Clearer blueprints',items:[
    'Name your blueprints: you’re asked for a name when you save one, with a suggestion based on what it makes, and you can Rename them any time.',
    'The blueprint list now shows what’s inside: each building with its count, what the Fabricators make, Sorter filters and Batcher ratios, and the full cost to place it. Costs you can’t afford yet turn orange.',
    'Blueprint previews show the recipe icon on each machine, and buildings you haven’t unlocked are flagged.'
  ]},
  {n:13,date:'2026-10-21',title:'Main menu, moons, challenges and the daily moon',items:[
    'New main menu when you open the game: Continue, three save slots, the Daily moon, Challenges, save codes and update notes. Menu → Main menu brings it back.',
    'Moon modifiers: when you Ascend, choose one of three moons (or a plain one), such as Rich moon, Long night or Low gravity. Harder moons give more Starseeds when you leave them.',
    'Relics: now 50 of them, from Common to Legendary. Rarer ones turn up less often.',
    'Challenges: six runs from the main game’s start with one rule each, like Solar only or Speedrun. Sign the Grid Charter to win; your first win in each lets you choose a Legendary or Epic Relic that works in every main game.',
    'Daily moon: everyone gets the same moon each day. Deliver as much as you can to the Core in 60 minutes of play; better parts score more. Your best score is saved.'
  ]},
  {n:12,date:'2026-10-21',title:'Starseeds, Relics and the Nova workshop',items:[
    'Menu → Ascension now opens its own screen with the Starseed shop: Seed veins, Seed growth, Seed reach, Core size, and trickle production (which items, and how fast).',
    'Seed veins: a share of ore patches get a glowing seed tile. It never runs out, can’t be built on, and slowly regrows the ore around it, even mined-out tiles.',
    'Every Starseed you have ever earned adds 1% ore to every tile and a 1% chance for Fabricators to make an extra batch and Uplinks to beam an item twice.',
    'Each ascension adds +1 Commander point and +20% Core power. Every 3rd ascension you choose one of three Relics, permanent bonuses that stack.',
    'Nova workshop (in Menu once you find a Nova shard): spend Nova shards on permanent Deep Drill upgrades for speed, reach, ore use and power.'
  ]},
  {n:11,date:'2026-10-21',title:'Ascension',items:[
    'Ascension is here. Once you have any Aether in storage, Menu → Ascension starts you on a new moon at the start of the main game, with everything up to there unlocked.',
    'You earn Starseeds equal to the square root of the Aether in storage. Ember shards, Nova shards, Starseeds and your Commander carry over. Buildings, storage, research, upgrades, petals and tiers reset. Starseed perks are coming next.',
    'Commander: points now carry between moons, and each level of a path costs a little more (1, 1, 2, 2, 3…).',
    'New: Nova shards. Aether Reactors leave one for about every 100 Aether burned.',
    'Refineries now get cheaper much more slowly: 1 ore less per Aether for every 1,000 Aether you’ve made.',
    'Deep Drills are now 2×2 with four outputs: two on the bright edge and two on the back. Existing Deep Drills grow into the space next to them, or are refunded if there’s no room.',
    'Foundries now output through three slots on their bright edge.'
  ]},
  {n:10,date:'2026-10-21',title:'Petals launch offline, stronger Film Arrays',items:[
    'Launch Rings keep launching sail petals while you’re away, at your offline rate. Petals launched offline count toward Constellations and Commander points.',
    'Film Arrays now make up to 300 kW in daylight (was 160) and 120 kW at night (was 32), and cost less: 30 solar film, 6 frames and 15 circuits.',
    'Film Arrays are now the later, better solar: more power per tile and per part than Prism Collectors, which remain the first solar research unlocks.'
  ]},
  {n:9,date:'2026-10-19',title:'Research now saves properly',items:[
    'Fixed: Overcharge and Grid harmonics levels, your current research and its progress, and Halo mirrors reset every time the game loaded. They now save like everything else.',
    'Levels lost before this fix can’t be recovered, sorry. Anything you research from now on stays.'
  ]},
  {n:8,date:'2026-10-19',title:'Research and tiers on screen',items:[
    'The top bar now shows what your current research still needs: Charge and each item. Items turn orange when storage doesn’t hold enough to finish.',
    'New Grid and Furnace tier markers under the power box show progress to the next tier. Tap them to open Progress.'
  ]},
  {n:7,date:'2026-10-19',title:'Constellations and the Furnace ladder',items:[
    'Combustors, Turbine Halls and Aether Reactors now keep their fuel when you save, so power comes straight back when you return.',
    'Every Menu upgrade level now boosts sail petal power by 1%, compounding.',
    'Constellations: every 10, 25, 50, 100 and 200 petals in orbit (then doubling) earns a Commander point. Spend points in Menu → Commander on Industrialist, Stellar, Ember or Architect.',
    'The grid ladder now counts solar power only: Sun Leaves, Film Arrays, Prism Collectors and the halo. Tiers you already reached stay reached.',
    'New Furnace ladder for coal and Aether burners, with its own rewards: longer-burning fuel, stronger burners and more Ember shards. See it under Progress.'
  ]},
  {n:6,date:'2026-10-19',title:'Ground styles',items:[
    'New ground styles: Desert (sand ripples, rocks and scrub) and Grassland (meadow, flowers and stones), alongside the original Moon.',
    'Switch any time in Menu → Ground. It only changes the look: ore, buildings and your save stay the same.'
  ]},
  {n:5,date:'2026-10-19',title:'True mute',items:[
    'Volume at 0 is now silent. The echo on music and effects used to keep playing at 0, which caused a faint constant hum.',
    'With both sliders at 0, sound switches off completely and uses no battery.'
  ]},
  {n:4,date:'2026-10-19',title:'Update notices',items:[
    'This card: after each update, the game shows what changed. Reopen it any time from Menu → What\'s new.',
    'If the game is open while an update lands, a banner offers to load the new version.'
  ]},
  {n:3,date:'2026-10-19',title:'Offline progress',items:[
    'Your factory keeps working while you are away, at 20% of its recent delivery rate, for up to 8 hours. Nothing is used up while you are gone.',
    'New upgrades: Night shift raises offline output (up to 100%) and Long haul extends the time cap (up to 48 hours).',
    'Ongoing research: Overcharge (+5% machine speed per level) and Grid harmonics (+10% power per level) repeat forever.',
    'Deep veins level 5 now costs 1,000,000 wire.'
  ]},
  {n:2,date:'2026-10-18',title:'Research',items:[
    'After the Grid Charter, spare power fills a Charge bank. Spend Charge and parts in the Research tree to unlock buildings.',
    'New parts: Wafer, Film, Composite, Coil, Photonic chip, Lattice core.',
    'New buildings: Fabricator II, Foundry, Film array, Capacitor.',
    'Belt speed and Deep veins upgrades have longer ladders with mixed costs.'
  ]},
  {n:1,date:'2026-10-17',title:'Halo Foundry has a home',items:[
    'The game now lives at nickthegreg.github.io/Halo-Foundry and can be installed to your home screen.',
    'Save codes (Menu → Save code) move a game between devices.'
  ]}
];
export const LATEST=CHANGELOG[0].n;
