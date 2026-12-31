'use strict';
// Each row is a champion-specific visual motion profile; simulation hitboxes and timing are unchanged.
// [light, medium, heavy, throw, locomotion, stride pixels, lean, special gesture, ultimate gesture]
const MOTION_ROWS=[
 ['Iceni jab','Banner sweep','Queen’s cleave','Haft hook','march',46,.10,'charge','rally'],
 ['Hound’s bite','Spear thrust','War spear fall','Shaft snare','lunge',48,.12,'lunge','rally'],
 ['Briar tap','Branch sweep','Rootbreaker','Vine grasp','heavy',50,.06,'root','rise'],
 ['Mare’s touch','Wind palm','Hoof kick','Bridle grip','grace',42,.04,'charge','rise'],
 ['Mace jab','Rank sweep','Imperial crush','Shield bind','march',52,.06,'brace','rally'],
 ['Uruk fist','Lion axe','Gatebreaker','Lion grip','heavy',56,.06,'grip','slam'],
 ['Scepter tap','Tempest arc','Stormbreaker','Thunder grip','regal',46,.04,'cast','rise'],
 ['Star palm','Wing arc','Evening dive','Feather snare','wing',55,.03,'dive','rise'],
 ['Royal jab','Khopesh arc','Pharaoh’s cut','Chariot bind','march',50,.07,'charge','rally'],
 ['Reed tap','Scroll sweep','Ward slam','Scribe’s bind','regal',45,.03,'root','rise'],
 ['Solar touch','Sun staff','Horizon cleave','Talon grasp','regal',45,.04,'cast','rise'],
 ['Lion’s scratch','Double rake','Lioness pounce','Pride grip','lunge',46,.13,'lunge','slam'],
 ['Spartan jab','Bronze bash','Spear fall','Shield lock','march',52,.06,'brace','rally'],
 ['Hero’s jab','Lion swing','Titan hammer','Hero’s clasp','heavy',56,.07,'grip','slam'],
 ['Bow tap','Sun shot','Lyre’s arc','Archer’s grip','grace',44,.05,'cast','volley'],
 ['Aegis tap','Spear arc','Owl’s judgment','Aegis bind','march',48,.06,'brace','rally'],
 ['Axe butt','Red edge','Fjord cleave','Axe hook','heavy',54,.10,'lunge','slam'],
 ['Sword point','Fafnir cut','Dragon fall','Sword bind','lunge',49,.09,'lunge','rally'],
 ['Gungnir tap','Raven thrust','Allfather fall','Raven grip','regal',47,.03,'warp','rise'],
 ['Gold palm','Falcon arc','Fólkvangr surge','Falcon bind','grace',43,.04,'cast','rise'],
 ['Royal point','Imperial curve','Crown cleave','Shield bind','march',51,.05,'brace','rally'],
 ['Hammer jab','Champion swing','Sevenfold crush','Hero grip','heavy',57,.07,'grip','slam'],
 ['Oath tap','Radiant arc','Dawn fall','Covenant clasp','regal',46,.04,'cast','rise'],
 ['Shadow touch','Dark sweep','Nightfall','Shadow snare','grace',43,.06,'warp','rise'],
 ['Mauryan jab','Shield arc','Vanguard fall','Elephant bind','march',51,.06,'brace','rally'],
 ['Bow tip','Gandiva shot','Archer sweep','Bow bind','grace',44,.06,'cast','volley'],
 ['Lion’s touch','Weapon fan','Trident fall','Many-armed grip','regal',46,.04,'lunge','rise'],
 ['Vajra tap','Cloud arc','Thunder fall','Storm grip','regal',48,.06,'cast','slam'],
 ['Imperial point','Jade cut','Dynasty cleave','Sleeve bind','march',49,.05,'root','rally'],
 ['Staff tap','Cloud sweep','Heaven slam','Monkey snare','lunge',46,.14,'dive','slam'],
 ['Morning palm','Golden orb','Dawn surge','Solar snare','hover',50,.02,'cast','rise'],
 ['Spear tap','Fire-wheel arc','Heaven thrust','Ring snare','wheel',56,.08,'charge','rise'],
 ['Eagle jab','Obsidian sweep','Eagle fall','Shield hook','march',46,.08,'brace','rally'],
 ['Staff touch','Feather sweep','Ward fall','Feather bind','regal',45,.03,'root','rise'],
 ['Serpent claw','Feather coil','Hurricane dive','Coil snare','serpent',64,.02,'dive','rise'],
 ['Mirror jab','Jaguar arc','Eclipse crush','Mirror snare','grace',47,.08,'warp','rise']
];
const MOTION=MOTION_ROWS.map((r,id)=>({id,names:r.slice(0,4),gait:r[4],stride:r[5],lean:r[6],special:r[7],ultimate:r[8]}));
const ACTION_KEYS={light:0,medium:1,heavy:2,throw:3,special:4,super:5,sweep:1,launcher:2,airstrike:2,power:4,awaken:5,cov:5,ben:5,mal:4};
const ACTION_PATHS=Array.from({length:36},(_,i)=>'wilds-r22-assets/action-'+i+'.webp');
const GLIDE_IDS=[34,7,31,30],GLIDE_PATH='wilds-r22-assets/glide.webp';
const gliding=p=>GLIDE_IDS.includes(p.f.id);
function gaitPose(p){
 const m=MOTION[p.f.id],f=((p.walk*4/m.stride)%1+1)%1,cycle=Math.floor(f*4),travel=Math.sign(p.vx||p.face)*p.face;
 if(gliding(p))return {glide:cycle,rot:travel*m.lean,dy:-[34,24,16,25][GLIDE_IDS.indexOf(p.f.id)]-Math.sin(f*Math.PI*2)*3,bob:0};
 // Existing illustrated contact and passing poses are phased by traveled distance, not elapsed render time.
 const contact=cycle===0||cycle===2;
 return {row:contact?0:undefined,rot:travel*m.lean*(m.gait==='heavy'?.65:1),dy:contact?0:-1.8,bob:0};
}
function actionPose(p){
 const a=p.attack,m=MOTION[p.f.id],row=ACTION_KEYS[a.type],w=Math.max(1,a.wind||12),v=Math.max(1,a.active||5),tail=Math.max(1,a.total-w-v);
 const k=a.age,pre=k/w,active=(k-w)/v,rest=(k-w-v)/tail;
 let out={rot:0,bob:0,dy:0,dx:0,action:undefined,combat:undefined};
 if(k<w){
  // Early stance, late individual key anticipation; no early hit effects.
  out.combat=0;out.rot=-m.lean*Math.sin(pre*Math.PI);
  if(a.type==='super'&&pre>.45){out.action=5;out.combat=undefined;out.dy=-4*Math.sin(pre*Math.PI)}
  else if(a.type==='throw'&&pre>.6){out.action=3;out.combat=undefined;out.dx=4}
  return out;
 }
 if(k<w+v){
  out.action=row;out.attack=true;
  let t=Math.sin(Math.PI*clamp(active,0,1));
  if(a.type==='light'){out.dx=5*t;out.rot=.035*t}
  else if(a.type==='medium'){out.dx=9*t;out.rot=.065*t}
  else if(a.type==='heavy'||a.type==='launcher'){out.dx=12*t;out.rot=a.type==='launcher'?-.13:-.07*t}
  else if(a.type==='sweep'){out.rot=.14;out.dy=7}
  else if(a.type==='airstrike'){out.rot=.12;out.dy=-4}
  else if(a.type==='throw'){out.dx=8*t;out.rot=.08*t}
  else if(a.type==='special'||a.type==='power'||a.type==='mal'){
    const g=m.special;out.dx=['charge','lunge'].includes(g)?12*t:0;out.dy=g==='dive'?-15*t:0;out.rot=g==='warp'?-.09*t:g==='grip'?.07*t:0;
  }else if(a.type==='super'){
   const closest=a.ult?Math.min(...a.ult.hits.map(h=>Math.abs(k-h.at))):0;
   const beat=clamp(1-closest/10,0,1);
   out.dy=m.ultimate==='rise'?-12*beat:m.ultimate==='slam'?6*beat:0;out.rot=m.ultimate==='volley'?-.08*beat:.025*beat;
   if(closest>8&&a.ult){out.action=undefined;out.combat=0}
  }
  // Second action accent from an existing strike or throw recovery frame, preserving distinct key on impact.
  if(a.type==='throw'&&a.landed&&active>.55){out.action=2;out.rot=.13}
  return out;
 }
 if(rest<.68){out.combat=2;out.rot=m.lean*(1-rest)*.5;return out}
 return out;
}
function throwVisual(p,q,dir){q.throwFX={id:p.f.id,life:24,total:24,dir,style:MOTION[p.f.id].special}}
function throwPose(p){const x=p.throwFX;if(!x||x.life<=0)return null;const t=1-x.life/x.total;
 return {row:3,rot:-(x.style==='grip'?1.3:x.style==='warp'?1.12:.91)*Math.sin(t*Math.PI*.8),dx:0,dy:-6*Math.sin(t*Math.PI),bob:0}}
