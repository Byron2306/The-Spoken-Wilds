'use strict';
// R33: additive, fixed-step techniques. All damage passes through the original
// deal() gate (guard/parry/dodge/armour/scaling/KO). No new audio or art downloads.
const Mythica=(()=>{
 const entities=[],stats={casts:0,hits:0,blocks:0,whiffs:0,cpu:0,peak:0};
 const profiles={rush:[14,24,16],lance:[13,7,19],trap:[18,5,17],ward:[12,5,15],surge:[16,5,20],summon:[19,6,19],volley:[12,6,16],quake:[16,8,22],beam:[23,6,20],leap:[10,31,12],cloud:[10,36,14],clones:[22,6,22],veil:[10,18,15],counter:[9,4,15]};
 const cooldown={ward:300,surge:360,counter:250,clones:280,cloud:180,veil:180};
 const state=new WeakMap();function s(p){if(!state.has(p))state.set(p,{ready:[0,0],last:-1000});return state.get(p)}
 function eligible(p,k){const m=MYTHICA_MOVES[p.f.id]?.[k];return !!(m&&screen==='battle'&&phase==='fight'&&!paused&&!p.dead&&!p.attack&&!p.stun&&!p.dodge&&!p.down&&!p.blockstun&&!p.guardBreak&&!p.jumpPrep&&p.landing<=2&&p.y>=G-12&&p.energy>=m.cost&&frame>=s(p).ready[k])}
 function start(p,k){if(!eligible(p,k))return false;const m=MYTHICA_MOVES[p.f.id][k],[wind,active,recover]=profiles[m.kind];p.energy-=m.cost;s(p).ready[k]=frame+(cooldown[m.kind]||150);s(p).last=frame;stats.casts++;
  p.attack={type:'myth',age:0,wind,active,total:wind+active+recover,landed:false,hit:false,m,k,dir:p.face,origin:p.x};p.guard=false;p.guardHeld=false;p.crouch=false;p.vx=0;p.dash=0;
  if(p.i===0||mode==='Local versus')setCall(m.name,55);Sonoris.effect('spell',.9);return true}
 function hurt(p,q,a,damage,x,y,kind='power'){
  const dir=x===q.x?a.dir:(q.x>x?1:-1);
  const r=deal(p,q,damage,kind==='airstrike'?24:22,kind==='sweep'?30:40,kind,q.x,q.y-100,dir);
  if(r==='hit')stats.hits++;else if(r==='block'||r==='parry')stats.blocks++;
  return r
 }
 function within(p,q,a,range,dy=110){return (q.x-p.x)*a.dir>=-18&&Math.abs(q.x-p.x)<=Math.max(bodyGap(p,q)+12,range)&&Math.abs(p.y-q.y)<dy}
 function add(p,q,a,kind,delay=0,offset=0,dmg=a.m.dmg){
  if(entities.length>=12||entities.filter(e=>e.owner===p).length>=6)return;
  const m=a.m,speed=kind==='beam'?22:kind==='clone'?10:kind==='summon'?8:12;
  const target=boundX(p.x+a.dir*Math.min(m.range,Math.max(bodyGap(p,q),Math.abs(q.x-p.x))));
  let x=kind==='trap'?target:boundX(p.x+a.dir*(42+offset));
  entities.push({owner:p,kind,m,x,y:kind==='trap'?G-70:kind==='summon'||kind==='clone'?G-96:p.y-105-(offset%2?55:0),dir:a.dir,delay,life:kind==='trap'?65:Math.ceil(m.range/speed)+20,age:0,dmg,range:m.range,origin:x,speed,spent:false,fade:0});stats.peak=Math.max(stats.peak,entities.length)
 }
 function tick(p,q,a){const m=a.m,t=++a.age-a.wind;
  if(t===0){
   $('subtitle').textContent=p.f.name+' · '+m.name;subtitleTTL=105;ring(p.x,p.y-95,p.f.color,100);
   switch(m.kind){
    case 'ward':p.guardMeter=Math.min(100,p.guardMeter+30);p.armour=Math.max(p.armour,95);break;
    case 'surge':p.buff=Math.max(p.buff,180);p.armour=Math.max(p.armour,110);break;
    case 'counter':p.counter=45;break;
    case 'trap':add(p,q,a,'trap',25);break;
    case 'summon':add(p,q,a,'summon');break;
    case 'beam':add(p,q,a,'beam');break;
    case 'volley':add(p,q,a,'bolt',0,0);add(p,q,a,'bolt',13,1);break;
    case 'clones':for(let i=0;i<3;i++)add(p,q,a,'clone',i*15,-i*23);break;
   }
  }
  if(t>=0&&t<a.active){
   if(m.kind==='rush'||m.kind==='veil'){
    let sign=m.kind==='veil'?-1:1;p.x=moveRoot(p,q,p.x+a.dir*sign*(m.kind==='veil'?11:13));if(m.kind==='veil')p.invuln=Math.max(p.invuln,3);
   }
   if(m.kind==='leap'||m.kind==='cloud'){
    // Actual hurtbox follows flight, rather than a painted cloud under walking feet.
    const frac=(t+1)/a.active,alt=(m.kind==='cloud'?205:152)*Math.sin(Math.PI*frac);
    p.y=G-alt;p.vy=0;p.x=moveRoot(p,q,p.x+a.dir*(m.kind==='cloud'?10:8));p.landing=0;
   }
   if(!a.hit&&['rush','lance','quake','leap','cloud'].includes(m.kind)){
    const fly=m.kind==='leap'||m.kind==='cloud',strike=fly?t>a.active*.62:m.kind==='rush'?t>=3:t>=1;
    if(strike&&within(p,q,a,m.kind==='lance'?m.range:m.kind==='quake'?m.range:bodyGap(p,q)+48,fly?125:100)){
     const r=hurt(p,q,a,m.dmg,p.x,p.y,fly?'airstrike':m.kind==='quake'?'sweep':'power');a.hit=true;a.landed=r==='hit';}
   }
  }
  if(a.age>=a.total){if(!a.hit&&['rush','lance','quake','leap','cloud'].includes(m.kind))stats.whiffs++;p.attack=null}
 }
 function advance(){for(let i=entities.length-1;i>=0;i--){let e=entities[i],p=e.owner,q=fighters[1-p.i];
  if(!fighters.includes(p)||!q||p.dead||q.dead){entities.splice(i,1);continue}
  if(e.delay>0){e.delay--;continue}
  e.age++;if(e.spent){if(++e.fade>9)entities.splice(i,1);continue}
  e.life--;if(e.kind!=='trap')e.x+=e.speed*e.dir;
  const radius=e.kind==='trap'?72:e.kind==='beam'?42:e.kind==='summon'?55:e.kind==='clone'?37:26;
  const near=Math.abs(e.x-q.x)<radius+bodyHalf(q)*.7&&Math.abs(e.y-(q.y-(q.crouch?48:100)))<radius+44;
  if(near){const r=hurt(p,q,e,e.dmg,e.x,e.y,'power');if(r){e.spent=true;e.fade=0}}
  if(e.life<=0||Math.abs(e.x-e.origin)>e.range||e.x<-70||e.x>W+70){entities.splice(i,1)}
 }}
 function cpu(p,q,a,ready){if(mode==='Training'&&dummy!=='cpu'||!ready||a.guard||a.dodge||a.jump||q.dead||q.down||q.invuln||frame-s(p).last<140||Math.random()>.18+[0,.10,.20][clamp(difficulty,0,2)])return a;
  const d=Math.abs(p.x-q.x), choices=[0,1].filter(k=>{if(!eligible(p,k))return false;let m=MYTHICA_MOVES[p.f.id][k];if(m.kind==='ward')return p.guardMeter<55;if(m.kind==='surge')return d<280&&!p.buff;if(m.kind==='counter')return !!q.attack&&d<230;if(m.kind==='veil')return d<210&&p.hp<p.f.hp*.55;return d<=m.range+35&&d>bodyGap(p,q)-20});
  if(!choices.length)return a;
  const k=choices[Math.floor(Math.random()*choices.length)];p.aiWait=20;stats.cpu++;return {[k?'myth2':'myth1']:true}
 }
 function reset(){entities.length=0}
 const artRects={cloud:[0,90,352,190],dragon:[355,42,360,274],horse8:[718,35,365,278],horse:[1084,40,364,279],raven:[25,380,321,296],lion:[352,408,363,248],jaguar:[718,470,361,183],bull:[1081,427,367,222],elephant:[0,731,385,332],owl:[385,733,319,311],stag:[706,711,365,350],soldier:[1073,735,375,330]};
 const artPath='mythica-assets/summons.webp';
 function art(motif,x,y,width,dir=1,alpha=1,tilt=0){const r=artRects[motif],im=image(artPath);if(!r||!ready(im))return false;const h=width*r[3]/r[2];ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.rotate(tilt);ctx.globalAlpha*=alpha;ctx.drawImage(im,...r,-width/2,-h/2,width,h);ctx.restore();return true}
 // Prewarm one shared atlas only; all 12 motifs use the same decoded image.
 image(artPath);
 function cloud(x,y,scale=1){if(art('cloud',x,y+10*scale,178*scale,1,1)){if(!reduced)art('cloud',x-65*scale,y+20*scale,116*scale,1,.26);return}ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='#d8eced';ctx.strokeStyle='#fff3b9';ctx.lineWidth=2.5;for(let i=0;i<7;i++){const px=(i-3)*17,py=-Math.cos(i*1.2+frame*.05)*4;ctx.beginPath();ctx.ellipse(px,py,27,12+Math.sin(i*2)*4,0,0,7);ctx.fill();ctx.stroke()}ctx.fillStyle='#9dbfc6';ctx.globalAlpha*=.6;ctx.beginPath();ctx.ellipse(0,10,71,6,0,0,7);ctx.fill();ctx.restore()}
 function path(points,fill,stroke='#fff1c1'){ctx.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
 function orb(x,y,r,col,motif){ctx.save();ctx.translate(x,y);ctx.rotate(frame*.04);ctx.lineWidth=3;ctx.strokeStyle='#fff0ba';ctx.fillStyle=col;
  if(['star','sun','fire','firewheel','lightning'].includes(motif)){let pts=[];for(let i=0;i<16;i++){let a=i*Math.PI/8,rr=i%2?r*.63:r*1.2;pts.push([Math.cos(a)*rr,Math.sin(a)*rr])}path(pts,col);ctx.beginPath();ctx.arc(0,0,r*.48,0,7);ctx.fillStyle='#fff4c6';ctx.fill()}
  else{ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,r*1.55,r*.38,0,0,7);ctx.stroke()}
  ctx.restore()}
 function beast(motif,x,y,dir,col,age,scale=1){
  const airborne=['raven','owl'].includes(motif),wide=motif==='dragon'?222:motif==='elephant'?198:airborne?142:190;if(art(motif,x,y+(airborne?Math.sin(age*.24)*9:Math.sin(age*.34)*4),wide*scale,dir,1,airborne?Math.sin(age*.26)*.065:0))return;
  ctx.save();ctx.translate(x,y);ctx.scale(dir*scale,scale);ctx.lineWidth=2.5;const hop=Math.sin(age*.34)*5,fur=motif==='lion'||motif==='jaguar'?'#a56d36':motif==='horse'||motif==='horse8'?'#7c6250':motif==='elephant'?'#798d9c':col;
  if(['dragon','feather'].includes(motif)){
   ctx.strokeStyle=col;ctx.lineWidth=24;ctx.beginPath();ctx.moveTo(-91,6);ctx.bezierCurveTo(-55,-85,-8,62,24,-20);ctx.quadraticCurveTo(45,-48,65,-37);ctx.stroke();
   ctx.strokeStyle='#fff0b5';ctx.lineWidth=3;ctx.stroke();for(let i=0;i<6;i++)path([[-72+i*21,-14+Math.sin(i*1.8)*24],[-58+i*21,-46+Math.sin(i*1.8)*24],[-45+i*21,-8+Math.sin(i*1.8)*24]],col);
   path([[22,-39],[49,-68],[61,-50],[90,-40],[103,-25],[65,-20],[54,-6],[23,-19]],col);path([[51,-58],[57,-84],[65,-55]],'#ffe7aa');ctx.fillStyle='#fff8d0';ctx.fillRect(71,-44,7,6);
  }else if(['raven','owl','falcon','eagle'].includes(motif)){
   let flap=Math.sin(age*.45)*24;path([[-12,-6],[-72,-30-flap],[-49,8],[-25,23],[1,3],[35,19],[74,-31-flap],[30,-10]],motif==='raven'?'#1d2238':col);path([[-28,5],[25,-19],[49,-8],[60,3],[44,8],[6,21]],motif==='raven'?'#222938':col);ctx.fillStyle='#fff2a8';ctx.fillRect(39,-9,6,5);
  }else if(motif==='soldier'||motif==='shadow'){
   path([[-30,58],[-32,0],[-22,-36],[22,-36],[35,8],[27,58],[8,22],[-7,22]],col);orb(0,-52,14,col,'');ctx.strokeStyle='#e9d6aa';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(22,15);ctx.lineTo(83,-39);ctx.stroke();
  }else{
   // Distinct silhouettes: horse profile, lion mane, horns, elephant trunk.
   const elephant=motif==='elephant',horse=motif==='horse'||motif==='horse8',lion=motif==='lion'||motif==='jaguar',legs=motif==='horse8'?8:4;
   ctx.translate(0,hop);ctx.fillStyle=fur;ctx.strokeStyle='#f6dda6';ctx.beginPath();ctx.ellipse(-7,-4,elephant?70:57,elephant?37:26,0,0,7);ctx.fill();ctx.stroke();
   for(let i=0;i<legs;i++){let px=-45+i*(90/(legs-1)),swing=Math.sin(age*.32+i*1.7)*15;ctx.strokeStyle=fur;ctx.lineWidth=elephant?13:8;ctx.beginPath();ctx.moveTo(px,12);ctx.lineTo(px+swing*.55,35);ctx.lineTo(px+swing,55);ctx.stroke();ctx.strokeStyle='#e4c791';ctx.lineWidth=3;ctx.stroke()}
   if(horse)path([[22,-10],[31,-57],[49,-71],[64,-54],[77,-37],[56,-24],[39,-35],[42,3]],fur);
   else{ctx.fillStyle=lion?'#62412e':fur;ctx.beginPath();ctx.ellipse(47,-16,lion?31:27,lion?34:24,0,0,7);ctx.fill();ctx.stroke();path([[40,-35],[67,-35],[84,-13],[66,0],[36,-2]],fur)}
   if(elephant){ctx.strokeStyle=fur;ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(76,-14);ctx.quadraticCurveTo(96,32,83,52);ctx.stroke();path([[66,4],[103,16],[71,16]],'#fff1cf')}
   if(motif==='bull'||motif==='stag'){path([[50,-33],[30,-73],[48,-62],[64,-32]],'#e6d0a2');path([[64,-33],[90,-70],[83,-39]],'#e6d0a2')}
   ctx.fillStyle='#fff1bf';ctx.fillRect(65,-27,6,5);ctx.strokeStyle=fur;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-57,-8);ctx.quadraticCurveTo(-90,-30,-93,-4);ctx.stroke()
  }ctx.restore()
 }
 function projectile(e){
  const {x,y,m,dir,age}=e,col=e.owner.f.color;ctx.save();ctx.globalAlpha=e.spent?Math.max(0,1-e.fade/10):.92;
  if(e.kind==='clone'){
   // Reuse the real champion's illustrated stance/strike cells. No fake extra fighter state.
   let owner=e.owner,pose=age%18<9?{combat:0}:{action:1},cell=hybridCell(owner,pose);
   if(!reduced){ctx.save();ctx.globalAlpha*=.38;cloud(x-dir*24,G-5,.34);ctx.restore()}if(cell){const [sx,sy,sw,sh,foot]=cell.rect,sc=cell.scale*.84;ctx.translate(x,G);ctx.scale(dir,1);ctx.drawImage(cell.im,sx,sy,sw,sh,-sw*sc/2,-(foot-sy)*sc,sw*sc,sh*sc);ctx.restore();return}
   const im=image(sprite(owner.f.id));if(ready(im)){ctx.translate(x,G);ctx.scale(dir,1);ctx.drawImage(im,-65,-156,130,156)}
   else{beast('soldier',x,G-78,dir,col,age,.8)}
  }else if(e.kind==='summon'||['raven','owl','falcon','eagle','horse'].includes(m.motif))beast(m.motif,x,e.kind==='summon'?G-57:y,dir,col,age,e.kind==='summon'?1:.7);
  else if(e.kind==='trap'){
   ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,G-4,73,16,0,0,7);ctx.stroke();
   if(e.delay===0){if(m.motif==='thorns'||m.motif==='wall'){for(let j=0;j<5;j++)path([[x-65+j*28,G],[x-49+j*28,G-115-Math.sin(j*2)*25],[x-34+j*28,G]],col)}else orb(x,G-77,36,col,m.motif)}
  }else if(['arrow','spear','sword','axe','ribbon','wind','lightning'].includes(m.motif)){
   ctx.translate(x,y);ctx.scale(dir,1);ctx.lineWidth=m.motif==='lightning'?7:4;ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(-92,0);ctx.lineTo(-34,m.motif==='lightning'?-22:0);ctx.lineTo(-12,0);ctx.lineTo(25,0);ctx.stroke();path([[34,0],[12,-12],[12,12]],'#fff1bd');if(m.motif==='wind'||m.motif==='ribbon'){ctx.beginPath();ctx.ellipse(-24,0,60,17,0,0,7);ctx.stroke()}
  }else{if(e.kind==='beam'){ctx.fillStyle=col;ctx.fillRect(x,y-10,-105*dir,20)}orb(x,y,e.kind==='beam'?35:25,col,m.motif)}ctx.restore()
 }
 function paint(){if(screen!=='battle'||phase!=='fight')return;for(const e of entities){if(e.delay>0&&e.kind!=='trap')continue;projectile(e)}}
 function under(p){const a=p.attack;if(a?.type!=='myth'||a.age>=a.wind+a.active)return;if(a.age<a.wind){if(a.m.kind==='clones'&&a.age>5){ctx.save();ctx.strokeStyle='#ffdf91';ctx.lineWidth=2;for(let i=0;i<3;i++){const x=p.x+p.face*(12+i*16+a.age*.8),y=p.y-196-i*5;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+12*p.face,y-21,x+20*p.face,y-7);ctx.stroke()}ctx.restore()}return}const m=a.m,age=a.age-a.wind;ctx.save();ctx.globalAlpha=.86;
  if(m.kind==='cloud')cloud(p.x,p.y+2,1.05);
  if(m.kind==='rush'){if(['horse','horse8'].includes(m.motif))beast(m.motif,p.x,p.y-44,a.dir,p.f.color,age,1.1);else if(m.motif==='chariot'||m.motif==='ship'){ctx.translate(p.x,p.y);ctx.scale(a.dir,1);path([[-78,-12],[76,-12],[119,-56],[40,-42],[-60,-42]],p.f.color);for(let i of [-51,47]){ctx.strokeStyle='#ffe5a1';ctx.lineWidth=4;ctx.beginPath();ctx.arc(i,-15,23,0,7);ctx.stroke()}}else orb(p.x,p.y-46,40,p.f.color,m.motif)}
  if(m.kind==='leap'){if(['falcon','eagle','feather','lion'].includes(m.motif))beast(m.motif,p.x,p.y-22,a.dir,p.f.color,age,.7);else orb(p.x,p.y-3,31,p.f.color,m.motif)}
  if(['ward','surge','counter'].includes(m.kind)){ctx.strokeStyle=p.f.color;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(p.x,p.y-85,bodyHalf(p)+19,99,0,0,7);ctx.stroke();orb(p.x,p.y-190,24,p.f.color,m.motif)}
  if(m.kind==='veil'){ctx.fillStyle='#674974';for(let i=0;i<4;i++){ctx.globalAlpha=.3;ctx.beginPath();ctx.ellipse(p.x+a.dir*i*22,p.y-90,53,80,0,0,7);ctx.fill()}}
  if(m.kind==='lance'||m.kind==='quake'){ctx.translate(p.x,p.y-85);ctx.scale(a.dir,1);ctx.strokeStyle=p.f.color;ctx.lineWidth=12;ctx.beginPath();ctx.ellipse(35,0,m.kind==='lance'?Math.min(175,m.range/2):110,m.kind==='lance'?25:75,0,-1.4,1.4);ctx.stroke();ctx.strokeStyle='#fff3bb';ctx.lineWidth=3;ctx.stroke()}
  ctx.restore()}
 return {entities,stats,eligible,start,tick,advance,cpu,reset,paint,under,ready:(p,k)=>Math.max(0,s(p).ready[k]-frame)}
})();
const mythBegin=begin;begin=function(p,type){if(type==='myth1'||type==='myth2')return Mythica.start(p,type==='myth2'?1:0);return mythBegin(p,type)};
const mythTick=tickAttack;tickAttack=function(p,q){if(p.attack?.type==='myth')Mythica.tick(p,q,p.attack);else mythTick(p,q)};
const mythStep=step;step=function(p,q,a){if(!a.guard&&(a.myth1||a.myth2)&&begin(p,a.myth1?'myth1':'myth2')){a={};}mythStep(p,q,a)};
const mythAI=ai;ai=function(p,q){const ready=p.aiWait<=1;return Mythica.cpu(p,q,mythAI(p,q),ready)};
const mythSim=sim;sim=function(){const f=frame,freeze=hitstop;mythSim();if(frame>f&&phase==='fight'&&!paused&&!freeze)Mythica.advance()};
const mythReset=resetRound;resetRound=function(){Mythica.reset();mythReset();image('mythica-assets/summons.webp')};
const mythPose=hybridPose;hybridPose=function(p){const a=p.attack;if(a?.type!=='myth'||p.stun||p.dead||p.down||p.blockstun)return mythPose(p);const t=a.age-a.wind;if(t<0)return {combat:0,rot:-.035};if(t<a.active){return {action:['lance','quake','rush','leap','cloud'].includes(a.m.kind)?2:4,rot:a.m.kind==='cloud'?.11:0,dx:3*Math.sin(t*.35)}}return {combat:2,rot:0}};
const mythRig=drawRig;drawRig=function(p){Mythica.under(p);const a=p.attack,mounted=a?.type==='myth'&&a.m.kind==='rush'&&['horse','horse8'].includes(a.m.motif)&&a.age>=a.wind&&a.age<a.wind+a.active;if(mounted){ctx.save();ctx.translate(0,-55);mythRig(p);ctx.restore()}else mythRig(p)};
const mythPowers=drawPowers;drawPowers=function(){mythPowers();Mythica.paint()};
const mythTitle=showTitle;showTitle=function(){Mythica.reset();mythTitle()};$('titleBack').onclick=showTitle;$('helpBack').onclick=showTitle;
const mythLeave=leave;leave=function(){Mythica.reset();mythLeave()};$('return').onclick=leave;$('quit').onclick=leave;
binds[0].myth1='KeyQ';binds[0].myth2='KeyE';binds[1].myth1='NumpadMultiply';binds[1].myth2='NumpadDivide';for(const k of ['KeyQ','KeyE','NumpadMultiply','NumpadDivide'])used.add(k);
const mythInput=input;input=function(i){const a=mythInput(i),pad=navigator.getGamepads?.()[i];if(pad?.buttons?.[4]?.pressed&&(a.special||a.heavy)){a.myth1=a.special;a.myth2=a.heavy;a.guard=false;a.special=false;a.heavy=false}return a};
function mythMoveList(){const el=$('mythList');el.replaceChildren();for(let i=0;i<2;i++){const f=FIGHTERS[selected[i]],h=document.createElement('h3');h.textContent=f.name+' · Mythic techniques';el.append(h);MYTHICA_MOVES[f.id].forEach((m,k)=>{const p=document.createElement('p');p.textContent=(i===0?['Q','E']:['Num *','Num /'])[k]+' · '+m.name+' ('+m.cost+' meter) — '+m.desc;el.append(p)})}}
const mythKit=updateKit;updateKit=function(){mythKit();mythMoveList()};
const mythHUD=updateHUD;updateHUD=function(){mythHUD();let p=fighters[0];if(!p)return;MYTHICA_MOVES[p.f.id].forEach((m,k)=>{const el=$('mythKey'+k),cd=Mythica.ready(p,k);el.textContent=(k?'E':'Q')+' · '+m.name+' · '+(cd?(cd/60).toFixed(1)+'s':m.cost+'%');el.classList.toggle('ready',!cd&&p.energy>=m.cost)})};
const mythSelect=renderSelect;renderSelect=function(){mythSelect();$('picks').querySelectorAll('[data-side]').forEach((el,i)=>{const p=document.createElement('p');p.className='myth-pick';p.textContent=MYTHICA_MOVES[selected[i]].map(m=>m.name).join(' · ');el.append(p)})};
for(let i=0;i<2;i++){let b=document.createElement('button'),k='0:myth'+(i+1);b.textContent=i?'Myth E':'Myth Q';b.dataset.touch='myth'+(i+1);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);touchKeys.add(k);pressed.add(k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>touchKeys.delete(k);$('touch').lastElementChild.append(b)}
renderSelect();

const mythKeyHelp=document.createElement('span');mythKeyHelp.textContent='Q/E mythic techniques · P2 Num */÷';$('keystrip').append(mythKeyHelp);
