'use strict';
// Phase titles and game-authored interpretations; historical rulers are fictional legends here.
// [costume name, phase 2 name, phase 2 pattern, phase 3 name, phase 3 pattern, motif]
const ASCENSIO_PROFILES=[
['Iceni War Queen','The Tribes Rally','volley','Chariot of Vengeance','charge','chariot'],
['Hound of Ulster','Ríastrad','rush','Gáe Bolga Unbound','lances','spear'],
['Golden Antlers','The Sacred Grove','roots','Lord of the Wild Hunt','beasts','stag'],
['Mare of the Otherworld','Sacred Mare','charge','Herd of the Goddess','beasts','horse'],
['King of the Four Quarters','Shield Wall','ward','The Akkadian Host','volley','spear'],
['Cedar King','Cedar Forest Breaker','quakes','Bull of Heaven','beasts','bull'],
['Crowned of Esagila','Four Winds','winds','Mušḫuššu Ascendant','dragon','dragon'],
['Queen of Heaven','Star of Venus','stars','Lion of the Morning','beasts','lion'],
['Golden Pharaoh','Bow of Kadesh','volley','Royal Chariot of Victory','charge','chariot'],
['Keeper of Hidden Scrolls','Book of Thoth','roots','Gates of the Duat','eclipse','scroll'],
['Ra of the Solar Barque','Eye of the Sun','solar','Midday Ascendant','pillars','sun'],
['Lioness of the Red Land','Lioness Unleashed','rush','Wrath of the Solar Eye','eclipse','lion'],
['Spartan Bronze','Shield of Sparta','ward','The Last Stand','lances','shield'],
['Nemean Mantle','Strength of the Lion','quakes','The Twelve Labours','beasts','lion'],
['Radiant Laurels','Silver Bow','volley','Delphic Radiance','stars','arrow'],
['Aegis of Athena','Aegis Reversal','ward','Wisdom of the Spear','lances','shield'],
['Sea King Regalia','Longship Raid','charge','North Sea Tempest','winds','ship'],
['Dragon Slayer','Gram Awakened','lances','Fáfnir’s Shadow','dragon','dragon'],
['Allfather of Asgard','Huginn and Muninn','beasts','Ride of Sleipnir','charge','horse8'],
['Lady of Fólkvangr','Falcon Cloak','winds','Brísingamen Ascendant','stars','falcon'],
['Great King’s Regalia','Immortal Guard','ward','Royal Road Conquest','volley','shield'],
['Lion of Zabul','Rakhsh’s Charge','charge','Seven Labours','quakes','horse'],
['Crown of Radiance','Oath of Light','solar','Judgement of the Dawn','pillars','sun'],
['Lord of the Shadow','Darkness Rising','eclipse','The Host of Daevas','roots','shadow'],
['Mauryan Imperial','Elephant Host','charge','Imperial Encirclement','lances','chariot'],
['Gāṇḍīva Regalia','Gāṇḍīva Drawn','volley','Celestial Arrows','stars','arrow'],
['Lion-Riding Goddess','Lion of the Goddess','beasts','Mahisha’s Defeat','lances','lion'],
['Lord of Storms','Vajra Unleashed','pillars','Storm of the Heavens','winds','thunder'],
['Jade Imperial Robes','Terracotta Rank','volley','Mandate of Heaven','pillars','spear'],
['Great Sage Equal to Heaven','Seventy-Two Transformations','clones','Havoc in Heaven','cloud','cloud'],
['Mother of the Suns','Solar Passage','solar','Ten Suns Ascendant','stars','sun'],
['Lotus Prince','Wind-Fire Wheels','rush','Fire-Tipped Spear','lances','fire'],
['Eagle Warrior Regalia','Eagle Banner','ward','Defender of Tenochtitlan','volley','eagle'],
['Temple Sovereign','Temple Serpent','roots','Feathered Sky','winds','feather'],
['Feathered Serpent Regalia','Winds of Ehecatl','winds','Serpent of the Sky','dragon','feather'],
['Obsidian Lord','Smoking Mirror','eclipse','Jaguar of the Night','beasts','jaguar']
];
const ASCENSIO_GUIDE={
 volley:'Watch the arrow lanes · jump or guard',charge:'Ground charge · jump or guard',rush:'Marked rush · evade or guard',lances:'Spear lanes · leap over or guard',roots:'Marked ground · move or leap',beasts:'Spirit charge · leap or guard',ward:'Guard stance · throw or wait',quakes:'Ground shock · jump or move',winds:'Wind lanes · guard or dodge',dragon:'Serpent sweep · jump or guard',stars:'Marked stars · move clear',solar:'Solar beam · crouch or guard',pillars:'Pillars of light · move clear',eclipse:'Shadow field · leave the circle',clones:'Clone pincer · jump or guard',cloud:'Cloud descent · leave the circle'
};
