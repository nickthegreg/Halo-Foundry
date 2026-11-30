// Runes: trade-offs you choose. Found from your first Voyage on; you equip a few at a time (slots grow with each Voyage).
// fx uses the same stat points as Relics; negative points are the price. A second and third copy of a rune strengthen
// its upside (×1.5, ×2), never its downside. r = rarity (c, r, e, l), same weights as Relics.
export const RUNES={
  // Common
  haste:{n:'Haste',r:'c',fx:{spd:15,ore:-10},d:'Push the machines; the ground pays.'},
  bellows:{n:'Bellows',r:'c',fx:{burn:20,ember:-30},d:'Hotter fires, fewer shards.'},
  glide:{n:'Glide',r:'c',fx:{belt:12,cost:-10},d:'Slicker belts, pricier parts.'},
  deepcut:{n:'Deepcut',r:'c',fx:{drill:20,ore:-10},d:'Faster drills that skim the cream.'},
  thrift:{n:'Thrift',r:'c',fx:{cost:15,spd:-5},d:'Build cheap, build slow.'},
  sunwise:{n:'Sunwise',r:'c',fx:{solar:30,burn:-10},d:'Lean on the light.'},
  courier:{n:'Courier',r:'c',fx:{pulse:30,belt:-5},d:'Pulses race; belts lag.'},
  hearth:{n:'Hearth',r:'c',fx:{core:20,solar:-15},d:'The Core burns brighter as the sky dims.'},
  // Rare
  forgefire:{n:'Forgefire',r:'r',fx:{smelt:25,fuel:10,ore:-5},d:'Smelters roar.'},
  clockwork:{n:'Clockwork',r:'r',fx:{fab:25,belt:-8},d:'Precise hands, slower belts.'},
  richvein:{n:'Rich Vein',r:'r',fx:{ore:30,drill:-15},d:'Deeper seams, slower to cut.'},
  greenwood:{n:'Greenwood',r:'r',fx:{seed:60,ore:-5},d:'Seeds grow wild.'},
  wellrune:{n:'Well',r:'r',fx:{trk:60,fab:-5},d:'The Core gives more freely.'},
  tinker:{n:'Tinker',r:'r',fx:{mj:15,spd:-5},d:'Research comes cheap.'},
  lodestar:{n:'Lodestar',r:'r',fx:{up:30,core:-15},d:'Uplinks pull hard.'},
  wanderer:{n:'Wanderer',r:'r',fx:{off:25,haul:2,belt:-5},d:'The foundry works on while you roam.'},
  // Epic
  twinrune:{n:'Twin',r:'e',fx:{dup:8,cost:-20},d:'Two for one, at a price.'},
  overdrive:{n:'Overdrive',r:'e',fx:{spd:30,burn:-15,ore:-10},d:'Everything faster; everything thinner.'},
  starward:{n:'Starward',r:'e',fx:{seeds:15,spd:-10},d:'Slow down and the stars pay more.'},
  emberlord:{n:'Ember Lord',r:'e',fx:{ember:100,nova:30,ore:-10},d:'Shards from every fire.'},
  nightwatch:{n:'Nightwatch',r:'e',fx:{off:40,haul:4,spd:-10},d:'Built for long absences.'},
  anvil:{n:'Anvil',r:'e',fx:{smelt:40,fab:40,drill:-20},d:'Make more from less ore… if you can dig it.'},
  // Legendary
  midas:{n:'Midas',r:'l',fx:{seeds:35,cost:-30,ore:-10},d:'Gold in everything, and everything costs gold.'},
  singularity:{n:'Singularity',r:'l',fx:{dup:15,spd:-15},d:'Slower, but it all comes twice.'},
  ironcrown:{n:'Iron Crown',r:'l',fx:{drill:40,smelt:40,fab:40,belt:-10,ore:-20},d:'The whole line runs hot.'},
  eternal:{n:'Eternal Flame',r:'l',fx:{burn:50,fuel:25,core:25,solar:-30},d:'Fire over sunlight, forever.'}
};
export const RUNE_LBL={spd:'machine speed',belt:'conveyor speed',solar:'solar',burn:'burner power',pulse:'pulse speed',ember:'Ember drops',ore:'ore per tile',off:'offline output',haul:'offline time',dup:'duplication',core:'Core power',drill:'drill speed',seed:'seed regrowth',trk:'trickle',smelt:'smelting',fab:'crafting',up:'Uplink rate',cost:'building discount',fuel:'burner heat',mj:'research discount',nova:'Nova drops',seeds:'Starseeds'};
