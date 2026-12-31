'use strict';
// R25D: reuse the R06/R08 matcher, R05 PCM capture, and R12 segmentation without
// enrolling new references or changing the existing archive.
const VOX_PIN={
 'pilot-references.json':'6cf19c0dc80d3459c8d0a2a7c2c67edeadcbbfbbdfecc6b045efbf201246fb76',
 'recognition.js':'1f761c08f9f3af2c0ae0cc557855206d31d17004a9935608504fdb538edb82c6',
 'certamen-worker.js':'e697acea3c1f5d90a21873fe1f1fd7d91e5be8fbc4bfb9a3230a68df5d87470b',
 'adaptiva-vad.js':'62e5e20202335fccf45f3690a2f41eb3233301c27c2f4cfbf0adfbd3bd63b893',
 'pcm-worklet.js':'a3862742e76f91f19cc982cbfe6da3c08d3f9d10dc8b819080a791489e566459',
 'signal.js':'4af2bacdddb0a716efe49839c38b0c8320019136181c69f2f7fb30407da571c2'
};
// Exact R10 research text; effects are the existing fictional fighter abilities.
const VOX_PHRASES={
 'MES-C01':{champ:6,action:'cov',cost:35,name:'Royal covenant',text:'Ana dinān šarri bēlīya lullik',note:'Attested royal letter formula · armour'},
 'MES-M01':{champ:6,action:'mal',cost:50,name:'Underworld malediction',text:'Bēl erṣetim, napištam leqe',note:'Proposed, not attested as complete phrase · attack'},
 'EGY-B01':{champ:10,action:'ben',cost:40,name:'Life and strength',text:'ꜥnḫ wḏꜣ snb',note:'Attested formula, provisional vocalisation · heal'}
};
let voxWorker=null,voxSeq=0,voxWait=new Map(),voxLoaded=false,voxEnrolling=false,voxMode='off',voxEpoch=0,voxUtterance=0,voxPending=null,voxStream=null,voxAC=null,voxNode=null,voxSource=null,voxVad=null,voxTimer=0,voxFlush=null,voxChunks=[],voxCount=0,voxMatching=false,voxInFlight=false,voxSuspended=false,voxLastHUD=0,voxLastLevel=0,voxChampion=-1,voxToken=-1,voxScripts=false,voxStatusText='Microphone off.',voxDecisionText='';
const voxNow=()=>performance.now();
function voxSupported(){return !!fighters[0]&&Object.values(VOX_PHRASES).some(v=>v.champ===fighters[0].f.id)&&mode!=='Local versus'}
function voxLive(){return screen==='battle'&&phase==='fight'&&!paused&&!document.hidden&&voxSupported()&&!fighters[0].dead&&!fighters[1]?.dead}
function voxBusy(){return voxMode!=='off'||voxMatching||!!voxPending}
function voxMsg(s){voxStatusText=s;$('voxStatus').textContent=s;voxRefresh()}
function voxDecision(s){voxDecisionText=s;$('voxDecision').textContent=s;voxRefresh()}
function voxRefresh(){
 const open=!$('voxPanel').hidden,live=voxLive(),busy=voxBusy(),ready=live&&!quickState&&!voxSuspended&&voxLoaded&&$('voxConsent').checked&&!voxEnrolling;
 $('openVoice').textContent='Voice: '+(voxMode==='hands'?'listening':voxMode==='push'?'recording':voxMatching?'matching':open?(voxLoaded?'ready':'setup'):'off');
 $('openVoice').setAttribute('aria-pressed',String(open));$('voxFull').textContent=$('openVoice').textContent;$('voxLoad').disabled=busy||voxEnrolling||!voxSupported();
 $('voxPush').disabled=voxMode==='push'?false:!ready||busy||voxInFlight;$('voxPush').textContent=voxMode==='push'?'Finish and match':'Record invocation';
 $('voxHands').disabled=!ready||busy||voxInFlight;$('voxStop').disabled=!busy;
 for(const id of ['voxMix','voxThreshold','voxTail'])$(id).disabled=busy;
 $('voxHUD').hidden=(!open&&!busy)||!voxSupported()||screen!=='battle';
 if(!$('voxHUD').hidden){const p=fighters[0],names=Object.values(VOX_PHRASES).filter(x=>x.champ===p.f.id).map(x=>x.text+' · '+(p.energy>=x.cost?'READY':Math.floor(p.energy)+'/'+x.cost));
 $('voxHUD').textContent=(voxMode==='off'&&!voxMatching&&!voxPending?'MIC OFF':voxStatusText)+' · '+names.join(' / ')+(voxDecisionText?' · '+voxDecisionText:'');}
}
function voxRenderPhrases(){
 $('voxPhrases').replaceChildren();let p=fighters[0];
 if(!voxSupported()){let d=document.createElement('small');d.textContent=mode==='Local versus'?'Voice is disabled in local two-player mode.':'No qualified voice reference set for this champion yet. All keyboard, touch and sigil moves remain available.';$('voxPhrases').append(d);return}
 for(const v of Object.values(VOX_PHRASES).filter(v=>v.champ===p.f.id)){let d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span'),n=document.createElement('small');b.textContent=v.text;s.textContent=v.name+' · '+v.cost+' meter';n.textContent=v.note;d.append(b,s,n);$('voxPhrases').append(d)}
}
async function voxDigest(buf){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf))).map(v=>v.toString(16).padStart(2,'0')).join('')}
async function voxVerified(name){const response=await fetch(name,{cache:'no-store'});if(!response.ok)throw Error('Missing Scriptorium research file: '+name);const buf=await response.arrayBuffer();if(await voxDigest(buf)!==VOX_PIN[name])throw Error('Research file differs from locked baseline: '+name);return buf}
function voxScript(name){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=name;script.integrity='sha256-'+btoa(String.fromCharCode(...VOX_PIN[name].match(/../g).map(s=>parseInt(s,16))));script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('Cannot load verified '+name))};document.head.append(script)})}
function voxWorkerFail(message){voxWorker?.terminate();voxWorker=null;voxLoaded=false;for(const w of voxWait.values()){clearTimeout(w.timer);w.reject(Error(message))}voxWait.clear();$('voxBank').textContent='Reload references · '+message;voxStop('Microphone off · matcher unavailable.')}
function voxCall(op,data,transfer=[]){
 if(!voxWorker){voxWorker=new Worker('certamen-worker.js');voxWorker.onmessage=e=>{const w=voxWait.get(e.data.id);if(!w)return;voxWait.delete(e.data.id);clearTimeout(w.timer);e.data.ok?w.resolve(e.data.result):w.reject(Error(e.data.error))};voxWorker.onerror=()=>voxWorkerFail('Worker error')}
 return new Promise((resolve,reject)=>{let id=++voxSeq,timer=setTimeout(()=>voxWorkerFail('Worker timeout'),15000);voxWait.set(id,{resolve,reject,timer});try{voxWorker.postMessage({id,op,...data},transfer)}catch(err){clearTimeout(timer);voxWait.delete(id);reject(err)}})
}
async function voxReferences(manifest){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('scriptorium-r04',1);r.onupgradeneeded=()=>{r.transaction.abort();reject(Error('Existing trial archive not found. Use the laboratory first.'))};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Trial archive blocked'))});
 try{const tx=db.transaction('trials','readonly'),store=tx.objectStore('trials'),takes=await Promise.all(manifest.map(v=>new Promise((resolve,reject)=>{const r=store.get(v.id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})));return await Promise.all(manifest.map(async(v,i)=>{const t=takes[i];if(!t?.audio||t.chant!==v.chant||t.audio.size!==v.bytes)throw Error('Missing or changed recording: '+v.chant+' · restore original reference in laboratory');return {...v,buffer:await t.audio.arrayBuffer()}}))}finally{db.close()}
}
async function voxLoad(){
 if(voxBusy()||voxEnrolling||!voxSupported())return;voxEnrolling=true;voxLoaded=false;voxRefresh();$('voxBank').textContent='Verifying research and personal WAVs…';
 try{const manifest=JSON.parse(new TextDecoder().decode(await voxVerified('pilot-references.json')));await Promise.all(Object.keys(VOX_PIN).filter(k=>k!=='pilot-references.json').map(voxVerified));if(!voxScripts){if(typeof Vox==='undefined')await voxScript('signal.js');if(typeof AdaptivaVad==='undefined')await voxScript('adaptiva-vad.js');voxScripts=true}const refs=await voxReferences(manifest);const r=await voxCall('enrol',{records:refs},refs.map(v=>v.buffer));if(r.count!==9)throw Error('Expected nine references');voxLoaded=true;$('voxBank').textContent='9 WAV references verified · locked baseline';}
 catch(e){$('voxBank').textContent='Voice unavailable: '+e.message;voxWorker?.terminate();voxWorker=null;voxLoaded=false}
 finally{voxEnrolling=false;voxRefresh()}
}
function voxRelease(){
 clearTimeout(voxTimer);voxTimer=0;if(voxNode){voxNode.port.onmessage=null;try{voxNode.disconnect()}catch{}}try{voxSource?.disconnect()}catch{}voxStream?.getTracks().forEach(t=>t.stop());voxAC?.close().catch(()=>{});voxNode=voxSource=voxStream=voxAC=voxVad=null;voxChunks=[];voxCount=0;voxMode='off';voxSuspended=false;$('voxLevel').value=0;Sonoris.capture(null)
}
function voxStop(reason='Microphone off.'){
 voxEpoch++;voxUtterance++;voxPending=null;voxMatching=false;if(voxFlush){voxFlush();voxFlush=null}voxRelease();voxMsg(reason)
}
function voxJoin(chunks,n){let x=new Float32Array(n),p=0;for(const c of chunks){x.set(c,p);p+=c.length}return x}
function voxNewVad(){return new AdaptivaVad(voxAC.sampleRate,+$('voxThreshold').value,+$('voxTail').value/1000)}
async function voxStart(kind){
 if(!voxLive()||quickState||voxBusy()||voxInFlight||!voxLoaded||!$('voxConsent').checked||$('voxPanel').hidden)return;
 const epoch=++voxEpoch,token=matchToken,policy=$('voxMix').value;voxToken=token;voxMode='request';voxDecision('');voxMsg('Waiting for microphone permission…');Sonoris.capture('silent');
 let stream,ctx;try{
 stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:{ideal:1},autoGainControl:false,noiseSuppression:false,echoCancellation:policy==='speakers'}});
 if(epoch!==voxEpoch||!voxLive()||token!==matchToken)throw Error('Cancelled');ctx=new AudioContext();await ctx.audioWorklet.addModule('pcm-worklet.js');await ctx.resume();
 if(epoch!==voxEpoch||!voxLive()||token!==matchToken||quickState)throw Error('Cancelled');
 if(ctx.sampleRate<16000||ctx.sampleRate>96000)throw Error('Unsupported sample rate');
 voxAC=ctx;voxStream=stream;voxSource=ctx.createMediaStreamSource(stream);voxNode=new AudioWorkletNode(ctx,'vox-capture',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});voxSource.connect(voxNode);voxNode.connect(ctx.destination);
 const echo=stream.getAudioTracks()[0]?.getSettings?.().echoCancellation===true;
 Sonoris.capture(policy==='headphones'||(policy==='speakers'&&echo)?'mixed':'silent');
 voxMode=kind;voxChunks=[];voxCount=0;voxVad=kind==='hands'?voxNewVad():null;
 const sr=ctx.sampleRate;voxNode.port.onmessage=e=>{
 if(epoch!==voxEpoch)return;if(e.data?.done){voxFlush?.();return;}if(!(e.data instanceof Float32Array)||voxSuspended||quickState||!voxLive())return;
 const x=e.data;if(voxNow()-voxLastLevel>100){voxLastLevel=voxNow();let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));$('voxLevel').value=Math.min(1,peak)}
 if(voxMode==='push'||voxMode==='flush'){let n=Math.min(x.length,sr*12-voxCount);if(n>0){voxChunks.push(n===x.length?x:x.slice(0,n));voxCount+=n}if(voxMode==='push'&&voxCount>=sr*12)voxFinish();}
 else if(voxMode==='hands'&&!voxMatching&&!voxInFlight&&!voxPending){const cal=voxVad.calibrating,active=voxVad.active,result=voxVad.block(x);if(cal!==voxVad.calibrating||active!==voxVad.active){voxMsg(voxVad.calibrating?'Calibrating · stay quiet':voxVad.active?'Chanting · pause after phrase':voxVad.warning||'Listening · chant then pause')}if(result?.valid)voxQuery(voxJoin(result.data,result.n),sr,epoch,token,voxUtterance);else if(result)voxMsg('Brief sound ignored · listening')}
 };
 for(const track of stream.getTracks())track.onended=()=>{if(epoch===voxEpoch)voxStop('Microphone disconnected.')};
 voxTimer=setTimeout(()=>{if(epoch===voxEpoch){if(kind==='push')voxFinish();else voxStop('3-minute microphone limit reached.')}},kind==='push'?12000:180000);
 voxMsg((kind==='hands'?'Calibrating · remain quiet for 2 seconds':'Recording · speak then Finish and match')+(policy==='speakers'&&!echo?' · echo cancellation unavailable; game audio muted':''));
 }catch(e){stream?.getTracks().forEach(t=>t.stop());if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});if(epoch===voxEpoch)voxStop('Microphone off · '+e.message)}
}
async function voxFinish(){
 if(voxMode!=='push')return;const epoch=voxEpoch,token=voxToken,u=voxUtterance,sr=voxAC.sampleRate;voxMode='flush';voxMsg('Finishing recording…');clearTimeout(voxTimer);
 try{await new Promise(resolve=>{const t=setTimeout(()=>{voxFlush=null;resolve()},400);voxFlush=()=>{clearTimeout(t);voxFlush=null;resolve()};voxNode.port.postMessage('stop')});if(epoch!==voxEpoch||u!==voxUtterance)return;const x=voxJoin(voxChunks,voxCount);voxRelease();await voxQuery(x,sr,epoch,token,u)}catch(e){if(epoch===voxEpoch)voxStop('Capture error · '+e.message)}
}
function voxRoute(result,token){
 if(!result.accepted){voxDecision('Rejected · ambiguous or unknown speech');return}
 const phrase=VOX_PHRASES[result.candidate],p=fighters[0],label=phrase?.name||'Unknown';
 const separation=Number.isFinite(result.margin)?' · '+(result.margin*100).toFixed(1)+'% separation':'';
 if(!voxLive()||token!==matchToken||quickState||voxSuspended||!$('sigilPanel').hidden||sigilPending){voxDecision(label+' · no cast (combat state changed)');return}
 if(!phrase||phrase.champ!==p.f.id){voxDecision(label+' · other champion’s chant');return}
 if(p.energy<phrase.cost){voxDecision(label+' · needs '+phrase.cost+' meter');return}
 if(p.attack||p.stun||p.dodge||p.down||p.blockstun||p.guardBreak||p.jumpPrep||p.landing>2||p.guard||p.y<G-12){voxDecision(label+' · opening missed');return}
 voxPending={...phrase,token,until:voxNow()+200,sep:separation};voxDecision(label+' · matched'+separation+' · awaiting combat input')
}
async function voxQuery(x,sr,epoch,token,u){
 if(epoch!==voxEpoch||u!==voxUtterance||!voxLive()||voxMatching||voxInFlight||quickState)return;if(x.length/sr<.35){voxMsg('Too short · no invocation');return}voxMatching=true;voxInFlight=true;voxMsg('Matching locally…');
 try{const buf=await Vox.wav(x,sr).arrayBuffer();if(epoch!==voxEpoch||u!==voxUtterance)return;const began=voxNow(),r=await voxCall('test',{buffer:buf},[buf]);if(epoch!==voxEpoch||u!==voxUtterance||token!==matchToken)return;voxRoute(r,token);$('voxStatus').title='Matcher '+Math.round(voxNow()-began)+' ms · not a probability or pronunciation rating';}
 catch(e){if(epoch===voxEpoch&&u===voxUtterance)voxDecision('No invocation · '+e.message)}
 finally{voxInFlight=false;if(epoch===voxEpoch&&u===voxUtterance){voxMatching=false;voxMsg(voxMode==='hands'?'Listening · pause briefly between invocations':'Microphone off.')}else voxRefresh()}
}
// A one-frame command, not a direct damage/heal shortcut. Manual input has priority.
function voxInput(p,a){
 const v=voxPending;if(!v)return null;voxPending=null;
 if(!voxLive()||v.token!==matchToken||quickState||v.until<voxNow()||sigilPending||!$('sigilPanel').hidden||p.f.id!==v.champ||p.energy<v.cost||p.attack||p.stun||p.dodge||p.down||p.blockstun||p.guardBreak||p.jumpPrep||p.landing>2||p.guard||p.y<G-12||['guard','jump','dodge','throw','super','power','awaken','mal','cov','ben','special','heavy','medium','light'].some(n=>a[n]||p.buffer[n]>=frame)){voxDecision(v.name+' · opening missed or manual input takes priority');return null}
 a[v.action]=true;return v;
}
function voxResolve(p,v){delete p.buffer[v.action];const cast=p.attack?.type===v.action&&p.attack.age===1;voxDecision(v.name+' · '+(cast?'CAST':'opening missed')+v.sep)}
function voxTick(){
 const p=fighters[0];if(p?.f.id!==voxChampion){voxChampion=p?.f.id;voxRenderPhrases();voxRefresh()}
 if(voxBusy()&&(!voxLive()||voxToken!==matchToken)){voxStop('Microphone off · combat state changed.');return}
 if(voxMode==='hands'&&quickState&&!voxSuspended){voxSuspended=true;voxUtterance++;voxPending=null;voxMatching=false;voxVad=null;voxMsg('Seal challenge · chant capture suspended')}
 else if((voxMode==='push'||voxMode==='flush'||voxMode==='request')&&quickState){voxStop('Seal challenge · take discarded.');return}
 else if(voxSuspended&&!quickState&&voxMode==='hands'){voxSuspended=false;voxVad=voxNewVad();voxMsg('Calibrating after seal · remain quiet')}
 if(quickState&&voxMatching){voxStop('Seal challenge · match discarded.');return}
 if(voxPending&&(quickState||voxNow()>voxPending.until)){voxPending=null;voxDecision('Opening missed · no cast')}
 if((!$('voxPanel').hidden||voxBusy())&&voxNow()-voxLastHUD>200){voxLastHUD=voxNow();voxRefresh()}
}
$('openVoice').onclick=()=>{if(!$('voxPanel').hidden){$('hideVoice').click();return}if(!$('sigilPanel').hidden)$('closeSigils').click();$('voxPanel').hidden=false;voxRenderPhrases();voxRefresh();$('openVoice').blur()};
$('voxFull').onclick=()=>{$('openVoice').click();$('voxFull').blur()};$('hideVoice').onclick=()=>{$('voxPanel').hidden=true;voxRefresh()};$('quickFull').onclick=()=>{$('quickToggle').click();$('quickFull').blur()};const originalQuickButton=quickButton;quickButton=()=>{originalQuickButton();$('quickFull').textContent=$('quickToggle').textContent};quickButton();
$('closeVoice').onclick=()=>{voxStop();$('voxPanel').hidden=true;voxRefresh()};
$('voxLoad').onclick=voxLoad;$('voxPush').onclick=()=>voxMode==='push'?voxFinish():voxStart('push');$('voxHands').onclick=()=>voxStart('hands');$('voxStop').onclick=()=>voxStop();$('voxConsent').onchange=()=>{if(!$('voxConsent').checked)voxStop();voxRefresh()};$('voxThreshold').oninput=()=>{$('voxThresholdText').textContent=$('voxThreshold').value+' dBFS'};
for(const id of ['voxLoad','voxPush','voxHands','voxStop'])$(id).addEventListener('click',()=>$(id).blur());
$('voxPanel').addEventListener('change',e=>{if(e.target.matches('input,select'))e.target.blur()});
window.addEventListener('pagehide',()=>{voxStop();voxWorker?.terminate();voxWorker=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden)voxStop()});
voxRefresh();
