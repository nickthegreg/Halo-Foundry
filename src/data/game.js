// Game data: items, ores, recipes, buildings, milestones and the grid ladder.
const W=384,H=384,CX=192.5,CY=192.5;
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
const opp=d=>(d+2)&3;
const BELT_V=1.75, SP=0.34, DAY_LEN=300, PET_GOAL=40, CORE_GEN=120;
const SAVE_KEY='halo-foundry-v2';

const ITEM_ORDER=['ferrite','cuprite','silica','carbon','iron','copper','glass','gear','wire','circuit','steel','lens','motor','prism','petal','frame','processor','servo','aether','husk','ember','nova','wafer','film','composite','coil','photonic','lattice','voidstone','starsand','rare','slag','voidglass','slagcrete','magnet','voidlens','voidcell','gyro','hull','guidance','kitf','kitv','kits','heavy','magma','he3','quantum','fusion','iridium','shell'];
const ITEMS={
  shell:{n:'Artillery shell',s:'artillery shells'},
  ferrite:{n:'Ferrite ore',s:'ferrite'},cuprite:{n:'Cuprite ore',s:'cuprite'},silica:{n:'Silica sand',s:'silica'},carbon:{n:'Carbon',s:'carbon'},
  iron:{n:'Iron ingot',s:'iron'},copper:{n:'Copper ingot',s:'copper'},glass:{n:'Glass',s:'glass'},
  gear:{n:'Gear',s:'gear'},wire:{n:'Wire',s:'wire'},circuit:{n:'Circuit',s:'circuit'},steel:{n:'Steel',s:'steel'},
  lens:{n:'Lens',s:'lens'},motor:{n:'Motor',s:'motor'},prism:{n:'Prism',s:'prism'},petal:{n:'Sail petal',s:'petal'},frame:{n:'Frame',s:'frame'},processor:{n:'Processor',s:'processor'},servo:{n:'Servo',s:'servo'},wafer:{n:'Silicon wafer',s:'wafer'},film:{n:'Solar film',s:'film'},composite:{n:'Composite plate',s:'composite'},coil:{n:'Copper coil',s:'coil'},photonic:{n:'Photonic chip',s:'photonic'},lattice:{n:'Lattice core',s:'lattice'},aether:{n:'Aether',s:'aether'},ember:{n:'Ember shard',s:'ember'},nova:{n:'Nova shard',s:'nova'},husk:{n:'Aether husk',s:'husk'},
  voidstone:{n:'Voidstone',s:'voidstone'},starsand:{n:'Starsand',s:'starsand'},rare:{n:'Rare earth',s:'rare earth'},slag:{n:'Slag',s:'slag'},voidglass:{n:'Void glass',s:'void glass'},slagcrete:{n:'Slagcrete',s:'slagcrete'},magnet:{n:'Magnet',s:'magnet'},voidlens:{n:'Void lens',s:'void lens'},voidcell:{n:'Void cell',s:'void cell'},gyro:{n:'Gyro',s:'gyro'},hull:{n:'Hull plate',s:'hull plate'},guidance:{n:'Guidance unit',s:'guidance'},kitf:{n:'Field kit',s:'field kit'},kitv:{n:'Void kit',s:'void kit'},kits:{n:'Stellar kit',s:'stellar kit'},heavy:{n:'Heavy metal',s:'heavy metal'},magma:{n:'Magma glass',s:'magma glass'},he3:{n:'Helium-3',s:'helium-3'},quantum:{n:'Quantum chip',s:'quantum chip'},fusion:{n:'Fusion cell',s:'fusion cell'},iridium:{n:'Iridium',s:'iridium'}
};
const ORE_KEYS=[null,'ferrite','cuprite','silica','carbon','voidstone','starsand'];
const ORE_COL={ferrite:['#c8622f','#f3a273'],cuprite:['#24a585','#8af0d3'],silica:['#b3a9da','#f6f2ff'],carbon:['#3c3552','#b3a5ef'],voidstone:['#2b1f5c','#8a6bff'],starsand:['#c99a4a','#ffe9a8']};
const SMELT={ferrite:'iron',cuprite:'copper',silica:'glass',voidstone:'voidglass'};
const SMELT_T={ferrite:0.8,cuprite:0.45,silica:1.6,voidstone:8};
// rate = ore/s per Drill; lo/hi = ore per tile. Cuprite and ferrite are fast and shallow; carbon is slow and deep.
// Seed regrowth per tile per second, in digs of that ore (× its dig rate): level 1 ≈ 2 copper/s across a 5×5
const seedG=L=>L<1?.022:.044*Math.pow(1.16,L-1);
const ORE_P={ferrite:{rate:1.2,lo:220,hi:340},cuprite:{rate:1.8,lo:110,hi:190},silica:{rate:0.4,lo:250,hi:350},carbon:{rate:0.22,lo:3500,hi:5000},voidstone:{rate:0.04,lo:4000,hi:6000,deep:1},starsand:{rate:0.6,lo:400,hi:600}};
const RECIPES={
  gear:{in:{iron:2},out:1,t:0.6},
  wire:{in:{copper:1},out:3,t:0.4},
  circuit:{in:{iron:1,wire:4},out:1,t:1.2},
  steel:{in:{iron:3,carbon:1},out:1,t:2.5},
  lens:{in:{glass:2},out:1,t:1.6},
  motor:{in:{gear:3,steel:1,wire:8},out:1,t:3},
  prism:{in:{lens:1,circuit:2},out:1,t:3},
  petal:{in:{motor:1,prism:1,steel:2},out:1,t:5},
  frame:{in:{steel:2,gear:4},out:1,t:2},
  processor:{in:{circuit:4,glass:2,wire:12},out:1,t:4,at:'asm'},
  servo:{in:{motor:1,processor:1,frame:1},out:1,t:6,at:'asm'},
  wafer:{in:{glass:2,carbon:1},out:1,t:2},
  film:{in:{wafer:1,glass:2},out:2,t:2},
  composite:{in:{steel:2,glass:3},out:1,t:3},
  coil:{in:{copper:4,iron:1},out:1,t:1.5},
  photonic:{in:{wafer:2,wire:6,lens:1},out:1,t:4,at:'asm'},
  lattice:{in:{photonic:2,composite:2,servo:1,husk:1},out:1,t:8,at:'asm'},
  // Late game (from ascension 2)
  slagcrete:{in:{slag:4,carbon:1},out:1,t:1.5},
  magnet:{in:{rare:2,coil:1},out:1,t:5},
  voidlens:{in:{voidglass:4,prism:1},out:1,t:10},
  voidcell:{in:{voidglass:4,coil:2,processor:1},out:1,t:12,at:'asm'},
  gyro:{in:{magnet:2,servo:1,voidlens:1},out:1,t:8,at:'asm'},
  hull:{in:{composite:4,slagcrete:6,frame:2},out:1,t:6,at:'asm'},
  shell:{in:{steel:4,slagcrete:2,heavy:1,iridium:1},out:1,t:4,at:'asm'},
  guidance:{in:{gyro:1,photonic:2,voidcell:1},out:1,t:10,at:'asm'},
  kitf:{in:{circuit:2,gear:2,magnet:1},out:1,t:4},
  kitv:{in:{voidlens:1,processor:1,slagcrete:2},out:1,t:6,at:'asm'},
  kits:{in:{photonic:2,magnet:2,voidglass:2,gyro:1},out:1,t:10,at:'asm'},
  quantum:{in:{photonic:2,voidcell:1,rare:4,magma:2},out:1,t:20,at:'asm'},
  fusion:{in:{he3:4,heavy:6,voidglass:2},out:1,t:16,at:'asm'}
};
const B={
  belt:{n:'Conveyor',cost:{iron:1},dir:1,d:'The veins of the foundry. Carries items one tile at a time in the direction it points. Drag to lay a line that follows your finger; dragging across another conveyor adds a Crossing.'},
  junction:{n:'Crossing',cost:{iron:3,copper:2},d:'A little bridge where two conveyor lines cross without mixing. Items leave on the side opposite where they came in.'},
  drill:{n:'Drill',cost:{iron:8,copper:4},pw:12,dir:1,r:1,d:'Where everything starts. Place it on or beside ore and it mines the 3×3 area around it, pushing ore out of its bright edge. One ore type per drill. Patches run dry in time, so expect to move on.'},
  deepdrill:{n:'Deep Drill',cost:{steel:6,circuit:4,ember:1},pw:40,fibPw:1,dir:1,w:2,r:2,mult:2.5,d:'A 2×2 rig that bites deeper: it mines the 6×6 area around it at 2.5× speed and uses up ore half as fast. It can dig up to four times as fast as a Drill and fill all four of its slots, two on the bright edge and two on the back, so upgrade it and it outruns four Drills. It never runs dry: when the ore in reach is gone it keeps digging bedrock below at 20% speed. Each one costs more Ember shards and draws more power than the last (1, 1, 2, 3, 5, 8… × 40 kW). The shards come back when you Ascend.'},
  smelter:{n:'Smelter',cost:{iron:10},pw:25,dir:1,d:'Turns raw ore into something useful: ferrite into iron, cuprite into copper, silica into glass. Feed it ore from any side; ingots leave its bright edge.'},
  fab:{n:'Fabricator',cost:{iron:12,copper:8},pw:35,dir:1,d:'The workhorse. Pick a recipe, feed it the inputs from any side, and the finished part leaves its bright edge. If it stops, it’s short of an input or its output has nowhere to go.'},
  fab2:{n:'Fabricator Mk II',cost:{composite:10,servo:4,circuit:30},pw:110,dir:1,w:2,mult:2.5,d:'A 2×2 Fabricator that runs the same recipes 2.5× as fast. Feed it from any side; parts leave its bright edge.'},
  foundry:{n:'Foundry',cost:{composite:20,frame:20,steel:100},pw:160,dir:1,w:3,mult:4,d:'A 3×3 furnace for when Smelters can’t keep up: 4× the speed and a far bigger hopper. One ore type at a time, from any side. Output leaves through three slots on its bright edge.'},
  splitter:{n:'Splitter',cost:{iron:4,copper:2},dir:1,d:'Shares one line between up to three. Items leave ahead, left and right in turn, skipping any side that’s blocked.'},
  sorter:{n:'Sorter',cost:{iron:4,circuit:2},dir:1,d:'Picks one item out of a mixed line. The item you choose leaves through the side you pick (ahead, left or right); everything else leaves through the other two.'},
  stock:{n:'Stockpile',cost:{steel:40,frame:6,gear:20},dir:1,w:2,d:'Somewhere to keep things until you need them. It takes one kind of item from any side but its bright edge, holds up to 2,000, and feeds them back out of its bright edge whenever something there will take them. Put one after a machine whose output you can’t use yet, or before one to smooth out its supply. Once it’s empty it takes whatever comes next.'},
  batcher:{n:'Batcher',cost:{iron:10,gear:6,circuit:2},dir:1,w:2,d:'Keeps a recipe fed in the right proportions. It holds up to 50 of each item and releases them in whole sets at the ratio you set, from two slots on its bright edge. Pick a recipe to copy its ratio.'},
  combustor:{n:'Combustor',cost:{iron:14,copper:6},gen:150,burn:6,dir:1,d:'Your first real power. Burns carbon for up to 150 kW, and only as much as the grid is asking for. About 1 in 50 carbon leaves an Ember shard, pushed out of its bright edge: catch them, they buy Deep Drills and upgrades.'},
  solar:{n:'Sun Leaf',cost:{glass:6,circuit:3},gen:45,d:'A small solar leaf: up to 45 kW in daylight, nothing at night. Free power, as long as the sun is up. Solar adds up: +25% for every grid tier, +20% for every solar building touching it (up to +200%), and +1% for every Lattice core in orbit.'},
  uplink:{n:'Uplink',cost:{steel:8,circuit:6},pw:60,d:'Skips the long belt home: whatever you feed it is beamed straight to the Core. Up to 4 items a second beside the Core, slower and hungrier for power the farther away it stands.'},
  ring:{n:'Launch Ring',cost:{steel:30,motor:10,lens:20},pw:120,w:3,d:'Flings what you feed it into orbit around the star, for good. Each sail petal adds 8 kW of power, day and night; each Lattice core adds 1 MW. Petals also count toward Constellations, Lattice cores toward Crowns.'},
  turbine:{n:'Turbine Hall',cost:{steel:40,motor:10,circuit:30},gen:1200,burn:1.5,w:3,d:'A 3×3 power hall: burns carbon for up to 1.2 MW, twice as efficiently as a Combustor. Takes carbon from any side. Its Ember shards go straight to storage.'},
  filmarray:{n:'Film Array',cost:{film:30,frame:6,circuit:15},gen:300,w:2,d:'Thin-film solar. Up to 300 kW in daylight and still 120 kW at night: the most power per tile of any solar, and the best after dark. Solar adds up: +25% for every grid tier, +20% for every solar building touching it (up to +200%), and +1% for every Lattice core in orbit.'},
  capacitor:{n:'Capacitor Bank',cost:{coil:30,composite:6,steel:20},w:2,cap:400,d:'Stores 400 MJ more Charge. A bigger bank means research can keep running through the night and bigger projects fit.'},
  collector:{n:'Prism Collector',cost:{prism:12,lens:30,steel:20},gen:400,w:3,d:'A 3×3 field of prisms. Up to 400 kW in daylight and a quarter of that at night. Solar adds up: +25% for every grid tier, +20% for every solar building touching it (up to +200%), and +1% for every Lattice core in orbit.'},
  relay:{n:'Pulse Relay',cost:{steel:10,circuit:10,lens:4},pw:30,d:'A forward base for construction. Blueprints closer to this relay than to the Core are built by pulses launched from here. Pulses crawl at 40% speed outside the starting area, so relays out there save a lot of waiting.'},
  assembler:{n:'Assembler',cost:{frame:20,circuit:40,motor:10},pw:150,dir:1,w:3,d:'A 3×3 factory for the advanced parts a Fabricator can’t make, starting with Processors and Servos. Feed it from any side; output leaves its bright edge.'},
  refinery:{n:'Refinery',cost:{frame:30,steel:60,processor:10},pw:200,dir:1,w:3,d:'Crushes raw ore of any kind into Aether, the fuel of Reactors and rockets and the reason to Ascend. It starts at 1,000 ore per Aether (3,000 after your first Voyage, and 1,000 more for each Voyage after that) and needs 1 ore less for every 1,000 Aether you have ever made, down to 5% of that.'},
  reactor:{n:'Aether Reactor',cost:{servo:20,processor:40,frame:60},gen:40000,burn:10,w:3,dir:1,d:'Burns one Aether every 10 seconds for 40 MW. Reactors like company: +25% for each other Reactor lined up against one of its sides, up to +100%. Takes Aether from any side. Each Aether burned leaves a husk, pushed out of its bright edge; if four pile up, it stops, so belt them away. Husks count triple toward Starseeds. Very rarely one leaves a Nova shard instead, which goes straight to storage.'},
  fusion:{n:'Fusion Reactor',cost:{iridium:3000,quantum:60,voidglass:600,slagcrete:2500,frame:800},gen:1000000,burn:20,w:5,d:'The heaviest power you can build: 1 GW from one Fusion cell every 20 seconds. It has to be lit first: igniting draws 200 MW for 20 seconds, then it runs as long as cells keep coming. Let it run dry and it cools, and has to be lit again. Takes Fusion cells from any side and holds 6.'},
  separator:{n:'Separator',cost:{frame:40,servo:20,composite:80,steel:200},pw:400,dir:1,w:3,d:'Sifts Starsand into what’s hidden in it. Takes 1,000 Starsand and, 20 seconds later, sends a mixed stream out of three slots on its bright edge: about 10% Rare earth, plus ferrite, cuprite, silica and Slag. Sort it with Sorters; if any item can’t get out, the Separator stops.'},
  incinerator:{n:'Incinerator',cost:{steel:20,circuit:10},pw:1000000,d:'Destroys anything fed into it, from any side, but draws 1 GW while it burns. Usually it’s better to belt or Uplink spare Slag to the Core.'},
  spaceport:{n:'Spaceport',cost:{servo:10000,slagcrete:5000,magnet:2000,frame:1000,guidance:200,voidglass:2000},pw:1000000,w:7,d:'A 7×7 launch silo, your road to orbit. Pick a mission, then belt in the rocket (Hull plates and Guidance units), the payload and the Aether fuel, from any side. When everything is aboard, the rocket takes 60 seconds to assemble and lift off; machine speed bonuses don’t apply. Draws 1 GW standing, 10 GW while a rocket is being built.'},
  railterm:{n:'Rail Terminal',cost:{magnet:200,gyro:50,voidglass:100},pw:300,dir:1,w:3,d:'A station on the Mag-rail, for moving goods a long way fast. Each has a letter. A sending terminal takes items from any side, and its shuttle carries each load to the nearest receiving terminal that accepts it, or always to the letter you pick. A receiving terminal can be set to accept only chosen items, and pushes them out of three slots on its bright edge.'},
  rail:{n:'Mag-rail',cost:{magnet:4,slagcrete:2},d:'Raised track for Rail Terminal shuttles. It passes over buildings and conveyors, but needs a Pylon on open ground at least every 5 tiles; they’re placed for you. Lay it like conveyors: Line, Free or Route.'},
  pylon:{n:'Pylon',cost:{slagcrete:10,steel:10},d:'Holds up Mag-rail. Placed for you as you lay track. To remove one, remove the rail above it first.'},
  elevator:{n:'Space Elevator',cost:{slagcrete:4000,magnet:1000,composite:1500,frame:800},pw:200000,w:5,d:'A tether from the ground to orbit, raised in 8 stages. Belt in each stage’s materials from any side. Every finished stage cuts the Aether that Spaceport launches burn by 6%, so nearly half by the top. One per moon.'},
  matrioshka:{n:'Matrioshka Core',cost:{composite:1200,quantum:40,frame:600,processor:800},pw:150000,w:5,d:'A computer the size of a star system: shells of thinking matter wrapped one inside another around your sun, built from this ground station in 5 stages. Belt in each stage’s materials from any side. Every stage speeds up orbital research, and from the first one your orbital labs keep researching while you’re away, and kits keep launching, at 10% of their usual rate. Finish all five and every moon after this one keeps 4 more hours of offline progress. One per moon.'},
  artillery:{n:'Artillery',cost:{steel:400,composite:60,frame:60,motor:40},w:3,d:'Moon-wide guns, built for one job: the Tarrasque. Each holds 100 Artillery shells, belted in from any side, and fires at anything on the moon. Load 10,000 shells across your batteries before the Deep Core Bore can dig its last stage.'},
  remains:{n:'Tarrasque remains',cost:{},w:5,d:'Where the Tarrasque fell. Its body is full of strange matter: every Drill touching it mines Starseeds and Nova shards straight to the Core, and a Deep Drill four times as much. It stays on this moon only.'},
  bore:{n:'Deep Core Bore',cost:{steel:5000,slagcrete:3000,motor:800,servo:500},pw:300000,w:5,dir:1,d:'A shaft into the moon’s mantle, sunk in 6 stages. Belt in each stage’s materials on any side but its bright edge. As it goes down it brings up things found nowhere else, each from its own colour-marked slot on the bright edge: Heavy metal, then Magma glass (stage 3) and Helium-3 (stage 5), faster with each stage. The last stage reaches the moon’s heart. One per moon.'},
  dock:{n:'Barge Dock',cost:{steel:300,motor:60,frame:40,circuit:200},pw:2000,w:3,dir:1,d:'Sends barges to mine passing asteroids. Build it hanging off the moon’s edge; the nearer its asteroid, the quicker each trip. Burns 10 carbon a trip.'},
  starship:{n:'Starship',cost:{composite:3000,slagcrete:3000,frame:1500,processor:800},pw:500000,w:5,d:'The ship that leaves this star behind. Built on a launch pad in 5 belt-fed stages: Iridium from asteroids, Fusion cells, Quantum chips, Lattice cores and composite, more for each stage. When the last stage is in, choose your road and launch. Only your Relics, achievements and blueprints come along. One per moon; unlocked by the Starship plans in the Starseed shop.'},
  lance:{n:'Star Lance',cost:{composite:8000,slagcrete:8000,frame:3000,processor:2000},pw:2000000,w:5,d:'A spear of light aimed at your sun. Built in 6 belt-fed stages: Helium-3 from a Bore that has reached the heart, Fusion cells, Quantum chips, Lattice cores and Iridium, more for each stage. When the last stage is charged, the star goes Supernova: your Voyages, roads, Helm and Starcharts reset, and you gather Stardust for the Remnant.'},
  wreck:{n:'Wreck',cost:{steel:150,gear:200,circuit:120,motor:40,processor:20,frame:10},w:2,nobuild:1,d:'What’s left of someone else’s foundry. Remove it to salvage its parts.'},
  market:{n:'Market Uplink',cost:{frame:40,circuit:200,motor:30},pw:500,w:5,d:'Your link to buyers across the system. Clients post contracts here: belt in what they ask for, from any side, and they pay in Starseeds plus a bonus. Now and then the Patron offers a commission: a huge order of top-tier parts, often dense, that pays a Relic. Regulars remember you and come back with bigger orders, and a timed contract turns up every hour. Anything the contracts don’t need goes on to the Core. One per moon.'},
  compressor:{n:'Compressor',cost:{steel:20,circuit:20,motor:4},pw:60,dir:1,d:'Packs 5 worth of an item into 1 dense item (worth 2), or 20 worth into 1 packed item (worth 4), or unpacks dense and packed items back to plain ones. Takes items from the back and sides, sends them out of the bright edge.'},
  core:{n:'Core',w:3,gen:CORE_GEN,d:'The heart of the foundry. It accepts any item from any side: items count toward the current milestone first, then go to storage, where they pay for buildings and upgrades. Supplies 120 kW.'}
};
const MS=[
  {n:'First Light',req:{iron:40,copper:40},unl:['fab','splitter','combustor'],rec:['gear','wire'],b:'Wake the Core with its first ingots. Drill ferrite and cuprite, smelt them, and belt the ingots in.'},
  {n:'Spin Up',req:{gear:60,wire:200},unl:['sorter','batcher'],rec:['circuit','steel'],b:'Prove the Fabricators can keep pace. Set one to gears and another to wire; each needs its own line of ingots.'},
  {n:'Lattice',req:{circuit:60,steel:30,glass:60},unl:['solar','uplink','deepdrill'],rec:['lens'],b:'Logic, alloy and glass for the sky. Circuits need iron and wire, and steel needs iron and carbon, so plan where the lines meet.'},
  {n:'Optics',req:{lens:50,circuit:120},unl:[],rec:['motor','prism'],b:'Grind the lenses that will catch the star. Glass in, lenses out.'},
  {n:'Sail Program',req:{motor:30,prism:30},unl:['ring'],rec:['petal'],b:'Everything a sail petal needs. Motors and prisms are the deepest parts yet: build the lines that feed them first.'},
  {n:'The Halo',req:{petal:PET_GOAL},unl:[],rec:[],launch:true,b:'Launch '+PET_GOAL+' sail petals into orbit.'},
  {n:'Heavy Industry',req:{steel:150,motor:40,circuit:200},unl:['turbine'],rec:[],b:'Build up the heavy plant a real power grid needs. From here, conveyors need construction pulses too.'},
  {n:'Grid Charter',req:{gear:300,wire:1000,lens:100},unl:[],rec:[],b:'Wire the moon for power. Sign this and spare power is stored as Charge and spent on research, and the grid ladder opens.'}
];
const TUT=6;
// Grid ladder: sustained SOLAR generation thresholds (kW): Sun Leaves, Film Arrays, Prism Collectors and the halo.
// The Core and burners don't count. Past the named rungs it scales ×3 forever.
const RUNGS=[
  {kw:600,n:'Hum',spd:1.5,d:'Pulses travel 50% faster. Opens tier 2 research.'},
  {kw:2000,n:'Thrum',d:'Opens tier 3 research.'},
  {kw:6000,n:'Roar',spd:1.5,map:96,d:'Pulses travel 50% faster. The frontier opens to 192×192 tiles. Opens tier 4 research.'},
  {kw:18000,n:'Overclock 1',oc:.1,d:'Every machine works 10% faster. Opens tier 5 research.'},
  {kw:54000,n:'Overclock 2',oc:.1,map:128,d:'Every machine works 10% faster. The frontier opens to 256×256 tiles, a third pulse can fly at once, and tier 6 research opens.'},
  {kw:162000,n:'Overclock 3',oc:.1,d:'Every machine works 10% faster.'},
  {kw:486000,n:'Overclock 4',oc:.1,map:192,d:'Every machine works 10% faster. The whole moon opens: 384×384 tiles.'}
];
// Research: spent with Charge (stored spare power, in MJ) plus items from storage.
// Tier n opens once grid tier n-1 is reached (tier 1 opens with the Grid Charter).
const TECH={
  frames:{t:1,n:'Structural frames',mj:40,items:{steel:100,gear:200},rec:['frame'],d:'Frames: steel and gears for big buildings.'},
  optics:{t:1,n:'Prism optics',mj:60,items:{prism:30,lens:60},unl:['collector'],d:'The Prism Collector: 400 kW of daylight power.'},
  wafers:{t:1,n:'Silicon wafers',mj:50,items:{glass:300,carbon:100},rec:['wafer','film'],d:'Wafers and solar film from glass and carbon.'},
  capacitors:{t:1,n:'Capacitor banks',mj:50,items:{copper:500,steel:60},rec:['coil'],unl:['capacitor'],d:'Copper coils and Capacitor Banks to store more Charge.'},
  relays:{t:2,n:'Pulse relays',mj:120,items:{circuit:200,lens:60},unl:['relay'],d:'Pulse Relays launch construction pulses out in the field.'},
  assembly:{t:2,n:'Assembly',mj:150,items:{frame:60,circuit:300,motor:40},req:['frames'],unl:['assembler'],rec:['processor','servo'],d:'The Assembler, with Processors and Servos.'},
  filmarrays:{t:2,n:'Film arrays',mj:120,items:{film:200,frame:30},req:['wafers'],unl:['filmarray'],d:'Film Arrays: compact 2×2 solar that keeps going at night.'},
  composites:{t:2,n:'Composites',mj:100,items:{steel:300,glass:300},req:['frames','wafers'],rec:['composite'],d:'Composite plates from steel and glass.'},
  foundry:{t:3,n:'Foundry',mj:300,items:{composite:80,frame:80,steel:400},req:['composites'],unl:['foundry'],d:'The Foundry: smelting at 4× speed.'},
  fab2:{t:3,n:'Fabricator Mk II',mj:300,items:{servo:30,processor:60,composite:40},req:['assembly','composites'],unl:['fab2'],d:'A 2×2 Fabricator that runs 2.5× as fast.'},
  photonics:{t:3,n:'Photonics',mj:300,items:{wafer:300,processor:50},req:['assembly','wafers'],rec:['photonic'],d:'Photonic chips from wafers, wire and lenses.'},
  refining:{t:4,n:'Aether refining',mj:800,items:{photonic:60,composite:150},req:['foundry'],unl:['refinery'],d:'The Refinery: any raw ore into Aether.'},
  reactors:{t:5,n:'Aether reactors',mj:2000,items:{aether:20,servo:100,photonic:150},req:['refining'],unl:['reactor'],d:'The Aether Reactor: 10 MW per reactor.'},
  lattice:{t:5,n:'Lattice cores',mj:2000,items:{photonic:200,servo:80,composite:200},req:['photonics','fab2'],rec:['lattice'],d:'Lattice cores, the top-tier part.'},
  mirrors:{t:6,n:'Halo mirrors',mj:6000,items:{lattice:50,petal:200},req:['lattice'],fx:'mirrors',d:'Every sail petal in orbit gives 24 kW instead of 8.'},
  // Late game: only on moons from ascension 2 onward
  separation:{t:6,late:1,n:'Separation',mj:10000,items:{composite:400,processor:200},req:['lattice'],unl:['separator','incinerator'],rec:['slagcrete'],d:'The Separator splits Starsand into Rare earth, ores and Slag. Slagcrete from Slag and carbon. The Incinerator for anything left over.'},
  voidoptics:{t:6,late:1,n:'Void optics',mj:12000,items:{voidglass:200,prism:200},req:['lattice'],rec:['voidlens','voidcell'],d:'Void lenses and Void cells from Void glass. Void glass comes from Voidstone smelted in a Foundry.'},
  magnetics:{t:6,late:1,n:'Magnetics',mj:12000,items:{rare:300,coil:800},req:['separation'],rec:['magnet'],d:'Magnets from Rare earth and copper coils.'},
  gyroscopics:{t:7,late:1,n:'Gyroscopics',mj:20000,items:{magnet:200,voidlens:100},req:['magnetics','voidoptics'],rec:['gyro','hull','guidance'],d:'Gyros, Hull plates and Guidance units: everything a rocket is made of.'},
  rocketry:{t:7,late:1,n:'Rocketry',mj:40000,items:{gyro:50,slagcrete:500,lattice:20},req:['gyroscopics'],unl:['spaceport'],rec:['kitf','kitv','kits'],d:'The Spaceport, and the three Experiment kits that orbital labs study.'}
};
// Orbital research: done by Lab modules in orbit, paid in Experiment kits sent up by rocket
const ORB={
  // one colour of kit each
  lab2:{n:'Second lab',kits:{kitf:500},d:'You can launch a second Lab module.'},
  survey:{n:'Orbital survey',kits:{kitf:1500},d:'Voidstone and Starsand patches hold 50% more ore.'},
  logistics:{n:'Launch logistics',kits:{kitf:3000},d:'Rockets assemble in 30 seconds instead of 60, and kit runs carry 1,000 kits instead of 500.'},
  lab3:{n:'Third lab',kits:{kitv:500},req:['lab2'],d:'You can launch a third Lab module.'},
  zerog:{n:'Zero-g casting',kits:{kitv:2000},d:'Foundries smelt Voidstone twice as fast.'},
  sieve:{n:'Void sieve',kits:{kitv:2500},d:'Separators work through Starsand twice as fast.'},
  lab4:{n:'Fourth lab',kits:{kits:500},req:['lab3'],d:'You can launch a fourth Lab module.'},
  weave:{n:'Stellar weave',kits:{kits:1500},d:'Sail petals and Lattice cores in orbit make 25% more power.'},
  // mixed kits
  maglev:{n:'Mag-rail',kits:{kitf:1000,kitv:1000},unl:['railterm','rail'],d:'Rail Terminals and Mag-rail: a shuttle hauls 200 items at a time from far fields.'},
  deeptap:{n:'Deep tap',kits:{kitv:2000,kits:1000},d:'Every Starsand patch gets a seed tile that never runs out and regrows the sand around it.'},
  ringdesign:{n:'Ring design',kits:{kitf:3000,kitv:3000,kits:3000},d:'The Spaceport can build and launch segments of the Halo Ring.'},
  // Mag-rail upgrades (kept modest)
  railcap:{n:'Wider shuttles',kits:{kitf:4000,kitv:4000},req:['maglev'],d:'Mag-rail shuttles carry 300 instead of 200.'},
  railexp:{n:'Rail express',kits:{kitf:6000,kitv:6000},req:['maglev'],d:'Mag-rail shuttles move 50% faster.'},
  bigterm:{n:'Big terminals',kits:{kitv:5000},req:['maglev'],d:'Rail Terminals hold twice as much.'},
  // the long game: one colour
  surv2:{n:'Survey drones',kits:{kitf:6000},req:['survey'],d:'Every ore patch holds 25% more ore.'},
  prefab:{n:'Prefab pulses',kits:{kitf:4000},d:'Construction pulses travel 50% faster.'},
  bulk:{n:'Bulk logistics',kits:{kitf:6000},d:'Batchers hold twice as much and Uplinks beam 50% faster.'},
  kitf2:{n:'Field kit lines',kits:{kitf:8000},req:['lab4'],d:'Field kits are made 2 at a time.'},
  temper:{n:'Void tempering',kits:{kitv:6000},req:['zerog'],d:'Void glass smelts and Void lenses craft 50% faster.'},
  sieve2:{n:'Rare sieve',kits:{kitv:6000},req:['sieve'],d:'Separators give 10 more Rare earth in every 100 Starsand, taken from the Slag.'},
  kitv2:{n:'Void kit lines',kits:{kitv:8000},req:['lab4'],d:'Void kits are made 2 at a time.'},
  sails3:{n:'Solar sails',kits:{kits:6000},d:'Each sail petal in orbit gives 32 kW instead of 24.'},
  tether:{n:'Star tether',kits:{kits:8000},d:'Sun Leaves, Film Arrays and Prism Collectors keep at least half their output at night.'},
  kits2:{n:'Stellar kit lines',kits:{kits:10000},req:['lab4'],d:'Stellar kits are made 2 at a time.'},
  // two colours
  hulls:{n:'Hardened hulls',kits:{kitf:5000,kitv:5000},d:'Rockets need 20 Hull plates instead of 30.'},
  ringeff:{n:'Ring efficiency',kits:{kitv:8000,kits:8000},req:['ringdesign'],d:'Ring segments need 20% fewer parts.'},
  stelref:{n:'Stellar refining',kits:{kitv:8000,kits:8000},d:'Refineries need 25% less ore.'},
  condense:{n:'Aether condensers',kits:{kitv:6000,kits:6000},d:'Aether Reactors make 25% more power.'},
  orelays:{n:'Orbital relays',kits:{kitf:5000,kits:5000},d:'Construction pulses travel twice as fast everywhere.'},
  skytrickle:{n:'Sky trickle',kits:{kitf:6000,kits:6000},d:'Trickle items arrive twice as fast.'},
  cadence:{n:'Launch cadence',kits:{kitf:4000,kits:4000},d:'Launch Rings fling petals and Lattice cores twice as fast.'},
  // all three
  attune:{n:'Relic attunement',kits:{kitf:15000,kitv:15000,kits:15000},d:'Every Relic choice shows one more option.'},
  deepcore:{n:'Deep core',kits:{kitf:10000,kitv:10000,kits:10000},d:'The Deep Drill power climb grows half as fast.'}
};
const ORB_REP={
  orbover:{n:'Orbital overcharge',kits:{kitf:1000,kitv:1000,kits:1000},grow:1.25,d:'Every machine works 5% faster per level.'},
  reclaim:{n:'Husk reclaim',kits:{kitv:2000,kits:1000},grow:1.4,max:10,d:'Gets Aether husks back from Lattice cores: for every Lattice core you make, including duplicates and compressed bundles, a 10% chance per level that its husk comes back to storage, up to 100%.'},
  flow:{n:'Orbital flow',kits:{kitf:2000,kits:1000},grow:1.25,d:'Conveyors move items 5% faster per level.'},
  harvest:{n:'Deep harvest',kits:{kitf:2000,kitv:1000},grow:1.25,d:'Every drill mines 10% faster per level.'},
  yield:{n:'Stellar yield',kits:{kitv:1000,kits:2000},grow:1.25,d:'All power sources make 10% more per level.'},
  bloom:{n:'Starseed bloom',kits:{kitf:3000,kitv:3000,kits:3000},grow:1.5,d:'+5% Starseeds when you Ascend, per level.'}
};
// Spaceport missions. Every launch also needs a rocket and Aether fuel. Rockets take ROCKET_T seconds, untouched by machine speed.
const ROCKET={hull:30,guidance:4},ROCKET_T=60;
const MISSIONS={
  lab:{n:'Lab module',pay:{processor:300,photonic:200,gyro:50,voidlens:100,voidcell:50},fuel:1000,max:4,d:'Adds an orbital lab. Each one studies 1 Experiment kit a second. You start with room for one; orbital research opens a second, third and fourth.'},
  kits:{n:'Kit run',fuel:500,d:'Carries Experiment kits up to your labs: 500 a launch, or 1,000 with Launch logistics.'},
  ring:{n:'Ring segment',pay:{voidglass:400,magnet:200,gyro:100,composite:300,lattice:50,voidcell:100},fuel:3000,grow:1.25,max:12,d:'One of the 12 segments of the Halo Ring. Each costs 25% more than the last.'},
  array:{n:'Deep Array dish',pay:{voidlens:400,photonic:300,gyro:120,guidance:60},fuel:2000,grow:2,max:3,d:'A dish for the Deep Array telescope. Each one lets you see one link farther on the galaxy map, and with all three you can travel to moons up to two links away. Dishes stay up for good, through every ascension. Up to 3; each costs twice the last.'},
  swarm:{n:'Swarm node',pay:{quantum:60,fusion:60,voidglass:800,lattice:60},fuel:4000,grow:1.12,max:24,d:'A collector node for a Dyson swarm around the star. Each one adds 5% power and 4% Starseeds on this moon. Every 8 nodes close a shell and earn a Starlight, spent on permanent perks in the Ascension panel. Up to 24 per moon; each costs 12% more.'},
  ark:{n:'Seed Ark module',pay:{composite:600,voidcell:120,servo:400,frame:300},fuel:1500,grow:1.4,max:5,cargo:5000,d:'A cargo pod for your next moon. Besides the module itself, belt in up to 5,000 items of anything as cargo (dense and packed items count as one each), then launch. When you Ascend, the cargo is waiting at your new Core. Up to 5 per moon; each costs 40% more than the last.'}
};
// Halo Ring milestones (segments in orbit)
// Belt-fed megaprojects: stage n needs need × grow^n
const MEGA={
  elevator:{n:'Space Elevator',stages:8,grow:1.3,need:{slagcrete:1500,magnet:600,composite:800,voidglass:600},eff:L=>`Launches burn ${6*L}% less Aether`},
  matrioshka:{n:'Matrioshka Core',stages:5,grow:1.5,need:{lattice:200,quantum:80,processor:1500,voidglass:1200,iridium:400},eff:L=>`Orbital research +${20*L}%`+(L?', and it keeps going while you’re away at 10%':'')+(L>=5?'. Complete: +4 hours offline on every moon from now on':'')},
  lance:{n:'Star Lance',stages:6,grow:1.6,need:{he3:2000,fusion:400,quantum:400,lattice:500,iridium:5000},eff:L=>L>=6?'Charged and ready to go Supernova':`${L} of 6 charges`},
  starship:{n:'Starship',stages:5,grow:1.5,need:{iridium:1500,fusion:150,quantum:150,lattice:200,composite:4000},eff:L=>L>=5?'Ready to Voyage':`Hull ${L} of 5 built`},
  bore:{n:'Deep Core Bore',stages:6,grow:1.5,need:{steel:3000,motor:400,slagcrete:1500,voidcell:80},eff:L=>L>=6?'Reached the heart: Heavy metal, Magma glass and Helium-3 at full flow, out of three sides':`Brings up ${BORE_OUT.filter(o=>L>=o[1]).map(o=>o[0]==='heavy'?'Heavy metal':o[0]==='magma'?'Magma glass':'Helium-3').join(', ')||'nothing yet'}`}
};
// Bore output: [item, first stage, items/s per stage from then on]
const BORE_OUT=[['heavy',1,.4],['magma',3,.25],['he3',5,.15]];
// Starlight: earned for every full shell (8 nodes) of the Dyson swarm. Permanent perks.
const STARLIGHT={
  sun:{n:'Captured sun',max:4,d:'+25% power from every source per level.'},
  forge:{n:'Star forge',max:4,d:'Every machine works 5% faster per level.'},
  bloom:{n:'Stellar bloom',max:4,d:'+15% Starseeds when you Ascend per level.'},
  hold:{n:'Deep holds',max:3,d:'Seed Ark modules carry 5,000 more items per level.'}
};
const RING_MS=[[3,'Pulses travel at full speed everywhere on the moon.'],[6,'Separators give 50% more Rare earth.'],[9,'Starseeds ×2 when you Ascend from this moon.'],[12,'Ring closed: a unique Relic the first time, a Relic choice every time after.']];
// Ongoing research: repeats forever. Each level costs more Charge, and the item set rotates so many parts stay useful.
// From level 15 the sets bring in Starsand and Voidstone parts (sets15); from level 20, Iridium and the Bore's finds (sets20).
const REPEAT={
  overcharge:{n:'Overcharge',mj:150,grow:1.6,igrow:1.45,sets:[{circuit:200,steel:100},{motor:60,lens:120},{processor:40,film:150},{photonic:30,composite:60}],sets15:[{voidglass:80,motor:120},{magnet:40,processor:80},{slagcrete:200,servo:50},{voidlens:20,photonic:60},{rare:120,wafer:150}],sets20:[{iridium:10,steel:400},{heavy:15,magnet:60},{magma:15,voidcell:20},{he3:5,gyro:15},{quantum:2,composite:150},{fusion:1,film:300}],d:'Every machine works 5% faster per level, but draws 10% more power (Deep Drills and Incinerators excepted).'},
  harmonics:{n:'Grid harmonics',mj:250,grow:1.7,igrow:1.45,sets:[{coil:150,glass:300},{wafer:200,frame:60},{servo:30,composite:80},{lattice:5,photonic:60}],sets15:[{rare:150,coil:200},{voidcell:15,wafer:300},{slagcrete:300,frame:100},{voidlens:25,lattice:8},{magnet:50,glass:600}],sets20:[{iridium:12,coil:300},{he3:6,voidcell:25},{heavy:18,photonic:80},{fusion:1,magnet:80},{quantum:2,guidance:6},{magma:18,lattice:10}],d:'Every generator, the Core and the halo produce 10% more power per level.'}
};
// Furnace ladder: sustained power from Combustors, Turbine Halls and Aether Reactors (kW), climbed alongside the grid ladder.
const FRUNGS=[
  {kw:500,n:'Kindle',fuel:.15,d:'Burners run 15% hotter: 15% more power, burning fuel 15% faster.'},
  {kw:2000,n:'Blaze',pow:.15,d:'Combustors, Turbine Halls and Aether Reactors make 15% more power.'},
  {kw:8000,n:'Inferno',ember:1,d:'Carbon burners leave Ember shards twice as often.'},
  {kw:30000,n:'Forge Star',fuel:.15,d:'Burners run 15% hotter: 15% more power, burning fuel 15% faster.'},
  {kw:120000,n:'Crucible',pow:.15,d:'Combustors, Turbine Halls and Aether Reactors make 15% more power.'}
];
// from tier 6 on, every tier does both: burners make 10% more power, and run 10% hotter (more power again, fuel burning 10% faster)
function frung(i){if(i<FRUNGS.length)return FRUNGS[i];const k=i-FRUNGS.length+1;return{kw:120000*Math.pow(3,k),n:'Furnace '+(i+1),pow:.1,fuel:.1,d:'Burners make 10% more power and run 10% hotter: more power again, burning fuel 10% faster.'}}
// Crowns: tiers for Lattice cores in orbit. Each one earns a Crown point for the Crown upgrades below.
const CROWN_REQ=[5,10,25,50,100];
function crownReq(i){return i<CROWN_REQ.length?CROWN_REQ[i]:100*Math.pow(2,i-CROWN_REQ.length+1)}
const CROWN={
  resonance:{n:'Resonance',d:'Lattice cores in orbit make 25% more power per point.'},
  forge:{n:'Forge',d:'Combustors, Turbine Halls and Aether Reactors make 10% more power per point.'},
  weave:{n:'Weave',d:'Solar and the halo make 10% more power per point.'},
  overdrive:{n:'Overdrive',d:'Every machine works 3% faster per point.'},
  distill:{n:'Distill',max:5,d:'Refineries need 5% less ore per point, up to 25%.'}
};
// Constellations: tiers for sail petals in orbit. Each one earns a Commander point.
const CONST_REQ=[10,25,50,100,200];
function constReq(i){return i<CONST_REQ.length?CONST_REQ[i]:200*Math.pow(2,i-CONST_REQ.length+1)}
const CMD={
  industrialist:{n:'Industrialist',d:'Every machine works 3% faster per point. Candy Defense: your commander moves and attacks 8% faster.'},
  stellar:{n:'Stellar',d:'Sun Leaves, Film Arrays, Prism Collectors and the halo make 10% more power per point. Candy Defense: your commander hits 15% harder.'},
  ember:{n:'Ember',d:'Burners run 10% hotter per point: 10% more power, burning carbon and Aether 10% faster. Candy Defense: your commander has 15% more health.'},
  architect:{n:'Architect',max:10,d:'Buildings cost 5% less per point, up to 50% off. Candy Defense: your commander and grunts carry 10% more sugar.'}
};
// Starseed shop: permanent perks bought with Starseeds. They survive Ascension.
const SS={
  seedv:{n:'Seed veins',max:7,cost:L=>Math.round(3*Math.pow(1.5,L)),d:'Gives a share of ore patches a seed tile: 20% of them at level 1, then 5% more per level, up to half. A seed tile never runs out, can’t be built on, and slowly regrows the ore around it, even on tiles that were mined out.',eff:L=>`${L?Math.min(50,15+5*L):0}% of patches`},
  seedg:{n:'Seed growth',req:'seedv',max:20,cost:L=>Math.round(2*Math.pow(1.6,L)),d:'Seeds regrow ore faster: 16% more per level. Regrowth is a set amount per tile, faster for ores that drills dig quickly, like copper, and slower for slow ones, like carbon. Level 1 puts back about 2 copper a second across a seed’s 5×5; by the high teens a patch full of Drills never runs dry.',eff:L=>`${(1.8*25*seedG(L)).toFixed(1)} copper/s per 5×5`},
  seedr:{n:'Seed reach',req:'seedv',max:3,cost:L=>[4,8,16][L],d:'Seeds regrow ore one tile farther out per level, from 2 tiles around the seed up to 5.',eff:L=>`${2+L} tiles out`},
  core:{n:'Core size',max:2,cost:L=>[8,20][L],d:'The Core grows to 5×5, then 7×7, so more lines can feed it. It grows as soon as the tiles around it are clear.',eff:L=>`${3+2*L}×${3+2*L}`},
  trkT:{n:'Trickle: items',max:7,cost:L=>[2,4,8,16,32,60000,600000][L],d:'The Core makes items on its own, as if they were delivered. Each level adds better items.',eff:L=>`tier ${L}`},
  trkR:{n:'Trickle: rate',req:'trkT',max:20,cost:L=>Math.round(2*Math.pow(1.6,L)),d:'Trickle items arrive 50% faster per level. The base rate is 6 of each item a minute.',eff:L=>`${(6*Math.pow(1.5,L)).toFixed(1)}/min each`},
  dense:{n:'Compression',max:3,minAsc:3,cost:L=>[300,1200,25000][L],d:'Level 1: a Dense mode on Drills, Deep Drills, Smelters, Foundries, Fabricators and Assemblers. A dense item is worth 2 and costs 5; drills dig at full speed, machines take 1.5× as long. Level 2 adds Packed: worth 4, costs 20, machines take 2.25× as long. Level 3 adds Crystal: worth 8, costs 64, machines take 3.4× as long.',eff:L=>['off','Dense','Dense + Packed','Dense + Packed + Crystal'][L]},
  // Logistics
  lfit:{br:'Logistics',n:'Light fittings',max:1,cost:()=>40,d:'Splitters, Sorters and Crossings cost nothing to build.',eff:L=>L?'free':'off'},
  bins:{br:'Logistics',n:'Deep bins',req:'lfit',max:2,cost:L=>[60,200][L],d:'Batchers hold 100 of each item, then 200.',eff:L=>`${50*Math.pow(2,L)} each`},
  xpulse:{br:'Logistics',n:'Extra pulse',req:'bins',max:2,cost:L=>[100,400][L],d:'One more construction pulse can fly at once, per level.',eff:L=>`+${L}`},
  rails:{br:'Logistics',n:'Rail crews',req:'xpulse',max:2,cost:L=>[400,1200][L],d:'Rail Terminals and Mag-rail cost 25% less per level.',eff:L=>`−${25*L}%`},
  // Head start
  crate:{br:'Head start',n:'Starter crate',max:1,cost:()=>80,d:'Each new moon starts with 4 Drills, 4 Smelters and 2 Fabricators you can place for free.',eff:L=>L?'on':'off'},
  notes:{br:'Head start',n:'Field notes',req:'crate',max:3,cost:L=>[100,300,900][L],d:'Keep tier 1 research when you Ascend, then tiers 1–2, then tiers 1–3.',eff:L=>L?`tiers 1–${L}`:'none'},
  warm:{br:'Head start',n:'Warm grid',req:'notes',max:1,cost:()=>250,d:'Each new moon starts at grid tier 1 and furnace tier 1.',eff:L=>L?'on':'off'},
  bpstock:{br:'Head start',n:'Blueprint stock',req:'warm',max:1,cost:()=>500,d:'Conveyors, Crossings and Mag-rail in a placed blueprint appear at once, with no pulses.',eff:L=>L?'on':'off'},
  // Fortune
  wide:{br:'Fortune',n:'Wider draw',max:1,cost:()=>200,d:'Choose each Relic from 4 instead of 3.',eff:L=>`${3+L} offered`},
  reroll:{br:'Fortune',n:'Reroll',req:'wide',max:2,cost:L=>[150,500][L],d:'Reroll a Relic offer once per pick, then twice.',eff:L=>`${L} per pick`},
  lucky:{br:'Fortune',n:'Lucky stars',req:'reroll',max:2,cost:L=>[400,1200][L],d:'Epic and Legendary Relics turn up 1.5×, then 2× as often.',eff:L=>`×${[1,1.5,2][L]}`},
  forge:{br:'Fortune',n:'Relic forge',req:'lucky',max:1,cost:()=>800,d:'Trade 3 Relics of one rarity for a random Relic one rarity higher, from the Relics list here.',eff:L=>L?'on':'off'},
  // Voyage
  starship:{br:'Voyage',n:'Starship plans',max:1,minAsc:2,cost:()=>300000,d:'The plans for a ship to leave this star. Buying them unlocks the Starship, a huge five-stage build fed by conveyor; when it’s finished you can Voyage, starting the whole game over around a new star with Starcharts for the Helm.',eff:L=>L?'ready':'not built'},
  // Deep space (ascension 2+ content)
  vsight:{br:'Deep space',n:'Void sight',max:1,cost:()=>150,d:'Deep Drills mine Voidstone 50% faster.',eff:L=>L?'on':'off'},
  richsand:{br:'Deep space',n:'Rich sand',req:'vsight',max:3,cost:L=>[100,250,600][L],d:'Separators give 25% more Rare earth per level.',eff:L=>`+${25*L}%`},
  padcrew:{br:'Deep space',n:'Pad crew',req:'richsand',max:3,cost:L=>[200,500,1200][L],d:'Launches need 20% less Aether per level.',eff:L=>`−${20*L}%`},
  dlabs:{br:'Deep space',n:'Long-haul labs',req:'padcrew',max:3,cost:L=>[300,800,2000][L],d:'Orbital lab modules work 25% faster per level.',eff:L=>`+${25*L}%`},
  // Ascendant: deep sinks for late Starseeds. Each level costs a good deal more than the last; fx adds Relic-style points per level.
  astar:{br:'Ascendant',n:'Starforge',max:50,minAsc:3,cost:L=>Math.round(10000*Math.pow(1.35,L)),fx:{spd:4},d:'Every machine works 4% faster per level.',eff:L=>`+${4*L}% speed`},
  agrid:{br:'Ascendant',n:'Stellar grid',max:50,minAsc:3,cost:L=>Math.round(8000*Math.pow(1.35,L)),fx:{core:8,burn:8,solar:8},d:'The Core, burners and solar make 8% more power per level.',eff:L=>`+${8*L}% power`},
  avein:{br:'Ascendant',n:'Deep veins',max:40,minAsc:3,cost:L=>Math.round(5000*Math.pow(1.35,L)),fx:{ore:8},d:'Every ore tile holds 8% more ore per level.',eff:L=>`+${8*L}% ore`},
  ahand:{br:'Ascendant',n:'Steady hands',max:40,minAsc:3,cost:L=>Math.round(12000*Math.pow(1.38,L)),fx:{fab:4,smelt:4},d:'Fabricators, Assemblers, Smelters and Foundries work 4% faster per level.',eff:L=>`+${4*L}%`},
  atwin:{br:'Ascendant',n:'Twinning',max:25,minAsc:3,cost:L=>Math.round(25000*Math.pow(1.45,L)),fx:{dup:2},d:'+2% duplication per level, multiplying with your other duplication.',eff:L=>`+${2*L}% duplication`},
  abloom:{br:'Ascendant',n:'Seed compound',max:50,minAsc:3,cost:L=>Math.round(20000*Math.pow(1.4,L)),fx:{seeds:3},d:'+3% Starseeds when you Ascend, per level.',eff:L=>`+${3*L}% Starseeds`},
  awell:{br:'Ascendant',n:'Wellspring',max:30,minAsc:3,cost:L=>Math.round(15000*Math.pow(1.4,L)),fx:{trk:25},d:'Trickle items arrive 25% faster per level.',eff:L=>`+${25*L}% trickle`}
};
const TRICKLE=[['iron','copper'],['glass','gear','wire'],['circuit','steel'],['lens','motor','frame'],['prism','processor','coil'],['wafer','film','servo'],['composite','photonic','slagcrete']];
// Relics: permanent bonuses that stack. One is chosen from three every ascension; rarer ones turn up less often.
// fx keys are percentages unless noted: spd machines, belt conveyors, solar solar+halo, burn burners, pulse pulses, ember Ember drops,
// ore ore per tile, off offline output (points), haul offline hours (h), dup duplication (points), core Core power, cap Charge storage,
// petal kW per petal, drill drill speed, seed seed regrowth, trk trickle rate, smelt smelting, fab fabricating, up Uplink rate,
// cost building discount, fuel burners hotter (more power and faster burn), mj research Charge discount, nova Nova drops, seeds Starseeds per ascension, refine Refinery ore discount
const RARITY={c:{n:'Common',w:60,col:'#b8b0e6'},r:{n:'Rare',w:28,col:'#6fd0ff'},e:{n:'Epic',w:10,col:'#d08cff'},l:{n:'Legendary',w:2,col:'#f3c25a'}};
const RELICS={
  courier:{n:'Courier Wings',r:'c',fx:{pulse:30}},
  cinder:{n:'Cinder Charm',r:'c',fx:{ember:25}},
  cog:{n:'Cog of Haste',r:'c',fx:{spd:5}},
  grease:{n:'Greased Rails',r:'c',fx:{belt:10}},
  pane:{n:'Sunlit Pane',r:'c',fx:{solar:10}},
  coals:{n:'Banked Coals',r:'c',fx:{burn:10}},
  pick:{n:'Prospector’s Pick',r:'c',fx:{ore:10}},
  lantern:{n:'Night Lantern',r:'c',fx:{off:5}},
  hourglass:{n:'Pocket Hourglass',r:'c',fx:{haul:2}},
  spark:{n:'Core Spark',r:'c',fx:{core:25}},
  coil:{n:'Capacitor Coil',r:'c',fx:{cap:20}},
  polish:{n:'Petal Polish',r:'c',fx:{petal:10}},
  bit:{n:'Diamond Bit',r:'c',fx:{drill:10}},
  bellows:{n:'Smelter’s Bellows',r:'c',fx:{smelt:10}},
  ratchet:{n:'Fitter’s Ratchet',r:'c',fx:{fab:10}},
  fuse:{n:'Bellows',r:'c',fx:{fuel:10}},
  sprout:{n:'Green Sprout',r:'c',fx:{seed:20}},
  gears:{n:'Relic of Gears',r:'r',fx:{spd:10}},
  rails:{n:'Relic of Rails',r:'r',fx:{belt:25}},
  dawn:{n:'Relic of Dawn',r:'r',fx:{solar:20}},
  hearth:{n:'Relic of the Hearth',r:'r',fx:{burn:20}},
  lode:{n:'Relic of the Lode',r:'r',fx:{ore:25}},
  dream:{n:'Relic of Dreams',r:'r',fx:{off:10}},
  echo:{n:'Twin Echo',r:'r',fx:{dup:3}},
  lattice:{n:'Charge Lattice',r:'r',fx:{cap:50}},
  bloom:{n:'Seed Bloom',r:'r',fx:{seed:50}},
  fountain:{n:'Trickle Fountain',r:'r',fx:{trk:50}},
  antenna:{n:'Uplink Antenna',r:'r',fx:{up:25}},
  rule:{n:'Builder’s Rule',r:'r',fx:{cost:5}},
  quiet:{n:'Roaring Reactor',r:'r',fx:{fuel:20}},
  pouch:{n:'Starseed Pouch',r:'r',fx:{seeds:10}},
  crown:{n:'Overclock Crown',r:'e',fx:{spd:20}},
  mirror:{n:'Halo Mirror',r:'e',fx:{petal:30,solar:10}},
  crucible:{n:'Ember Crucible',r:'e',fx:{ember:100,burn:10}},
  motherlode:{n:'Mother Lode',r:'e',fx:{ore:40}},
  chamber:{n:'Echo Chamber',r:'e',fx:{dup:6}},
  engine:{n:'Research Engine',r:'e',fx:{mj:20}},
  novalens:{n:'Nova Lens',r:'e',fx:{nova:50}},
  stone:{n:'Refiner’s Stone',r:'e',fx:{refine:10}},
  pulsar:{n:'Pulse Engine',r:'e',fx:{pulse:50,belt:15}},
  longdream:{n:'Long Dream',r:'e',fx:{off:15,haul:4}},
  heart:{n:'Heart of the Moon',r:'l',fx:{spd:15,ore:25,core:100}},
  starforge:{n:'Starforge',r:'l',fx:{burn:30,solar:30}},
  seam:{n:'Infinite Seam',r:'l',fx:{seed:100,ore:30}},
  seedcrown:{n:'Seedbearer’s Crown',r:'l',fx:{seeds:25,dup:5}},
  // Challenge relics: only earned by finishing that challenge
  sunsigil:{n:'Sunbound Sigil',r:'l',sig:'solar',fx:{solar:25,petal:12.5}},
  loom:{n:'Loom of One Thread',r:'l',sig:'nosplit',fx:{belt:20,fab:10}},
  hands:{n:'Hands of the Maker',r:'l',sig:'handfed',fx:{up:25,dup:2.5}},
  eternity:{n:'Hourglass Eternal',r:'l',sig:'speed',fx:{spd:12.5,pulse:25}},
  deepcrown:{n:'Deep Crown',r:'l',sig:'deeponly',fx:{drill:20,nova:25}},
  seal:{n:'Minimalist’s Seal',r:'l',sig:'minimal',fx:{cost:7.5,fab:12.5}},
  // Earned once, for closing the Halo Ring the first time
  ringforged:{n:'Ringforged Halo',r:'l',ring:1,fx:{spd:15,solar:25,seeds:15}},
  moonheart:{n:'Moonheart',r:'l',ring:1,fx:{ore:30,drill:20,seeds:10}},
  slayer:{n:'Tarrasque Fang',r:'l',ring:1,fx:{seeds:100}},
  barnacle:{n:'Barnacled Hull',r:'c',fx:{up:8,cost:4}},
  ashglass:{n:'Ash Glass',r:'c',fx:{smelt:10,burn:5}},
  tidestone:{n:'Tidestone',r:'r',fx:{ore:12,drill:8}},
  quietgear:{n:'Quiet Gear',r:'r',fx:{fab:12,mj:6}},
  starmoss:{n:'Starmoss',r:'r',fx:{seed:40,trk:20}},
  mirrorcoil:{n:'Mirror Coil',r:'e',fx:{dup:5,core:15}},
  driftcompass:{n:'Drift Compass',r:'e',fx:{haul:4,off:15}},
  emberheart:{n:'Ember Heart',r:'e',fx:{fuel:15,ember:50,burn:10}},
  palimpsest:{n:'Palimpsest',r:'l',fx:{mj:20,fab:20,smelt:20}},
  twinsun:{n:'Twin Sun Sigil',r:'l',fx:{seeds:20,dup:8,spd:10}}
};
const FX_TEXT={spd:'machines {v}% faster',belt:'conveyors {v}% faster',solar:'solar and halo +{v}%',burn:'burner power +{v}%',pulse:'pulses {v}% faster',ember:'Ember drops +{v}%',ore:'+{v}% ore per tile',off:'+{v}% offline output',haul:'+{v} h offline time',dup:'+{v}% duplication',core:'Core power +{v}%',cap:'Charge storage +{v}%',petal:'+{v}% power per petal',drill:'drills {v}% faster',seed:'seeds regrow {v}% faster',trk:'trickle {v}% faster',smelt:'smelting {v}% faster',fab:'fabricating {v}% faster',up:'Uplinks {v}% faster',cost:'buildings {v}% cheaper',fuel:'burners {v}% hotter',mj:'research needs {v}% less Charge',nova:'Nova drops +{v}%',seeds:'+{v}% Starseeds when you Ascend',refine:'Refineries need {v}% less ore'};
function relicText(k){const f=RELICS[k].fx;const t=Object.keys(f).map(q=>FX_TEXT[q].replace('{v}',f[q])).join(', ');return t.charAt(0).toUpperCase()+t.slice(1)+'.'}
// Moon modifiers: pick one of three (or a plain moon) when you Ascend. seeds = Starseed multiplier when you leave that moon.
const MODS={
  rich:{n:'Rich moon',seeds:.75,d:'Every ore patch holds twice as much ore.'},
  barren:{n:'Barren moon',seeds:1.3,d:'Ore patches hold half as much ore.'},
  carbon:{n:'Carbon world',seeds:1.2,d:'Carbon patches hold three times as much; cuprite patches hold half.'},
  longnight:{n:'Long night',seeds:1.25,d:'Nights last much longer and days are short.'},
  eternal:{n:'Eternal day',seeds:1.15,d:'The sun never sets, but Combustors can’t be built.'},
  thin:{n:'Thin crust',seeds:1.1,d:'Drills mine 50% faster, but use up ore twice as fast.'},
  lowg:{n:'Low gravity',seeds:1,d:'Conveyors are 50% faster and pulses twice as fast, but each launch takes 2 sail petals.'},
  embermoon:{n:'Ember moon',seeds:1.1,d:'Ember shards drop three times as often, but all power is 20% lower.'},
  unstable:{n:'Unstable core',seeds:1.2,d:'The Core only makes power while the sun is up.'},
  seeded:{n:'Seeded moon',seeds:1.15,d:'Every ore patch has a seed tile, but patches start with 30% of their ore.'},
  frontier:{n:'Frontier moon',seeds:1.2,d:'No ore within 24 tiles of the Core, but the map starts at 192×192.'},
  // rare: never rolled for the Daily moon; on the galaxy map it has its own small chance
  belt:{n:'Asteroid belt',seeds:1.3,rare:1,d:'The moon drifts through an asteroid belt. Only a few small ore patches lie near the Core, but asteroids pass and land ten times as often, and Barge Docks are open from the start.'}
};
// Challenges: a separate run from the start of the tutorial. Win by reaching the goal: refine 1 Aether, or (Hand-fed) deliver 1,000 of every item.
const CHALLENGES={
  solar:{n:'Solar only',ban:['combustor','turbine','reactor'],goal:'aether',d:'No Combustors, Turbine Halls or Reactors.'},
  nosplit:{n:'One thread',ban:['splitter','sorter','batcher'],goal:'aether',d:'No Splitters, Sorters or Batchers.'},
  handfed:{n:'Hand-fed',ban:['uplink'],goal:'every',d:'No Uplinks: every item reaches the Core by conveyor.'},
  speed:{n:'Speedrun',limit:3600,goal:'aether',d:'Everything is allowed, but you have 1 hour of play.'},
  deeponly:{n:'Deep roots',ban:['drill'],unl:['deepdrill'],inv:{ember:1,steel:6,circuit:4},goal:'aether',d:'No basic Drills. Deep Drills are unlocked from the start, and you begin with exactly enough for one. Every other Deep Drill’s Ember shards come from burning carbon.'},
  minimal:{n:'Minimalist',cap:150,goal:'aether',d:'At most 150 buildings, not counting conveyors and crossings.'}
};
// Hand-fed goal: 1,000 of every item up to (not including) Aether delivered to the Core
const EVERY_ITEMS=['ferrite','cuprite','silica','carbon','iron','copper','glass','gear','wire','circuit','steel','lens','motor','prism','petal','frame','processor','servo','wafer','film','composite','coil','photonic'];
const EVERY_N=1000;
// Nova workshop: permanent Deep Drill upgrades bought with Nova shards
const NUP={
  bore:{n:'Nova bore',max:20,cost:L=>2+2*L,d:'Deep Drills mine 20% faster per level.',eff:L=>`+${L*20}% speed`},
  reach:{n:'Nova reach',max:2,cost:L=>[6,16][L],d:'Deep Drills reach one tile farther in every direction: 6×6, then 8×8, then 10×10.',eff:L=>`${6+2*L}×${6+2*L}`},
  thrift:{n:'Nova thrift',max:8,cost:L=>4+2*L,d:'Deep Drills use up ore 15% slower per level, so patches last longer.',eff:L=>`×${Math.pow(.85,L).toFixed(2)} ore used`},
  cool:{n:'Nova cooling',max:3,cost:L=>2+2*L,d:'Deep Drills draw 25% less power per level.',eff:L=>`−${25*L}%`},
  resonance:{n:'Nova resonance',max:8,cost:L=>8+4*L,d:'The Deep Drill power climb starts one step later per level: more of your drills draw the base 40 kW.',eff:L=>`${L+1} at base power`},
  grant:{n:'Nova grant',max:8,cost:L=>6+4*L,d:'Your first Deep Drills on each moon cost no Ember shards: one more per level.',eff:L=>`${L} free`},
  echo:{n:'Nova echo',max:10,cost:L=>6+3*L,d:'Each Deep Drill dig has a 10% chance per level to bring up a second ore.',eff:L=>`${10*L}% chance`},
  press:{n:'Nova press',max:3,cost:L=>8+6*L,req:'dense',d:'Deep Drills in Dense or Packed mode squeeze more out of the rock: each dig needs 15% less ore per level.',eff:L=>`${Math.ceil(5*(1-.15*L))} ore per dense dig, ${Math.ceil(20*(1-.15*L))} per packed`},
  overpack:{n:'Nova overpack',max:5,cost:L=>10+4*L,req:'dense',d:'Each Dense dig of a Deep Drill has a 6% chance per level to come up Packed instead, worth 4 rather than 2, for the same ore.',eff:L=>`${6*L}% chance`},
  crucible:{n:'Nova crucible',max:10,cost:L=>6+3*L,d:'Foundries smelt 10% faster per level.',eff:L=>`+${10*L}%`},
  reactor:{n:'Nova reactor',max:10,cost:L=>6+3*L,d:'Aether Reactors make 10% more power per level.',eff:L=>`+${10*L}%`},
  still:{n:'Nova still',max:8,cost:L=>6+3*L,d:'Refineries need 5% less ore per level.',eff:L=>`−${5*L}%`},
  sparks:{n:'Nova sparks',max:3,cost:L=>[10,20,40][L],d:'Nova shards drop 25% more often per level.',eff:L=>`+${25*L}%`},
  haul:{n:'Nova haul',max:3,cost:L=>[8,16,24][L],d:'Mag-rail shuttles carry 10% more and move 10% faster per level.',eff:L=>`+${10*L}%`},
  silo:{n:'Nova silo',max:3,cost:L=>[8,16,24][L],d:'Rockets assemble 10% faster per level.',eff:L=>`−${10*L}% time`},
  forge:{n:'Nova forge',max:25,cost:L=>10+5*L,d:'Every machine works 1% faster per level.',eff:L=>`+${L}%`},
  prism:{n:'Nova prism',max:20,cost:L=>15+5*L,d:'+3% Starseeds when you Ascend, per level.',eff:L=>`+${3*L}%`},
  // one-offs
  heart:{n:'Nova heart',max:1,cost:()=>60,d:'With Core size maxed, the Core grows once more, to 9×9.',eff:L=>L?'9×9':'off'},
  seed:{n:'Nova seed',max:1,cost:()=>50,d:'Every Voidstone patch gets a seed tile that never runs out.',eff:L=>L?'on':'off'},
  lens:{n:'Nova lens',max:1,cost:()=>40,d:'Deep Drills on Voidstone mine 50% faster.',eff:L=>L?'on':'off'},
  lantern:{n:'Nova lantern',max:1,cost:()=>30,d:'Offline time counts 4 hours longer.',eff:L=>L?'+4 h':'off'},
  keystone:{n:'Nova keystone',max:1,cost:()=>70,d:'Rare-or-better Relics turn up 25% more often in every Relic choice.',eff:L=>L?'on':'off'}
};
// Past the named rungs the ladder alternates: machines +8%, then conveyors +5%, ×3 power each tier
function rung(i){if(i<RUNGS.length)return RUNGS[i];const k=i-RUNGS.length,kw=486000*Math.pow(3,k+1);
  return k%2===0?{kw,n:'Overclock '+(5+k/2),oc:.08,d:'Every machine works 8% faster.'}:{kw,n:'Flow '+((k+1)/2),belt:.05,d:'Conveyors and Crossings move items 5% faster.'}}
// Numbers everywhere use one style: three significant digits and a suffix, cut down rather than rounded up
// (so 9,999 of 10,000 never reads as 10.0K / 10.0K). Below 1,000, whole numbers as they are.
const NSUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td'];
function sig3(v){const d=v>=100?0:v>=10?1:2,m=Math.pow(10,d);return (Math.floor(v*m+1e-9)/m).toFixed(d)}
function fmtN(n){n=Number(n)||0;const ng=n<0?'-':'';n=Math.abs(n);if(n<1000)return ng+String(Math.floor(n));let i=0;while(n>=1000&&i<NSUF.length-1){n/=1000;i++}return ng+sig3(n)+NSUF[i]}
// power is kept in kW; past gigawatts come terawatts, petawatts, exawatts, zettawatts, yottawatts, ronnawatts, quettawatts
const WSUF=['kW','MW','GW','TW','PW','EW','ZW','YW','RW','QW'];
function fmtW(kw){kw=Number(kw)||0;const ng=kw<0?'-':'';kw=Math.abs(kw);let i=0;while(kw>=1000&&i<WSUF.length-1){kw/=1000;i++}return ng+(i===0&&kw<100?(kw>=10?kw.toFixed(1):kw.toFixed(2)).replace(/\.?0+$/,''):sig3(kw))+' '+WSUF[i]}
const BOLT='<svg viewBox="0 0 12 12"><path d="M7 0 1.5 7H5.5L4.5 12 10.5 4.5H6.5Z" fill="#f3c25a"/></svg>';
const TOOLS=['inspect','select','blueprints','belt','junction','drill','smelter','foundry','fab','fab2','splitter','sorter','batcher','stock','combustor','deepdrill','solar','filmarray','uplink','ring','turbine','collector','capacitor','relay','assembler','refinery','reactor','fusion','market','elevator','matrioshka','artillery','bore','dock','starship','lance','separator','incinerator','railterm','rail','spaceport','remove'];
// Dense items (Compression, from ascension 3): 5 of an item pack into 1 dense item worth 2
const DENSE_EX=['aether','ember','nova','husk'];
// Packed (second level): 20 → 1 packed item worth 4
const DENSE_OF={},PACK_OF={},CRYS_OF={},BASE_OF={};
{const base=ITEM_ORDER.filter(k=>!DENSE_EX.includes(k)),low=k=>ITEMS[k].n.charAt(0).toLowerCase()+ITEMS[k].n.slice(1);
  for(const k of base){const d='D_'+k;DENSE_OF[k]=d;BASE_OF[d]=k;ITEMS[d]={n:'Dense '+low(k),s:'dense '+ITEMS[k].s,dense:k,tier:1};ITEM_ORDER.push(d)}
  for(const k of base){const d='P_'+k;PACK_OF[k]=d;BASE_OF[d]=k;ITEMS[d]={n:'Packed '+low(k),s:'packed '+ITEMS[k].s,dense:k,tier:2};ITEM_ORDER.push(d)}
  for(const k of base){const d='C_'+k;CRYS_OF[k]=d;BASE_OF[d]=k;ITEMS[d]={n:'Crystal '+low(k),s:'crystal '+ITEMS[k].s,dense:k,tier:3};ITEM_ORDER.push(d)}}
// Late-game buildings stay out of the bar until ascension 2
const LATE_T=['separator','incinerator','railterm','rail','spaceport','elevator','bore','starship','lance'];

export {seedG,MEGA,BORE_OUT,STARLIGHT,DENSE_OF,PACK_OF,CRYS_OF,BASE_OF,ORB,ORB_REP,ROCKET,ROCKET_T,MISSIONS,RING_MS,LATE_T,CROWN,crownReq,EVERY_ITEMS,EVERY_N,RARITY,FX_TEXT,relicText,MODS,CHALLENGES,SS,TRICKLE,RELICS,NUP,CMD,FRUNGS,constReq,frung,TECH,REPEAT,B,BELT_V,BOLT,CORE_GEN,CX,CY,DAY_LEN,DIRS,H,ITEMS,ITEM_ORDER,MS,ORE_COL,ORE_KEYS,ORE_P,PET_GOAL,RECIPES,RUNGS,SAVE_KEY,SMELT,SMELT_T,SP,TOOLS,TUT,W,fmtW,fmtN,opp,rung};
