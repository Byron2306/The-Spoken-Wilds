'use strict';
// Rendered SONORIS cues, no microphone, no network dependency other than local server.
const Sonoris=(()=>{
 let context=null,musicBus=null,fxBus=null,music=null,generation=0,current='',enabled=true,fxEnabled=true,vol=.55,fxvol=.72,unlocked=false,bank={},loading={},activeFX=0,captureMode=null,ducked=false;
 const path='wilds-r17-assets/';
 const regions=['celtic','mesopotamia','egypt','greek','norse','persian','indian','chinese','mexica'];
 const tracks={title:'title.mp3',bronze:'bronze.mp3',north:'north.mp3',east:'east.mp3',...Object.fromEntries(regions.map(x=>[x,'vivens-'+x+'.mp3']))};
 const stageTrack=i=>regions[i]||'bronze';
 const fxNames=['light','medium','heavy','block','dodge','spell','blast','heal','gong','dragon','ankh','odin','epona'];
 function init(){if(!context){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;context=new AC();musicBus=context.createGain();fxBus=context.createGain();musicBus.connect(context.destination);fxBus.connect(context.destination);musicBus.gain.value=vol;fxBus.gain.value=fxvol;applyMix()}return context}
 async function load(n){if(bank[n])return bank[n];if(loading[n])return loading[n];loading[n]=fetch((n.startsWith('vivens-')?'vivens-assets/':n.startsWith('r22-')?'wilds-r22-assets/':['dragon.mp3','ankh.mp3','odin.mp3','epona.mp3'].includes(n)?'wilds-r21-assets/':path)+(n.startsWith('vivens-')?n.slice(7):n)).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>context.decodeAudioData(b)).then(b=>bank[n]=b).catch(()=>null).finally(()=>delete loading[n]);return loading[n]}
 async function unlock(){try{if(!init())return;await context.resume();unlocked=true;fxNames.forEach(n=>load(n+'.mp3'));if(current)play(current)}catch(e){}}
 async function play(n){if(current===n&&music&&enabled)return;current=n;let seq=++generation;if(!unlocked||!enabled||!context)return;let b=await load(tracks[n]);if(!b&&regions.includes(n))b=await load('r22-'+n+'.mp3');if(!b&&regions.includes(n))b=await load(tracks[['north','bronze','bronze','north','north','bronze','east','east','east'][regions.indexOf(n)]]);if(seq!==generation||!enabled){if(tracks[n]!==tracks[current]&&!fxNames.includes(n))delete bank[tracks[n]];return}if(!b)return;
 let source=context.createBufferSource(),gain=context.createGain();source.buffer=b;source.loop=true;source.connect(gain);gain.connect(musicBus);let t=context.currentTime;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.30);source.start();if(music){let old=music;old.gain.gain.cancelScheduledValues(t);old.gain.gain.setValueAtTime(old.gain.gain.value,t);old.gain.gain.linearRampToValueAtTime(0,t+.30);try{old.source.stop(t+.32)}catch(e){}}music={source,gain};for(const k of Object.keys(bank)){if((Object.values(tracks).includes(k)||k.startsWith('r22-'))&&k!==tracks[n]&&k!=='r22-'+n+'.mp3')delete bank[k]}}
 function effect(n,rate=1){if(!unlocked||!fxEnabled||!context||activeFX>=12)return;let b=bank[n+'.mp3'];if(!b)return;let s=context.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(fxBus);activeFX++;s.onended=()=>activeFX--;s.start()}
 function setMusic(on){enabled=on;generation++;if(!on&&music){try{music.source.stop()}catch(e){}music=null}else if(on&&current)play(current)}
 function setFX(on){fxEnabled=on}
 function volume(m,f){vol=m;fxvol=f;applyMix()}
 function applyMix(){if(!context||!musicBus)return;const t=context.currentTime;musicBus.gain.setTargetAtTime(vol*(captureMode==='silent'?0:captureMode==='mixed'?.34:ducked?.34:1),t,.04);fxBus.gain.setTargetAtTime(fxvol*(captureMode==='silent'?0:captureMode==='mixed'?.22:1),t,.04)}
 function duck(on){ducked=on;applyMix()}
 function capture(mode){captureMode=mode;applyMix()}
 return {unlock,play,effect,setMusic,setFX,volume,duck,capture,stageTrack};
})();
