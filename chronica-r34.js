'use strict';
const Chronica=(()=>{
 const KEY='wilds-chronica-r32-v1';let data={version:1,champions:{},tournaments:{},resumes:{}},saveError=false,active=null,screenKind='arcade',lastRoundToken=-1,roundMetrics={hits:0,parries:0,ultimates:0,damage:0},chapterAction=null;
 const int=(n,max=1e8)=>Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
 try{const parsed=JSON.parse(localStorage.getItem(KEY)||'null');if(parsed?.version===1){for(let i=0;i<36;i++){const s=parsed.champions?.[i];if(s&&typeof s==='object')data.champions[i]=Object.fromEntries(['wins','losses','rounds','hits','parries','ultimates','damage','clears','bosses','bestRoute','mastery'].map(k=>[k,int(s[k])]));}
 for(let i=0;i<9;i++)data.tournaments[i]=int(parsed.tournaments?.[i]);
 for(let i=0;i<36;i++){const r=parsed.resumes?.[i]||(parsed.resume?.id===i?parsed.resume:null);if(r&&r.id===i&&Number.isInteger(r.index)&&r.index>=0&&r.index<8&&r.kind==='arcade')data.resumes[i]={id:i,index:r.index,kind:'arcade'}}}}catch(e){saveError=true}
 function stats(id){return data.champions[id]??=(Object.fromEntries(['wins','losses','rounds','hits','parries','ultimates','damage','clears','bosses','bestRoute','mastery'].map(k=>[k,0])))}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(data));saveError=false}catch(e){saveError=true}if($('chronicleStatus'))$('chronicleStatus').textContent=saveError?'Storage unavailable · progress is session only.':'Progress saved locally in this browser.'}
 function costume(id){return stats(id).wins>=3&&$('chronicleCostume').checked}
 function achievements(s){return [s.wins>=1?'First Victory':null,s.parries>=10?'Aegis Adept':null,s.ultimates>=10?'Divine Ascendant':null,s.bosses>=1?'Boss Breaker':null,s.clears>=1?'Chronicle Legend':null,s.wins>=10?'Arena Veteran':null].filter(Boolean)}
 function atlasStyle(id){const s=Math.floor(id/4);return 'url(vivens-assets/'+['west','middle','east'][Math.floor(s/3)]+'.webp)'}
 function artBox(id){$('costumePreview').hidden=true;$('chapterPortrait').hidden=false;const s=Math.floor(id/4);$('chapterArt').style.backgroundImage=atlasStyle(id);$('chapterArt').style.backgroundPosition='50% '+(s%3*50)+'%';$('chapterPortrait').src=sprite(id);$('chapterPortrait').alt=FIGHTERS[id].name}
 function show(kind='arcade'){active=null;screenKind=kind;showMenu();$('chronicleKind').value=kind;render()}
 function showMenu(){Magna.clear();resetKeys();paused=false;screen='chronicle';$('titleScreen').hidden=true;$('helpScreen').hidden=true;$('selectScreen').hidden=true;$('battleScreen').hidden=true;$('chronicleScreen').hidden=false;Sonoris.play('title');$('chapterLaunch').hidden=false;$('chapterFinish').hidden=true;$('chronicleOptions').hidden=false}
 function buildRoute(id,kind,region){if(kind==='arcade')return CHRONICA_STORIES[id].route.slice();const picks=FIGHTERS.filter(f=>Math.floor(f.id/4)===region&&f.id!==id).map(f=>f.id);return picks.sort((a,b)=>a-b)}
 function render(){const id=+$('chronicleChampion').value,kind=$('chronicleKind').value,region=+$('chronicleRegion').value,s=stats(id),story=CHRONICA_STORIES[id],rt=buildRoute(id,kind,region);$('chronicleRegionLabel').hidden=kind!=='tournament';artBox(id);
 $('chapterTitle').textContent=kind==='arcade'?story.title:kind==='tournament'?CULTURES[region]+' Regional Tournament':'Hall of Legends';
 $('chapterCopy').textContent=kind==='arcade'?story.opening:kind==='tournament'?'Face the region’s champions in successive best-of-three matches.':'Review your mastery, earned titles and unlocked artwork.';
 $('chapterRoute').replaceChildren();if(kind!=='gallery')for(let i=0;i<rt.length;i++){let item=document.createElement('div');item.className='chron-bout';let label=document.createElement('strong');label.textContent=(i+1)+'. '+FIGHTERS[rt[i]].name;item.append(label);let detail=document.createElement('small');detail.textContent=(i===rt.length-1?'FINAL BOSS · ':kind==='arcade'&&i===3?'MID-BOSS · ':'')+ARENAS[Math.floor(rt[i]/4)][0];item.append(detail);$('chapterRoute').append(item)}
 $('chronicleStats').textContent=[FIGHTERS[id].name+' · '+s.wins+' wins / '+s.losses+' losses',s.clears+' campaigns cleared · '+s.bosses+' bosses defeated','Mastery '+s.mastery+' XP · Level '+(1+Math.floor(s.mastery/100)),s.parries+' parries · '+s.ultimates+' ultimates · '+s.hits+' hits',achievements(s).join(' · ')||'No titles earned yet',kind==='tournament'?'Regional cups won: '+(data.tournaments[region]||0):''].filter(Boolean).join('\n');
 $('chronicleCostume').disabled=s.wins<3;if(s.wins<3)$('chronicleCostume').checked=false;$('costumeLabel').textContent=s.wins>=3?'Legendary costume unlocked':'Legendary costume · 3 wins to unlock';
 $('chapterLaunch').hidden=kind==='gallery';$('chapterLaunch').textContent=kind==='tournament'?'Begin tournament':'Begin journey';
 $('chapterResume').hidden=!(kind==='arcade'&&data.resumes[id]?.index>0);$('chapterResume').textContent=data.resumes[id]?'Resume battle '+(data.resumes[id].index+1):'Resume';
 $('chapterFinish').hidden=true;$('chapterArt').classList.toggle('galleryLocked',kind==='gallery'&&s.wins<1);$('galleryNote').hidden=kind!=='gallery';$('galleryNote').textContent=s.wins>=1?'Illustration unlocked · '+story.title:'Win a match with this champion to reveal their illustration.';
 $('chronicleStatus').textContent=saveError?'Storage unavailable · progress is session only.':'Progress saved locally in this browser.';
 }
 function start(resume=false){const id=+$('chronicleChampion').value,kind=$('chronicleKind').value,region=+$('chronicleRegion').value;let rt=buildRoute(id,kind,region);if(kind==='gallery'||!rt.length)return;active={id,kind,region,index:resume?data.resumes[id].index:0,route:rt,costume:costume(id)};if(kind==='arcade'){data.resumes[id]={id,index:active.index,kind};persist()}launch()}
 function launch(){if(!active)return;$('chronicleScreen').hidden=true;mode='Arcade';selected=[active.id,active.route[active.index]];stage=Math.floor(selected[1]/4);startMatch();route=active.route.slice();routeIndex=active.index;updateHUD();$('chronicleBadge').hidden=false;badge()}
 function boss(){if(!active)return null;let i=active.index;return i===active.route.length-1?'final':active.kind==='arcade'&&i===3?'mid':null}
 function badge(){if(!active){$('chronicleBadge').hidden=true;return}const b=boss(),f=FIGHTERS[selected[1]];$('chronicleBadge').hidden=false;$('chronicleBadge').textContent=(active.kind==='arcade'?CHRONICA_STORIES[active.id].title:CULTURES[active.region]+' Cup')+' · '+(active.index+1)+'/'+active.route.length+(b?' · '+(b==='final'?'FINAL BOSS':'MID-BOSS')+' · '+BOSS_ARCHETYPES[f.style][0]:'')}
 function bossReset(){roundMetrics={hits:0,parries:0,ultimates:0,damage:0};const b=boss();if(!b||screen!=='battle'||!fighters[1])return;const q=fighters[1],p=q.f,scale=b==='final'?1.19:1.09;
 q.f={...p,hp:Math.round(p.hp*scale),power:p.power*(b==='final'?1.07:1.03),spd:p.spd*(p.style==='dash'||p.style==='rush'?1.09:1),reach:p.reach*(p.style==='lance'?1.08:1)};q.hp=q.f.hp;q.energy=b==='final'?40:30;q.bossNext=frame+480;badge()}
 function bossTick(){const b=boss();if(!b||phase!=='fight'||screen!=='battle'||paused||!fighters[1]||hitstop>0)return;const q=fighters[1];if(q.dead||frame<(q.bossNext||Infinity))return;q.bossNext=frame+480;const style=q.f.style;
 if(['storm','beam','arrow','warp','trap','orb'].includes(style))q.energy=Math.min(100,q.energy+15);
 if(['shield','counter'].includes(style))q.guardMeter=Math.min(100,q.guardMeter+15);
 if(['dash','air','rush','fury','lance','grab'].includes(style))q.stamina=Math.min(100,q.stamina+15);
 if(style==='orb')q.armour=60;ring(q.x,q.y-85,q.f.color,76);
 }
 function creditRound(w,complete){if(lastRoundToken===matchToken||mode==='Training'||mode==='Local versus'||w<0)return;lastRoundToken=matchToken;const s=stats(fighters[0].f.id);if(w===0)s.rounds++;s.hits+=roundMetrics.hits;s.parries+=roundMetrics.parries;s.ultimates+=roundMetrics.ultimates;s.damage+=Math.round(roundMetrics.damage);s.mastery+=w===0?10:3;if(complete){if(w===0){s.wins++;s.mastery+=30;if(active){s.bestRoute=Math.max(s.bestRoute,active.index+1);if(boss())s.bosses++;if(active.index===active.route.length-1){if(active.kind==='arcade'){s.clears++;s.mastery+=80;delete data.resumes[active.id]}else data.tournaments[active.region]=(data.tournaments[active.region]||0)+1;}else if(active.kind==='arcade')data.resumes[active.id]={id:active.id,index:active.index+1,kind:'arcade'}}}else s.losses++;}persist()}
 function card(ending=false){const a=active,id=a.id,story=CHRONICA_STORIES[id];showMenu();$('chronicleOptions').hidden=true;$('chapterArt').classList.remove('galleryLocked');$('galleryNote').hidden=true;artBox(ending?id:a.route[a.index]);$('chapterTitle').textContent=ending?(a.kind==='arcade'?story.title+' — Epilogue':'Regional Cup Won'):('Battle '+(a.index+1)+' · '+FIGHTERS[a.route[a.index]].name);
 $('chapterCopy').textContent=ending?(a.kind==='arcade'?story.ending:'The regional court honours the victorious champion.'):(boss()?BOSS_ARCHETYPES[FIGHTERS[a.route[a.index]].style][1]:'The next challenger awaits at '+ARENAS[Math.floor(a.route[a.index]/4)][0]+'.');
 $('chapterRoute').replaceChildren();$('chronicleStats').textContent=ending?'Unlocked: '+achievements(stats(id)).join(' · ')+'\nMastery '+stats(id).mastery+' XP':'Defeat the challenger to continue the journey.';
 $('chapterResume').hidden=true;$('chapterLaunch').hidden=ending;$('chapterLaunch').textContent='Enter arena';$('chapterFinish').hidden=!ending;chapterAction=ending?null:()=>launchNext();}
 function launchNext(){if(!active)return;$('chronicleScreen').hidden=true;$('battleScreen').hidden=false;screen='battle';selected[1]=active.route[active.index];stage=Math.floor(selected[1]/4);routeIndex=active.index;score=[0,0];round=1;resetRound();updateHUD();badge();chapterAction=null}
 function result(w,complete){creditRound(w,complete);if(!active||!complete||w<0)return;
 if(w===0){let final=active.index===active.route.length-1;$('next').textContent=final?'Read epilogue':'Continue journey';$('next').onclick=()=>{if(final)card(true);else{active.index++;card(false)}}}
 else{$('next').textContent='Retry challenger';$('next').onclick=()=>{score=[0,0];round=1;resetRound();badge()}}
 }
 function exit(){active=null;chapterAction=null;$('chronicleScreen').hidden=true;$('chronicleBadge').hidden=true}
 function hit(p,q,r,delta){if(p.i===0&&r==='hit'){roundMetrics.hits++;roundMetrics.damage+=Math.max(0,delta)}if(q.i===0&&r==='parry')roundMetrics.parries++}
 function ultimate(p){if(p.i===0)roundMetrics.ultimates++}
 function init(){for(const f of FIGHTERS){const o=document.createElement('option');o.value=f.id;o.textContent=f.name;$('chronicleChampion').append(o)}for(let i=0;i<9;i++){const o=document.createElement('option');o.value=i;o.textContent=CULTURES[i];$('chronicleRegion').append(o)}
 $('chronicleChampion').value=selected[0];$('chronicleButton').onclick=()=>{Sonoris.unlock();show('arcade')};$('tournamentButton').onclick=()=>{Sonoris.unlock();show('tournament')};$('galleryButton').onclick=()=>show('gallery');$('chronicleBack').onclick=()=>{exit();showTitle()};$('chapterLaunch').onclick=()=>chapterAction?chapterAction():start();$('chapterResume').onclick=()=>start(true);$('chapterFinish').onclick=()=>{const id=active?.id;exit();if(id!==undefined)$('chronicleChampion').value=id;show('gallery')};for(const k of ['chronicleChampion','chronicleKind','chronicleRegion'])$(k).onchange=render;
 $('chronicleExport').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='spoken-wilds-chronicle.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 }
 return {init,show,exit,bossKind:boss,bossReset,bossTick,result,hit,ultimate,badge,stats,active:()=>active,data:()=>JSON.parse(JSON.stringify(data)),costume:p=>active?.id===p.f.id&&p.i===0&&active.costume};
})();
const chronReset=resetRound;resetRound=function(){chronReset();Chronica.bossReset()};$('resetDummy').onclick=resetRound;
// R34 Ascensio owns boss patterns.
const chronDeal=deal;deal=function(p,q,dmg,stun,knock,kind,x=q.x,y=q.y-115,dir=p.face){const old=q.hp,lethal=lastLethal,r=chronDeal(p,q,dmg,stun,knock,kind,x,y,dir);if(typeof Ascensio!=='undefined')Ascensio.afterHit(p,q,r,lethal);Chronica.hit(p,q,r,old-q.hp);return r};
const chronBegin=begin;begin=function(p,type){const r=chronBegin(p,type);if(r&&p.attack?.type==='super')Chronica.ultimate(p);return r};
const chronEnd=endRound;endRound=function(){const was=phase;let before=score.slice();chronEnd();if(was==='fight'&&phase==='result'){const w=score[0]>before[0]?0:score[1]>before[1]?1:-1;Chronica.result(w,w>=0&&(score[w]>=2||mode==='Survival'))}};
// R34 Vestimenta replaces the old palette filter.
const chronTitle=showTitle;showTitle=function(){Chronica.exit();chronTitle()};$('titleBack').onclick=showTitle;$('helpBack').onclick=showTitle;
const chronLeave=leave;leave=function(){Chronica.exit();chronLeave()};$('return').onclick=leave;$('quit').onclick=leave;
// The initial title menu includes separate campaign, tournament and gallery paths.
Chronica.init();
