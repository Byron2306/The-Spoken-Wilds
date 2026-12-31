'use strict';
const PerfectaFX=(()=>{
 const clips={break:'break',parry:'parry',launch:'launch',heavy:'heavy'}, audio=new Map();let last=-1e9;
 function play(k){if(!fxOn||document.hidden||paused||typeof voxMode!=='undefined'&&(voxMode!=='off'||voxMatching||voxInFlight||!!voxPending)||!clips[k])return;const now=performance.now();if(now-last<95)return;last=now;try{let a=audio.get(k);if(!a){a=new Audio('vox-perfecta-assets/sfx/'+clips[k]+'.mp3');a.preload='none';audio.set(k,a)}a.currentTime=0;a.volume=.35;a.play().catch(()=>{})}catch(e){}}
 function stop(){for(const a of audio.values())a.pause()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop);
 return {play,stop};
})();
