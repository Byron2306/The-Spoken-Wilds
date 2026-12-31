'use strict';
// Arcade interpretations. Forty-meter powers use committed, dodgeable hit zones.
const POWER_NAMES=['Iceni Wheel','Hound’s Leap','Thorn Crown','Windborne Charge','Fourfold Banner','Lion Hammer','Storm Dragon','Venus Descent','Golden Chariot','Scribe’s Seal','Solar Ankh','Burning Fang','Spartan Advance','Nemean Crush','Golden Volley','Owl’s Aegis','Crimson Cleave','Dragonfire Edge','Raven Spear','Falcon Dive','Immortal March','Rakhsh Charge','Covenant Ray','Night Rift','Elephant Advance','Gandiva Rain','Tiger’s Fury','Vajra Strike','Clay Vanguard','Cloudbreaker','Dawn Disc','Fire Wheel','Eagle Dive','Feathered Seal','Serpent Breath','Mirror Rift'];
const POWER_COST=40, AWAKEN_COST=60;
function powerSetup(p,q,a){
 const u=ULTIMATES[p.f.id];a.pattern=u.pattern;a.origin=p.x;a.direction=p.face;a.target=q.x;a.color=p.f.color;
 a.wind=22;a.active=25;a.total=70;a.hits=[22,40];a.powerName=POWER_NAMES[p.f.id];
 setCall(a.powerName.toUpperCase(),32);speak(p.f,a.powerName,'power');Sonoris.effect('spell',1.1);
}
function powerZone(a,j){
 const lane=['epona','chariot','army','blade','claw','dragon','beam','odin'].includes(a.pattern);
 const x=lane?clamp(a.origin+a.direction*(150+j*225),75,W-75):clamp(a.target+(j?35:-20),75,W-75);
 return {x,r:lane?135:105,ground:['chariot','army','epona','roots','crush'].includes(a.pattern)};
}
function tickPower(p,q,a){
 if(!a.pattern)powerSetup(p,q,a);
 if(a.pattern==='epona'||a.pattern==='chariot'){if(a.age>=10&&a.age<27)p.x=clamp(p.x+a.direction*8,55,W-55)}
 for(let j=0;j<a.hits.length;j++)if(a.age===a.hits[j]){
  const z=powerZone(a,j);ring(z.x,G-35,a.color,z.r);spawn(z.x,G-95,a.color,18);Sonoris.effect(j?'blast':'heavy',1.1);
  if(Math.abs(q.x-z.x)<z.r+22&&(!z.ground||q.y>G-100)){const r=deal(p,q,j?14:9,j?26:17,j?42:7,'power',q.x,q.y-100,a.direction);a.landed||=r==='hit';}
 }
 if(a.age>=a.total)p.attack=null;
}
function drawPowers(){
 for(const p of fighters){const a=p.attack;
 if(p.awaken){ctx.save();ctx.globalAlpha=.3+Math.sin(frame*.15)*.15;ctx.strokeStyle=p.f.color;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(p.x,p.y-100,75,115,0,0,7);ctx.stroke();ctx.restore();}
 if(!a||a.type!=='power'||!a.pattern)continue;
 const j=a.age<32?0:1,z=powerZone(a,j),opacity=clamp(Math.min(a.age/10,(a.total-a.age)/15),0,1);
 ctx.save();ctx.strokeStyle=a.color;ctx.fillStyle=a.color;ctx.globalAlpha=.22;ctx.beginPath();ctx.ellipse(z.x,G-7,z.r,21,0,0,7);ctx.fill();ctx.globalAlpha=.85;ctx.lineWidth=3;ctx.stroke();ctx.restore();
 if(a.age<12)continue;
 if(p.f.id===6)summonSprite(0,z.x,G+15,460,330,a.direction,opacity);
 else if(p.f.id===10)summonSprite(1,z.x,G-15,270,355,1,opacity);
 else if(p.f.id===18){ravenSprite(0,z.x-30,G-190,a.direction,opacity);ravenSprite(1,z.x+55,G-260,a.direction,opacity);if(j)ultimateGlyph(z.x,G-105,100,a.color,'blade',a.age);}
 else if(p.f.id===3)summonSprite(3,z.x,G+20,330,245,a.direction,opacity);
 else ultimateGlyph(z.x,G-115,100,a.color,a.pattern,a.age);
 }
}
function activateAwakening(p){if(p.energy<AWAKEN_COST||p.awaken||p.stun||p.blockstun||p.guardBreak||p.down||p.y<G-12)return false;p.energy-=AWAKEN_COST;p.awaken=240;p.armour=Math.max(p.armour,60);p.guardMeter=clamp(p.guardMeter+25,0,100);p.attack={type:'awaken',age:0,wind:12,total:26};p.guard=false;p.crouch=false;setCall('DIVINE AWAKENING',40);ring(p.x,G-100,p.f.color,135);spawn(p.x,G-80,p.f.color,25);Sonoris.effect('heal',.8);return true}
