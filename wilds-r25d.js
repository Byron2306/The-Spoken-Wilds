'use strict';
const $=id=>document.getElementById(id), cv=$('battle'),ctx=cv.getContext('2d'), W=1280,H=720,G=580;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rnd=(a,b)=>a+Math.random()*(b-a);
let selected=[6,10],selectSide=0,stage=1,mode='Arcade',screen='title',voices=false,reduced=false,paused=false;
let fighters=[], projectiles=[],particles=[],rings=[],hitstop=0,shake=0,frame=0,round=1,score=[0,0],timer=99*60,phase='intro',intro=0,chain=0,route=[],routeIndex=0,subtitleTTL=0;

let perfOn=false,perfFrames=[],perfLast=0,perfReportAt=0,perfDraw=0;
let difficulty=1,dummy='idle',musicOn=true,fxOn=true,survivalHP=null,records={wins:0,bestSurvival:0,arcade:0},lastHud=0,superFlash=0;
try{records={...records,...JSON.parse(localStorage.getItem('wilds-r24-records')||localStorage.getItem('wilds-r23c-pilot-records')||localStorage.getItem('wilds-r23b-pilot-records')||localStorage.getItem('wilds-r23-pilot-records')||localStorage.getItem('wilds-r22-records')||localStorage.getItem('wilds-r20-records')||localStorage.getItem('wilds-r19-records')||localStorage.getItem('wilds-r18-records')||localStorage.getItem('wilds-r17-records')||'{}')}}catch(e){}
let matchToken=0,voiceAudio=null,keys=new Set(),pressed=new Set(),touchKeys=new Set(),padPrevious=[{},{}],last=0,accum=0,raf=0;
const images={};function image(path){if(!images[path]){const im=new Image();im.src=path;images[path]=im}return images[path]}
const sprite=i=>'wilds-assets/fighter-'+i+'.png',arena=i=>'wilds-assets/arena-'+i+'.webp';
const ready=im=>im.complete&&im.naturalWidth>0;
const binds=[{left:'KeyA',right:'KeyD',jump:'KeyW',crouch:'KeyS',light:'KeyJ',medium:'KeyK',heavy:'KeyL',guard:'KeyI',dodge:'KeyU',throw:'KeyO',special:'KeyP',cov:'Digit1',ben:'Digit2',mal:'Digit3',super:'KeyH',power:'KeyF',awaken:'KeyG'},{left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp',crouch:'ArrowDown',light:'Numpad1',medium:'Numpad2',heavy:'Numpad3',guard:'Numpad4',dodge:'Numpad5',throw:'Numpad6',special:'Numpad0',cov:'Numpad7',ben:'Numpad8',mal:'Numpad9',super:'NumpadDecimal',power:'NumpadAdd',awaken:'NumpadSubtract'}];
const padMap={left:14,right:15,jump:12,crouch:13,light:0,medium:2,heavy:3,guard:4,dodge:1,throw:5,special:7,cov:8,ben:9,mal:6,super:10,power:11,awaken:undefined};
const actionNames={left:'←',right:'→',jump:'Jump',crouch:'Crouch',light:'Light',medium:'Medium',heavy:'Heavy',guard:'Guard',dodge:'Dodge',throw:'Throw',special:'Special',cov:'Covenant',ben:'Blessing',mal:'Threat',super:'Ultimate',power:'Power',awaken:'Awaken'};
const attacks={sweep:{wind:11,active:4,recover:21,dmg:10,reach:.98,stun:25,knock:34},launcher:{wind:14,active:4,recover:22,dmg:11,reach:.90,stun:30,knock:18},airstrike:{wind:6,active:9,recover:12,dmg:10,reach:1.05,stun:19,knock:18},super:{wind:28,active:8,recover:34,dmg:34,reach:1.9,stun:40,knock:88},light:{wind:5,active:4,recover:10,dmg:6,reach:.83,stun:13,knock:11},medium:{wind:9,active:5,recover:15,dmg:10,reach:1,stun:19,knock:22},heavy:{wind:16,active:5,recover:23,dmg:17,reach:1.12,stun:29,knock:45},throw:{wind:7,active:4,recover:24,dmg:15,reach:.63,stun:24,knock:55},special:{wind:13,active:5,recover:25,dmg:16,reach:1.25,stun:25,knock:42},mal:{wind:20,active:6,recover:25,dmg:23,reach:1.7,stun:30,knock:70}};
const specText={rush:'Advances through space and strikes.',lance:'Extended reach strike.',trap:'Places a delayed hazard ahead.',shield:'Brief armour and a shield bash.',grab:'Close-range unblockable grip.',storm:'Delayed thunder strike at target.',air:'Leaping overhead strike.',beam:'Fast straight solar projectile.',fury:'Fast double strike.',counter:'Guard stance; retaliates on contact.',arrow:'Quick long-range projectile.',warp:'Cross-up teleport strike.',orb:'Slow moving energy orb.'};
function resetKeys(){if(typeof voxStop==='function')voxStop('Microphone off · combat state changed.');if(typeof symbolReset==='function')symbolReset();keys.clear();pressed.clear();touchKeys.clear();padPrevious=[{},{}];for(let p of fighters){p.buffer={};p.lastDir=0;p.lastDirAt=-100;p.guardHeld=false}}
function showTitle(){Sonoris.duck(false);if(voiceAudio){voiceAudio.pause();voiceAudio=null}resetKeys();screen='title';$('titleScreen').hidden=false;$('helpScreen').hidden=true;$('selectScreen').hidden=true;$('battleScreen').hidden=true;Sonoris.play('title')}
function showSelect(m){mode=m||mode;screen='select';$('titleScreen').hidden=true;$('helpScreen').hidden=true;$('selectScreen').hidden=false;$('battleScreen').hidden=true;renderSelect();Sonoris.play('title')}
function renderSelect(){
 $('modes').innerHTML=MODES.map(m=>'<button class="'+(mode===m?'active':'')+'" data-mode="'+m+'">'+m+'</button>').join('');
 $('modes').querySelectorAll('button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;renderSelect()});
 $('roster').innerHTML=CULTURES.map((c,j)=>'<div class="culture"><div class="culture-name">'+c+'</div>'+ (j===9?RESERVED.map(r=>'<button class="fighter-card" disabled><span>'+r[0]+' · '+r[1]+'</span></button>').join(''):FIGHTERS.slice(j*4,j*4+4).filter(f=>PILOT_IDS.includes(f.id)).map(f=>'<button class="fighter-card '+(selected[0]===f.id?'p1 ':'')+(selected[1]===f.id?'p2':'')+'" data-f="'+f.id+'" title="'+f.name+' — '+f.role+'"><img src="'+sprite(f.id)+'" alt=""><span>'+f.name+'</span></button>').join(''))+'</div>').join('');
 $('roster').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{selected[selectSide]=+b.dataset.f;if(selectSide===0)selectSide=1;renderSelect()});
 $('picks').innerHTML='<div class="pick">'+selected.map((id,i)=>{let f=FIGHTERS[id];return '<div class="'+(selectSide===i?'selected':'')+'" data-side="'+i+'"><small>'+(i===0?'PLAYER ONE':mode==='Local versus'?'PLAYER TWO':'OPPONENT')+'</small><h2>'+f.name+'</h2><img src="'+sprite(id)+'" alt=""><p>'+f.role+' · '+f.kind+'<br><strong>'+TACTICS[id].name+'</strong><br>'+TACTICS[id].description+'<br>'+f.move+'<br>'+comboText(f.id)+'<br>'+POWER_NAMES[f.id]+'<br><strong>'+ULTIMATES[f.id].name+'</strong></p></div>'}).join('')+'</div>';
 $('picks').querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{selectSide=+b.dataset.side;renderSelect()});
 $('stages').innerHTML=ARENAS.map((a,i)=>'<button data-stage="'+i+'" class="stage '+(i===stage?'active':'')+'"><img src="'+arena(i)+'" alt=""><span>'+a[0]+'</span></button>').join('');
 $('stages').querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{stage=+b.dataset.stage;renderSelect()});
}
function makeF(id,i){const f=FIGHTERS[id];return {f,i,x:i?890:390,y:G,vx:0,vy:0,face:i?-1:1,hp:f.hp,energy:25,guardMeter:100,stamina:100,guardHeld:false,parry:0,parryCooldown:0,blockstun:0,guardBreak:0,down:0,invuln:0,juggle:0,comboDamage:0,routeStep:0,routeDeadline:0,routeCooldown:0,routeCompleted:0,comboFX:null,recovery:0,buffer:{},lastDir:0,lastDirAt:-100,walkDir:0,dashCooldown:0,dodgeCooldown:0,wallBounce:false,attack:null,stun:0,guard:false,crouch:false,dodge:0,dash:0,dashDir:0,buff:0,awaken:0,armour:0,counter:0,flash:0,combo:0,lastHit:0,aiWait:0,aiGuard:0,aiMove:0,aiAct:'',walk:0,dead:false,won:false,throwFX:null,jumpPrep:0,landing:0,airAge:0,launchDir:0}}
function speak(f,line,kind){$('subtitle').textContent=f.name+' · '+line;subtitleTTL=150;}
function setCall(s,ttl=65){$('callout').textContent=s;intro=ttl}
function startMatch(){
 screen='battle';$('titleScreen').hidden=true;$('helpScreen').hidden=true;$('trainingTools').hidden=mode!=='Training';survivalHP=null;Sonoris.play(Sonoris.stageTrack(stage));for(let id of selected){rigPreload(id);image(sprite(id));image('wilds-assets/attack-'+id+'.png')}image(arena(stage));$('selectScreen').hidden=true;$('battleScreen').hidden=false;paused=false;score=[0,0];round=1;chain=0;routeIndex=0;$('pause').textContent='Pause';
 route=[selected[1],...FIGHTERS.filter(f=>PILOT_IDS.includes(f.id)&&!selected.includes(f.id)).sort(()=>Math.random()-.5).slice(0,5).map(f=>f.id)];
 resetRound();updateKit();
 $('movelist').textContent='';for(let i=0;i<2;i++){let f=FIGHTERS[selected[i]],p=document.createElement('div');p.textContent=f.name+' — '+MOTION[f.id].names.map((v,i)=>['J','K','L','O'][i]+' '+v).join(' · ')+' · '+f.move+': '+specText[f.style] + ' · 25 meter. Ultimate (100): '+ULTIMATES[f.id].name+' — '+ULTIMATES[f.id].description+' Combo: '+comboText(f.id)+' · Power (40): '+POWER_NAMES[f.id]+' · Awakening (60): four-second damage boost and brief armour. Covenant: 35 meter, armour. Benediction: 40 meter, heal. Malediction: 50 meter, heavy invocation. Throw beats guard; dodge beats throws. Chain light → medium → heavy on hit.';$('movelist').append(p)}
}
function updateKit(){const f=FIGHTERS[selected[0]],u=ULTIMATES[f.id];$('kitName').textContent=f.move+' · '+u.name;$('kitText').textContent=u.description+' · '+comboText(f.id)+' · H 100% | F '+POWER_NAMES[f.id]+' 40% | G Awakening 60%';}
function resetRound(){matchToken++;fighters=selected.map(makeF);rigTrim(selected);for(const id of selected)rigPreload(id);if(mode==='Survival'&&survivalHP!==null)fighters[0].hp=Math.min(fighters[0].f.hp,survivalHP+18);Sonoris.play(Sonoris.stageTrack(stage));updateKit();superFlash=0;projectiles=[];particles=[];rings=[];hitstop=shake=0;timer=99*60;phase='intro';paused=false;$('pause').textContent='Pause';resetKeys();$('overlay').hidden=true;startIntro();Sonoris.effect('gong',1.15);updateHUD()}
function leave(){Sonoris.duck(false);Sonoris.play('title');screen='select';matchToken++;if(voiceAudio){voiceAudio.pause();voiceAudio=null}resetKeys();$('battleScreen').hidden=true;$('selectScreen').hidden=false;renderSelect()}
function updateHUD(){const p1=fighters[0];if(p1){const c=COMBOS[p1.f.id];$('routeHint').textContent=c.name+' · '+[...c.code].map((k,i)=>i<p1.routeStep?'✓':k).join('  ›  ')+'  · '+p1.routeStep+'/4';$('routeHint').className=p1.routeStep?'live':'';}for(let i=0;i<2;i++){const p=fighters[i];$('p'+(i+1)+'Name').textContent=p.f.name;$('hp'+(i+1)).style.width=clamp(p.hp/p.f.hp*100,0,100)+'%';$('mp'+(i+1)).style.width=p.energy+'%';$('gp'+(i+1)).style.width=p.guardMeter+'%';$('gp'+(i+1)).className=p.guardMeter<25?'danger':'';$('sp'+(i+1)).style.width=p.stamina+'%';$('r'+(i+1)).textContent='●'.repeat(score[i])+'○'.repeat(Math.max(0,2-score[i]))+'  ·  '+Math.floor(p.energy)+'%'+(p.awaken?' · AWAKENED':p.energy>=100?' · ULTIMATE READY':p.energy>=60?' · AWAKEN READY':p.energy>=40?' · POWER READY':'')}$('clock').textContent=mode==='Training'?'∞':Math.ceil(timer/60);$('round').textContent='ROUND '+round+(mode==='Arcade'?' · '+(routeIndex+1)+'/'+route.length:'')}
function spawn(x,y,color,n=12){if(reduced)n=Math.ceil(n/3);for(let i=0;i<n&&particles.length<(reduced?72:240);i++)particles.push({x,y,vx:rnd(-7,7),vy:rnd(-8,4),life:rnd(12,25),color,size:rnd(2,7)})}
function ring(x,y,color,r=80){if(rings.length<(reduced?12:32))rings.push({x,y,color,r,life:22})}
function begin(p,type){
 if(p.attack||p.stun||p.dodge||p.dead||p.down||p.blockstun||p.jumpPrep||p.landing>2)return false;
 if(p.y<G-12&&['throw','cov','ben','super','mal','power','awaken'].includes(type))return false;
 if(p.y<G-12&&['light','medium','heavy'].includes(type))type='airstrike';
 else if(p.crouch&&type==='medium')type='sweep';else if(p.crouch&&type==='heavy')type='launcher';
 if(type==='awaken')return activateAwakening(p);
 if(type==='power'){if(p.energy<POWER_COST)return false;p.energy-=POWER_COST;p.attack={type,age:0,wind:22,active:25,total:70,landed:false};p.guard=false;p.crouch=false;return true}
 if(type==='cov'||type==='ben'){let cost=type==='cov'?35:40;if(p.energy<cost)return false;p.energy-=cost;p.attack={type,age:0,hit:false,wind:15,total:37};return true}
 let base=attacks[type];if(!base)return false;
 if(type==='special'||type==='mal'||type==='super'){let cost=type==='special'?25:type==='mal'?50:100;if(p.energy<cost)return false;p.energy-=cost}
 if(type==='throw'&&p.y<G-12)return false;
 let b=routeAttack(p,type,{...base});if(type==='special'){
 let s=p.f.style;if(s==='fury'){b.wind=6;b.recover=17;b.dmg=10;b.active=12}if(s==='grab'){b.reach=.72;b.dmg=23}if(s==='lance')b.reach=1.85;if(s==='warp')b.wind=21;if(s==='arrow')b.wind=8;
 }
 p.attack={...b,type,age:0,hit:false,landed:false,total:b.wind+b.active+b.recover};if(type==='super'){Sonoris.effect('spell',.8);if(typeof quickUltimateStarted==='function')quickUltimateStarted(p,p.attack)}p.guard=false;p.crouch=false;return true
}
function deal(p,q,dmg,stun,knock,kind,x=q.x,y=q.y-115,dir=p.face){
 if(q.dead||q.dodge>5||q.invuln||q.down)return false;
 const unblock=kind==='throw'||kind==='grab',low=kind==='sweep',overhead=kind==='airstrike'||kind==='launcher';
 let block=q.guard&&!unblock&&q.face===-dir&&(!low||q.crouch)&&(!overhead||!q.crouch);
 if(q.counter>0&&!unblock){q.counter=0;q.attack=null;deal(q,p,19,24,55,'counter',p.x,p.y-110,q.face);ring(q.x,q.y-90,q.f.color,105);setCall('REVERSAL',35);return 'counter'}
 if(block&&q.parry>0){q.parry=0;q.energy=clamp(q.energy+13,0,100);q.guardMeter=clamp(q.guardMeter+10,0,100);p.stun=Math.max(p.stun,16);p.attack=null;spawn(x,y,'#d6faff',26);ring(x,y,'#fff5b8',93);Sonoris.effect('block',1.24);setCall('PERFECT GUARD',35);hitstop=7;return 'parry'}
 let guardCost=kind==='heavy'?23:kind==='power'?17:kind==='ultimate'?15:kind==='super'?28:kind==='mal'?26:kind==='special'?19:kind==='projectile'?13:10;
 if(block){q.guardMeter=Math.max(0,q.guardMeter-guardCost);if(q.guardMeter===0){block=false;q.guardBreak=70;stun=Math.max(stun,45);setCall('GUARD BREAK',42);Sonoris.effect('blast',1.2)}}
 let continuing=frame-p.lastHit<65&&(q.stun>0||q.y<G-10);
 if(!continuing){p.combo=0;p.comboDamage=0}
 let scaling=Math.max(.46,1-p.combo*.10);
 if(p.attack?.type==='super'&&p.attack.sigilBoost&&(kind==='super'||kind==='ultimate'))dmg*=1.20;
 let airborne=q.y<G-10,amount=dmg*p.f.power*(p.buff?1.15:1)*(p.awaken?1.20:1)*(q.armour?.65:1)*(block?.13:scaling);
 if(airborne&&q.juggle>=3&&!block)return false;
 q.hp=Math.max(0,q.hp-amount);q.flash=block?4:10;
 if(block){q.blockstun=Math.max(q.blockstun,kind==='heavy'?13:8);q.stamina=Math.max(0,q.stamina-4);q.vx=dir*2;}
 else{if(kind==='throw'||kind==='grab')throwVisual(p,q,dir);q.attack=null;q.routeStep=0;q.guard=false;q.stun=Math.max(q.stun,stun);q.vx=dir*knock*.22;q.counter=0;
 if(kind==='launcher'){q.y=Math.min(q.y,G-8);q.vy=-15;q.juggle=1;q.wallBounce=false}
 else if(airborne){q.juggle++;q.vy=Math.min(q.vy,-5)}
 else if(['sweep','throw','grab','super'].includes(kind)){q.y=G-8;q.vy=kind==='sweep'?-5:-9;q.juggle=3}
 if((q.x<wall+10||q.x>W-wall-10)&&['heavy','super'].includes(kind)&&!q.wallBounce){q.wallBounce=true;q.vx=-dir*10;q.y=Math.min(q.y,G-5);q.vy=-8;q.juggle=Math.max(q.juggle,1);setCall('WALL BOUNCE',35)}
 p.combo++;p.lastHit=frame;p.comboDamage+=amount;}
 p.energy=clamp(p.energy+(block?4:(kind==='super'||kind==='ultimate'||kind==='power')?0:8),0,100);q.energy=clamp(q.energy+(block?5:7),0,100);
 spawn(x,y,block?'#bdeeff':p.f.color,block?10:kind==='super'?42:22);ring(x,y,block?'#bdeeff':'#fff2bc',block?45:kind==='super'?155:75);hitstop=Math.max(hitstop,block?3:kind==='heavy'||kind==='mal'||kind==='super'?9:5);shake=reduced?0:block?2:kind==='super'?16:8;
 Sonoris.effect(block?'block':kind==='super'||kind==='mal'?'blast':kind==='heavy'||kind==='throw'||kind==='launcher'?'heavy':kind==='light'?'light':'medium',rnd(.93,1.07));
 if(q.hp<=0){q.dead=true;q.attack=null;lastLethal={kind,attacker:p.f.id};}return block?'block':'hit'
}
function fire(p,q,type){
 const s=p.f.style;let y=p.y-105;
 const bolt=(x,vx,r,life,dmg,delay=0,py=y)=>{if(projectiles.length<32)projectiles.push({p:p.i,x,y:py,vx,r,life,dmg,delay,color:p.f.color,kind:s,dir:p.face})};
 
 if(type==='mal'){bolt(p.x+p.face*60,11*p.face,49,100,23);ring(p.x,y,p.f.color,120);return true}
 if(s==='beam'||s==='arrow'||s==='orb'){bolt(p.x+p.face*66,(s==='beam'?18:s==='arrow'?15:7)*p.face,s==='orb'?39:22,110,s==='orb'?17:15);if(p.f.id===25)bolt(p.x+p.face*36,15*p.face,15,105,8,10,y-15);if(p.f.id===22)p.armour=80;return true}
 if(s==='storm'||s==='trap'){let tx=s==='storm'?q.x:clamp(p.x+p.face*205,70,1210);bolt(tx,0,s==='storm'?62:74,s==='storm'?38:110,s==='storm'?19:16,s==='storm'?15:28,G-60);if(p.f.id===27)bolt(clamp(tx+90*p.face,70,1210),0,48,65,11,34,G-60);if(p.f.id===28)bolt(clamp(tx-100*p.face,70,1210),0,42,115,9,37,G-60);return true}
 if(s==='shield'){p.armour=p.f.id===20?165:100;ring(p.x,p.y-90,p.f.color,105)}
 if(s==='counter'){p.counter=40;ring(p.x,p.y-90,p.f.color,95);return true}
 if(s==='warp'){p.x=boundX(q.x+q.face*(bodyGap(p,q)+18));p.face=p.x<q.x?1:-1;ring(p.x,G-80,p.f.color,120)}
 if(s==='air'){p.vy=-9;p.y-=42}
 return false
}
function tickAttack(p,q){let a=p.attack;if(!a)return;a.age++;if(a.type==='power'){tickPower(p,q,a);return}if(a.type==='awaken'){if(a.age>=a.total)p.attack=null;return}if(a.type==='super'){tickUltimate(p,q,a);return;}
 if(a.advance&&a.age<=3)p.x=moveRoot(p,q,p.x+p.face*a.advance);
 if(a.type==='special'&&a.age<a.wind&&['rush','air','fury'].includes(p.f.style))p.x=moveRoot(p,q,p.x+p.face*(p.f.style==='rush'?7:3));
 if(a.age===a.wind){if(['special','mal','super'].includes(a.type)){$('subtitle').textContent=p.f.name+' · '+(a.type==='special'?p.f.move:a.type==='super'?p.f.name+' · Divine Ascension':'Malediction');subtitleTTL=100}if(a.type==='cov'){Sonoris.effect('heal',.9);p.buff=300;p.armour=160;ring(p.x,p.y-90,'#e9bb65',125);spawn(p.x,p.y-80,'#e9bb65');p.attack.hit=true}
 else if(a.type==='ben'){Sonoris.effect('heal');p.hp=Math.min(p.f.hp,p.hp+15);ring(p.x,p.y-90,'#8df2ac',125);spawn(p.x,p.y-80,'#8df2ac');a.hit=true}
 else if(['special','mal','super'].includes(a.type)){Sonoris.effect('spell');a.hit=fire(p,q,a.type);if(!a.hit)ring(p.x+p.face*70,p.y-100,p.f.color,120)}}
 if(a.type==='special'&&p.f.style==='fury'&&a.age===a.wind+7)a.hit=false;
 if(a.age>=a.wind&&a.age<a.wind+(a.active||0)&&!a.hit){
 let dx=(q.x-p.x)*p.face,dist=Math.abs(q.x-p.x),dy=Math.abs(q.y-p.y);let reach=hitReach(p,q,a)+(p.y<G-12?16:0);
 if(dx>=-18&&dist<=reach&&dy<105){let kind=a.kind||(a.type==='special'&&p.f.style==='grab'?'grab':a.type);let dmg=a.dmg;if(a.type==='throw'||kind==='grab'){if(q.y<G-15){a.hit=true;return}}const result=deal(p,q,dmg,a.stun,a.knock,kind);a.landed=result==='hit';confirmRoute(p,a,result);if(a.routeIndex===3&&result==='hit'&&typeof quickComboConfirmed==='function')quickComboConfirmed(p,q);a.hit=true}
 }
 if(a.age>=a.total){if(a.routeIndex!==undefined&&!a.landed)p.routeStep=0;p.attack=null;}
}
function ai(p,q){
 if(mode==='Training'){
  if(dummy==='idle')return {};
  if(dummy==='guard')return {guard:true};
  if(dummy==='crouch')return {guard:true,crouch:true};
  if(dummy==='attack')return {light:frame%32===0};
 }
 const t=TACTICS[p.f.id],d=Math.abs(p.x-q.x),tow=p.x<q.x?'right':'left',away=tow==='left'?'right':'left';
 const gap=bodyGap(p,q),lev=clamp(difficulty,0,2),style=p.f.style,airborne=p.y<G-12,dy=Math.abs(q.y-p.y);
 const reach=type=>hitReach(p,q,{...attacks[type],type,...(type==='special'&&style==='lance'?{reach:1.85}:{})});
 const canHit=type=>d<=reach(type)-3&&dy<105;
 const approach=()=>d>gap+5?{[tow]:true}:{};
 const awayRoom=tow==='left'?W-wall-p.x:p.x-wall;
 const recover=()=>p.aiWait=Math.max(3,Math.round(([20,10,5][lev]+Math.random()*[15,10,6][lev])*t.cadence));
 const commit=type=>{p.aiAct=type;recover();return {[type]:true}};
 const pick=(weights)=>{let r=Math.random()*weights.reduce((s,x)=>s+x[1],0);for(const [key,w] of weights){r-=w;if(r<=0)return key}return weights[weights.length-1][0]};
 const ranged=['arrow','beam','orb','storm','trap'].includes(style);
 if(p.attack){
  p.aiWasAttack=true;
  if(p.aiSeenOwn!==p.attack){p.aiSeenOwn=p.attack;p.aiLastAttack=p.attack.type;p.aiRouteTried=false}
  const next=routeNext(p);
  if(p.attack.landed&&next&&!p.aiRouteTried&&p.attack.age>=p.attack.wind+p.attack.active){p.aiRouteTried=true;if(Math.random()<[.22,.65,.93][lev]/Math.max(.8,t.cadence))return {[next]:true}}
  return {};
 }
 if(p.aiWasAttack){p.aiWasAttack=false;recover();
  // A short, funded reposition is allowed only after a committed move, never as the default.
  if(ranged&&p.aiLastAttack==='special'&&p.energy>=25&&d<gap+55&&awayRoom>55&&Math.random()<t.retreat)p.aiRetreat=6;
 }
 if(p.aiWait>0)p.aiWait--;
 if(p.dead||p.down||p.stun||p.blockstun||p.guardBreak||p.dodge||p.jumpPrep)return {};
 if(p.aiGuard>0){p.aiGuard--;return {guard:true,crouch:!!p.aiLow}}
 const threat=q.attack;
 const incoming=projectiles.find(v=>v.p===q.i&&v.delay<=5&&Math.abs(v.x-p.x)<v.r+90&&Math.abs(v.y-(p.y-100))<v.r+65);
 if((threat&&threat!==p.aiSeenAttack&&threat.age<threat.wind+2&&d<=hitReach(q,p,{...attacks.heavy,...threat})+18&&dy<110)||incoming&&incoming!==p.aiSeenProjectile){
  if(threat)p.aiSeenAttack=threat;if(incoming)p.aiSeenProjectile=incoming;
  const scale=[.55,.85,1.13][lev],unblock=threat&&['throw','grab'].includes(threat.type);
  if(!airborne&&style==='counter'&&p.energy>=25&&threat&&!unblock&&threat.wind-threat.age>=13&&Math.random()<t.counter*scale)return commit('special');
  if(!airborne&&p.stamina>=24&&!p.dodgeCooldown&&awayRoom>45&&Math.random()<t.dodge*scale*(unblock?1:.65)){p.aiRetreat=0;return {dodge:true,[away]:true}}
  if(!unblock&&p.guardMeter>20&&Math.random()<t.guard*scale){p.aiGuard=6+Math.round(t.guard*9)+Math.floor(Math.random()*4);p.aiLow=threat?.type==='sweep';return {guard:true,crouch:p.aiLow}}
 }
 if(q.down||q.invuln)return d>gap+18?approach():{};
 if(p.landing>2)return approach();
 if(p.aiRetreat>0){p.aiRetreat--;if(p.energy>=25&&awayRoom>30)return {[away]:true};p.aiRetreat=0}
 const shotRange=style==='trap'?d>=gap+12&&d<=t.range:d<=t.range;
 const rangedReady=ranged&&p.energy>=25&&shotRange&&!airborne&&dy<105;
 const viable=['light','medium','heavy'].filter(key=>canHit(airborne?'airstrike':key));
 // The resource-free fallback is mandatory for every profile.
 if(p.aiWait>0)return viable.length?{}:approach();
 if(!airborne&&d<=reach('throw')-3&&dy<15&&Math.random()<(q.guard?.46+t.grapple*.48:t.grapple*.42))return commit('throw');
 if(!airborne&&p.energy>=100&&d<=Math.max(320,t.range)&&Math.random()<.62+t.power*.32)return commit('super');
 if(!airborne&&p.energy>=40&&p.hp<p.f.hp*.28&&Math.random()<.12+t.guard*.12)return commit('ben');
 if(!airborne&&p.energy>=50&&d>=gap+35&&d<=530&&dy<105&&Math.random()<t.power*.42)return commit('mal');
 if(rangedReady&&(!viable.length||Math.random()<t.special*.62))return commit('special');
 if(!airborne&&p.energy>=25&&!ranged&&style!=='counter'&&(canHit('special')||style==='warp'&&d<=t.range||style==='rush'&&d<=reach('special')+35)&&Math.random()<t.special*[.47,.68,.88][lev])return commit('special');
 if(!airborne&&p.energy>=40&&viable.length&&Math.random()<t.power*.35)return commit('power');
 if(!airborne&&p.energy>=60&&!p.awaken&&viable.length&&Math.random()<t.power*.24)return commit('awaken');
 if(!airborne&&!p.landing&&p.y>=G-1&&(p.aiJumpAt||0)<=frame&&d<=reach('heavy')+60&&dy<40&&Math.random()<t.leap*.48){
  p.aiJumpAt=frame+85;p.aiWait=5;return {jump:true,...approach()};
 }
 if(viable.length){
  return commit(pick(viable.map(k=>[k,k==='heavy'?.22+t.heavy*1.25:k==='medium'?.55+t.heavy*.3:1.15-t.heavy*.68])));
 }
 return approach();
}
function input(i){let b=binds[i],a={},pad=navigator.getGamepads?.()[i],prev=padPrevious[i]||{};for(let n of Object.keys(b)){let down=keys.has(b[n])||touchKeys.has(i+':'+n),edge=pressed.has(b[n])||pressed.has(i+':'+n),pdown=!!pad?.buttons?.[padMap[n]]?.pressed;if(pad&&n==='left')pdown||=pad.axes[0]<-.35;if(pad&&n==='right')pdown||=pad.axes[0]>.35;if(pad&&n==='crouch')pdown||=pad.axes[1]>.5;if(['left','right','crouch','guard'].includes(n))a[n]=down||pdown;else a[n]=edge||(pdown&&!prev[n]);prev[n]=pdown}padPrevious[i]=prev;return a}
function step(p,q,a){
 if(p.dead)return;
 if(p.throwFX&&--p.throwFX.life<=0)p.throwFX=null;
 if(p.routeStep&&frame>p.routeDeadline)p.routeStep=0;if(p.comboFX&&--p.comboFX.life<=0)p.comboFX=null;
 // Eight-frame command buffering; only consume when action actually starts.
 for(let n of ['throw','mal','cov','ben','special','super','power','awaken','heavy','medium','light','jump','dodge']){if(a[n])p.buffer[n]=frame+8;else if(p.buffer[n]!==undefined&&p.buffer[n]>=frame)a[n]=true;}
 const consume=n=>{delete p.buffer[n];a[n]=false};
 if(!p.attack)p.face=p.x<=q.x?1:-1;
 for(let k of ['stun','dodge','buff','awaken','armour','counter','flash','parry','parryCooldown','blockstun','guardBreak','down','invuln','dashCooldown','dodgeCooldown','dash'])if(p[k]>0)p[k]--;
 if(!p.guard&&!p.guardBreak)p.guardMeter=clamp(p.guardMeter+.19,0,100);
 if(!p.dash&&!p.dodge&&!p.attack)p.stamina=clamp(p.stamina+.35,0,100);
 if(p.down){p.vx*=.75;p.guard=false;p.guardHeld=false;}
 else if(!p.stun&&!p.attack&&!p.dodge&&!p.guardBreak&&!p.blockstun){
 const v=(a.right?1:0)-(a.left?1:0);
 if(v!==0&&p.walkDir!==v){if(p.lastDir===v&&frame-p.lastDirAt<=15&&p.stamina>=18&&!p.dashCooldown){p.dash=12;p.dashDir=v;p.dashCooldown=23;p.stamina-=18;Sonoris.effect('dodge',1.15)}p.lastDir=v;p.lastDirAt=frame;}
 p.walkDir=v;p.guard=!!a.guard;p.crouch=!!a.crouch;
 if(p.guard&&!p.guardHeld&&!p.parryCooldown){p.parry=5;p.parryCooldown=22}
 p.guardHeld=p.guard;
 if(a.jump&&p.y>=G-1&&!p.guard&&!p.jumpPrep&&!p.landing){consume('jump');p.jumpPrep=5;p.launchDir=v;p.dash=0;}
 if(a.dodge&&!p.guard&&p.stamina>=24&&!p.dodgeCooldown){consume('dodge');p.stamina-=24;p.dodgeCooldown=32;p.dodge=15;p.dashDir=v||-p.face;p.vx=p.dashDir*9;Sonoris.effect('dodge');spawn(p.x,p.y-35,'#d7e3de',8)}
 else if(!p.guard){p.vx=p.dash?p.dashDir*11:v*p.f.spd*(p.crouch?.40:1);for(let n of ['throw','super','power','awaken','mal','cov','ben','special','heavy','medium','light'])if(a[n]&&begin(p,n)){if(p.i===0&&typeof symbolCastConfirmed==='function')symbolCastConfirmed(n);consume(n);break}}
 else{p.vx*=.6;p.dash=0;}
 }else if(p.dodge)p.vx=p.dashDir*9;else{p.vx*=.88;if(p.stun||p.guardBreak){p.guard=false;p.guardHeld=false;}}
 if(p.jumpPrep){
   if(p.stun||p.down||p.guard){p.jumpPrep=0}
   else {p.vx*=.30;if(--p.jumpPrep===0){p.vy=-16.8;p.y-=1;p.airAge=0;p.vx=p.launchDir*p.f.spd;}}
 }
 if(p.landing){p.landing--;if(p.y>=G-1)p.vx*=.42;}
 if(p.attack)p.vx*=.70;
 p.x=moveRoot(p,q,p.x+p.vx);p.vy+=.80;let wasAir=p.y<G;p.y=Math.min(G,p.y+p.vy);
 if(p.y<G-1)p.airAge++;if(p.y===G){p.vy=0;if(wasAir&&p.juggle===0){p.landing=7;p.airAge=0;spawn(p.x,G-5,'#d8c5a1',5);}if(wasAir&&p.juggle>0){p.down=24;p.invuln=30;p.stun=0;p.attack=null;p.juggle=0;spawn(p.x,G-8,'#cdbb9a',12)}if(!wasAir&&!p.down)p.wallBounce=false}
 p.walk+=Math.abs(p.vx)*.25;
 if(p.attack&&p.attack.landed&&!p.stun&&p.attack.age>=p.attack.wind+(p.attack.active||0)){
 let routeKey=routeNext(p);let n=routeKey&&a[routeKey]&&p.stamina>=8?routeKey:p.attack.type==='light'&&a.medium?'medium':p.attack.type==='medium'&&a.heavy?'heavy': ['heavy','launcher','sweep'].includes(p.attack.type)&&a.special&&p.energy>=25?'special':null;
 if(n){const old=p.attack;p.attack=null;if(begin(p,n))consume(n);else p.attack=old}}
 tickAttack(p,q);p.x=boundX(p.x)
}
function endRound(){if(phase!=='fight')return;phase='result';let h0=fighters[0].hp/fighters[0].f.hp,h1=fighters[1].hp/fighters[1].f.hp;if(Math.abs(h0-h1)<.001){$('result').textContent='DRAW';$('resultNote').textContent='Neither champion yields.';$('next').textContent='Replay round';$('overlay').hidden=false;$('next').onclick=resetRound;return}let w=h0>h1?0:1;score[w]++;let completed=score[w]>=2||mode==='Survival';fighters[w].won=true;fighters[w].attack=null;fighters[w].guard=false;let win=fighters[w].f;Sonoris.effect('gong');if(completed&&w===0){records.wins++;if(mode==='Arcade'&&routeIndex===route.length-1)records.arcade++;if(mode==='Survival')records.bestSurvival=Math.max(records.bestSurvival,routeIndex+1);try{localStorage.setItem('wilds-r24-records',JSON.stringify(records))}catch(e){}}speak(win,PRESENTATION[win.id].victory,'win');$('result').textContent=fighters.some(p=>p.dead)?'K.O.':'TIME';$('resultNote').textContent=win.name+' wins '+(completed?'the match.':'round '+round+'.')+' · '+PRESENTATION[win.id].victory;$('next').textContent=completed?(mode==='Arcade'&&w===0&&routeIndex<route.length-1||mode==='Survival'&&w===0?'Next challenger': 'Rematch'):'Next round';$('overlay').hidden=false;$('next').onclick=()=>{if(!completed){round++;resetRound()}else if(w===0&&((mode==='Arcade'&&routeIndex<route.length-1)||mode==='Survival')){if(mode==='Survival')survivalHP=fighters[0].hp;routeIndex++;selected[1]=mode==='Arcade'?route[routeIndex]:PILOT_IDS[Math.floor(Math.random()*PILOT_IDS.length)];stage=Math.floor(selected[1]/4);score=[0,0];round=1;resetRound()}else startMatch()};updateHUD()}
function sim(){if(typeof voxTick==='function')voxTick();if(typeof quickTick==='function'&&quickTick())return;if(typeof symbolTick==='function')symbolTick();if(screen!=='battle'||paused||phase==='result')return;frame++;if(subtitleTTL>0&&--subtitleTTL===0)$('subtitle').textContent='';
 if(phase==='finisher'){tickCinema();return}if(phase==='intro'){if(--intro<=0)finishIntro();else updateIntro();return}if(intro>0&&--intro===0)$('callout').textContent='';
 if(superFlash>0)superFlash--;if(hitstop>0){hitstop--;return}let [p,q]=fighters;let a=input(0),b=mode==='Local versus'?input(1):ai(q,p);
 const px=p.x,qx=q.x,order=px<=qx?1:-1,airCross=Math.abs(p.y-q.y)>155;
 let voiceAction=typeof voxInput==='function'?voxInput(p,a):null;step(p,q,a);if(voiceAction)voxResolve(p,voiceAction);step(q,p,b);pressed.clear();
 const actualOrder=p.x<=q.x?1:-1;resolveBodies(p,q,airCross||p.attack?.type==='special'&&p.f.style==='warp'||q.attack?.type==='special'&&q.f.style==='warp'?actualOrder:order);
 for(const [f,old] of [[p,px],[q,qx]]){f.rootDelta=f.x-old;if(!f.attack&&!f.stun&&!f.dodge&&!f.down&&f.y>=G-1)f.gait=(f.gait||0)+f.rootDelta*f.face;}
 for(let v of projectiles){v.life--;if(v.delay>0){v.delay--;continue}v.x+=v.vx;let target=fighters[1-v.p];if(Math.abs(v.x-target.x)<v.r+bodyHalf(target)*.75&&Math.abs(v.y-(target.y-(target.crouch?48:105)))<v.r+(target.crouch?25:55)){deal(fighters[v.p],target,v.dmg,v.super?36:22,v.super?90:44,v.super?'super':'projectile',v.x,v.y,v.dir);v.life=0}}
 projectiles=projectiles.filter(v=>v.life>0&&v.x>-100&&v.x<W+100);for(let v of particles){v.x+=v.vx;v.y+=v.vy;v.vy+=.3;v.life--}particles=particles.filter(v=>v.life>0);rings.forEach(r=>r.life--);rings=rings.filter(r=>r.life>0);if(shake>0)shake*=.8;
 if(mode==='Training'){for(let f of fighters)if(f.dead){f.hp=f.f.hp;f.dead=false;f.stun=0}p.energy=Math.min(100,p.energy+.6);q.hp=Math.min(q.f.hp,q.hp+.012)}
 else{if(timer>0)timer--;if(p.dead||q.dead)beginFinisher();else if(!timer)endRound()}
 if(frame-lastHud>=3){updateHUD();lastHud=frame;if(mode==='Training')$('trainingReadout').textContent='Combo '+p.combo+' · Damage '+p.comboDamage.toFixed(1)+' · Route '+p.routeStep+'/4 · '+comboText(p.f.id)+' · P1 '+(p.attack?p.attack.type+' '+p.attack.age+'/'+p.attack.total:'neutral')+' · P2 '+(q.stun?'hitstun '+q.stun:q.blockstun?'blockstun '+q.blockstun:'neutral')}
}
function draw(){if(screen!=='battle')return;ctx.save();ctx.clearRect(0,0,W,H);ctx.translate(shake>1?rnd(-shake,shake):0,shake>1?rnd(-shake,shake):0);cinemaCamera();ctx.imageSmoothingEnabled=false;let bg=image(arena(stage));if(ready(bg))ctx.drawImage(bg,0,0,W,H);else{ctx.fillStyle='#293c43';ctx.fillRect(0,0,W,H);ctx.fillStyle='#3e4439';ctx.fillRect(0,G,W,H-G)}
 if(superFlash>0&&!reduced){ctx.fillStyle='#111321';ctx.globalAlpha=superFlash/35;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}if(!reduced){ctx.fillStyle=ARENAS[stage][2];ctx.globalAlpha=.24;for(let i=0;i<18;i++){let x=(i*173+frame*(.15+(i%3)*.12))%W,y=100+(i*81+Math.sin(frame*.018+i)*23)%415;ctx.fillRect(x,y,2+(i%2),2+(i%2))}ctx.globalAlpha=1}let grad=ctx.createLinearGradient(0,0,0,170);grad.addColorStop(0,'#070d16cf');grad.addColorStop(1,'#070d1600');ctx.fillStyle=grad;ctx.fillRect(0,0,W,170);
 for(let v of projectiles){ctx.save();ctx.globalAlpha=v.delay? .3+Math.sin(frame*.3)*.16:.9;ctx.strokeStyle=v.color;ctx.fillStyle=v.color;ctx.lineWidth=4;ctx.beginPath();if(v.delay||v.kind==='trap'||v.kind==='storm'){ctx.ellipse(v.x,G-5,v.r,15,0,0,Math.PI*2);ctx.stroke();if(!v.delay&&v.kind==='storm'){ctx.fillRect(v.x-8,90,16,G-90);ctx.fillStyle='#fff8d4';ctx.fillRect(v.x-3,100,6,G-100)}}else{ctx.shadowBlur=reduced?0:20;ctx.shadowColor=v.color;ctx.arc(v.x,v.y,v.r,0,7);ctx.fill();ctx.fillStyle='#fff8db';ctx.beginPath();ctx.arc(v.x,v.y,v.r*.48,0,7);ctx.fill()}ctx.restore()}
 drawEntranceArt();for(let p of [...fighters].sort((a,b)=>(a.dead||a.down?-1:0)-(b.dead||b.down?-1:0)))drawRig(p);
 drawPowers();drawUltimates();drawComboFX();for(let r of rings){ctx.save();ctx.globalAlpha=r.life/22;ctx.strokeStyle=r.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(r.x,r.y,r.r*(1-r.life/27),0,7);ctx.stroke();ctx.restore()}for(let p of particles){ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,p.life/12);ctx.fillRect(p.x,p.y,p.size,p.size);if(p.life>8&&!reduced){ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*2,p.y-p.vy*2);ctx.stroke()}}ctx.globalAlpha=1;ctx.restore();drawCinema();
}
function togglePerf(){perfOn=!perfOn;perfFrames=[];perfLast=0;perfReportAt=0;$('perfReadout').hidden=!perfOn;$('perfToggle').textContent='Perf: '+(perfOn?'on':'off')}
function samplePerf(t){if(!perfOn||screen!=='battle'||document.hidden){perfLast=0;return}if(perfLast&&t>perfLast){perfFrames.push(t-perfLast);if(perfFrames.length>90)perfFrames.shift()}perfLast=t;if(t-perfReportAt>500&&perfFrames.length>10){perfReportAt=t;const sorted=[...perfFrames].sort((a,b)=>a-b),mean=perfFrames.reduce((a,b)=>a+b,0)/perfFrames.length;$('perfReadout').textContent=(1000/mean).toFixed(0)+' FPS · p95 '+sorted[Math.floor((sorted.length-1)*.95)].toFixed(1)+' ms · worst '+sorted[sorted.length-1].toFixed(0)+' ms · '+particles.length+' particles · '+Object.keys(images).length+' images · draw '+perfDraw.toFixed(1)+' ms · '+(Object.values(images).reduce((a,im)=>a+(ready(im)?im.naturalWidth*im.naturalHeight*4:0),0)/1048576).toFixed(1)+' MiB decoded art est.';}}
function loop(t){raf=requestAnimationFrame(loop);samplePerf(t);if(!last)last=t;accum=Math.min(100,accum+t-last);last=t;while(accum>=16.6667){sim();accum-=16.6667}if(perfOn&&typeof performance!=='undefined'){const start=performance.now();draw();perfDraw=perfDraw*.85+(performance.now()-start)*.15}else draw()}
const used=new Set(binds.flatMap(b=>Object.values(b)));window.addEventListener('keydown',e=>{if(screen!=='battle')return;if(e.target.closest?.('#voxPanel')&&/INPUT|SELECT|BUTTON/.test(e.target.tagName)&&!['Escape','F2'].includes(e.code))return;if(e.code==='Enter'&&!paused&&(phase==='intro'||phase==='finisher')){e.preventDefault();if(!e.repeat){if(phase==='intro')finishIntro();else finishCinema()}return}if(e.code==='F2'){e.preventDefault();if(!e.repeat)togglePerf();return}if(e.code==='Escape'){e.preventDefault();togglePause();return}if(used.has(e.code)){e.preventDefault();if(!keys.has(e.code)&&phase==='fight')pressed.add(e.code);keys.add(e.code)}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{resetKeys();if(screen==='battle'&&phase!=='result'&&!paused)togglePause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){resetKeys();if(screen==='battle'&&phase!=='result'&&!paused)togglePause()}});
function togglePause(){if(phase==='result')return;paused=!paused;resetKeys();$('pause').textContent=paused?'Resume':'Pause';$('callout').textContent=paused?'PAUSED':phase==='finisher'?cinema.name:phase==='intro'?'ROUND '+round:''}
$('titleScreen').querySelectorAll('[data-title]').forEach(b=>b.onclick=()=>{Sonoris.unlock();Sonoris.effect('block',1.4);showSelect(b.dataset.title)});$('titleBack').onclick=showTitle;$('titleHelp').onclick=()=>{Sonoris.unlock();$('titleScreen').hidden=true;$('helpScreen').hidden=false};$('helpBack').onclick=showTitle;
$('difficulty').onchange=e=>difficulty=+e.target.value;$('dummy').onchange=e=>dummy=e.target.value;$('resetDummy').onclick=resetRound;$('fillMeter').onclick=()=>{if(mode==='Training'&&fighters[0])fighters[0].energy=100};
$('music').onclick=()=>{Sonoris.unlock();musicOn=!musicOn;Sonoris.setMusic(musicOn);$('music').textContent='Music: '+(musicOn?'on':'off')};$('sfx').onclick=()=>{Sonoris.unlock();fxOn=!fxOn;Sonoris.setFX(fxOn);$('sfx').textContent='SFX: '+(fxOn?'on':'off')};function audioVolume(){Sonoris.volume(+$('musicVolume').value/100,+$('fxVolume').value/100)}$('musicVolume').oninput=audioVolume;$('fxVolume').oninput=audioVolume;
$('start').onclick=()=>{Sonoris.unlock();startMatch()};$('pause').onclick=togglePause;$('return').onclick=leave;$('quit').onclick=leave;
$('perfToggle').onclick=togglePerf;
$('skipCinema').onclick=()=>{if(paused)return;if(phase==='intro')finishIntro();else if(phase==='finisher')finishCinema()};
$('motion').onclick=()=>{reduced=!reduced;$('motion').textContent='Effects: '+(reduced?'reduced':'full')};
$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{$('fullscreen').textContent='Fullscreen unavailable'})};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen'});$('battleExit').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else leave()};
$('keystrip').innerHTML=['<b>P1</b> A/D move · W jump · S crouch','J/K/L light/medium/heavy','I guard · U dodge · O throw','P special · F power (40%) · G awakening (60%) · H ultimate (100%) · 1/2/3 invocations','<b>P2</b> arrows / numpad 1–9, 0 special','Controller: A/X/Y, B dodge, LB guard, RB throw, RT special'].map(s=>'<span>'+s+'</span>').join('');
$('touch').innerHTML='<div class="touch-group">'+['left','right','jump','crouch','guard','dodge'].map(a=>'<button data-touch="'+a+'">'+actionNames[a]+'</button>').join('')+'</div><div class="touch-group">'+['light','medium','heavy','throw','special','power','awaken','super','cov','ben','mal'].map(a=>'<button data-touch="'+a+'">'+actionNames[a]+'</button>').join('')+'<button id="touchSymbols">Sigils</button></div>';
$('touch').querySelectorAll('button').forEach(b=>{if(!b.dataset.touch)return;let k='0:'+b.dataset.touch;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);touchKeys.add(k);pressed.add(k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>touchKeys.delete(k)});
window.addEventListener('pointerdown',()=>Sonoris.unlock(),{once:true});renderSelect();showTitle();raf=requestAnimationFrame(loop);
