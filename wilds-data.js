'use strict';
const CULTURES=['Celtic','Mesopotamian','Egyptian','Greek','Norse','Persian','Indian','Chinese','Mexica','Cherokee'];
// Original gameplay interpretations, not claims about historical powers or speech.
const raw=[
['Boudicca','Historical','Chariot marshal','rush','#dc683d','Chariot charge','Stand with me. Let no fear divide us.','The field is ours.'],
['Cú Chulainn','Legendary','Spear berserker','lance','#c9e573','Hound’s fury','My spear is ready. Are you?','The hound still stands.'],
['Cernunnos','Divine','Woodland sentinel','trap','#7ad49b','Briar circle','The forest does not yield.','The roots endure.'],
['Epona','Divine','Swift protector','dash','#e6d6a7','Galloping spirit','Ride with courage.','Swifter than the wind.'],
['Sargon of Akkad','Historical','Formation commander','shield','#dd9b54','Akkadian phalanx','A kingdom is built upon resolve.','The banner remains.'],
['Gilgamesh','Legendary','Grappler king','grab','#f3b870','Lion grip','I have wrestled with giants.','Even kings must fall.'],
['Marduk','Divine','Storm sovereign','storm','#b0a4ff','Tempest seal','The storm obeys no mortal.','The heavens are mine.'],
['Ishtar','Divine','Aerial duelist','air','#f598c5','Evening star','Let the heavens witness this.','The star shines still.'],
['Ramesses II','Historical','Chariot lancer','rush','#f1c56d','Royal chariot','Behold the strength of my house.','My name endures.'],
['Setne Khamwas','Legendary','Arcane scholar','trap','#92c5e4','Scroll ward','Power is nothing without knowledge.','The riddle is answered.'],
['Ra','Divine','Solar zoner','beam','#ffd267','Solar judgment','The light finds every shadow.','Dawn returns.'],
['Sekhmet','Divine','Aggressive striker','fury','#ff6745','Lioness maul','Stand before the lioness.','The fire subsides.'],
['Leonidas','Historical','Shield counter','counter','#ea744c','Bronze wall','Hold your ground.','The line holds.'],
['Heracles','Legendary','Heavy grappler','grab','#d5a259','Lion’s embrace','One more labour.','Another trial overcome.'],
['Apollo','Divine','Long-range archer','arrow','#f9d27f','Sun arrow','Let the arrow find its mark.','A clear shot.'],
['Athena','Divine','Tactical defender','counter','#a0d7e4','Aegis reversal','Wisdom before fury.','Thought defeats haste.'],
['Erik the Red','Historical','Axe pressure','fury','#e27948','Red axe','Through ice and fire!','The voyage continues.'],
['Sigurd','Legendary','Sword duelist','lance','#cadfff','Dragon cleaver','The blade is drawn.','The steel has spoken.'],
['Odin','Divine','Deceptive caster','warp','#b4bcf1','Raven passage','What price will you pay for wisdom?','Another lesson learned.'],
['Freyja','Divine','Mobile mage','orb','#eaa4ce','Falcon charm','You underestimate the heart.','The falcon rises.'],
['Cyrus the Great','Historical','Formation defender','shield','#e5b76c','Royal standard','Let courage lead the way.','The standard flies.'],
['Rostam','Legendary','Crushing bruiser','grab','#f7a252','Champion’s hammer','Let strength be tested.','My strength has not failed.'],
['Mithra','Divine','Covenant guardian','beam','#ffe49e','Radiant oath','Let the promise stand.','The oath endures.'],
['Ahriman','Supernatural','Shadow trickster','warp','#a694db','Shadow passage','Doubt is a doorway.','The shadow remains.'],
['Chandragupta Maurya','Historical','Battle commander','shield','#e7ad59','Elephant guard','Discipline first. Victory follows.','Order prevails.'],
['Arjuna','Legendary','Precision archer','arrow','#e3c171','Gandiva volley','My aim will not waver.','My arrow flies true.'],
['Durga','Divine','Weapon master','lance','#f3bc67','Lion’s resolve','I stand against chaos.','Courage prevails.'],
['Indra','Divine','Thunder caster','storm','#98c5ff','Thunderbolt','Let the sky answer.','The thunder clears.'],
['Qin Shi Huang','Historical','Formation tactician','trap','#c9a67b','Terracotta line','Order shall not crumble.','The formation stands.'],
['Sun Wukong','Legendary','Acrobatic staff','air','#f4c55c','Cloud staff','Come on. Show me something clever!','Too slow!'],
['Xihe','Divine','Solar keeper','orb','#ffbc6a','Golden dawn','The day begins anew.','Light returns.'],
['Nezha','Divine','Fast spear striker','dash','#ff7873','Wind-fire wheels','Try to keep up!','Still standing.'],
['Cuauhtémoc','Historical','Resilient defender','counter','#83d5be','Eagle resolve','My resolve is unbroken.','I stand firm.'],
['Topiltzin Quetzalcoatl','Legendary','Ritual tactician','trap','#bde5a6','Feathered ward','Knowledge must survive.','The lesson remains.'],
['Quetzalcoatl','Divine','Wind controller','air','#7bdacf','Feathered gale','The wind crosses every border.','The winds are calm.'],
['Tezcatlipoca','Divine','Mirror deceiver','warp','#b0a7f0','Obsidian mirror','Can you trust your own reflection?','The mirror sees.']
];
const PROFILES={
 rush:{hp:103,spd:5.4,reach:102,power:1.03,special:'rush'},lance:{hp:99,spd:4.8,reach:132,power:1.02,special:'lance'},trap:{hp:95,spd:4.3,reach:96,power:.96,special:'trap'},dash:{hp:91,spd:6.3,reach:94,power:.96,special:'rush'},shield:{hp:113,spd:4.0,reach:105,power:.94,special:'shield'},grab:{hp:119,spd:3.7,reach:94,power:1.19,special:'grab'},storm:{hp:98,spd:4.5,reach:108,power:1.04,special:'storm'},air:{hp:94,spd:5.7,reach:108,power:.98,special:'air'},beam:{hp:93,spd:4.3,reach:97,power:1.02,special:'beam'},fury:{hp:106,spd:5.1,reach:96,power:1.08,special:'fury'},counter:{hp:109,spd:4.4,reach:102,power:.95,special:'counter'},arrow:{hp:91,spd:5.1,reach:90,power:.94,special:'arrow'},warp:{hp:94,spd:5.1,reach:103,power:1.0,special:'warp'},orb:{hp:94,spd:4.9,reach:103,power:1.0,special:'orb'}
};
const FIGHTERS=raw.map((r,i)=>({id:i, culture:CULTURES[Math.floor(i/4)],name:r[0],kind:r[1],role:r[2],style:r[3],color:r[4],special:r[5],intro:r[6],win:r[7],...PROFILES[r[3]],move:r[5]})); 
// Unique variants: adjust each champion within archetype, retain clear weaknesses.
FIGHTERS.forEach((f,i)=>{f.hp+=((i*7)%5-2);f.spd+=((i*3)%5-2)*.09;f.reach+=((i*11)%7-3)*2;f.power+=((i*13)%5-2)*.015});
const RESERVED=[['Dragging Canoe','Consultation pending'],['Nanyehi','Consultation pending'],['Community-informed hero','Reserved'],['Community-informed figure','Reserved']];
const ARENAS=[['Stone Circle','Celtic','#95c2a2'],['Gate of Babylon','Mesopotamian','#da9a65'],['Solar Court','Egyptian','#edb861'],['Marble Acropolis','Greek','#b3d6e7'],['Aurora Fjord','Norse','#9ee7dd'],['Royal Terrace','Persian','#e2a37b'],['Sandstone Court','Indian','#efae69'],['Celestial Peaks','Chinese','#c1d5e4'],['Lake of Pyramids','Mexica','#71ceae']];
const MODES=['Arcade','Versus CPU','Local versus','Training','Survival'];
const FAMILY=['Covenant','Benediction','Malediction'];
if(typeof module!=='undefined')module.exports={FIGHTERS,ARENAS,RESERVED,PROFILES};
