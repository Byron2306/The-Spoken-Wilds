'use strict';
// Four manually entered normal strikes. Hit-confirmed only, no guaranteed auto-combos.
// Archetype finishers share collision logic but use authored timing, push and effect patterns.
const COMBO_ROWS=[
 ['Iceni Breaker','JJKL','rush'],['Hound’s Red Spiral','JKJL','lift'],['Antler Snare','KJJK','root'],['Mare’s Gallop','JJLK','rush'],
 ['King’s Formation','KJKL','shield'],['Lion’s Trial','LJKK','crush'],['Tablet of Storms','KJLK','storm'],['Starfall Dance','JJKK','arc'],
 ['Chariot of Gold','KLJK','rush'],['Scroll of Secrets','KJJL','root'],['Solar Crown','JKLK','ray'],['Lioness Rampage','JJJL','claw'],
 ['Spartan Spearwall','KLLJ','shield'],['Nemean Hammer','LKLJ','crush'],['Lyre of Light','JLLK','ray'],['Owl’s Counterstroke','KJLJ','shield'],
 ['Red Axe Raid','LJJK','cleave'],['Fafnir’s Cut','LKJL','cleave'],['Raven’s Riddle','JKLJ','storm'],['Falcon’s Flight','JJLJ','arc'],
 ['Imperial Advance','KLLK','shield'],['Rakhsh’s Thunder','LLJK','crush'],['Oath of Light','KJKJ','ray'],['Night’s Deception','JLKJ','root'],
 ['Elephant Vanguard','LLKJ','rush'],['Gandiva’s Path','JKKL','ray'],['Tenfold Blade','KJLL','claw'],['Vajra Tempest','KLJL','storm'],
 ['Terracotta Phalanx','LJLK','shield'],['Cloudstep Staff','JLJK','lift'],['Dawn Chariot','JLLJ','arc'],['Wind-Fire Dance','JJKJ','rush'],
 ['Eagle’s Defiance','KLLL','shield'],['Feathered Wisdom','KLKJ','root'],['Serpent’s Gale','JLKL','lift'],['Obsidian Fracture','LJKL','cleave']
];
const COMBO_KEYS={J:'light',K:'medium',L:'heavy'};
const FINISHERS={rush:{reach:1.34,knock:45,kind:'heavy',effect:'beam'},lift:{reach:1.12,knock:21,kind:'launcher',effect:'star'},root:{reach:1.20,knock:35,kind:'sweep',effect:'roots'},shield:{reach:1.10,knock:42,kind:'heavy',effect:'rune'},crush:{reach:1.12,knock:56,kind:'heavy',effect:'crush'},storm:{reach:1.26,knock:40,kind:'heavy',effect:'storm'},arc:{reach:1.24,knock:32,kind:'airstrike',effect:'star'},ray:{reach:1.45,knock:37,kind:'heavy',effect:'beam'},claw:{reach:1.21,knock:35,kind:'heavy',effect:'claw'},cleave:{reach:1.35,knock:47,kind:'heavy',effect:'blade'}};
const COMBOS=COMBO_ROWS.map(([name,code,finish],id)=>({id,name,code,keys:[...code].map(c=>COMBO_KEYS[c]),finish}));
function comboText(id){const c=COMBOS[id];return c.name+' · '+[...c.code].join(' → ')}
function routeNext(p){return p.routeStep>0&&p.routeStep<4&&frame<=p.routeDeadline?COMBOS[p.f.id].keys[p.routeStep]:null}
function routeAttack(p,type,b){
 const c=COMBOS[p.f.id],last=routeNext(p);let index=-1;
 if(last===type&&p.stamina>=8){index=p.routeStep;p.stamina-=8}
 else {p.routeStep=0;if(c.keys[0]===type&&frame>=p.routeCooldown)index=0}
 if(index<0)return b;
 const r={...b,routeIndex:index,routeName:c.name,routeStyle:c.finish};
 if(index>0){r.wind=Math.min(r.wind,5+index);r.reach=Math.max(r.reach,1.16);r.recover=Math.min(r.recover,14);r.stun=Math.max(r.stun,22);r.dmg=Math.min(10,r.dmg);r.knock=Math.min(14,r.knock);r.advance=12;}
 else{r.dmg=Math.min(11,r.dmg);r.stun=Math.max(r.stun,23);r.knock=Math.min(13,r.knock)}
 if(index===3){const f=FINISHERS[c.finish];r.dmg=13+(p.f.id%3);r.wind=7;r.reach=f.reach;r.knock=f.knock;r.stun=29;r.kind=f.kind;r.finishEffect=f.effect;r.recover=24;}
 return r;
}
function confirmRoute(p,a,result){
 if(a.routeIndex===undefined)return;
 if(result!=='hit'){p.routeStep=0;return}
 if(a.routeIndex===3){p.routeStep=0;p.routeCooldown=frame+40;p.routeCompleted++;setCall(a.routeName.toUpperCase(),38);speak(p.f,a.routeName,'combo');p.comboFX={x:p.x+p.face*95,y:p.y-95,life:26,kind:a.finishEffect};Sonoris.effect('blast',1.15);}
 else{p.routeStep=a.routeIndex+1;p.routeDeadline=frame+42;}
}
function drawComboFX(){for(const p of fighters){const e=p.comboFX;if(!e||e.life<=0)continue;ctx.save();ctx.globalAlpha=e.life/26;ultimateGlyph(e.x,e.y,70+(26-e.life)*2,p.f.color,e.kind,frame);ctx.restore()}}
