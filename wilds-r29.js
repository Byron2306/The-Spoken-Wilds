'use strict';
// R28/R29: preserve the proven hybrid atlases, input mappings, voice gates and fixed timestep.
// All additions are bounded and reset naturally with new fighter instances.
const Martial=(()=>{
 const profiles=[
 ['Chariot breaker',.82,.24,.18,.26],['Spear pursuit',.90,.15,.24,.20],['Briar control',.40,.72,.12,.18],['Mounted skirmisher',.65,.24,.64,.16],
 ['Shield formation',.52,.60,.16,.40],['Royal grappler',.81,.18,.09,.95],['Storm zoning',.42,.81,.18,.18],['Aerial hunt',.68,.22,.87,.18],
 ['Chariot flank',.77,.29,.23,.32],['Scroll trap',.34,.86,.17,.12],['Solar keepaway',.38,.95,.12,.09],['Lioness pressure',.97,.09,.22,.30],
 ['Spartan counter',.56,.86,.17,.49],['Wrestling pressure',.85,.23,.08,.98],['Precision archer',.39,.91,.21,.10],['Aegis tactician',.68,.93,.31,.42],
 ['Axe assault',.92,.10,.19,.48],['Blade punish',.77,.48,.24,.30],['Raven deception',.65,.72,.43,.19],['Falcon spacing',.46,.67,.71,.11],
 ['Royal discipline',.47,.74,.18,.36],['Hammer grappler',.80,.21,.09,.87],['Oath defender',.41,.83,.16,.22],['Shadow ambush',.78,.52,.64,.32],
 ['Elephant formation',.59,.69,.11,.52],['Gandiva precision',.49,.87,.25,.13],['Many-armed assault',.81,.42,.36,.34],['Thunder pursuit',.65,.77,.16,.26],
 ['Terracotta control',.44,.88,.12,.35],['Cloud acrobat',.84,.20,.96,.20],['Dawn zoning',.35,.93,.22,.10],['Wheel assault',.91,.15,.82,.27],
 ['Eagle counter',.63,.85,.22,.58],['Ritual ward',.36,.90,.19,.15],['Feathered aerial',.72,.31,.83,.21],['Mirror ambush',.83,.54,.62,.29]
 ].map(([name,punish,control,air,grapple],id)=>({id,name,punish,control,air,grapple}));
 const states=new WeakMap(),fx=[];let results={hits:0,blocks:0,parries:0,breaks:0,cancels:0,decisions:0,punishes:0,antiAir:0,throws:0,pressure:0};
 function state(p){if(!states.has(p))states.set(p,{guard:0,air:0,attack:0,seen:null,observed:null,observeAt:frame,lastMove:-999,lastDamage:frame,health:p.hp,opponentHealth:null,stalled:0,commitUntil:0});return states.get(p)}
 function observe(p,q){const m=state(p);if(frame>=m.observeAt){m.guard=m.guard*.82+(q.guard? .18:0);m.air=m.air*.82+(q.y<G-25?.18:0);m.attack=m.attack*.82+(q.attack && q.attack.age>=q.attack.wind ? .18 : 0);m.observed={frame,guard:q.guard,air:q.y<G-25,recovering:q.attack&&q.attack.age>=q.attack.wind+(q.attack.active||0),windup:q.attack&&q.attack.age<q.attack.wind};m.observeAt=frame+[13,9,6][clamp(difficulty,0,2)]}if(m.opponentHealth===null||q.hp<m.opponentHealth||p.hp<m.health){m.lastDamage=frame}m.health=p.hp;m.opponentHealth=q.hp;return m}
 function adapt(p,q,base,readyToAct=p.aiWait<=1){if(mode==='Training'&&dummy!=='cpu')return base;const m=observe(p,q),t=profiles[p.f.id];if(!t||p.attack||p.stun||p.dodge||p.down||p.guardBreak||p.blockstun||p.jumpPrep||p.landing>2||p.y<G-12)return base;
 const d=Math.abs(p.x-q.x),gap=bodyGap(p,q),tow=p.x<q.x?'right':'left',away=tow==='left'?'right':'left',dy=Math.abs(p.y-q.y),lev=clamp(difficulty,0,2);
 const inReach=k=>d<=hitReach(p,q,{...attacks[k],type:k})-3&&dy<102;
 if(q.invuln||q.down||q.dead)return base;
 // Respect active defensive choices; do not read future player commands.
 if(base.guard||base.dodge||base.jump||p.aiGuard>0)return base;
 if(frame<m.commitUntil)return base;
 const chance=(v)=>Math.random()<v*[.38,.69,1][lev], decide=(key,kind)=>{m.commitUntil=frame+10;p.aiWait=Math.max(6,p.aiWait);p.aiAct=key;results.decisions++;results[kind]++;return {[key]:true}};
 if(readyToAct&&m.guard>.42&&inReach('throw')&&dy<18&&chance(t.grapple))return decide('throw','throws');
 if(readyToAct&&m.observed?.air&&q.y<G-25&&inReach('launcher')&&chance(t.air))return {...decide('heavy','antiAir'),crouch:true};
 if(readyToAct&&m.observed?.recovering&&inReach('heavy')&&chance(t.punish))return decide('heavy','punishes');
 // After a long quiet spell, force funded pressure or approach; never an unbounded evade loop.
 if(frame-m.lastDamage>100+Math.round(100*t.control)&&d>gap+12&&base[away]){p.aiRetreat=0;results.pressure++;return {[tow]:true}}
 return base}
 function effect(x,y,dir,color,kind){if(fx.length>=18)fx.shift();fx.push({x,y,dir,color,kind,start:frame,ttl:kind==='break'?22:kind==='parry'?18:14})}
 function paint(){if(reduced||screen!=='battle'||phase!=='fight')return;ctx.save();for(let n=fx.length-1;n>=0;n--){let f=fx[n],age=frame-f.start;if(age<0||age>f.ttl){fx.splice(n,1);continue}const k=age/f.ttl;ctx.globalAlpha=(1-k)*.85;ctx.translate(f.x,f.y);ctx.scale(f.dir,1);ctx.strokeStyle=f.color;ctx.lineWidth=3+5*(1-k);for(let j=0;j<5;j++){let angle=(j-2)*.42;ctx.beginPath();ctx.moveTo(Math.cos(angle)*12*k,Math.sin(angle)*12*k);ctx.lineTo(Math.cos(angle)*(32+78*k),Math.sin(angle)*(32+78*k));ctx.stroke()}ctx.scale(f.dir,1);ctx.translate(-f.x,-f.y)}ctx.restore()}
 function reset(){fx.length=0}
 return {profiles,adapt,effect,paint,reset,results};
})();
const r29AI=ai;ai=function(p,q){const ready=p.aiWait<=1;return Martial.adapt(p,q,r29AI(p,q),ready)};
const r29Deal=deal;deal=function(p,q,dmg,stun,knock,kind,x=q.x,y=q.y-115,dir=p.face){const was=q.guardBreak;const punish=q.attack&&!q.attack.landed&&q.attack.age>=q.attack.wind+(q.attack.active||0)&&!q.guard&&!q.counter&&['light','medium','heavy','sweep','launcher','airstrike','throw'].includes(kind);if(punish)dmg*=1.08;const r=r29Deal(p,q,dmg,stun,knock,kind,x,y,dir);if(r==='hit'||r==='block'||r==='parry'){
 const k=!was&&q.guardBreak?'break':r==='parry'?'parry':r==='block'?'block':kind==='launcher'?'launch':['heavy','super','ultimate','power','throw','grab'].includes(kind)?'heavy':'light';
 Martial.results[r==='hit'?'hits':r==='block'?'blocks':'parries']++;if(k==='break')Martial.results.breaks++;
 if(punish&&r==='hit')setCall('PUNISH',24);Martial.effect(x,y,dir,k==='parry'?'#e2fbff':k==='break'?'#fff5b0':p.f.color,k);
 if(['break','parry','launch','heavy'].includes(k))PerfectaFX.play(k);
 }return r};
const r29Step=step;step=function(p,q,a){const old=p.attack;const eligible=old?.landed&&old.age>=old.wind+(old.active||0)&&!p.stun&&!p.blockstun;
 // A clean normal hit can cancel directly to a full-meter ultimate during recovery.
 // No free meter, no cancelled whiffs, no linguistic prompts required.
 if(eligible&&['light','medium','heavy','sweep','launcher','airstrike'].includes(old.type)&&p.energy>=100&&p.y>=G-1&&(a.super||p.buffer.super>=frame)){
  p.attack=null;if(begin(p,'super')){delete p.buffer.super;a.super=false;if(p.i===0&&typeof symbolCastConfirmed==='function')symbolCastConfirmed('super')}else p.attack=old;
 }
 r29Step(p,q,a);if(eligible&&p.attack&&p.attack!==old&&p.attack.age<=1){Martial.results.cancels++;if(!reduced)Martial.effect(p.x+p.face*70,p.y-94,p.face,p.f.color,'cancel');}};
// Add hand-authored direction-dependent anticipation/recovery slashes and
// landing compression around the original hybrid art without replacing poses.
const r29Rig=drawRig;drawRig=function(p){if(reduced||phase!=='fight'){r29Rig(p);return}const a=p.attack;ctx.save();
 if(p.landing>3&&p.y>=G-1&&!p.attack&&!p.down){const amount=(p.landing-3)*.009;ctx.translate(p.x,p.y);ctx.scale(1+amount,1-amount);ctx.translate(-p.x,-p.y)}
 r29Rig(p);ctx.restore();
 if(a&&['light','medium','heavy','sweep','launcher','airstrike'].includes(a.type)&&a.age>=a.wind&&a.age<a.wind+(a.active||0)){const d=p.face, t=(a.age-a.wind+1)/Math.max(1,a.active);ctx.save();ctx.globalAlpha=.30*(1-t);ctx.strokeStyle=p.f.color;ctx.lineWidth=a.type==='heavy'?9:5;ctx.beginPath();const y=p.y-(a.type==='sweep'?35:100),r=bodyHalf(p)+48;ctx.translate(p.x,y);ctx.scale(d,1);ctx.ellipse(r*.45,0,r,45,.25,-1.25,1.25);ctx.stroke();ctx.restore()}
};
const r29Draw=draw;draw=function(){r29Draw();Martial.paint()};
const r29Reset=resetRound;resetRound=function(){Martial.reset();r29Reset()};
const r29Title=showTitle;showTitle=function(){Martial.reset();r29Title()};$('titleBack').onclick=showTitle;$('helpBack').onclick=showTitle;
const r29Leave=leave;leave=function(){Martial.reset();r29Leave()};$('return').onclick=leave;$('quit').onclick=leave;
// Training display: frame data comes from live state, no hard-coded damage claims.
const r29Hud=updateHUD;updateHUD=function(){r29Hud();const p=fighters[0],q=fighters[1];if(p&&q){const el=$('martialReadout');if(el)el.textContent=mode==='Training'?'Frame data · '+(p.attack?p.attack.type+' '+p.attack.age+'/'+p.attack.total:'neutral')+' · '+(p.attack?.landed?'hit confirmed':'')+' · CPU '+Martial.profiles[q.f.id].name+' · Cancels '+Martial.results.cancels:''}};
const r29Vox=voxStart;voxStart=async function(kind){PerfectaFX.stop();return r29Vox(kind)};$('voxPush').onclick=()=>voxMode==='push'?voxFinish():voxStart('push');$('voxHands').onclick=()=>voxStart('hands');
