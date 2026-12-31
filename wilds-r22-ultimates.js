'use strict';
// Fictional arcade moves, not historical or religious claims. Data-driven, bounded effects.
const ULT_ROWS=[
 ['Iceni Thunder','chariot','Three chariot waves sweep the ground.'],
 ['Warp-Spasm','blade','Spear arcs strike forward in three beats.'],
 ['Forest of Antlers','roots','Roots erupt beneath the marked ground.'],
 ['Mares of the Otherworld','epona','Three spectral war mares thunder across the ground.'],
 ['Empire of Four Quarters','army','A phalanx advances in staggered ranks.'],
 ['Walls of Uruk','crush','Stone fists crash into the marked ground.'],
 ['Dragon of Babylon','dragon','A colossal storm dragon advances, then releases a thunderclap.'],
 ['Queen of Heaven','star','A descending star cascade strikes the marked area.'],
 ['Chariots of the Sun','chariot','Three royal chariots sweep the ground.'],
 ['Seal of Thoth','rune','Three expanding wards detonate at the marked point.'],
 ['Ankh of Eternity','ankh','A gigantic solar ankh descends in radiant pulses.'],
 ['Wrath of the Lioness','claw','Flaming claw strikes rake the ground ahead.'],
 ['Last Stand','army','Three bronze shield ranks surge forward.'],
 ['Twelve Labours','crush','A sequence of monumental impacts shakes the ground.'],
 ['Arrows of Helios','arrow','Three sunlit volleys strike the marked position.'],
 ['Wisdom of the Aegis','rune','Aegis wards erupt in concentric waves.'],
 ['Red Tide','blade','Burning axe arcs strike the forward lane.'],
 ['Fafnir’s Bane','blade','Glowing blade arcs carve across the forward lane.'],
 ['Ride of the Allfather','odin','Two ravens descend, followed by Sleipnir’s charge.'],
 ['Falcon of Fólkvangr','star','A shower of falcon-light descends.'],
 ['Royal Host','army','Three imperial ranks advance.'],
 ['Seven Trials','crush','Earth-shattering hammer blows.'],
 ['Oath of Radiance','beam','Three radiant horizontal pulses.'],
 ['Endless Night','shadow','Shadow portals burst around the marked point.'],
 ['Mauryan Vanguard','army','War-elephant silhouettes advance in waves.'],
 ['Gandiva’s Oath','arrow','Three volleys of luminous arrows.'],
 ['Lion of the Goddess','claw','A golden lion aura sweeps the forward lane.'],
 ['Vajra of the Heavens','storm','Thunderbolts fall at the marked position.'],
 ['Terracotta Legion','army','Three terracotta formations march forward.'],
 ['Havoc in Heaven','blade','Towering staff arcs strike in quick succession.'],
 ['Ten Suns','star','Radiant solar spheres rain down.'],
 ['Celestial Wheels','beam','Three fiery wind-wheel pulses.'],
 ['Eagle of the Lake','arrow','Eagle-shaped light dives in three waves.'],
 ['Feathered Sanctuary','rune','Feathered wards erupt in expanding circles.'],
 ['Hurricane Serpent','dragon','A towering wind-serpent surge and thunderclap.'],
 ['Obsidian Eclipse','shadow','Mirror portals fracture in three detonations.']
];
const ULTIMATES=ULT_ROWS.map((r,i)=>({id:i,name:r[0],pattern:r[1],description:r[2],color:FIGHTERS[i].color, hits:[{at:34,damage:11},{at:55,damage:12},{at:77,damage:19}],total:108}));
const groundPatterns=new Set(['chariot','epona','army','roots','crush','claw','blade']);
const lanePatterns=new Set(['chariot','epona','army','claw','blade','beam']);
function ultimateSetup(p,q,a){
 const u=ULTIMATES[p.f.id];a.ult=u;a.total=u.total;a.wind=u.hits[0].at;a.active=u.hits[2].at-u.hits[0].at+1;a.hit=true;a.origin=p.x;a.target=clamp(q.x,80,W-80);a.direction=p.face;a.strikes=0;a.successes=0;
 // Target is committed on activation; the defender can move, jump, guard or dodge.
 superFlash=16;setCall(u.name.toUpperCase(),38);ring(p.x,G-9,u.color,140);
 const lines={3:'Ride, children of the wind!',6:'Rise, dragon of Babylon!',10:'Behold the eternal sun!',18:'Huginn! Muninn! Ride, Sleipnir!'};
 speak(p.f,lines[p.f.id]||u.name,'ultimate');if([3,6,10,18].includes(p.f.id))Sonoris.effect(u.pattern);
}
function ultimateHitZone(a,index){
 let kind=a.ult.pattern, x=a.target,r=112,ground=false;
 if(lanePatterns.has(kind)){x=clamp(a.origin+a.direction*[160,345,530][index],60,W-60);r=190;ground=kind!=='beam'}
 if(groundPatterns.has(kind))ground=true;
 if(kind==='dragon'){x=index===0?clamp(a.origin+a.direction*240,75,W-75):a.target;r=index===2?230:180}
 if(kind==='odin'){x=index===2?clamp(a.origin+a.direction*475,75,W-75):a.target+(index===0?-45:45);r=index===2?290:100;ground=index===2}
 if(kind==='ankh'){r=[95,130,190][index];}
 if(kind==='star'||kind==='storm'||kind==='arrow'){x=clamp(a.target+[-45,35,0][index],60,W-60);r=index===2?150:100}
 if(kind==='shadow'){x=clamp(a.target+[-110,100,0][index],55,W-55);r=118}
 if(![3,6,10,18].includes(a.ult.id)){const m=a.ult.motion;const variation=(a.ult.id%5-2)*12;if(m==='portal')x=clamp(a.target+[-85,85,0][index]+variation,55,W-55);else if(['rain','volley','dive','thunder'].includes(m))x=clamp(a.target+[-45,45,0][index]+variation,55,W-55);else if(m==='rise'||m==='orbit')r=[95,130,175][index];else if(m==='crash')r=[110,140,190][index];else if(m==='spear'||m==='cleave'||m==='claw')r=[140,150,205][index];}
 return {x,r,ground};
}
function tickUltimate(p,q,a){
 if(!a.ult)ultimateSetup(p,q,a);
 const h=a.ult.hits;
 for(let i=0;i<h.length;i++){if(a.age!==h[i].at)continue;
  const z=ultimateHitZone(a,i);a.strikes++;const final=i===h.length-1;
  ring(z.x,G-20,a.ult.color,z.r);spawn(z.x,G-85,a.ult.color,final?38:18);
  Sonoris.effect(final?'blast':'heavy',final?.85:1.04);shake=reduced?0:final?18:8;
  if(Math.abs(q.x-z.x)<=z.r+22&&(!z.ground||q.y>G-112)){
   const result=deal(p,q,h[i].damage,final?36:19,final?72:9,final?'super':'ultimate',q.x,q.y-100,a.direction);
   if(result==='hit'){a.successes++;a.landed=true}
  }
 }
 if(a.age>=a.total)p.attack=null;
}
const ULT_ATLAS='wilds-r21-assets/summons.png';
function summonSprite(index,x,y,w,h,dir,alpha=1){
 const im=image(ULT_ATLAS);if(!ready(im))return false;
 const sw=Math.floor(im.naturalWidth/2),sh=Math.floor(im.naturalHeight/2);
 const col=index%2,row=Math.floor(index/2);
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(dir,1);ctx.drawImage(im,col*sw,row*sh,sw,sh,-w/2,-h,w,h);ctx.restore();return true
}
function ravenSprite(index,x,y,dir,alpha){
 const im=image(ULT_ATLAS);if(!ready(im))return;
 const crops=[[100,518,258,156],[390,520,205,130]],r=crops[index];
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.globalAlpha=alpha;ctx.drawImage(im,...r,-90,-60,180,110);ctx.restore()
}
function ultimateGlyph(x,y,r,c,kind,t){
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=5;ctx.globalAlpha=.83;ctx.beginPath();
 if(kind==='rune'||kind==='shadow'){ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.rotate(t*.018);for(let j=0;j<6;j++){ctx.rotate(Math.PI/3);ctx.strokeRect(-r*.12,-r*.86,r*.24,r*.28)}}
 else if(kind==='storm'){ctx.moveTo(-30,-r);ctx.lineTo(15,-r*.3);ctx.lineTo(-12,-r*.1);ctx.lineTo(30,r*.75);ctx.lineWidth=14;ctx.stroke()}
 else if(kind==='ankh'){ctx.ellipse(0,-r*.5,r*.25,r*.42,0,0,Math.PI*2);ctx.stroke();ctx.fillRect(-r*.08,-r*.12,r*.16,r*.95);ctx.fillRect(-r*.53,r*.01,r*1.06,r*.15)}
 else if(kind==='roots'){for(let j=0;j<7;j++){ctx.beginPath();ctx.moveTo((j-3)*r*.22,r*.4);ctx.lineTo((j-3)*r*.29,-r*.8+Math.sin(j)*45);ctx.lineTo((j-3)*r*.25-28,-r*.22);ctx.stroke()}}
 else if(kind==='blade'||kind==='claw'){for(let j=0;j<3;j++){ctx.beginPath();ctx.ellipse(0,j*18,r,r*.65,-.4,-1.4,1.25);ctx.lineWidth=11-j*2;ctx.stroke()}}
 else if(kind==='arrow'||kind==='beam'){for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(-r*1.7,j*13-r*.3);ctx.lineTo(r*.7,j*13-r*.3);ctx.lineTo(r*.4,j*13-r*.3-12);ctx.stroke()}}
 else if(kind==='army'||kind==='chariot'||kind==='crush'){for(let j=0;j<3;j++){ctx.fillRect((j-1)*r*.52,-r*.55,r*.38,r*.85);ctx.strokeRect((j-1)*r*.52,-r*.55,r*.38,r*.85)}}
 else{ctx.arc(0,0,r*.7,0,Math.PI*2);ctx.stroke();for(let j=0;j<8;j++){ctx.rotate(Math.PI/4);ctx.fillRect(0,-r,6,r*.35)}}
 ctx.restore()
}
function drawUltimates(){
 for(const p of fighters){const a=p.attack;if(!a||a.type!=='super'||!a.ult)continue;
 const u=a.ult,t=a.age,kind=u.pattern;const i=t<=u.hits[0].at?0:t<=u.hits[1].at?1:2,z=ultimateHitZone(a,i);
 ctx.save();ctx.globalAlpha=.19+Math.sin(t*.22)*.06;ctx.fillStyle=u.color;ctx.beginPath();ctx.ellipse(z.x,G-5,z.r,25,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.9;ctx.strokeStyle=u.color;ctx.lineWidth=3;ctx.stroke();ctx.restore();
 const progress=clamp((t-10)/70,0,1),alpha=clamp(Math.min(t/10,(a.total-t)/15),0,1);
 if(kind==='dragon'&&p.f.id===6){const x=a.origin+(a.target-a.origin)*progress;if(!reduced&&t>24)summonSprite(0,x-a.direction*120,G-30,540,390,a.direction,alpha*.28);if(!summonSprite(0,x,G+55,720,510,a.direction,alpha))ultimateGlyph(x,G-180,175,u.color,'storm',t);if(t>66)ultimateGlyph(z.x,G-255,205,u.color,'storm',t);}
 else if(kind==='ankh'){const y=G-20-Math.max(0,35-t)*6;if(!summonSprite(1,z.x,y,440,510,1,alpha))ultimateGlyph(z.x,G-230,190,u.color,'ankh',t);}
 else if(kind==='odin'){const x=a.origin+(z.x-a.origin)*progress;if(t>40&&!summonSprite(2,x,G+20,640,440,a.direction,alpha))ultimateGlyph(x,G-180,170,u.color,'shadow',t);if(t<65){for(let j=0;j<2;j++){const r=clamp((t-j*13)/50,0,1);ravenSprite(j,a.origin+(z.x-a.origin)*r+(j?90:-90),145+r*210+Math.sin(t*.15+j)*32,a.direction,alpha)}}}
 else if(kind==='epona'){for(let j=0;j<3;j++){const x=a.origin+a.direction*(progress*650-j*155);if(!summonSprite(3,x,G+30,410,310,a.direction,alpha*(1-j*.15)))ultimateGlyph(x,G-125,105,u.color,'chariot',t)}}
 else drawPantheonUltimate(p,a,z,i);
 }
}
// R20: 32 additional bespoke summon icons; four R19 hero summons retained.
// Individual choreography, timing and committed attack-zone profiles.
const ULT_ICON_PATHS=['wilds-r21-assets/ultimate-a.webp','wilds-r21-assets/ultimate-b.webp'];
const ULT_ICON_GROUPS=[[0,1,2,4,5,7,8,9,11,12,13,14,15,16,17,19],[20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35]];
const ULT_ICON_META=Object.fromEntries(ULT_ICON_GROUPS.flatMap((g,i)=>g.map((id,index)=>[id,{i,index}])));
function ultimateIconPath(id){const m=ULT_ICON_META[id];return m?ULT_ICON_PATHS[m.i]:null}
function drawUltimateIcon(id,x,y,size,alpha,dir=1,rotation=0){const m=ULT_ICON_META[id];if(!m)return false;const im=image(ULT_ICON_PATHS[m.i]);if(!ready(im))return false;
 const sw=Math.floor(im.naturalWidth/4),sh=Math.floor(im.naturalHeight/4),c=m.index%4,r=Math.floor(m.index/4);
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(rotation);ctx.drawImage(im,c*sw,r*sh,sw,sh,-size/2,-size/2,size,size);ctx.restore();return true}
const ULT_CHOREO=[
 ['rush',30,52,76],['spear',28,49,74],['rise',37,56,79],['rush',34,55,77],
 ['march',33,54,81],['crash',35,60,82],['dragon',34,55,77],['rain',31,51,76],
 ['rush',29,53,82],['orbit',30,57,78],['ankh',34,55,77],['claw',27,49,72],
 ['march',34,57,83],['crash',31,55,82],['volley',28,52,76],['orbit',34,59,82],
 ['cleave',29,48,74],['coil',33,56,81],['odin',34,55,77],['dive',30,50,75],
 ['march',32,58,83],['rush',32,54,80],['beam',30,54,78],['portal',33,55,81],
 ['march',37,59,84],['volley',27,50,77],['claw',29,53,79],['thunder',32,55,81],
 ['march',34,61,84],['spear',27,47,72],['rain',33,57,82],['orbit',28,49,76],
 ['dive',31,53,79],['rise',34,58,80],['coil',31,55,81],['portal',30,53,78]
];
for(const u of ULTIMATES){const [motion,...times]=ULT_CHOREO[u.id];u.motion=motion;u.hits=times.map((at,j)=>({at,damage:[10+(u.id%3),12,20-(u.id%3)][j]}));}
function drawPantheonUltimate(p,a,z,idx){
 const u=a.ult,t=a.age,m=u.motion,c=u.color,dir=a.direction;
 const impact=u.hits[idx].at,lead=clamp((t-(impact-25))/25,0,1),alpha=clamp(Math.min(t/12,(a.total-t)/12),0,1);
 const size=(idx===2?560:390)*(0.7+0.3*lead);
 let x=z.x,y=G-180,rot=0;
 if(['rush','march','beam','spear','claw','cleave'].includes(m)){x=z.x-dir*(1-lead)*260;y=G-164;rot=m==='cleave'?(1-lead)*-.7:0;}
 if(['crash','rain','dive','thunder','volley'].includes(m)){y=G-185-(1-lead)*330;x=z.x+(m==='dive'?-dir*(1-lead)*180:0);rot=m==='dive'?-.45*(1-lead):0}
 if(m==='rise'){y=G-65-lead*165;}
 if(m==='orbit'||m==='portal'){x=z.x+Math.cos(t*.10)*35;y=G-180+Math.sin(t*.10)*35;rot=m==='orbit'?t*.025:0}
 if(m==='coil'){x=z.x-dir*(1-lead)*200;y=G-210+Math.sin(t*.11)*32;}
 if(!reduced&&t>=10){ctx.save();ctx.globalAlpha=.11;ctx.fillStyle=c;ctx.fillRect(0,0,W,22);ctx.fillRect(0,H-22,W,22);ctx.restore();
  if(['rush','march','volley','rain','dive','coil'].includes(m))drawUltimateIcon(p.f.id,x-dir*95,y-25,size*.69,alpha*.30,dir,rot);
 }
 if(t<12){ultimateGlyph(a.origin,G-115,65+t*4,c,u.pattern,t);return}
 if(!drawUltimateIcon(p.f.id,x,y,size,alpha,dir,rot))ultimateGlyph(z.x,G-135,135,c,u.pattern,t);
 if(!reduced&&Math.abs(t-impact)<8){ctx.save();ctx.globalAlpha=.65*(1-Math.abs(t-impact)/8);ctx.strokeStyle=c;ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(z.x,G-100,120+lead*80,85,0,0,7);ctx.stroke();ctx.restore()}
}
