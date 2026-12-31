'use strict';
const POSE_ATLAS='wilds-r21-assets/poses.webp';
const POSE_ATLAS_B='wilds-r21-assets/poses-b.webp';
const POSE_GROUPS=[[6,10,18,3],[0,1,29,34],[2,4,5,7],[8,9,11,12],[13,14,15,16],[17,19,20,21],[22,23,24,25],[26,27,28,30],[31,32,33,35]];
const POSE_PATHS=[POSE_ATLAS,POSE_ATLAS_B,...Array.from({length:7},(_,i)=>'wilds-r21-assets/poses-'+i+'.webp')];
const POSE_GEOMS=[[[0,313,304],[313,608,594],[608,932,914],[932,1254,1225]],[[0,330,316],[330,610,598],[610,932,912],[932,1254,1228]]];
const POSE_META=Object.fromEntries(POSE_GROUPS.flatMap((g,i)=>g.map((id,col)=>[id,{group:i,col}])));
const COMBAT_PATHS=Array.from({length:9},(_,i)=>'wilds-r21-assets/combat-'+i+'.webp');
function preloadChampion(id){image(ACTION_PATHS[id]);if(GLIDE_IDS.includes(id))image(GLIDE_PATH);image(COMBAT_PATHS[Math.floor(id/4)]);image(POSE_PATHS[POSE_META[id].group]);const u=ultimateIconPath(id);if(u)image(u);else image(ULT_ATLAS)}
function trimChampionArt(ids){const keep=new Set([arena(stage),...ids.flatMap(id=>[sprite(id),'wilds-assets/attack-'+id+'.png',POSE_PATHS[POSE_META[id].group],COMBAT_PATHS[Math.floor(id/4)],ACTION_PATHS[id],...(GLIDE_IDS.includes(id)?[GLIDE_PATH]:[]),ultimateIconPath(id)||ULT_ATLAS])]);for(const path of Object.keys(images))if(!keep.has(path))delete images[path]}
function fighterPose(p){
 const a=p.attack;
 if(p.won)return {combat:3,rot:0};
 if(phase==='intro')return {row:introRender(p).row,rot:0};
 if(p.dead||p.down)return {row:3,rot:-1.05};
 if(phase==='finisher'&&cinema?.winner===p){return cinema.age<8?{combat:0,rot:0}:cinema.age<22?{action:5,attack:true,rot:0}:{combat:2,rot:0}}
 const thrown=throwPose(p);if(thrown)return thrown;
 if(p.stun||p.blockstun)return {row:3,rot:.16};
 if(p.guard||p.crouch)return {row:1,rot:-.04};
 if(p.y<G-12&&!a)return gliding(p)?gaitPose(p):{row:2,rot:p.vy<0?-.06:.08};
 if(a)return actionPose(p);
 if(p.dodge||p.dash)return gliding(p)?gaitPose(p):{row:0,rot:-.19,bob:0};
 if(Math.abs(p.vx)>1.5)return gaitPose(p);
 if(gliding(p))return {glide:Math.floor(frame/10)%4,dy:-[34,24,16,25][GLIDE_IDS.indexOf(p.f.id)]-Math.sin(frame*.05)*3,rot:0,bob:0};
 return {rot:Math.sin(frame*.05)*.012};
}
function drawAnimatedFighter(p){
 const pose=fighterPose(p),a=p.attack,meta=POSE_META[p.f.id],atlas=image(POSE_PATHS[meta.group]),col=meta.col;
 const combat=image(COMBAT_PATHS[Math.floor(p.f.id/4)]),geom=COMBAT_GEOMETRY[Math.floor(p.f.id/4)],useCombat=pose.combat!==undefined&&!!geom&&ready(combat);
 const actionAtlas=pose.action!==undefined?image(ACTION_PATHS[p.f.id]):null,ag=ACTION_GEOMETRY[p.f.id],useAction=!!(ag&&actionAtlas&&ready(actionAtlas));
 const gi=GLIDE_IDS.indexOf(p.f.id),glideAtlas=pose.glide!==undefined?image(GLIDE_PATH):null,useGlide=!!(GLIDE_GEOMETRY&&glideAtlas&&ready(glideAtlas));
 const useAtlas=col!==undefined&&pose.row!==undefined&&ready(atlas);
 const im=pose.attack?image('wilds-assets/attack-'+p.f.id+'.png'):image(sprite(p.f.id));
 const entrance=introRender(p),renderX=entrance.x+p.face*(pose.dx||0),renderY=entrance.y+(pose.dy||0);
 const w=(pose.attack||useCombat)?286:244,h=258,bob=pose.bob??(p.y<G-5?0:Math.sin(p.walk)*Math.min(2,Math.abs(p.vx)));
 ctx.save();ctx.fillStyle='#080a0bb0';ctx.beginPath();ctx.ellipse(renderX,G+3,45,11,0,0,7);ctx.fill();
 if(!reduced&&(p.dash||p.dodge)){for(let k=1;k<=2;k++){ctx.save();ctx.globalAlpha=.24/k;ctx.translate(p.x-p.vx*3*k,p.y);ctx.scale(p.face,1);if(ready(im))ctx.drawImage(im,-w/2,-h,w,h);ctx.restore()}}
 ctx.translate(renderX,renderY+bob);ctx.globalAlpha=entrance.alpha*(p.dodge?.62:p.invuln&&frame%6<3?.55:1);
 if(p.guard){ctx.strokeStyle='#b8edff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(p.face*40,-106,55,95,0,p.face===1?-Math.PI/2:Math.PI/2,p.face===1?Math.PI/2:3*Math.PI/2);ctx.stroke()}
 if(p.armour||p.buff||p.counter){ctx.strokeStyle=p.f.color;ctx.beginPath();ctx.ellipse(0,-9,70,20,0,0,7);ctx.stroke()}
 ctx.scale(p.face,1);ctx.rotate(pose.rot);if(p.crouch&&!useAction&&!useGlide&&!useAtlas&&!useCombat)ctx.scale(1,.72);else if(!useAction&&!useGlide&&!useAtlas&&!useCombat&&!pose.attack){if(p.y<G-10)ctx.scale(.94,1.06);else if(Math.abs(p.vx)>1.5)ctx.scale(1+Math.sin(p.walk)*.025,1-Math.abs(Math.sin(p.walk))*.045);else ctx.scale(1,1+Math.sin(frame*.06)*.009)}
 if(p.flash&&p.flash%2===1&&!reduced)ctx.globalAlpha=.78;
 if(useAction||useGlide){const g=useAction?ag:GLIDE_GEOMETRY,im2=useAction?actionAtlas:glideAtlas,row=useAction?pose.action:pose.glide,col2=useAction?0:gi,[sx,sy,sw,sh,foot]=g.rows[row][col2],scale=286/(useAction?g.w:g.w/4);ctx.drawImage(im2,sx,sy,sw,sh,-sw*scale/2,-(foot-sy)*scale,sw*scale,sh*scale)}
 else if(useCombat){const [sx,sy,sw,sh,foot]=geom.rows[pose.combat][p.f.id%4],scale=286/(geom.w/4);ctx.drawImage(combat,sx,sy,sw,sh,-sw*scale/2,-(foot-sy)*scale,sw*scale,sh*scale)}
 else if(useAtlas){const sw=Math.floor(atlas.naturalWidth/4),[top,bottom,foot]=(POSE_GEOMS[meta.group]||[[0,320,306],[320,622,605],[622,940,911],[940,1254,1230]])[pose.row],ratio=atlas.naturalHeight/1254,sh=(bottom-top)*ratio;ctx.drawImage(atlas,col*sw,top*ratio,sw,sh,-w/2,-(foot-top)*h/313,w,(bottom-top)*h/313)}
 else if(ready(im))ctx.drawImage(im,-w/2,-h,w,h);else{ctx.fillStyle=p.f.color;ctx.fillRect(-25,-150,50,150)}ctx.filter='none';
 if(a&&a.type!=='power'&&a.type!=='awaken'&&a.age>=a.wind&&a.age<=a.wind+(a.active||3)){
 const frac=(a.age-a.wind)/Math.max(1,a.active||3);ctx.strokeStyle=p.f.color;ctx.lineWidth=a.type==='heavy'?14:6;ctx.globalAlpha=.9;ctx.beginPath();ctx.ellipse(46,a.type==='sweep'?-35:-115,p.f.reach*.9,a.type==='launcher'?100:55,-.4,-1.35+frac*.5,.2+frac*1.3);ctx.stroke();ctx.strokeStyle='#fff7c9';ctx.lineWidth=2;ctx.stroke();
 }
 ctx.restore();if(p.combo>1&&frame-p.lastHit<48){ctx.fillStyle='#ffdf90';ctx.font='bold 25px Georgia';ctx.textAlign='center';ctx.fillText(p.combo+' HIT · '+Math.round(p.comboDamage),p.x,p.y-280)}
}
