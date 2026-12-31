'use strict';
// Historical source geometry is preserved; this missing line and its combat effect are game design.
const quickBox=$('quickSeal'),quickCanvas=$('quickCanvas'),quickCtx=quickCanvas.getContext('2d');
let quickEnabled=true,quickState=null,quickToastUntil=0,quickLastCombo=-10000,quickToken=-1;
try{quickEnabled=localStorage.getItem('wilds-quick-seals')!=='off'}catch(e){}
function quickButton(){$('quickToggle').textContent='Quick seals: '+(quickEnabled?'on':'off');$('quickToggle').setAttribute('aria-pressed',String(quickEnabled))}
quickButton();
// Find a substantial, simple contiguous fragment of a historical sign. All other lines remain visible.
function quickFragment(t){
 let best=null;
 for(let k=0;k<t.strokes.length;k++){
  const raw=t.strokes[k],len=sigilLength(raw);if(len<.12)continue;
  const samples=sigilResample(raw,100);if(samples.length!==100)continue;
  // Never remove an entire sign; select ~40–65% of a simple line, or a short portion of a complex outline.
  const wanted=Math.min(.49,Math.max(.18,len*.48)),n=Math.max(2,Math.min(75,Math.round(wanted/len*99)));
  for(let i=0;i+n<100;i+=2){
   const seg=samples.slice(i,i+n+1),l=sigilLength(seg),d=sigilDist(seg[0],seg.at(-1));
   if(l<.12||d<.075)continue;
   const straight=d/l,score=straight*2+Math.min(d,.40)*2-Math.abs(l-.35)*.35;
   if(!best||score>best.score)best={k,seg,before:samples.slice(0,i+1),after:samples.slice(i+n),score};
  }
 }
 return best;
}
function quickMatch(points,target){
 const l=sigilLength(target),r=sigilLength(points)/l;
 if(points.length<2||r<.55||r>1.9)return false;
 const a=sigilResample(points,32),b=sigilResample(target,32);if(a.length!==32||b.length!==32)return false;
 const span=sigilDist(target[0],target.at(-1)),tol=Math.max(.045,Math.min(.10,span*.32));
 // Either tracing direction is accepted; shape and endpoints must agree.
 for(const seq of [a,a.slice().reverse()]){
  if(sigilDist(seq[0],b[0])>tol||sigilDist(seq.at(-1),b.at(-1))>tol)continue;
  const errors=seq.map((v,i)=>sigilDist(v,b[i]));
  if(errors.reduce((s,v)=>s+v,0)/32<tol*.82&&Math.max(...errors)<tol*1.8)return true;
 }
 return false;
}
function quickPaint(){
 const s=quickState;if(!s)return;const {t,gap}=s,c=quickCtx,w=quickCanvas.width;
 c.clearRect(0,0,w,w);c.fillStyle='#0b121c';c.fillRect(0,0,w,w);
 c.strokeStyle='#6e5935';c.lineWidth=1;c.beginPath();c.arc(w/2,w/2,w*.465,0,Math.PI*2);c.stroke();
 function draw(points,color,width,dashes=[]){if(points.length<2)return;c.setLineDash(dashes);c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.beginPath();c.moveTo(points[0][0]*w,points[0][1]*w);for(const v of points.slice(1))c.lineTo(v[0]*w,v[1]*w);c.stroke();c.setLineDash([])}
 const stroke=t.method.includes('outline')?3:6;
 t.strokes.forEach((v,k)=>{if(k!==gap.k)draw(v,'#b6a17c',stroke)});
 draw(gap.before,'#b6a17c',stroke);draw(gap.after,'#b6a17c',stroke);
 draw(gap.seg,'#ffce64',4,[7,7]);for(const v of [gap.seg[0],gap.seg.at(-1)]){c.fillStyle='#ffda83';c.beginPath();c.arc(v[0]*w,v[1]*w,5,0,Math.PI*2);c.fill()}
 draw(s.points,'#fff5bd',6);
}
function quickToast(s){$('quickToast').textContent=s;$('quickToast').hidden=false;quickToastUntil=performance.now()+1300}
function quickCancel(){if(!quickState)return;quickState=null;quickBox.hidden=true;pressed.clear();if(fighters[0])fighters[0].buffer={}}
function quickFinish(ok,reason=''){
 const s=quickState;if(!s)return;
 // Real-time deadline and round/attack identity checked again on release.
 if(performance.now()>=s.deadline||s.token!==matchToken||screen!=='battle'||phase!=='fight'||paused||s.p.dead||fighters[1]?.dead)ok=false;
 if(s.kind==='ultimate'&&s.p.attack!==s.attack)ok=false;
 quickCancel();
 if(ok){
  if(s.kind==='combo'){s.p.energy=Math.min(100,s.p.energy+12);quickToast('SEAL COMPLETE · +12 METER');}
  else{s.attack.sigilBoost=true;quickToast('SEAL COMPLETE · ULTIMATE +20%');}
  ring(s.p.x,s.p.y-90,'#ffda83',120);spawn(s.p.x,s.p.y-90,'#ffdc83',18);Sonoris.effect('spell',1.18);updateHUD();
 }else if(reason!=='silent')quickToast(s.kind==='ultimate'?'NORMAL ULTIMATE':'NORMAL COMBO');
}
function quickOpen(kind,p,attack){
 if(!quickEnabled||quickState||p.i!==0||mode==='Local versus'||screen!=='battle'||phase!=='fight'||paused||p.dead||fighters[1]?.dead)return false;
 if(document.hidden||!$('sigilPanel').hidden)return false; // The research/study panel remains separate.
 const t=sigilTemplate(p.f.id,kind==='ultimate'?'super':'special'),gap=quickFragment(t);if(!gap)return false;
 const duration=kind==='ultimate'?2500:2200;
 quickState={kind,p,attack,t,gap,token:matchToken,duration,deadline:performance.now()+duration,points:[],pointer:null};
 pressed.clear();p.buffer={};quickBox.hidden=false;$('quickTitle').textContent=kind==='ultimate'?'EMPOWER ULTIMATE':'COMBO SEAL';
 $('quickReward').textContent=kind==='ultimate'?'+20% ultimate damage':'+12 invocation meter';
 $('quickName').textContent=t.name+' · '+t.meaning;$('quickStatus').textContent='Trace the missing gold line';$('quickClock').firstElementChild.style.transform='scaleX(1)';quickPaint();
 Sonoris.effect('block',1.35);return true;
}
function quickComboConfirmed(p,q){
 if(quickToken!==matchToken){quickToken=matchToken;quickLastCombo=-10000}
 if(q.dead||frame-quickLastCombo<300)return;
 if(quickOpen('combo',p,null))quickLastCombo=frame;
}
function quickUltimateStarted(p,a){if(typeof sigilPending!=='undefined'&&sigilPending?.action==='super')return;quickOpen('ultimate',p,a)}
// Called each simulation tick, real-time countdown; no combat time passes during the bounded prompt.
function quickTick(){
 if(quickToastUntil&&performance.now()>=quickToastUntil){$('quickToast').hidden=true;quickToastUntil=0}
 const s=quickState;if(!s)return false;
 if(s.token!==matchToken||screen!=='battle'||phase!=='fight'||paused||s.p.dead||fighters[1]?.dead||(s.kind==='ultimate'&&s.p.attack!==s.attack)){quickCancel();return false}
 const left=s.deadline-performance.now();
 if(left<=0){quickFinish(false);return false}
 $('quickClock').firstElementChild.style.transform='scaleX('+Math.max(0,left/s.duration)+')';
 return true;
}
function quickPoint(e){const r=quickCanvas.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1)]}
quickCanvas.addEventListener('pointerdown',e=>{const s=quickState;if(!s||s.pointer!==null||e.button!==0)return;e.preventDefault();s.pointer=e.pointerId;s.points=[quickPoint(e)];quickCanvas.setPointerCapture?.(e.pointerId);quickPaint()});
quickCanvas.addEventListener('pointermove',e=>{const s=quickState;if(!s||s.pointer!==e.pointerId)return;e.preventDefault();const events=e.getCoalescedEvents?.()||[];for(const v of events.length?events:[e]){const p=quickPoint(v);if(s.points.length<256&&sigilDist(p,s.points.at(-1))>.002)s.points.push(p)}quickPaint()});
quickCanvas.addEventListener('pointerup',e=>{const s=quickState;if(!s||s.pointer!==e.pointerId)return;e.preventDefault();s.points.push(quickPoint(e));s.pointer=null;if(quickMatch(s.points,s.gap.seg))quickFinish(true);else if(performance.now()>=s.deadline)quickFinish(false);else{s.points=[];$('quickStatus').textContent='Try the missing line again';quickPaint()}});
quickCanvas.addEventListener('pointercancel',()=>{if(quickState){quickState.pointer=null;quickState.points=[];quickPaint()}});
quickCanvas.addEventListener('lostpointercapture',()=>{if(quickState&&quickState.pointer!==null){quickState.pointer=null;quickState.points=[];quickPaint()}});
$('quickSkip').onclick=()=>quickFinish(false);
$('quickToggle').onclick=()=>{quickEnabled=!quickEnabled;if(!quickEnabled)quickFinish(false,'silent');quickButton();try{localStorage.setItem('wilds-quick-seals',quickEnabled?'on':'off')}catch(e){}};
// resetKeys is called on pause, focus loss, leave and new round.
const previousSymbolReset=symbolReset;
symbolReset=function(){quickCancel();$('quickToast').hidden=true;quickToastUntil=0;previousSymbolReset()};
