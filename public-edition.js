// Personal speech references are deliberately not published. All manual gameplay remains enabled.
for(const id of ['openVoice','voxFull']){const el=document.getElementById(id);if(el){el.disabled=true;el.textContent='Voice: local edition';el.title='Personal voice research is not included in this public build.';}}
const disabledVoiceRefresh=voxRefresh;voxRefresh=function(){disabledVoiceRefresh();for(const id of ['openVoice','voxFull']){const el=document.getElementById(id);if(el){el.disabled=true;el.textContent='Voice: local edition';}}};
