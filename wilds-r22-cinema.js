'use strict';
// Fictional dramatic choreography. Not historical quotations or ritual claims.
const PRESENTATION_ROWS=[
 ['The Iceni Banner','march','I will not bow.','The banner flies free.','Rebel Queen’s Thunder'],
 ['Hound of Ulster','leap','Face the point of my spear.','Ulster has its champion.','Hound’s Final Fang'],
 ['Guardian of the Grove','root','Even stone remembers the forest.','The green world endures.','Crown of Antlers'],
 ['Mistborne Rider','gallop','Follow the hoofbeats.','The winds ride with me.','Thunder of the Mares'],
 ['King of Four Quarters','march','Stand beneath my standard.','The empire stands.','Royal Phalanx'],
 ['The King of Uruk','stomp','Let the walls bear witness.','Another giant falls.','Uruk’s Last Word'],
 ['Lord of the Tempest','storm','Let the heavens tremble.','The storm is crowned.','Dragon of the Firmament'],
 ['Star of the Evening','glide','Watch the heavens descend.','The evening star burns.','Celestial Descent'],
 ['The Golden Chariot','gallop','My house shall be remembered.','The sun shines on my standard.','Chariot of Eternity'],
 ['Keeper of Hidden Words','portal','A riddle for the battlefield.','The final glyph is written.','Sealed by the Scribe'],
 ['The Solar Disc','sun','Behold the light of dawn.','Night has fled.','Ankh of the Last Dawn'],
 ['The Burning Lioness','stomp','Stand before the flame.','The desert falls silent.','Lioness of the Red Horizon'],
 ['Bronze and Resolve','march','You shall not pass my shield.','The line is unbroken.','Last Shield of Sparta'],
 ['The Lion of Twelve Trials','stomp','Is this my next trial?','Another labour completed.','Pillars of Might'],
 ['The Radiant Archer','sun','My arrow needs no second chance.','A perfect trajectory.','Spear of Sunlight'],
 ['The Aegis Awakes','march','Think before you strike.','The battle was decided by wisdom.','Judgment of the Aegis'],
 ['The Red Sails','march','The sea has hardened my blade.','Raise the sails again.','Red Axe of the North'],
 ['Breaker of the Serpent','leap','My blade knows no fear.','The serpent’s shadow is gone.','Fafnir’s Last Breath'],
 ['The One-Eyed Wanderer','portal','Every victory has its price.','The ravens carry the tale.','Twilight of the Allfather'],
 ['Lady of the Falcon','glide','Do not mistake grace for weakness.','The falcon returns.','Falcon’s Golden Descent'],
 ['The Royal Standard','march','Let courage stand before me.','The standard remains upright.','Crown of the Four Winds'],
 ['The Champion of Iran','stomp','Show me your strength.','My arm does not tire.','Hammer of the Hero'],
 ['Guardian of the Oath','sun','Let no promise be broken.','The covenant endures.','Radiance of the Oath'],
 ['The Dark Reflection','portal','Behold what fear becomes.','The shadow wins this hour.','Eclipse of the Mirror'],
 ['The Mauryan Banner','march','Stand as one.','The ranks hold.','March of the Elephants'],
 ['Master of Gandiva','leap','The target is already chosen.','The arrow has spoken.','Heavenly Volley'],
 ['The Invincible Rider','gallop','Let courage rise.','The lion stands victorious.','Lion Crown’s Verdict'],
 ['Bearer of the Thunderbolt','storm','The sky answers me.','The clouds have parted.','Bolt of the Sky'],
 ['The First Emperor','march','Observe my unbroken ranks.','The formation endures.','Terracotta Dominion'],
 ['Great Sage of the Clouds','leap','Try and catch me!','That was almost entertaining!','Sky-Splitting Staff'],
 ['Keeper of the Golden Dawn','sun','The darkness is temporary.','The golden light returns.','Tenfold Sunrise'],
 ['Rider of Wind and Fire','gallop','You will have to be faster!','Not even close!','Wind-Fire Cataclysm'],
 ['The Falling Eagle','march','My resolve cannot be conquered.','The eagle still rises.','Eagle’s Final Stand'],
 ['The Feathered Teacher','root','Learn before you challenge.','Let knowledge outlast us.','Feathered Seal'],
 ['Lord of the Winds','glide','The sky knows no boundaries.','The winds are at peace.','Plumed Serpent’s Ascension'],
 ['The Smoking Mirror','portal','Can you face your reflection?','The mirror remembers.','Obsidian Night']
];
const PRESENTATION=PRESENTATION_ROWS.map(([title,motion,opening,victory,finisher],id)=>({id,title,motion,opening,victory,finisher}));
let cinema=null,introDuration=192,introAct=-1,lastLethal=null;
function startIntro(){cinema=null;lastLethal=null;introDuration=reduced?90:192;introAct=-1;setCall('ROUND '+round,introDuration);$('skipCinema').hidden=false;updateIntro()}
function updateIntro(){const elapsed=introDuration-intro,act=elapsed<introDuration*.43?0:elapsed<introDuration*.86?1:2;if(act===introAct)return;introAct=act;if(act===2){$('callout').textContent='ROUND '+round;$('subtitle').textContent='';return}
 const p=fighters[act],c=PRESENTATION[p.f.id];$('callout').textContent=p.f.name+' · '+c.title;speak(p.f,c.opening,'intro')}
function introRender(p){if(phase!=='intro')return {x:p.x,y:p.y,row:undefined,alpha:1};const e=introDuration-intro,start=p.i*introDuration*.43,t=clamp((e-start)/(introDuration*.35),0,1),ease=1-Math.pow(1-t,3),m=PRESENTATION[p.f.id].motion;
 if(reduced)return {x:p.x,y:p.y,row:undefined,alpha:1};
 let x=p.x-p.face*(1-ease)*135,y=p.y,row=t<1?Math.floor(e/7)%2===0?0:undefined:undefined,alpha=1;
 if(m==='leap'||m==='glide'){y-=Math.sin(t*Math.PI)*(m==='leap'?120:70);row=t>0&&t<1?2:undefined}
 if(m==='portal'||m==='sun'||m==='storm'||m==='root'){x=p.x;alpha=.18+.82*ease;row=t<.5?1:undefined;y-=m==='sun'?(1-ease)*105:0}
 if(m==='gallop')x=p.x-p.face*(1-ease)*220;
 if(m==='stomp')y-=Math.sin(t*Math.PI)*35;
 return {x,y,row,alpha}
}
function finishIntro(){$('skipCinema').hidden=true;phase='fight';resetKeys();setCall('FIGHT!',38);$('subtitle').textContent='';Sonoris.effect('gong',1.3)}
function beginFinisher(){if(phase!=='fight')return;const [p,q]=fighters;if(p.dead===q.dead){endRound();return}
 const winner=p.dead?q:p,loser=p.dead?p:q,record=PRESENTATION[winner.f.id];
 cinema={age:0,duration:reduced?25:72,winner,loser,name:record.finisher,kind:lastLethal?.kind||'strike',x:loser.x,y:loser.y-100};
 phase='finisher';$('skipCinema').hidden=false;resetKeys();projectiles=[];for(const f of fighters){f.attack=null;f.comboFX=null;f.vx=f.vy=0;f.guard=false}
 hitstop=0;shake=0;superFlash=0;callCinema();Sonoris.effect('gong',.9);
}
function callCinema(){$('callout').textContent=cinema.name;$('subtitle').textContent=cinema.winner.f.name+' · FINISHER';subtitleTTL=180}
function finishCinema(){if(phase!=='finisher')return;cinema.winner.won=true;cinema.winner.y=G;cinema=null;$('skipCinema').hidden=true;phase='fight';$('callout').textContent='';endRound()}
function tickCinema(){if(!cinema)return;const c=cinema;c.age++;if(c.age===8&&!reduced){spawn(c.x,c.y,c.winner.f.color,32);ring(c.x,c.y,c.winner.f.color,140)}if(c.age>=c.duration*.52)c.winner.won=true;
 for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.3;p.life--}particles=particles.filter(p=>p.life>0);rings.forEach(r=>r.life--);rings=rings.filter(r=>r.life>0);
 if(c.age>=c.duration)finishCinema()}
function cinemaCamera(){if(!cinema||reduced)return;const c=cinema,t=c.age/c.duration,z=1+.09*Math.sin(t*Math.PI);ctx.translate(W/2,H/2);ctx.scale(z,z);ctx.translate(-W/2,-H/2)}
function drawSceneEmblem(id,x,y,size,alpha,dir,rotation=0){
 if(id===6)return summonSprite(0,x,y+size*.48,size*1.35,size,dir,alpha);
 if(id===10)return summonSprite(1,x,y+size*.55,size*.88,size*1.18,1,alpha);
 if(id===18){summonSprite(2,x,y+size*.45,size*1.25,size*.88,dir,alpha);if(!reduced)ravenSprite(0,x-dir*size*.35,y-size*.4,dir,alpha*.7);return true}
 if(id===3){summonSprite(3,x-dir*size*.25,y+size*.45,size,size*.85,dir,alpha*.55);return summonSprite(3,x+dir*size*.25,y+size*.45,size,size*.85,dir,alpha)}
 return drawUltimateIcon(id,x,y,size,alpha,dir,rotation);
}
function drawEntranceArt(){if(phase!=='intro'||reduced||introAct===2)return;const p=fighters[introAct];if(!p)return;const r=introRender(p),local=(introDuration-intro-p.i*introDuration*.43)/(introDuration*.43),f=Math.sin(clamp(local,0,1)*Math.PI);ctx.save();ctx.globalAlpha=.4*f;ctx.strokeStyle=p.f.color;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(r.x,G,65+55*f,12+10*f,0,0,7);ctx.stroke();ctx.restore();drawSceneEmblem(p.f.id,r.x-p.face*72,r.y-190,100+75*f,.28*f,p.face,0)}
function drawCinema(){if(phase==='intro')return;
 if(!cinema)return;const c=cinema,t=c.age/c.duration;ctx.save();if(!reduced){ctx.fillStyle='#060910';ctx.globalAlpha=.38*Math.sin(t*Math.PI);ctx.fillRect(0,0,W,H);const a=.68*Math.sin(t*Math.PI),m=PRESENTATION[c.winner.f.id].motion,dir=c.winner.face;
 let xx=c.x,yy=c.y-65,sz=200+120*Math.sin(t*Math.PI),rot=0;
 if(m==='gallop'||m==='march'){xx=c.x-dir*(1-t)*250;yy=G-125;sz+=45}
 else if(m==='sun'||m==='storm'||m==='glide'){yy=c.y-80-(1-t)*210;sz+=30}
 else if(m==='leap'){xx=c.x-dir*(1-t)*120;yy-=Math.sin(t*Math.PI)*100;rot=dir*(t-.5)*.26}
 else if(m==='root'||m==='stomp'){yy=G-100;sz=135+210*t}
 else if(m==='portal'){sz=180+160*Math.sin(t*Math.PI);rot=(t-.5)*.12}
 drawSceneEmblem(c.winner.f.id,xx,yy,sz,a,dir,rot);ctx.globalAlpha=1;ctx.fillStyle='#080b12';const bar=35*Math.min(1,t*7,(1-t)*7);ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar)}ctx.restore()}
