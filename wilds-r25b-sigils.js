'use strict';
const SIGIL_ACTIONS={special:{label:'Seal',cost:25},cov:{label:'Covenant',cost:35},ben:{label:'Blessing',cost:40},mal:{label:'Malediction',cost:50},super:{label:'Ultimate',cost:100}};
// A distinct sign per action for each champion. The mapping is fictional, not a historical incantation.
function sigilTemplate(id,action){
 const a=SIGIL_ACTIONS[action],g=HISTORICAL_SIGNS[Math.floor(id/4)],idx=(id%4+Object.keys(SIGIL_ACTIONS).indexOf(action))%5;
 return {...g[idx],cost:a.cost};
}
const sigilDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function sigilLength(points){return points.slice(1).reduce((n,p,i)=>n+sigilDist(p,points[i]),0)}
function sigilResample(points,count=64){
 const len=sigilLength(points);if(len<.01)return [];
 const out=[points[0]],delta=len/(count-1);let walked=0,next=delta;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=sigilDist(a,b);if(!d)continue;
  while(walked+d>=next&&out.length<count-1){const v=(next-walked)/d;out.push([a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]);next+=delta}
  walked+=d;
 }
 out.push(points[points.length-1]);return out;
}
function matchSigil(actual,target){
 if(actual.length<2)return {ok:false,reason:'Trace the complete path.'};
 const ratio=sigilLength(actual)/sigilLength(target),a=sigilResample(actual),b=sigilResample(target);
 if(a.length!==b.length||ratio<.60||ratio>1.65)return {ok:false,reason:'Complete the path without extra loops.'};
 const span=Math.max(...target.map(v=>sigilDist(v,target[0]))),tol=Math.max(.035,Math.min(.13,span*.35));
 if(sigilDist(actual[0],target[0])>tol||sigilDist(actual.at(-1),target.at(-1))>tol)return {ok:false,reason:'Begin at the gold dot, finish at the pale dot.'};
 const ds=a.map((v,i)=>sigilDist(v,b[i])),avg=ds.reduce((n,v)=>n+v,0)/ds.length;
 return {ok:avg<=tol*.8&&Math.max(...ds)<=tol*1.9,reason:'Follow the glowing guide more closely.',error:avg};
}
let sigilType='special',sigilPoints=[],sigilPointer=null,sigilPending=null,sigilTouch=false,sigilStep=0;
const sigilCanvas=$('sigilCanvas'),sigilCtx=sigilCanvas.getContext('2d');
function sigilStatus(s){$('sigilStatus').textContent=s}
function sigilDraw(){
 const p=fighters[0];if(!p)return;
 const t=sigilTemplate(p.f.id,sigilType),c=sigilCtx,w=sigilCanvas.width;
 c.clearRect(0,0,w,w);c.fillStyle='#0b171f';c.fillRect(0,0,w,w);
 c.strokeStyle='#203340';c.lineWidth=1;for(let i=30;i<w;i+=30){c.beginPath();c.moveTo(i,0);c.lineTo(i,w);c.moveTo(0,i);c.lineTo(w,i);c.stroke()}
 const path=(a,color,width,dash=[])=>{if(!a.length)return;c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.setLineDash(dash);c.beginPath();c.moveTo(a[0][0]*w,a[0][1]*w);for(const v of a.slice(1))c.lineTo(v[0]*w,v[1]*w);c.stroke();c.setLineDash([])};
 t.strokes.forEach((a,i)=>path(a,i<sigilStep?'#b99552':'#587478',t.method.includes('outline')?3:7));
 let a=t.strokes[sigilStep];
 if(a){path(a,'#ffcf74',3,[6,3]);
 const r=Math.min(6,Math.max(3,sigilLength(a)*20));
 for(const [v,color] of [[a.at(-1),'#e2f6ef'],[a[0],'#ffcb61']]){c.beginPath();c.arc(v[0]*w,v[1]*w,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 // Direction cue: first segment, kept small on fine details.
 const b=a.find(v=>sigilDist(v,a[0])>.035)||a[1],v=a[0],angle=Math.atan2(b[1]-v[1],b[0]-v[0]),mid=[(v[0]+b[0])/2,(v[1]+b[1])/2];
 path([[mid[0]-.022*Math.cos(angle-.6),mid[1]-.022*Math.sin(angle-.6)],mid,[mid[0]-.022*Math.cos(angle+.6),mid[1]-.022*Math.sin(angle+.6)]],'#f3c86a',2);
 }
 path(sigilPoints,'#fff3c8',4);
 $('sigilTitle').textContent=t.name;$('sigilCost').textContent=t.cost+' meter · '+Math.floor(p.energy)+' available';
 $('sigilMeaning').textContent=t.script+' · '+t.meaning;$('sigilNote').textContent=t.note;
 $('sigilProgress').textContent=t.method+' · '+Math.min(sigilStep+1,t.strokes.length)+' / '+t.strokes.length;
 $('sigilSource').href=t.source;
}
function sigilOpen(){
 if(screen!=='battle'||phase!=='fight'||paused){return}
 if(!$('sigilPanel').hidden){$('sigilPanel').hidden=true;sigilPoints=[];sigilPointer=null;sigilStep=0;return}
 $('sigilPanel').hidden=false;sigilType='special';sigilPoints=[];sigilPointer=null;sigilStep=0;sigilStatus('Trace each numbered stroke; release between strokes. Combat continues.');sigilSelect('special');
}
function sigilSelect(type){
 sigilType=type;sigilPoints=[];sigilPointer=null;sigilStep=0;
 for(const b of $('sigilChoices').children)b.classList.toggle('active',b.dataset.sigil===type);
 sigilStatus('Trace the glowing stroke, then lift the pointer.');sigilDraw();
}
function sigilReset(){
 sigilPoints=[];sigilPointer=null;sigilStep=0;
 if(sigilPending){pressed.delete('0:'+sigilPending.action);if(fighters[0])delete fighters[0].buffer[sigilPending.action];sigilPending=null}
 $('sigilPanel').hidden=true;
}
function symbolReset(){sigilReset()}
function symbolTick(){
 if(sigilPending&&(screen!=='battle'||phase!=='fight'||paused||matchToken!==sigilPending.token||frame>sigilPending.until)){
  pressed.delete('0:'+sigilPending.action);if(fighters[0])delete fighters[0].buffer[sigilPending.action];sigilPending=null;sigilStatus('Opening missed. Trace again when ready.');
 }
 if(!$('sigilPanel').hidden&&(screen!=='battle'||phase!=='fight'||paused))sigilReset();
 if(!$('sigilPanel').hidden&&frame%12===0&&fighters[0])$('sigilCost').textContent=SIGIL_ACTIONS[sigilType].cost+' meter · '+Math.floor(fighters[0].energy)+' available';
}
function symbolCastConfirmed(action){
 if(!sigilPending||sigilPending.action!==action||sigilPending.token!==matchToken)return;
 sigilPending=null;sigilStatus('Invocation cast!');sigilPoints=[];sigilStep=0;sigilDraw();
}
function queueSigil(){
 const p=fighters[0],a=SIGIL_ACTIONS[sigilType];
 if(screen!=='battle'||phase!=='fight'||paused||!p||p.dead)return sigilStatus('No active duel.');
 if(sigilPending)return sigilStatus('Invocation pending.');
 if(p.energy<a.cost)return sigilStatus('Not enough meter.');
 if(p.attack||p.stun||p.dodge||p.down||p.blockstun||p.guardBreak||p.jumpPrep||p.landing>2||p.guard||p.y<G-12)return sigilStatus('Finish your current action and try again.');
 sigilPending={action:sigilType,token:matchToken,until:frame+20};
 pressed.add('0:'+sigilType);sigilStatus('Seal recognised · casting…');
}
function sigilPoint(e){const r=sigilCanvas.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)]}
sigilCanvas.addEventListener('pointerdown',e=>{if(sigilPointer!==null||sigilPending)return;e.preventDefault();sigilPointer=e.pointerId;sigilCanvas.setPointerCapture?.(e.pointerId);sigilPoints=[sigilPoint(e)];sigilDraw()});
sigilCanvas.addEventListener('pointermove',e=>{if(e.pointerId!==sigilPointer)return;e.preventDefault();for(const v of (e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){const p=sigilPoint(v);if(sigilDist(p,sigilPoints.at(-1))>.003&&sigilPoints.length<600)sigilPoints.push(p)}sigilDraw()});
sigilCanvas.addEventListener('pointerup',e=>{if(e.pointerId!==sigilPointer)return;e.preventDefault();sigilPoints.push(sigilPoint(e));sigilPointer=null;sigilDraw();const p=fighters[0];if(!p)return;const t=sigilTemplate(p.f.id,sigilType),m=matchSigil(sigilPoints,t.strokes[sigilStep]);if(m.ok){sigilStep++;sigilPoints=[];if(sigilStep===t.strokes.length){sigilStep=0;queueSigil()}else sigilStatus('Stroke accepted. Continue.');sigilDraw()}else{sigilStatus(m.reason);sigilPoints=[];sigilDraw()}});
sigilCanvas.addEventListener('pointercancel',()=>{sigilPointer=null;sigilPoints=[];sigilDraw();sigilStatus('Trace cancelled.')});
sigilCanvas.addEventListener('lostpointercapture',()=>{if(sigilPointer!==null){sigilPointer=null;sigilPoints=[];sigilDraw()}});
$('sigilChoices').innerHTML=Object.entries(SIGIL_ACTIONS).map(([key,v])=>'<button data-sigil="'+key+'">'+v.label+'</button>').join('');
for(const b of $('sigilChoices').children)b.onclick=()=>sigilSelect(b.dataset.sigil);
$('openSymbols').onclick=sigilOpen;$('touchSymbols').onclick=sigilOpen;$('closeSigils').onclick=()=>{$('sigilPanel').hidden=true;sigilPointer=null;sigilPoints=[];sigilStep=0};
$('sigilClear').onclick=()=>sigilSelect(sigilType);
$('touchMode').onclick=()=>{sigilTouch=!sigilTouch;document.body.classList.toggle('touch-forced',sigilTouch);$('touchMode').textContent=sigilTouch?'Touch: on':'Touch controls'};
