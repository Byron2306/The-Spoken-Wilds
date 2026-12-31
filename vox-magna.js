'use strict';
// R26: a single interruptible dialogue channel. No speech synthesis or new
// recogniser references. All decisions are downstream of confirmed game events.
const Magna=(()=>{
 const bank=VOX_MAGNA_BANK, priorities={select:25,intro:75,rival_1:75,rival_2:75,light_attack:12,heavy_attack:20,guard:15,hurt:18,special:45,ultimate:100,victory:95,defeat:85};
 let enabled=true,volume=.85,audio=null,current=null,serial=0,queued=null,cache=new Map(),last=new Map(),lastStart=-1e9,stats={played:0,skipped:0,errors:0,interrupted:0};
 try{enabled=localStorage.getItem('wilds-magna-dialogue')!=='off';volume=Math.max(0,Math.min(1,Number(localStorage.getItem('wilds-magna-volume')??.85)))}catch(e){}
 const now=()=>performance.now(), busy=()=>typeof voxMode!=='undefined'&&(voxMode!=='off'||voxMatching||voxInFlight||!!voxPending), allowed=()=>enabled&&!document.hidden&&!paused&&!busy();
 function sync(){for(const b of [$('dialogueToggle'),$('dialogueFull')]){b.textContent='Dialogue: '+(enabled?'on':'off');b.setAttribute('aria-pressed',String(enabled))}$('dialogueVolume').value=Math.round(volume*100)}
 function stop(clearQueue=true){serial++;if(clearQueue)queued=null;if(audio){audio.onended=audio.onerror=null;try{audio.pause();audio.currentTime=0}catch(e){}audio=null;stats.interrupted++}current=null;Sonoris.duck(false)}
 function clear(){stop();last.clear();lastStart=-1e9}
 function cue(id,event,opponent){const list=bank[id];if(!list)return null;if(event==='intro'){const r=list.find(c=>c.opponent===opponent&&c.event.startsWith('rival'));if(r)return r}return list.find(c=>c.event===event)||null}
 function warm(ids){const keep=new Set();if(!enabled||busy())return;for(const id of ids)for(const ev of ['intro','ultimate','special','victory']){const c=cue(id,ev);if(!c)continue;keep.add(c.file);if(!cache.has(c.file)){let a=new Audio();a.preload='auto';a.src=c.file;cache.set(c.file,a)}}for(const [k,a] of cache){if(!keep.has(k)&&a!==audio){a.removeAttribute('src');a.load();cache.delete(k)}}}
 function play(id,event,opponent=null,opts={}){let c=cue(id,event,opponent);if(!c||!allowed()){stats.skipped++;return false}const pr=priorities[c.event]||10,t=now(),key=id+':'+event,weak=pr<50;
  if(weak&&(t-lastStart<650||t-(last.get(key)??-1e9)<(event==='special'?2500:2000))){stats.skipped++;return false}
  if(current&&(current.pr>=pr&&!opts.force)){stats.skipped++;return false}
  stop(!opts.keepQueue);const seq=++serial;current={id,event:c.event,pr,token:matchToken,text:c.text};last.set(key,t);lastStart=t;let a=cache.get(c.file)||new Audio(c.file);audio=a;try{a.currentTime=0}catch(e){}a.volume=volume;
  if(opts.subtitle!==false&&screen==='battle'){$('subtitle').textContent=FIGHTERS[id].name+' · '+c.text.replace(/\[[^\]]*\]\s*/g,'');subtitleTTL=Math.max(100,Math.round(c.duration*60)+14)}
  const done=(error=false)=>{if(seq!==serial)return;if(error)stats.errors++;audio=null;current=null;Sonoris.duck(false);const q=queued;queued=null;if(q&&q.token===matchToken&&phase==='result')play(q.id,q.event,null,{force:true})};
  a.onended=()=>done();a.onerror=()=>done(true);Sonoris.duck(pr>=45);stats.played++;try{const task=a.play();if(task?.catch)task.catch(()=>done(true))}catch(e){done(true);return false}return true;
 }
 function result(winner,loser){if(play(winner,'victory',null,{force:true})&&cue(loser,'defeat'))queued={id:loser,event:'defeat',token:matchToken};else play(loser,'defeat',null,{force:true})}
 function setEnabled(){enabled=!enabled;if(!enabled)stop();else warm(selected);try{localStorage.setItem('wilds-magna-dialogue',enabled?'on':'off')}catch(e){}sync()}
 $('dialogueToggle').onclick=setEnabled;$('dialogueFull').onclick=()=>{setEnabled();$('dialogueFull').blur()};$('dialogueVolume').oninput=e=>{volume=+e.target.value/100;if(audio)audio.volume=volume;try{localStorage.setItem('wilds-magna-volume',String(volume))}catch(e){}};sync();
 window.addEventListener('pagehide',()=>stop());document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {play,stop,clear,warm,result,cue,enabled:()=>enabled,state:()=>({enabled,current,queued,cache:cache.size,busy:busy(),media:audio?{ready:audio.readyState,position:audio.currentTime,paused:audio.paused}:null,stats:{...stats}})};
})();
// Hooks are installed after original R25D scripts. No combat balance changes.
const magnaBegin=begin;begin=function(p,type){const ok=magnaBegin(p,type);if(!ok)return ok;const actual=p.attack?.type||type;const event={light:'light_attack',medium:'light_attack',heavy:'heavy_attack',sweep:'heavy_attack',launcher:'heavy_attack',airstrike:'light_attack',throw:'heavy_attack',special:'special',power:'special',awaken:'special'}[actual];if(event)Magna.play(p.f.id,event,null,{subtitle:false});return ok};
const magnaDeal=deal;deal=function(p,q,...rest){const out=magnaDeal(p,q,...rest);if(out==='block'||out==='parry')Magna.play(q.f.id,'guard',null,{subtitle:false});else if(out==='hit'&&!q.dead)Magna.play(q.f.id,'hurt',null,{subtitle:false});return out};
const magnaSpeak=speak;speak=function(f,line,kind){magnaSpeak(f,line,kind);if(kind==='intro'){const q=fighters.find(p=>p.f.id!==f.id);Magna.play(f.id,'intro',q?.f.id,{force:true})}else if(kind==='ultimate')Magna.play(f.id,'ultimate',null,{force:true});};
const magnaEndRound=endRound;endRound=function(){const was=phase;magnaEndRound();if(was==='fight'&&phase==='result'){let w=fighters.find(p=>p.won);if(w)Magna.result(w.f.id,fighters[1-w.i].f.id)}};
const magnaRender=renderSelect;renderSelect=function(){magnaRender();for(const b of $('roster').querySelectorAll('[data-f]')){const click=b.onclick;b.onclick=()=>{click();Magna.play(+b.dataset.f,'select',null,{force:true,subtitle:false});Magna.warm(selected)}}};
const magnaStart=startMatch;startMatch=function(){Magna.clear();Magna.warm(selected);magnaStart()};
const magnaReset=resetRound;resetRound=function(){Magna.clear();Magna.warm(selected);magnaReset()};
const magnaTitle=showTitle;showTitle=function(){Magna.clear();magnaTitle()};$('titleBack').onclick=showTitle;$('helpBack').onclick=showTitle;
const magnaLeave=leave;leave=function(){Magna.clear();magnaLeave()};$('return').onclick=leave;$('quit').onclick=leave;
const magnaPause=togglePause;togglePause=function(){Magna.stop();magnaPause()};$('pause').onclick=togglePause;
// Preserve existing cinema; allow longer voiced intros, still skippable.
const magnaIntro=startIntro;startIntro=function(){magnaIntro();if(Magna.enabled()&&!reduced){const d=Math.max(...fighters.map((p,i)=>Magna.cue(p.f.id,'intro',fighters[1-i].f.id)?.duration||0));if(d>0){introDuration=Math.max(192,Math.ceil((d+.25)*60/.43));intro=introDuration}}};
const magnaFinishIntro=finishIntro;finishIntro=function(){Magna.stop();magnaFinishIntro()};
const magnaFinisher=beginFinisher;beginFinisher=function(){magnaFinisher();if(phase==='finisher'&&Magna.state().current?.event!=='ultimate')Magna.stop()};
const magnaVoxStart=voxStart;voxStart=async function(kind){Magna.stop();return magnaVoxStart(kind)};$('voxPush').onclick=()=>voxMode==='push'?voxFinish():voxStart('push');$('voxHands').onclick=()=>voxStart('hands');
// Existing player prompts still available. No dialogue ever passes capture gates.
renderSelect();
