// Voyage: the second prestige tier. Build a Starship, leave for a new star, start again with Starcharts.
import {fmtN} from './game.js';

// Star types. solar/day/patches/rich/seeds multiply the usual; ast = how often asteroids pass and land.
export const STARS={
  yellow:{n:'Yellow star',col:'#ffd77a',solar:1,day:1,patches:1,rich:1,seeds:1,ast:1,d:'A sun much like home. No surprises.'},
  red:{n:'Red dwarf',col:'#ff7a5a',solar:.55,day:2,patches:.85,rich:1.6,seeds:1.2,ast:1,d:'A dim, slow sun. Solar makes 45% less and days last twice as long, but every patch holds 60% more ore.'},
  blue:{n:'Blue giant',col:'#8fd0ff',solar:2.5,day:.75,patches:.45,rich:1,seeds:1.25,ast:1.5,d:'A blazing sun. Solar makes 2.5× as much, but the moon has about half the ore patches, so you’ll lean on asteroids.'},
  binary:{n:'Binary pair',col:'#ffe0b0',solar:1.3,day:.5,patches:.7,rich:1.2,seeds:1.15,ast:1.2,d:'Two suns. Short days, 30% more solar, and fewer but richer ore patches.'},
  white:{n:'White dwarf',col:'#e8f0ff',solar:.35,day:1,patches:.8,rich:1.4,seeds:1.4,ast:1.3,d:'The cooling ember of a star. Solar makes 65% less, so burners and Reactors carry the grid. Pays 40% more Starseeds.'},
  rubble:{n:'Rubble star',col:'#c8a878',solar:.9,day:1,patches:.5,rich:1,seeds:1.3,ast:2.5,d:'A star wrapped in debris. Half the usual ore patches, but asteroids pass and land 2.5× as often.'}
};
// The two roads a Voyage can take. Chosen when you Voyage; lasts until the next one.
export const PATHS={
  float:{n:'Low-gravity moon',hard:1,col:'#9fe8ff',charts:2,seeds:2,d:'Nothing stays put unless it’s packed tight. Drills and machines can’t run in Normal mode: Dense is the minimum, with its full cost, so every dig and craft takes 5 inputs and 1.5× the time for an item worth 2. Ore and parts drain about 2.5× as fast. Compression is yours from the start. Pays double Starseeds, and double Starcharts when you next Voyage.'},
  heavy:{n:'Heavy world',hard:0,col:'#ff9a5a',charts:1,seeds:1,d:'Strong gravity. Conveyors and drills run 40% slower, Uplinks lift half as fast for triple the power, and every building costs 50% more. Mag-rail and long conveyors carry the load.'}
};
// After a Voyage, moons keep this share of their ore patches (times the star's own share); the 4 nearest always stay.
export const VOY_THIN=.6;

// The Helm: permanent upgrades bought with Starcharts. Level n costs cost(n).
export const HELM={
  // The foundry: big multipliers on every moon of the Voyage
  tempo:{br:'Foundry',n:'Tempo',max:10,cost:L=>5+5*L,d:'Every machine works 15% faster per level.'},
  bounty:{br:'Foundry',n:'Bounty',max:10,cost:L=>5+5*L,d:'Every ore tile holds 50% more ore per level.'},
  dynamo:{br:'Foundry',n:'Dynamo',max:10,cost:L=>5+5*L,d:'Every power source makes 50% more per level.'},
  current:{br:'Foundry',n:'Current',max:5,cost:L=>6+6*L,d:'Conveyors move 15% faster per level.'},
  pace:{br:'Foundry',n:'Pace',max:10,cost:L=>8+6*L,d:'The whole moon runs 1% faster per level: machines, conveyors, power, days and asteroids all keep the quicker time, and so does offline progress. It’s the one way to push a conveyor past 30 items a second.'},
  echoes:{br:'Foundry',n:'Echoes',max:5,cost:L=>8+8*L,d:'Every moon you’ve left this Voyage hums along with you: +2% machine speed and +2% Starseeds per moon left, per level (up to 40 moons).'},
  // The road: soften the road you chose
  mastery:{br:'The road',n:'Road mastery',max:5,cost:L=>10+10*L,d:'Softens every road you carry; at level 5 half of each penalty is gone. Heavy world: conveyors, drills and Uplinks less slowed, buildings less dear. Low-gravity: Dense and Packed digs and crafts need fewer inputs and less time. The roads’ rewards stay the same.'},
  // Ascending
  oldlight:{br:'Ascending',n:'Old light',max:10,cost:L=>5+3*L,d:'+15% Starseeds when you Ascend, per level.'},
  wider:{br:'Ascending',n:'Wider choice',max:2,cost:L=>[12,30][L],d:'One more Relic to choose from every time you pick a Relic, per level.'},
  glyph:{br:'Ascending',n:'Rune slots',max:2,cost:L=>[20,50][L],d:'One more rune slot per level.'},
  finer:{br:'Ascending',n:'Finer Relics',max:1,cost:()=>40,d:'Rare, Epic and Legendary Relics turn up twice as often in every Relic choice.'},
  absolve:{br:'Ascending',n:'Absolution',max:3,cost:L=>15+15*L,d:'Your oldest bane stops counting, per level.'},
  // Starting out
  crate:{br:'Starting out',n:'Settler crate',max:1,cost:()=>6,d:'Every moon starts with 4 Drills, 4 Smelters and 2 Fabricators you can place for free.'},
  stores:{br:'Starting out',n:'Ship’s stores',max:5,cost:L=>4+4*L,d:'Every moon starts with 2,000 iron, 2,000 copper, 500 gears and 500 wire more per level.'},
  packed:{br:'Starting out',n:'Packed memory',max:1,cost:()=>15,d:'Compression is yours from the start of every Voyage: Dense and Packed modes, no Starseeds or ascensions needed.'},
  // Asteroids
  barges:{br:'Asteroids',n:'More barges',max:5,cost:L=>2+2*L,d:'Each Barge Dock flies one more barge per level. Docks start with one.'},
  holds:{br:'Asteroids',n:'Bigger holds',max:5,cost:L=>3+2*L,d:'Barges carry 50% more ore per level.'},
  thrust:{br:'Asteroids',n:'Thrusters',max:5,cost:L=>3+2*L,d:'Barges fly 20% faster per level. Mining time stays the same.'},
  survey:{br:'Asteroids',n:'Survey',max:4,cost:L=>4+3*L,d:'Asteroids pass 25% more often per level, and are 25% bigger.'},
  richrock:{br:'Asteroids',n:'Rich rocks',max:4,cost:L=>5+4*L,d:'Asteroids carry 50% more ore per level.'},
  linger:{br:'Asteroids',n:'Long orbits',max:3,cost:L=>4+3*L,d:'Asteroids stay in sight 50% longer per level.'},
  landfall:{br:'Asteroids',n:'Landfall',max:4,cost:L=>4+3*L,d:'Small asteroids land on your moon 25% more often per level.'},
  // Carried into the next Voyage
  novamem:{br:'Next Voyage',n:'Nova memory',max:4,cost:L=>10+10*L,d:'Keep 25% of your other Nova workshop levels per level when you Voyage. Deep Drill upgrades always carry over in full.'},
  command:{br:'Next Voyage',n:'Old command',max:1,cost:()=>30,d:'Keep your Commander levels when you Voyage.'},
};
// Iridium refits for Barge Docks: bought with Iridium from storage, for every dock on the moon you're on
export const DOCK_UP={
  beacon:{n:'Survey beacon',max:4,cost:L=>500*2**L,d:'Asteroids pass this moon 25% more often per level, and one more can be in sight at a time.'},
  scan:{n:'Deep scan',max:5,cost:L=>400*2**L,d:'Asteroids that pass this moon carry 30% more ore per level.'},
  bar:{n:'Extra barge',max:3,cost:L=>[800,2500,6000][L],d:'Every Barge Dock on this moon flies one more barge.'},
  hold:{n:'Iridium holds',max:5,cost:L=>300*2**L,d:'Barges on this moon carry 25% more per level.'},
  eng:{n:'Iridium engines',max:5,cost:L=>300*2**L,d:'Barges on this moon fly 15% faster per level. Mining takes the same time.'}
};
// Iridium delivered to the Core during a Voyage cycle adds Starcharts when you next Voyage
export const IRID_PER_CHART=2000;

// Asteroids that pass the moon, mined by Barge Docks. mix = ore weights.
export const AST_KINDS={
  metal:{n:'Metallic',mix:{ferrite:5,cuprite:3,iridium:1}},
  carbon:{n:'Carbonaceous',mix:{carbon:6,silica:3}},
  glass:{n:'Glassy',mix:{silica:5,cuprite:2,starsand:2}},
  void:{n:'Void',mix:{voidstone:3,iridium:2,ferrite:2}}
};

// ---------- Supernova: the third tier ----------
// Unlock: Voyage 3 or later and 2,500 Starcharts earned since the last Supernova (counting the ones a Voyage from this
// moon would pay). Build and charge the Star Lance, and the star goes Supernova for Stardust.
export const SN_VOY=3,SN_CHARTS=2500,SN_DIV=25;
// The Remnant: what Stardust buys. Fire upgrades have no cap and double in price each level; Memory upgrades decide
// what survives the next Supernova.
export const REMNANT={
  seedfire:{br:'Fire',n:'Seedfire',max:999,cost:L=>Math.pow(2,L),d:'Every Starseed you earn is doubled, again for each level.',eff:L=>`Starseeds ×${fmtX(Math.pow(2,L))}`},
  kindling:{br:'Fire',n:'Kindling',max:999,cost:L=>Math.pow(2,L),d:'Machines, drills and conveyors work 25% faster per level, multiplied on top of every other bonus.',eff:L=>`Speed ×${fmtX(Math.pow(1.25,L))}`},
  hearthfire:{br:'Fire',n:'Hearthfire',max:999,cost:L=>Math.pow(2,L),d:'All power ×1.5 per level, multiplied on top of every other bonus.',eff:L=>`Power ×${fmtX(Math.pow(1.5,L))}`},
  chartfire:{br:'Fire',n:'Chartfire',max:999,cost:L=>2*Math.pow(2,L),d:'Every Voyage pays 50% more Starcharts per level, multiplied.',eff:L=>`Starcharts ×${fmtX(Math.pow(1.5,L))}`},
  dustfire:{br:'Fire',n:'Dustfire',max:999,cost:L=>3*Math.pow(2,L),d:'Your next Supernovas pay 25% more Stardust per level, multiplied.',eff:L=>`Stardust ×${fmtX(Math.pow(1.25,L))}`},
  helmecho:{br:'Memory',n:'Helm echo',max:5,cost:L=>3*(L+1),d:'When you go Supernova, you keep 20% of each Helm upgrade’s levels per level of this (rounded down). At level 5 the Helm survives whole.',eff:L=>`Keep ${20*L}% of the Helm`},
  afterglow:{br:'Memory',n:'Afterglow',max:10,cost:L=>2+2*L,d:'Every Voyage, and the first moon after a Supernova, starts with Starseeds already banked: 1% per level of all the Starseeds you earned on the run before.',eff:L=>`${L}% head start`},
  shipmem:{br:'Memory',n:'Starship memory',max:1,cost:()=>8,d:'The Starship plans are yours from the start of every Voyage and every Supernova cycle, so you never buy them in the Starseed shop again.',eff:L=>L?'Owned':'Not owned'}
};
function fmtX(x){return x>=1000?fmtN(Math.round(x)):x>=10?(Math.round(x*10)/10).toString():(Math.round(x*100)/100).toString()}
