'use strict';
// Original illustrated atlas layers. All scene activity is cosmetic unless the
// player explicitly enables hazards in a non-local competitive match.
const Vivens=(()=>{
 const atlases=['west','middle','east'], props=new Map();let clock=0,lastFrame=-1,lastStage=-1,warning=null,activeHazard=false,nextHazard=540,stageVariant='Cycle',hazardHits=0;
 function settings(){stageVariant=$('weatherMode').value;activeHazard=$('stageHazards').checked&&['Arcade','Survival','Versus CPU'].includes(mode)}
 function reset(){clock=0;lastFrame=-1;lastStage=stage;props.clear();warning=null;nextHazard=540;settings()}
 function atlas(i){return image('vivens-assets/'+atlases[Math.floor(i/3)]+'.webp')}
 function variant(){return stageVariant==='Cycle'?['Native','Dawn','Dusk','Night'][Math.floor(clock/1200)%4]:stageVariant}
 function backdrop(){const im=atlas(stage),old=image(arena(stage));if(ready(im)){
  const row=stage%3,sh=im.naturalHeight/3,iw=im.naturalWidth;
  // Camera follows midpoint gently, while ground remains stable; overlay clouds and
  // weather move independently to create parallax depth without extra atlases.
  const mid=fighters.length?(fighters[0].x+fighters[1].x)/2:W/2,dx=reduced?0:clamp((mid-W/2)*.025,-12,12);
  ctx.drawImage(im,6,row*sh+1,iw-12,sh-2,-12+dx,0,W+24,H);
 }else if(ready(old))ctx.drawImage(old,0,0,W,H);else{ctx.fillStyle='#293c43';ctx.fillRect(0,0,W,H);ctx.fillStyle='#3e4439';ctx.fillRect(0,G,W,H-G)}
 const v=variant();if(v!=='Native'){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle=v==='Night'?'#42658e88':v==='Dusk'?'#ca826b55':'#f9c99f38';ctx.fillRect(0,0,W,H);ctx.restore()}
 if(reduced)return;
 const meta=VIVENS_STAGES[stage],t=clock,ultimate=fighters.some(p=>p.attack?.type==='super');
 // Layered lightweight atmosphere, bounded draw count. Each arena has different motion.
 ctx.save();ctx.fillStyle=meta.tone;
 if(!ultimate&&(meta.kind==='mist'||meta.kind==='snow'||meta.kind==='leaves'||meta.kind==='dust')){for(let i=0;i<3;i++){let x=((t*(.13+i*.05)+i*470)%1700)-220,y=170+i*82;let g=ctx.createRadialGradient(x,y,0,x,y,240);g.addColorStop(0,meta.kind==='snow'?'#8bbfdc1f':'#d4e3d01e');g.addColorStop(1,'#00000000');ctx.fillStyle=g;ctx.fillRect(x-240,y-240,480,480)}}
 if(meta.kind==='sun'){const g=ctx.createLinearGradient(740,30,320,530);g.addColorStop(0,'#ffdf8d25');g.addColorStop(1,'#ffdf8d00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(710,0);ctx.lineTo(885,0);ctx.lineTo(420,550);ctx.lineTo(190,550);ctx.fill()}
 if(meta.kind==='snow'){for(let i=0;i<3;i++){ctx.strokeStyle=['#8bd9bd28','#b0dfdd38','#799acc25'][i];ctx.lineWidth=12+i*10;ctx.beginPath();for(let x=0;x<=W;x+=80){let y=65+i*28+Math.sin(x*.006+t*.004+i)*24; x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke()}}
 const count=ultimate?8:meta.kind==='snow'?38:meta.kind==='fireflies'?21:26;
 for(let i=0;i<count;i++){const x=((i*157+t*(meta.kind==='snow'?.35:.62+(i%3)*.13))%W),y=meta.kind==='fireflies'?130+(i*41+Math.sin(t*.03+i)*27)%400:((i*87+t*(meta.kind==='dust'?.05:.36+(i%4)*.18))%560)+10;ctx.globalAlpha=meta.kind==='fireflies'?.24+.36*(.5+.5*Math.sin(t*.07+i)):.42;ctx.fillStyle=meta.tone;if(meta.kind==='leaves'||meta.kind==='petals'){ctx.save();ctx.translate(x,y);ctx.rotate(t*.025+i);ctx.fillRect(-3,-1,6,3);ctx.restore()}else ctx.fillRect(x,y,meta.kind==='snow'?3:2,meta.kind==='snow'?3:2)}
 ctx.restore();
 // Response lanterns stand at the sides, behind the fighting floor. Nearby
 // impact wakes them for several seconds even with hazards disabled.
 for(const x of meta.props){const y=G-68,heat=props.get(x)||0;ctx.save();ctx.fillStyle='#2b2929';ctx.fillRect(x-8,y+12,16,45);ctx.fillStyle='#b58f53';ctx.fillRect(x-13,y+6,26,9);const g=ctx.createRadialGradient(x,y,2,x,y,32+heat*.3);g.addColorStop(0,'#ffe391ae');g.addColorStop(1,'#ff8b3000');ctx.fillStyle=g;ctx.fillRect(x-75,y-75,150,150);ctx.fillStyle='#ffca66';ctx.beginPath();ctx.moveTo(x-6,y+8);ctx.quadraticCurveTo(x-13,y-6,x+Math.sin(t*.18+x)*5,y-21-heat*.05);ctx.quadraticCurveTo(x+12,y-2,x+6,y+8);ctx.fill();ctx.restore()}
 }
 function impact(x){if(lastStage!==stage)return;for(const pos of VIVENS_STAGES[stage].props)if(Math.abs(pos-x)<170)props.set(pos,90)}
 function tick(){if(screen!=='battle'||phase!=='fight'||paused||frame===lastFrame||hitstop>0)return;lastFrame=frame;clock++;for(const [x,v] of props)if(v>1)props.set(x,v-1);else props.delete(x);if(!activeHazard||mode==='Local versus'||mode==='Training')return;
 if(!warning&&clock>=nextHazard){const x=[330,640,950][Math.floor(clock/540)%3];warning={x,at:clock+90};setCall('STAGE WARNING · MOVE CLEAR',42)}
 if(warning&&clock>=warning.at){const x=warning.x;for(const p of fighters){if(!p.dead&&p.y>G-25&&Math.abs(p.x-x)<82&&!p.dodge&&!p.invuln){p.hp=Math.max(Math.min(p.hp,1),p.hp-5);p.stamina=Math.max(0,p.stamina-12);p.flash=10;hazardHits++}}ring(x,G-18,VIVENS_STAGES[stage].tone,100);spawn(x,G-45,VIVENS_STAGES[stage].tone,16);Sonoris.effect('blast',.86);warning=null;nextHazard=clock+600}}
 function telegraph(){if(!warning)return;ctx.save();let k=(warning.at-clock)/90;ctx.strokeStyle='#ffbd54';ctx.fillStyle='#e7a23044';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(warning.x,G-7,84,17,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffce72';ctx.fillRect(warning.x-65,G-42,130*(1-k),4);ctx.restore()}
 function state(){return {clock,warning,activeHazard,hazardHits,variant:variant(),stage}}
 return {reset,settings,backdrop,impact,tick,telegraph,state};
})();
const vivensDeal=deal;deal=function(p,q,dmg,stun,knock,kind,x=q.x,y=q.y-115,dir=p.face){const r=vivensDeal(p,q,dmg,stun,knock,kind,x,y,dir);if(r==='hit'||r==='parry'||r==='block')Vivens.impact(x);return r};
const vivensReset=resetRound;resetRound=function(){vivensReset();Vivens.reset()};
const vivensSim=sim;sim=function(){vivensSim();Vivens.tick()};
$('stageHazards').onchange=()=>Vivens.settings();$('weatherMode').onchange=()=>Vivens.settings();
draw=function(){if(screen!=='battle')return;ctx.save();ctx.clearRect(0,0,W,H);ctx.translate(shake>1?rnd(-shake,shake):0,shake>1?rnd(-shake,shake):0);cinemaCamera();ctx.imageSmoothingEnabled=false;Vivens.backdrop();Vivens.telegraph();
 if(superFlash>0&&!reduced){ctx.fillStyle='#111321';ctx.globalAlpha=superFlash/35;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}let grad=ctx.createLinearGradient(0,0,0,170);grad.addColorStop(0,'#070d16cf');grad.addColorStop(1,'#070d1600');ctx.fillStyle=grad;ctx.fillRect(0,0,W,170);
 for(let v of projectiles){ctx.save();ctx.globalAlpha=v.delay? .3+Math.sin(frame*.3)*.16:.9;ctx.strokeStyle=v.color;ctx.fillStyle=v.color;ctx.lineWidth=4;ctx.beginPath();if(v.delay||v.kind==='trap'||v.kind==='storm'){ctx.ellipse(v.x,G-5,v.r,15,0,0,Math.PI*2);ctx.stroke();if(!v.delay&&v.kind==='storm'){ctx.fillRect(v.x-8,90,16,G-90);ctx.fillStyle='#fff8d4';ctx.fillRect(v.x-3,100,6,G-100)}}else{ctx.shadowBlur=reduced?0:20;ctx.shadowColor=v.color;ctx.arc(v.x,v.y,v.r,0,7);ctx.fill();ctx.fillStyle='#fff8db';ctx.beginPath();ctx.arc(v.x,v.y,v.r*.48,0,7);ctx.fill()}ctx.restore()}
 drawEntranceArt();for(let p of [...fighters].sort((a,b)=>(a.dead||a.down?-1:0)-(b.dead||b.down?-1:0)))drawRig(p);
 drawPowers();drawUltimates();drawComboFX();for(let r of rings){ctx.save();ctx.globalAlpha=r.life/22;ctx.strokeStyle=r.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(r.x,r.y,r.r*(1-r.life/27),0,7);ctx.stroke();ctx.restore()}for(let p of particles){ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,p.life/12);ctx.fillRect(p.x,p.y,p.size,p.size);if(p.life>8&&!reduced){ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*2,p.y-p.vy*2);ctx.stroke()}}ctx.globalAlpha=1;ctx.restore();drawCinema();Martial.paint();
};
// New stage art and native weather labels appear in the ordinary select screen too.
const vivensRenderSelect=renderSelect;renderSelect=function(){vivensRenderSelect();for(const b of $('stages').querySelectorAll('[data-stage]')){const i=+b.dataset.stage;const im=b.querySelector('img');if(im){im.style.display='none';const art=document.createElement('div');art.className='vivens-stage-preview';art.style.backgroundImage='url(vivens-assets/'+['west','middle','east'][Math.floor(i/3)]+'.webp)';art.style.backgroundPosition='50% '+(i%3*50)+'%';b.prepend(art)}b.title=VIVENS_STAGES[i].weather+' · '+VIVENS_STAGES[i].detail}};
renderSelect();
