'use strict';
const Vestimenta=(()=>{
 const key='wilds-vestimenta-r34-v1';let prefs={};try{const j=JSON.parse(localStorage.getItem(key)||'{}');for(let i=0;i<36;i++)if(j[i]===true)prefs[i]=true}catch(e){}
 const path=id=>'vivens34-assets/costume-'+Math.floor(id/4)+'.webp';
 const unlocked=id=>Chronica.stats(id).wins>=3;
 const allowed=id=>unlocked(id)||mode==='Training';
 function enabled(p){return !!p.awaken||(p.i===1&&Ascensio.transformed(p))||Chronica.costume(p)||!!prefs[p.f.id]&&allowed(p.f.id)}
 function cell(p,row){const id=p.f.id,r=COSTUME_CELLS[id][row],im=image(path(id));return ready(im)?{im,rect:r,scale:236/COSTUME_CELLS[id][0][3],kind:'costume'}:null}
 function save(id){prefs[id]=!prefs[id];try{localStorage.setItem(key,JSON.stringify(prefs))}catch(e){}}
 function prewarm(){for(const p of fighters)image(path(p.f.id))}
 function draw(p){let a=p.attack,entry=introRender(p),moving=Math.abs(p.rootDelta||0)>.4||phase==='intro'&&entry.row===0,air=p.y<G-9,active=a&&a.age>=a.wind&&a.age<a.wind+(a.active||4),row=p.dead||p.down||p.crouch||p.guard||p.stun||p.blockstun?3:a?(active?2:a.age<a.wind?3:0):air?1:moving?Math.floor(Math.abs((p.gait||0)+(phase==='intro'?frame*3:0))/18)%2:0;
  if(p.won||p.attack?.type==='super'&&active)row=2;
  let c=cell(p,row);if(!c)return false;const [sx,sy,sw,sh,foot,root]=c.rect,sc=c.scale,flight=gliding(p)?22+Math.sin(frame*.075)*5:0,bob=moving&&!air&&!reduced?Math.abs(Math.sin((p.gait||0)*.07))*4:!reduced?Math.sin(frame*.055+p.i)*1.6:0;
  let x=entry.x,y=entry.y-flight-bob;if(a?.type==='myth'&&a.m.kind==='rush'&&['horse','horse8'].includes(a.m.motif)&&active)y-=55;
  Mythica.under(p);
  ctx.save();ctx.fillStyle='#080a0ba0';ctx.beginPath();ctx.ellipse(x,G+3,bodyHalf(p)*.64,9,0,0,7);ctx.fill();ctx.translate(x,y);ctx.globalAlpha=entry.alpha*(p.dodge?.66:1)*(p.invuln&&frame%6<3?.55:1);
  if(p.guard||p.armour){ctx.strokeStyle=p.guard?'#a8e9ff':p.f.color;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.face*(p.guard?bodyHalf(p):0),p.guard?-90:-8,p.guard?23:bodyHalf(p)+8,p.guard?75:15,0,0,7);ctx.stroke()}
  ctx.scale(p.face,1);
  if(p.dead||p.down){ctx.translate(0,-20);ctx.rotate(-1.36);ctx.translate(0,100)}
  else if(p.throwFX)ctx.rotate(.75*Math.sin((1-p.throwFX.life/p.throwFX.total)*Math.PI));
  else if(p.stun)ctx.rotate(-.10);else if(air)ctx.rotate(.075*(p.vy<0?1:-1));else if(active)ctx.rotate(.035);
  let activation=Ascensio.transformed(p)?1+(Ascensio.state.phase-1)*.045:p.awaken?1.055:1;
  ctx.scale(activation,activation);if(p.flash&&p.flash%2===1&&!reduced)ctx.globalAlpha*=.78;
  ctx.drawImage(c.im,sx,sy,sw,sh,-(root-sx)*sc,-(foot-sy)*sc,sw*sc,sh*sc);
  if(active&&!reduced&&!['power','awaken','cov','ben'].includes(a.type)){let f=(a.age-a.wind)/Math.max(1,a.active||3);ctx.strokeStyle=p.f.color;ctx.lineWidth=a.type==='heavy'?12:6;ctx.beginPath();ctx.ellipse(42,a.type==='sweep'?-37:-110,p.f.reach*.9,a.type==='launcher'?95:55,-.4,-1.3+f*.5,.2+f*1.2);ctx.stroke();ctx.strokeStyle='#fff7ce';ctx.lineWidth=2;ctx.stroke()}
  ctx.restore();if(p.combo>1&&frame-p.lastHit<48){ctx.fillStyle='#ffdf90';ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillText(p.combo+' HIT · '+Math.round(p.comboDamage),p.x,p.y-270)}return true
 }
 let previewToken=0;
 function preview(){let id=+$('chronicleChampion').value,canvas=$('costumePreview'),on=unlocked(id)&&$('chronicleCostume').checked,token=++previewToken;canvas.hidden=!on;$('chapterPortrait').hidden=on;if(!on)return;const im=new Image();im.onload=()=>{if(token!==previewToken||canvas.hidden)return;const [x,y,w,h]=COSTUME_CELLS[id][0],c=canvas.getContext('2d'),s=Math.min(318/h,318/w);c.clearRect(0,0,340,340);c.imageSmoothingEnabled=false;c.drawImage(im,x,y,w,h,(340-w*s)/2,330-h*s,w*s,h*s)};im.onerror=()=>{if(token===previewToken){canvas.hidden=true;$('chapterPortrait').hidden=false}};im.src=path(id)}
 function renderSelect(){for(const [i,el] of [...$('picks').querySelectorAll('[data-side]')].entries()){let id=selected[i],b=document.createElement('button');b.className='wardrobe-toggle'+(allowed(id)&&prefs[id]?' active':'');b.disabled=!allowed(id);b.textContent=allowed(id)?(prefs[id]?'◆ '+ASCENSIO_PROFILES[id][0]:'◇ Original costume · alternate available'):'🔒 Legendary costume · 3 wins';b.onclick=e=>{e.stopPropagation();save(id);renderSelectScreen()};el.append(b)}}
 function renderSelectScreen(){window.dispatchEvent(new Event('wardrobeSelection'))}
 return {enabled,cell,draw,prewarm,preview,unlocked,renderSelect,save,prefs,path}
})();
const Populus=(()=>{
 let excitement=0,lastAt=-1,clock=0,lastFrame=-1,drawCount=0,kind='full';
 try{kind=localStorage.getItem('wilds-crowd-detail')||'full'}catch(e){}if(!['full','low','off'].includes(kind))kind='full';$('crowdDetail').value=kind;
 $('crowdDetail').onchange=()=>{kind=$('crowdDetail').value;try{localStorage.setItem('wilds-crowd-detail',kind)}catch(e){}};
 function reset(){excitement=0;clock=0;lastFrame=-1;lastAt=-1;drawCount=0;if(kind!=='off')image('vivens34-assets/crowd.webp')}
 function react(x,big=false){excitement=Math.max(excitement,big?100:45);lastAt=x}
 function tick(){if(frame!==lastFrame&&screen==='battle'&&!paused){lastFrame=frame;clock++;excitement=Math.max(0,excitement-1);if(fighters.some(p=>p.attack?.type==='super'))excitement=Math.max(excitement,60)}}
 function draw(){drawCount=0;if(kind==='off')return;const im=image('vivens34-assets/crowd.webp');if(!ready(im))return;const [sx,sy,sw,sh]=CROWD_CELLS[stage],n=reduced||kind==='low'?2:4,t=clock;
  // Whole illustrated trios preserve the overlapping instruments, hands and flags.
  // Plant the feet; animate torso lean, rhythmic cheering and reaction by group.
  for(let i=0;i<n;i++){const side=i%2,rank=Math.floor(i/2),height=rank?64:88,scale=height/sh,x=side?W-(rank?244:100):(rank?244:100),y=G-(rank?144:91),reacting=excitement>0&&(Math.abs(x-lastAt)<420||excitement>55),amp=reduced?0:reacting?.055:.019,lean=Math.sin(t*(reacting?.15:.067)+i*1.7)*amp;
   ctx.save();ctx.globalAlpha=rank?.81:.94;ctx.fillStyle='#0a0c0a64';ctx.beginPath();ctx.ellipse(x,y+1,sw*scale*.38,4,0,0,7);ctx.fill();ctx.translate(x,y);ctx.scale(side?-1:1,1);ctx.rotate(lean);ctx.scale(1,1+(reduced?0:Math.sin(t*(reacting?.17:.057)+i)*amp));ctx.drawImage(im,sx,sy,sw,sh,-sw*scale/2,-height,sw*scale,height);ctx.restore();drawCount+=3
  }
 }
 return {reset,react,tick,draw,get drawCount(){return drawCount},get excitement(){return excitement}}
})();
const Ascensio=(()=>{
 let state=null;const cap=6;
 const stats={phases:0,patterns:0,hits:0,blocked:0,missed:0,peak:0};
 function reset(){state=null;$('bossHUD').hidden=true;if(mode!=='Training'&&mode!=='Arcade')return;
  const rehearse=mode==='Training'&&$('bossRehearsal').checked,kind=rehearse?'final':mode==='Arcade'?Chronica.bossKind():null;if(!kind)return;
  const q=fighters[1];if(rehearse){q.f={...q.f,hp:Math.round(q.f.hp*1.19)};q.hp=q.f.hp;q.energy=40}
  state={q,kind,profile:ASCENSIO_PROFILES[q.f.id],thresholds:kind==='mid'?[.50]:[.68,.34],phase:1,clock:0,next:230,events:[],base:{...q.f},rehearse,transition:0,sequence:0,notice:'',noticeUntil:0};image(Vestimenta.path(q.f.id));hud()
 }
 function transformed(p){return !!state&&state.q===p&&state.phase>1}
 function afterHit(p,q,r,oldLethal){if(!state||q!==state.q||p===q||!['hit','block'].includes(r)||phase!=='fight')return;
  const s=state,ratio=s.thresholds[s.phase-1];if(ratio===undefined){if(q.dead&&s.rehearse){s.complete=true;s.events.length=0;hud()}return}if(q.hp>q.f.hp*ratio)return;
  q.hp=q.f.hp*ratio;q.dead=false;lastLethal=oldLethal;s.phase++;s.events.length=0;s.transition=80;s.next=s.clock+122;s.sequence=0;stats.phases++;
  q.attack=null;q.throwFX=null;q.stun=q.blockstun=q.down=q.juggle=q.guardBreak=q.vx=q.vy=0;q.y=G;q.guard=false;q.dodge=0;q.invuln=85;q.energy=Math.min(100,q.energy+20);q.guardMeter=Math.max(45,q.guardMeter);
  // No healing beyond the visible phase boundary. Later phases accelerate within bounded limits.
  q.f={...s.base,power:s.base.power*(1+(s.phase-1)*.05),spd:s.base.spd*(1+(s.phase-1)*.06)};
  Populus.react(q.x,true);ring(q.x,G-100,q.f.color,150);spawn(q.x,G-100,q.f.color,32);Sonoris.effect('gong',.95);setCall(s.profile[s.phase===2?1:3].toUpperCase(),85);updateHUD()
 }
 function event(kind,x,y,delay,r,dir=1,extra={}){const s=state;if(s.events.length>=cap)return;s.events.push({kind,x,y,fire:s.clock+delay,r,dir,life:0,hit:false,...extra});stats.peak=Math.max(stats.peak,s.events.length)}
 function schedule(){const s=state,q=s.q,p=fighters[0],kind=s.phase===1?s.profile[2]:s.profile[s.phase===2?2:4],dir=p.x>=q.x?1:-1,px=clamp(p.x,105,W-105),wind=s.phase===3?52:70;s.sequence++;stats.patterns++;s.next=s.clock+(s.phase===1?295:s.phase===2?230:185);
  if(kind==='ward'){event('ward',q.x,G,wind,120,dir);return}
  if(['charge','rush','dragon','beasts','clones','volley','winds','lances'].includes(kind)){
   const side=dir>0?clamp(q.x,75,W-75):clamp(q.x,75,W-75),speed=kind==='rush'?15:kind==='dragon'?11:kind==='winds'?10:kind==='volley'?13:kind==='lances'?16:9;
   const n=kind==='clones'||kind==='volley'||kind==='winds'?3:kind==='beasts'||kind==='lances'?2:1;
   for(let i=0;i<n;i++) {let d=kind==='clones'&&i===1?-dir:dir;let x=kind==='clones'&&i===1?(d>0?35:W-35):side;let y=kind==='volley'||kind==='winds'?G-[44,120,180][i]:G-45;event(kind,x,y,wind+i*15,kind==='dragon'?62:kind==='charge'?59:kind==='beasts'?49:38,d,{speed,travel:true,life:Math.ceil(W/speed)+10})}return
  }
  if(kind==='solar'){event(kind,px,G-128,wind,55,dir,{beam:true});return}
  let n=kind==='pillars'||kind==='stars'?3:kind==='roots'||kind==='quakes'?2:1;
  for(let i=0;i<n;i++){const offset=n===3?(i-1)*210:n===2?(i===0?0:dir*235):0;event(kind,clamp(px+offset,88,W-88),G,wind+(kind==='stars'?i*10:0),kind==='eclipse'?145:kind==='cloud'?118:kind==='quakes'?105:80,dir)}
 }
 function hurt(e,p,q){const kind=e.kind==='solar'?'projectile':['roots','quakes'].includes(e.kind)?'sweep':e.kind==='cloud'?'airstrike':'special',dir=e.travel?e.dir:Math.sign(p.x-e.x)||q.face;
  const r=deal(q,p,state.phase===3?13:10,18,36,kind,p.x,p.y-95,dir);if(r==='hit')stats.hits++;else if(r==='block'||r==='parry'||r==='counter')stats.blocked++;else stats.missed++;
 }
 function tick(){let s=state;if(!s||s.complete||s.q!==fighters[1]||phase!=='fight'||paused||s.q.dead)return;s.clock++;if(s.transition>0){s.transition--;return}let q=s.q,p=fighters[0];if(s.clock>=s.next&&!s.events.length)schedule();
  for(const e of s.events){if(s.clock<e.fire)continue;
   if(!e.fired){e.fired=true;if(e.kind==='ward'){q.guardMeter=Math.min(100,q.guardMeter+18);q.armour=85;q.counter=45;ring(q.x,G-90,q.f.color,85);e.done=true;continue}if(!e.travel){ring(e.x,e.kind==='solar'?G-125:G-18,q.f.color,e.r);spawn(e.x,G-50,q.f.color,14);Sonoris.effect('blast',.75)}}
   if(e.travel){let old=e.x;e.x+=e.dir*e.speed;e.life--;if(!e.hit&&Math.abs(p.x-(e.x+old)/2)<e.r+bodyHalf(p)*.65&&Math.abs((p.y-(p.crouch?49:90))-e.y)<e.r+35){e.hit=true;hurt(e,p,q)}if(e.life<=0||e.x<-100||e.x>W+100)e.done=true}
   else{if(!e.hit){e.hit=true;let hit=e.beam?Math.abs(p.y-(p.crouch?45:100)-e.y)<46:Math.abs(p.x-e.x)<e.r+bodyHalf(p)*.45&&(!['roots','quakes','cloud','eclipse'].includes(e.kind)||p.y>G-65);if(hit)hurt(e,p,q);else stats.missed++}if(s.clock-e.fire>18)e.done=true}
  }s.events=s.events.filter(e=>!e.done);hud()
 }
 function hud(){const el=$('bossHUD');if(!state||screen!=='battle'){el.hidden=true;return}el.hidden=false;const s=state,name=s.phase===1?'Mortal form':s.profile[s.phase===2?1:3],cue=s.complete?'REHEARSAL COMPLETE · Reset positions to repeat':s.transition?'TRANSFORMATION · stay clear':s.events.length?ASCENSIO_GUIDE[s.events[0].kind]:s.phase===1?'Break the first health threshold':'Watch for the next invocation';
  const title=s.q.f.name+' · '+s.phase+'/'+(s.thresholds.length+1)+' · '+name;if(s.hudName!==title){$('bossPhase').textContent=title;s.hudName=title}if(s.hudCue!==cue){$('bossCue').textContent=cue;s.hudCue=cue}
  if(s.hudPhase===s.phase)return;s.hudPhase=s.phase;el.dataset.kind=s.kind;const html=Array.from({length:s.thresholds.length+1},(_,i)=>'<i class="'+(i+1===s.phase?'current':i+1<s.phase?'past':'')+'"></i>').join('');if($('bossSegments').innerHTML!==html)$('bossSegments').innerHTML=html
 }
 function paint(){let s=state;if(!s||phase!=='fight')return;let q=s.q;for(const e of s.events){let warning=!e.fired,frac=warning?clamp(1-(e.fire-s.clock)/75,0,1):1;ctx.save();ctx.strokeStyle=warning?'#ffbf66':q.f.color;ctx.fillStyle=warning?'#e7a24444':q.f.color+'66';ctx.lineWidth=warning?3:6;ctx.globalAlpha=warning?.82:.9;
   if(e.kind==='ward'){ctx.beginPath();ctx.ellipse(q.x,G-90,72,100,0,0,7);ctx.stroke()}
   else if(e.travel){if(warning){ctx.fillRect(e.dir>0?e.x:0,e.y-5,e.dir>0?W-e.x:e.x,10);ctx.beginPath();ctx.moveTo(e.x,e.y-30);ctx.lineTo(e.x+e.dir*46,e.y);ctx.lineTo(e.x,e.y+30);ctx.stroke()}else{ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*1.4,e.r*.62,0,0,7);ctx.fill();ctx.stroke();if(!reduced&&e.kind==='clones'){const c=Vestimenta.cell(q,2);if(c){const [sx,sy,sw,sh,foot,root]=c.rect,sc=c.scale*.57;ctx.save();ctx.translate(e.x,G);ctx.scale(e.dir,1);ctx.globalAlpha=.8;ctx.drawImage(c.im,sx,sy,sw,sh,-(root-sx)*sc,-(foot-sy)*sc,sw*sc,sh*sc);ctx.restore()}}else if(!reduced&&(e.kind==='dragon'||e.kind==='beasts'||e.kind==='charge'))drawSceneEmblem(q.f.id,e.x,e.y-18,e.r*2.7,.88,e.dir,0);else{ctx.fillStyle='#fff6bc';ctx.fillRect(e.x-e.r/2,e.y-3,e.r,6)}}}
   else if(e.beam){ctx.fillRect(0,e.y-(warning?6:23),W,warning?12:46);ctx.strokeRect(0,e.y-22,W,44)}
   else{ctx.beginPath();ctx.ellipse(e.x,G-7,e.r,17,0,0,7);ctx.fill();ctx.stroke();if(!warning&&['pillars','stars','eclipse','cloud'].includes(e.kind)){ctx.globalAlpha=.55*(1-(s.clock-e.fire)/20);ctx.fillRect(e.x-e.r*.35,90,e.r*.7,G-90);if(!reduced)drawSceneEmblem(q.f.id,e.x,G-130,e.r*2,.75,1,0)}}
   if(warning&&!e.travel&&!e.beam&&e.kind!=='ward'){ctx.fillStyle='#ffe5a6';ctx.fillRect(e.x-e.r*.75,G-40,e.r*1.5*frac,4)}ctx.restore()
  }}
 function aura(p){if((!transformed(p)&&!p.awaken)||p.dead)return;let s=transformed(p)?state:{clock:frame,phase:2,transition:0},t=s.clock,sz=s.phase===3?135:98,x=p.x,y=p.y-115;ctx.save();ctx.globalAlpha=.5+(s.transition>0?.24:0);ctx.strokeStyle=p.f.color;ctx.lineWidth=s.phase===3?5:3;ctx.beginPath();ctx.ellipse(x,G-4,sz*.7,18,0,0,7);ctx.stroke();ctx.beginPath();ctx.arc(x,y,sz,-Math.PI,0);ctx.stroke();if(!reduced){ctx.globalAlpha=.28;for(let k=0;k<(s.phase===3?8:5);k++){let a=t*.012+k*6.283/(s.phase===3?8:5);ctx.fillStyle=p.f.color;ctx.fillRect(x+Math.cos(a)*sz,y+Math.sin(a)*sz,5,5)}if(s.transition>0||s.phase===3||p.awaken)drawSceneEmblem(p.f.id,x,y-35,sz*2.1,s.transition>0?.60:.23,p.face,0)}ctx.restore()}
 function leave(){state=null;$('bossHUD').hidden=true}
 return {reset,afterHit,tick,paint,aura,hud,transformed,leave,stats,get state(){return state}}
})();
const r34Reset=resetRound;resetRound=function(){r34Reset();Ascensio.reset();Populus.reset();Vestimenta.prewarm();updateHUD()};$('resetDummy').onclick=resetRound;$('bossRehearsal').onchange=()=>{if(mode==='Training'&&screen==='battle')resetRound()};
const r34AI=ai;ai=function(p,q){if(Ascensio.state?.q===p&&Ascensio.state.transition>0)return {};return r34AI(p,q)};
const r34Sim=sim;sim=function(){let f=frame,freeze=hitstop;r34Sim();if(frame>f&&!freeze){Populus.tick();Ascensio.tick()}};
const r34Rig=drawRig;drawRig=function(p){Ascensio.aura(p);if(!Vestimenta.enabled(p)||!Vestimenta.draw(p))r34Rig(p)};
const r34Hybrid=hybridCell;hybridCell=function(p,pose){if(pose&&Vestimenta.enabled(p)){let c=Vestimenta.cell(p,pose.action!==undefined?2:0);if(c)return c}return r34Hybrid(p,pose)};
const r34Backdrop=Vivens.backdrop;Vivens.backdrop=function(){r34Backdrop();Populus.draw()};
const r34Telegraph=Vivens.telegraph;Vivens.telegraph=function(){r34Telegraph();Ascensio.paint()};
const r34Deal=deal;deal=function(p,q,dmg,stun,knock,kind,x=q.x,y=q.y-115,dir=p.face){let r=r34Deal(p,q,dmg,stun,knock,kind,x,y,dir);if(r==='hit'||r==='parry')Populus.react(x,kind==='super'||kind==='ultimate'||q.dead);return r};
const r34Select=renderSelect;renderSelect=function(){r34Select();Vestimenta.renderSelect()};window.addEventListener('wardrobeSelection',()=>renderSelect());
const r34Title=showTitle;showTitle=function(){Ascensio.leave();r34Title()};$('titleBack').onclick=showTitle;$('helpBack').onclick=showTitle;
const r34Leave=leave;leave=function(){Ascensio.leave();r34Leave()};$('return').onclick=leave;$('quit').onclick=leave;
for(const key of ['chronicleChampion','chronicleKind','chronicleRegion','chronicleCostume'])$(key).addEventListener('change',()=>Vestimenta.preview());
for(const key of ['chronicleButton','tournamentButton','galleryButton','chapterFinish'])$(key).addEventListener('click',()=>Vestimenta.preview());
const r34HUD=updateHUD;updateHUD=function(){r34HUD();Ascensio.hud()};renderSelect();
