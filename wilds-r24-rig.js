'use strict';
// Articulatio: R23 gait retained; new weapon/arm pose atlas and physical jump phases.
// Frames have a common pelvis/ground anchor, immutable size, and no atlas switching.
const ORIGINAL_SIX=[6,10,18,3,34,29], PILOT_IDS=Array.from({length:36},(_,i)=>i), RIG_W=288,RIG_H=280, RIG_AX=144,RIG_AY=250;
const RIG_ROWS={light:1,medium:2,heavy:3,throw:4,special:5,super:6,sweep:2,launcher:3,airstrike:3,power:5,mal:5,cov:6,ben:6,awaken:6};
const BODY_HALF={"0": 54, "1": 54, "2": 55, "4": 57, "5": 63, "7": 55, "8": 60, "9": 55, "11": 49, "12": 71, "13": 71, "14": 71, "15": 64, "16": 71, "17": 71, "19": 68, "20": 71, "21": 71, "22": 71, "23": 71, "24": 68, "25": 69, "26": 62, "27": 71, "28": 60, "30": 56, "31": 67, "32": 67, "33": 62, "35": 70, "6": 65, "10": 54, "18": 68, "3": 55, "34": 68, "29": 60};
const PACE={"0": 116, "1": 120, "2": 128, "4": 116, "5": 128, "7": 155, "8": 116, "9": 102, "11": 120, "12": 116, "13": 128, "14": 108, "15": 116, "16": 128, "17": 120, "19": 108, "20": 102, "21": 128, "22": 102, "23": 102, "24": 116, "25": 108, "26": 102, "27": 102, "28": 102, "30": 155, "31": 155, "32": 116, "33": 102, "35": 108, "6": 116, "10": 112, "18": 122, "3": 108, "34": 155, "29": 120};
const rigPath=id=>ORIGINAL_SIX.includes(id)?'wilds-r23-assets/rig-'+id+'.webp':'wilds-r24-assets/motion-'+id+'.webp';
const artPath=id=>ORIGINAL_SIX.includes(id)?'wilds-r23c-assets/jump-'+id+'.webp':rigPath(id);
const AW=384,AH=352,AX=155,AY=303;
const ART_NAMES=['light','medium','heavy','throw','special','super','sweep','launcher','airstrike','jump','react'];
function artPose(p){
 const a=p.attack;
 if(p.dead||p.down)return ['react',2];
 if(p.throwFX||p.stun||p.blockstun)return ['react',p.throwFX?2:p.blockstun?4:p.stun>12?2:p.stun>5?1:3];
 if(a||p.won)return null;
 if(p.jumpPrep)return ['jump',p.jumpPrep>=3?1:2];
 if(p.y<G-2&&!p.dodge)return ['jump',p.vy<-9?3:p.vy<-2?4:p.vy<5?5:6];
 if(p.landing)return ['jump',p.landing>3?7:1];
 return null;
}
const wall=145;
function bodyHalf(p){return BODY_HALF[p.f.id]||58}
function bodyGap(p,q){return bodyHalf(p)+bodyHalf(q)+9}
function boundX(x){return clamp(x,wall,W-wall)}
function resolveBodies(p,q,order){
 p.x=boundX(p.x);q.x=boundX(q.x);
 if(Math.abs(p.y-q.y)>155)return;
 const gap=bodyGap(p,q), signed=(q.x-p.x)*order;
 if(signed>=gap)return;
 let mid=clamp((p.x+q.x)/2,wall+gap/2,W-wall-gap/2);
 p.x=mid-order*gap/2;q.x=mid+order*gap/2;
}
function moveRoot(p,q,x){
 const target=boundX(x);
 if(Math.abs(p.y-q.y)>155)return target;
 const sign=p.x<=q.x?1:-1,gap=bodyGap(p,q);
 return boundX(sign===1?Math.min(target,q.x-gap):Math.max(target,q.x+gap))
}
function hitReach(p,q,a){
 // Range is from the attacker's BODY edge to defender's hurtbox, not center-to-center.
 const gap=bodyGap(p,q);
 if(a.type==='throw'||a.kind==='grab'||(a.type==='special'&&p.f.style==='grab'))return gap+22;
 return Math.max(gap+14,bodyHalf(p)+bodyHalf(q)+p.f.reach*a.reach*.56);
}
function rigPreload(id){image(rigPath(id));image(artPath(id));image(ACTION_PATHS[id]);image(COMBAT_PATHS[Math.floor(id/4)]);const path=ultimateIconPath(id)||ULT_ATLAS;image(path)}
function rigTrim(ids){
 const keep=new Set([arena(stage),...ids.flatMap(id=>[rigPath(id),artPath(id),ACTION_PATHS[id],COMBAT_PATHS[Math.floor(id/4)],ultimateIconPath(id)||ULT_ATLAS])]);
 for(const path of Object.keys(images))if(!keep.has(path))delete images[path]
}
function rigIndex(p){
 const a=p.attack;
 if(p.won)return [7,7];
 if(p.dead||p.down)return [7,5];
 if(phase==='finisher'&&cinema?.winner===p)return [6,clamp(Math.floor(cinema.age/6),0,7)];
 if(p.throwFX||p.stun||p.blockstun)return [7,(p.stun>8||p.throwFX)?4:5];
 if(a){
  const wind=Math.max(1,a.wind||12),active=Math.max(1,a.active||4),rec=Math.max(1,a.total-wind-active),age=a.age;
  // Windup uses 0–2, exactly the active transition uses 3–5, recovery uses 6–7.
  let k=age<wind?Math.min(2,Math.floor(age/wind*3)):age<wind+active?3+Math.min(2,Math.floor((age-wind)/active*3)):6+Math.min(1,Math.floor((age-wind-active)/rec*2));
  if(a.type==='super'&&a.ult){const d=Math.min(...a.ult.hits.map(h=>Math.abs(age-h.at)));k=d<=2?4:d<=6?3:age<wind?Math.min(2,Math.floor(age/wind*3)):5+Math.min(2,Math.floor((age-wind)/Math.max(1,a.total-wind)*3));}
  return [RIG_ROWS[a.type]||5,k]
 }
 if(p.guard)return [7,p.crouch?2:1];if(p.crouch)return [7,2];
 if(p.y<G-9&&!p.dodge)return [7,3];
 if(gliding(p)||Math.abs(p.rootDelta||0)>.2||phase==='intro'&&introRender(p).row===0){
  let cycle=(p.gait||0)+(phase==='intro'?frame*3:0)+(gliding(p)?frame*.9:0);
  return [0,((Math.floor(cycle/PACE[p.f.id]*8)%8)+8)%8];
 }
 return [7,0]
}
// R22's actual illustrated actions and pacing, anchored to the smaller R23 gait.
const HYBRID_SCALE={"6": 0.82, "10": 0.91, "18": 0.81, "3": 0.85, "34": 0.84, "29": 0.87, "0": 0.798, "1": 0.797, "2": 0.797, "4": 0.826, "5": 0.813, "7": 0.852, "8": 0.822, "9": 0.864, "11": 0.879, "12": 0.772, "13": 0.802, "14": 0.753, "15": 0.807, "16": 0.786, "17": 0.786, "19": 0.783, "20": 0.838, "21": 0.835, "22": 0.835, "23": 0.844, "24": 0.761, "25": 0.771, "26": 0.768, "27": 0.761, "28": 0.777, "30": 0.782, "31": 0.726, "32": 0.849, "33": 0.788, "35": 0.846};
function hybridPose(p){
 if(p.dead||p.down||p.throwFX||p.stun||p.blockstun)return null;
 if(p.won)return {combat:3,rot:0};
 if(phase==='finisher'&&cinema?.winner===p)return cinema.age<8?{combat:0,rot:0}:cinema.age<22?{action:5,attack:true,rot:0}:{combat:2,rot:0};
 if(!p.attack)return null;
 return actionPose(p);
}
function hybridCell(p,pose){
 if(!pose)return null;
 const id=p.f.id;
 if(pose.action!==undefined){
  const g=ACTION_GEOMETRY[id],im=image(ACTION_PATHS[id]);
  if(g?.rows[pose.action]?.[0]&&ready(im))return {im,rect:g.rows[pose.action][0],scale:286/g.w*HYBRID_SCALE[id],kind:'action'};
 }
 if(pose.combat!==undefined){
  const g=COMBAT_GEOMETRY[Math.floor(id/4)],im=image(COMBAT_PATHS[Math.floor(id/4)]);
  if(g?.rows[pose.combat]?.[id%4]&&ready(im))return {im,rect:g.rows[pose.combat][id%4],scale:286/(g.w/4)*HYBRID_SCALE[id],kind:'combat'};
 }
 return null;
}
function drawHybrid(p,pose,cell){
 const a=p.attack,entry=introRender(p),x=entry.x+p.face*(pose.dx||0),flight=gliding(p)?({34:27,7:24,31:16,30:25}[p.f.id])+5*Math.sin(frame*.075):0,y=entry.y+(pose.dy||0)-flight;
 const alt=Math.max(0,G-y);
 ctx.save();ctx.fillStyle='#080a0ba0';ctx.beginPath();ctx.ellipse(x,G+3,bodyHalf(p)*.66*(1-alt/550),9*(1-alt/550),0,0,7);ctx.fill();
 ctx.translate(x,y);ctx.globalAlpha=entry.alpha*(p.invuln&&frame%6<3?.55:1);
 if(p.armour||p.buff||p.counter){ctx.strokeStyle=p.f.color;ctx.beginPath();ctx.ellipse(0,-9,bodyHalf(p)+8,15,0,0,7);ctx.stroke()}
 ctx.scale(p.face,1);ctx.rotate(pose.rot||0);
 if(p.flash&&p.flash%2===1&&!reduced)ctx.globalAlpha=.78;
 const [sx,sy,sw,sh,foot]=cell.rect,sc=cell.scale;
 ctx.drawImage(cell.im,sx,sy,sw,sh,-sw*sc/2,-(foot-sy)*sc,sw*sc,sh*sc);
 // Original expressive strike arc, drawn only during the engine's actual active window.
 if(a&&a.type!=='power'&&a.type!=='awaken'&&a.age>=a.wind&&a.age<=a.wind+(a.active||3)&&!reduced){
 const frac=(a.age-a.wind)/Math.max(1,a.active||3);ctx.strokeStyle=p.f.color;ctx.lineWidth=a.type==='heavy'?14:6;ctx.globalAlpha=.9;ctx.beginPath();ctx.ellipse(46,a.type==='sweep'?-35:-115,p.f.reach*.9,a.type==='launcher'?100:55,-.4,-1.35+frac*.5,.2+frac*1.3);ctx.stroke();ctx.strokeStyle='#fff7c9';ctx.lineWidth=2;ctx.stroke();
 }
 ctx.restore();
 if(p.combo>1&&frame-p.lastHit<48){ctx.fillStyle='#ffdf90';ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillText(p.combo+' HIT · '+Math.round(p.comboDamage),p.x,p.y-258)}
}
function drawRig(p){
 const legacy=hybridPose(p),cell=hybridCell(p,legacy);
 if(cell){drawHybrid(p,legacy,cell);return;}

 const entry=introRender(p),a=p.attack,[row,k]=rigIndex(p),im=image(rigPath(p.f.id)),pose=artPose(p),art=image(artPath(p.f.id));
 const flight=gliding(p)?({34:27,7:24,31:16,30:25}[p.f.id])+5*Math.sin(frame*.075):0;
 let x=entry.x,y=entry.y-flight,rot=0;
 if(p.dead||p.down){y=G;rot=-p.face*1.40}
 else if(p.throwFX){rot=p.throwFX.dir*.8*Math.sin((1-p.throwFX.life/p.throwFX.total)*Math.PI);y-=10}
 const alt=Math.max(0,G-y);
 ctx.save();ctx.fillStyle='#080a0ba0';ctx.beginPath();ctx.ellipse(x,G+3,bodyHalf(p)*.66*(1-alt/550),9*(1-alt/550),0,0,7);ctx.fill();
 ctx.translate(x,y);ctx.globalAlpha=entry.alpha*(p.dodge?.72:1);
 if(p.guard){ctx.strokeStyle='#b8edff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.face*(bodyHalf(p)+12),-95,24,76,0,0,7);ctx.stroke()}
 if(p.armour||p.buff){ctx.strokeStyle=p.f.color;ctx.beginPath();ctx.ellipse(0,-8,bodyHalf(p)+8,15,0,0,7);ctx.stroke()}
 if(p.dead||p.down){ctx.translate(0,-26);ctx.rotate(rot);ctx.translate(0,105)}
 else if(p.throwFX)ctx.rotate(rot);
 ctx.scale(p.face,1);
 if(!ORIGINAL_SIX.includes(p.f.id)&&ready(im)){
 const react={1:5,2:4,3:6,4:1};
 const actualRow=pose?(pose[0]==='jump'?2:1):a?1:row===0?0:1;
 const actualK=pose?(pose[0]==='jump'?pose[1]:react[pose[1]]||4):a?0:k;
 ctx.drawImage(im,actualK*RIG_W,actualRow*RIG_H,RIG_W,RIG_H,-RIG_AX,-RIG_AY,RIG_W,RIG_H);
 }
 else if(pose&&ready(art)){ctx.drawImage(art,pose[1]*AW,(pose[0]==='jump'?0:1)*AH,AW,AH,-AX,-AY,AW,AH)}
 else if(ready(im)){ctx.drawImage(im,(a?0:k)*RIG_W,(a?7:row)*RIG_H,RIG_W,RIG_H,-RIG_AX,-RIG_AY,RIG_W,RIG_H)}
 else {const fallback=image(sprite(p.f.id));if(ready(fallback))ctx.drawImage(fallback,-110,-226,220,226)}
 ctx.restore();
 if(p.combo>1&&frame-p.lastHit<48){ctx.fillStyle='#ffdf90';ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillText(p.combo+' HIT · '+Math.round(p.comboDamage),p.x,p.y-258)}
}
