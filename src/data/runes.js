// Runes: trade-offs you choose. Found from your first Voyage on; you equip a few at a time (slots grow with each Voyage).
// fx uses the same stat points as Relics; negative points are the price. A second and third copy of a rune strengthen
// its upside (×1.5, ×2), never its downside. r = rarity (c, r, e, l), same weights as Relics.
export const RUNES={
  // Common
  haste:{n:'Haste',r:'c',fx:{spd:15,ore:-10},d:'Push the machines; the ground pays.',fam:'motion'},
  bellows:{n:'Bellows',r:'c',fx:{burn:20,ember:-30},d:'Hotter fires, fewer shards.',fam:'fire'},
  glide:{n:'Glide',r:'c',fx:{belt:12,cost:-10},d:'Slicker belts, pricier parts.',fam:'motion'},
  deepcut:{n:'Deepcut',r:'c',fx:{drill:20,ore:-10},d:'Faster drills that skim the cream.',fam:'earth'},
  thrift:{n:'Thrift',r:'c',fx:{cost:15,spd:-5},d:'Build cheap, build slow.'},
  sunwise:{n:'Sunwise',r:'c',fx:{solar:30,burn:-10},d:'Lean on the light.',fam:'star'},
  courier:{n:'Courier',r:'c',fx:{pulse:30,belt:-5},d:'Pulses race; belts lag.',fam:'motion'},
  hearth:{n:'Hearth',r:'c',fx:{core:20,solar:-15},d:'The Core burns brighter as the sky dims.'},
  // Rare
  forgefire:{n:'Forgefire',r:'r',fx:{smelt:25,fuel:10,ore:-5},d:'Smelters roar.',fam:'fire'},
  clockwork:{n:'Clockwork',r:'r',fx:{fab:25,belt:-8},d:'Precise hands, slower belts.'},
  richvein:{n:'Rich Vein',r:'r',fx:{ore:30,drill:-15},d:'Deeper seams, slower to cut.',fam:'earth'},
  greenwood:{n:'Greenwood',r:'r',fx:{seed:60,ore:-5},d:'Seeds grow wild.'},
  wellrune:{n:'Well',r:'r',fx:{trk:60,fab:-5},d:'The Core gives more freely.'},
  tinker:{n:'Tinker',r:'r',fx:{mj:15,spd:-5},d:'Research comes cheap.'},
  lodestar:{n:'Lodestar',r:'r',fx:{up:30,core:-15},d:'Uplinks pull hard.'},
  wanderer:{n:'Wanderer',r:'r',fx:{off:25,haul:2,belt:-5},d:'The foundry works on while you roam.'},
  // Epic
  twinrune:{n:'Twin',r:'e',fx:{dup:8,cost:-20},d:'Two for one, at a price.',fam:'twin'},
  overdrive:{n:'Overdrive',r:'e',fx:{spd:30,burn:-15,ore:-10},d:'Everything faster; everything thinner.',fam:'motion'},
  starward:{n:'Starward',r:'e',fx:{seeds:15,spd:-10},d:'Slow down and the stars pay more.',fam:'star'},
  emberlord:{n:'Ember Lord',r:'e',fx:{ember:100,nova:30,ore:-10},d:'Shards from every fire.',fam:'fire'},
  nightwatch:{n:'Nightwatch',r:'e',fx:{off:40,haul:4,spd:-10},d:'Built for long absences.'},
  anvil:{n:'Anvil',r:'e',fx:{smelt:40,fab:40,drill:-20},d:'Make more from less ore… if you can dig it.',fam:'earth'},
  // Legendary
  midas:{n:'Midas',r:'l',fx:{seeds:35,cost:-30,ore:-10},d:'Gold in everything, and everything costs gold.',fam:'star'},
  singularity:{n:'Singularity',r:'l',fx:{dup:15,spd:-15},d:'Slower, but it all comes twice.',fam:'twin'},
  ironcrown:{n:'Iron Crown',r:'l',fx:{drill:40,smelt:40,fab:40,belt:-10,ore:-20},d:'The whole line runs hot.',fam:'earth'},
  // Rule-changers: these do something besides stat points (sp), handled in the game code
  nightowl:{n:'Night Owl',r:'r',fx:{},sp:1,d:'Machines run twice as fast at night and half as fast by day.'},
  momentum:{n:'Momentum',r:'e',fx:{},sp:1,d:'A machine speeds up the longer it runs without stopping: +0.5% a minute, up to +30%. Running short of inputs, or reloading the game, starts it over. Machines draw 20% more power.'},
  gravwell:{n:'Gravity Well',r:'r',fx:{ore:-20},sp:1,d:'Asteroids pass twice as often.'},
  tidal:{n:'Tidal Pull',r:'c',fx:{},sp:1,d:'Barge trips take half as long at night and twice as long by day.'},
  hoarder:{n:'Hoarder',r:'e',fx:{up:-20},sp:1,d:'Every million items in Core storage adds 1% to the Starseeds you get when you Ascend, up to +50%.'},
  echorune:{n:'Echo',r:'r',fx:{},sp:1,d:'Every tenth craft makes a free copy. Machines draw 20% more power.'},
  eternal:{n:'Eternal Flame',r:'l',fx:{burn:50,fuel:25,core:25,solar:-30},d:'Fire over sunlight, forever.',fam:'fire'}
};
// Families: wear two or three from one family for a set bonus
export const RUNE_FAM={
  fire:{n:'Fire',col:'#ff9a5a',two:{burn:20},three:{ember:100},d2:'+20% burner power',d3:'+100% Ember drops'},
  earth:{n:'Earth',col:'#c7a46a',two:{ore:15},three:{},d2:'+15% ore per tile',d3:'Deep Drills dig bedrock at 40% speed instead of 20%'},
  star:{n:'Star',col:'#f3c25a',two:{seeds:10},three:{},d2:'+10% Starseeds',d3:'One more Relic to choose from when you Ascend'},
  motion:{n:'Motion',col:'#7ff0d0',two:{belt:10},three:{pulse:30},d2:'+10% conveyor speed',d3:'+30% pulse speed, and barges fly 30% faster'},
  twin:{n:'Twin',col:'#c99bff',two:{dup:5},three:{},d2:'+5% duplication',d3:''}
};
export const RUNE_LBL={spd:'machine speed',belt:'conveyor speed',solar:'solar',burn:'burner power',pulse:'pulse speed',ember:'Ember drops',ore:'ore per tile',off:'offline output',haul:'offline time',dup:'duplication',core:'Core power',drill:'drill speed',seed:'seed regrowth',trk:'trickle',smelt:'smelting',fab:'crafting',up:'Uplink rate',cost:'building discount',fuel:'burner heat',mj:'research discount',nova:'Nova drops',seeds:'Starseeds'};
