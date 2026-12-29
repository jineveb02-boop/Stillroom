/* Offline-first, record-level synchronization. Account IDs are obtained from the authenticated server. */
(()=>{
  const key='stillroom-sync-v2', supported=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1';
  const arrays=new Set(['habits','tasks','events','goals','journals','books','media','links','transactions','notes','vision','resets','focusLogs','savings','readingLogs','bookNotes','watchLogs','projects','habitPauses']);
  const maps=new Set(['sleep','moods','gratitude','gardenRest','gardenDecor','weekPlans','yearPlans','dayPriorities','dailyPlans']);
  let meta={ready:false,account:null,hashes:{},dirty:{},paused:false,last:null,base:null,conflicts:{}};
  try {meta={...meta,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{}
  let busy=false,status=supported?'Checking connection':'Offline file',error='',timeout;
  const persist=()=>{try{localStorage.setItem(key,JSON.stringify(meta))}catch{}};
  function encode(s){
    const out={};
    for(const k of Object.keys(defaults())){
      let v=s[k];
      if(k==='logs'){for(const [d,row] of Object.entries(v||{}))for(const [id,n] of Object.entries(row||{}))out['logs|'+d+'|'+id]=n}
      else if(arrays.has(k)){(Array.isArray(v)?v:[]).forEach((item,i)=>{let id=item.id||item.start||('legacy-'+(item.date||'')+'-'+i);out[k+'|'+id]=item})}
      else if(maps.has(k)){for(const [d,n] of Object.entries(v||{}))out[k+'|'+d]=n}
      else if(v!==undefined)out[k]=v;
    }return out;
  }
  function decode(records){
    const fresh=defaults();for(const k of arrays)fresh[k]=[];for(const k of maps)fresh[k]={};fresh.logs={};
    for(const [key,v] of Object.entries(records)){if(v===null||v===undefined)continue;let [k,id,id2]=key.split('|');if(!(k in fresh))continue;
      if(k==='logs'&&id&&id2){fresh.logs[id]??={};fresh.logs[id][id2]=v}
      else if(arrays.has(k)&&id){fresh[k].push(v)}
      else if(maps.has(k)&&id){fresh[k][id]=v}
      else if(!id&&!arrays.has(k)&&!maps.has(k)&&k!=='logs')fresh[k]=v;
    }
    return fresh;
  }
  function fingerprint(v){let s=JSON.stringify(v),h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+':'+s.length}
  function hashes(rec){return Object.fromEntries(Object.entries(rec).filter(([,v])=>v!==null).map(([k,v])=>[k,fingerprint(v)]))}
  function markChanges(){
    if(!meta.ready)return;
    const current=hashes(encode(state));const old=meta.hashes||{};
    for(const k of new Set([...Object.keys(current),...Object.keys(old)]))if(current[k]!==old[k]&&!(old[k]===undefined&&((k==='customCategories'&&!state.customCategories.length)||(k==='gardenAutoSeason'&&!state.gardenAutoSeason))))meta.dirty[k]=uid();
    meta.hashes=current;persist();
  }
  function updateBadge(){
    let el=document.getElementById('syncBadge');const pending=Object.keys(meta.dirty||{}).length;
    if(el){el.textContent=''+(status==='Synced'?'✓ ':status==='Syncing'?'↻ ':status==='Offline'?'☁ ':'◌ ')+status+(pending&&status!=='Syncing'?' · '+pending:'');el.classList.toggle('sync-ok',status==='Synced');el.title=error||'Your planner saves locally and syncs when online'}
    const conflicts=Object.keys(meta.conflicts||{}).length;const panel=document.getElementById('syncConflicts');if(panel)panel.hidden=!conflicts;const info=document.getElementById('syncDetail');if(info)info.textContent=(conflicts?conflicts+' conflicting record(s) · ':'')+(error?error+' · ':'')+((meta.last?'Last synced '+new Date(meta.last).toLocaleString()+' · ':'')+(pending?pending+' pending change'+(pending===1?'':'s'):'Saved on this device'));
  }
  function setStatus(s,e=''){status=s;error=e;updateBadge()}
  async function request(payload){
    const r=await fetch('/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin',cache:'no-store'});
    if(r.status===401||r.redirected||!r.headers.get('content-type')?.includes('application/json'))throw Object.assign(new Error('Sign in using the same ChatGPT account on both devices.'),{auth:true});
    if(!r.ok)throw new Error('Cloud sync is temporarily unavailable ('+r.status+'). Your entries remain on this device.');
    const j=await r.json();if(!j.account)throw new Error('Cloud identity was not returned.');return j;
  }
  const meaningful=s=>Object.keys(s.dailyPlans||{}).length>0||Object.keys(s.yearPlans||{}).length>0||Object.keys(s.dayPriorities||{}).length>0||Object.keys(s.weekPlans||{}).length>0||Object.keys(s.logs||{}).length>0||Object.keys(s.moods||{}).length>0||Object.keys(s.sleep||{}).length>0||Object.keys(s.gratitude||{}).length>0||[...arrays].filter(k=>k!=='habits').some(k=>s[k]?.length);
  function initialMerge(remote,local){
    if(!Object.keys(remote).length)return local;
    if(!meaningful(state))return {...remote,gardenStarted:remote.gardenStarted||local.gardenStarted||today()};
    const merged={...remote,gardenStarted:remote.gardenStarted||local.gardenStarted||today()},idMap={};
    const remoteHabits=Object.entries(remote).filter(([k,v])=>k.startsWith('habits|')&&v);
    for(const [k,v] of Object.entries(local))if(k.startsWith('habits|')&&v){let same=remoteHabits.find(([,h])=>h.name?.toLowerCase()===v.name?.toLowerCase());if(same)idMap[k.split('|')[1]]=same[0].split('|')[1];else if(!(k in merged))merged[k]=v}
    for(const [k,v] of Object.entries(local)){
      const [group,d,id]=k.split('|');if(!d||group==='habits')continue;
      const target=group==='logs'&&idMap[id]?'logs|'+d+'|'+idMap[id]:k;
      if(!(target in merged))merged[target]=v;
    }return merged;
  }
  function applyRecords(records){
    state=decode(records);
    try{localStorage.setItem('stillroom-v1',JSON.stringify(state))}catch{toast('Device storage is full; cloud copy remains available.')}
    meta.hashes=hashes(encode(state));persist();render();
  }
  async function syncNow(manual=false){
    if(!supported){setStatus('Offline file','Use the installed hosted app for automatic cloud sync.');if(manual)toast(error);return}
    if(meta.paused){if(manual){meta.paused=false;persist()}else{setStatus('Sync paused');return}}
    if(!navigator.onLine){setStatus('Offline','Changes are saved here and will sync after reconnecting.');if(manual)toast(error);return}
    if(busy)return;
    if((modal?.open||document.activeElement?.matches('input, textarea, select'))&&!manual){clearTimeout(timeout);timeout=setTimeout(()=>syncNow(),2500);return}
    busy=true;setStatus('Syncing');
    try{
      markChanges();
      let cloud=await request({read:true}),remote=Object.fromEntries(cloud.records||[]);
      if(meta.ready&&meta.account&&meta.account!==cloud.account){meta.paused=true;persist();throw new Error('This device contains data linked to another account. Export a backup before switching accounts.')}
      if(!meta.ready){
        const merged=initialMerge(remote,encode(state));
        meta.ready=true;meta.account=cloud.account;meta.dirty={};meta.hashes=hashes(merged);
        for(const [k,v] of Object.entries(merged))if(!(k in remote)||fingerprint(v)!==fingerprint(remote[k]))meta.dirty[k]=uid();
        applyRecords(merged);
      }
      markChanges();
      const current=encode(state),remoteHashes=hashes(remote),currentHashes=hashes(current);
      if(!meta.base)meta.base=remoteHashes;
      meta.conflicts={};
      for(const k of Object.keys(meta.dirty))if(remoteHashes[k]!==meta.base[k]&&currentHashes[k]!==remoteHashes[k])meta.conflicts[k]=remoteHashes[k]??null;
      const sent=Object.fromEntries(Object.entries(meta.dirty).filter(([k])=>!(k in meta.conflicts)));
      const changes=Object.entries(sent).map(([k,v])=>[k,Object.hasOwn(current,k)?current[k]:null]);
      for(let i=0;i<changes.length;){let batch=[],n=0;while(i<changes.length&&batch.length<50){let size=JSON.stringify(changes[i]).length;if(batch.length&&n+size>3_800_000)break;batch.push(changes[i++]);n+=size}await request({records:batch});}
      for(const [k,token] of Object.entries(sent))if(meta.dirty[k]===token)delete meta.dirty[k];
      persist();
      const latest=changes.length?await request({read:true}):cloud;
      // Keep changes made during the network round trip, including deletions.
      markChanges();const now=encode(state), result=Object.fromEntries(latest.records||[]);
      for(const k of Object.keys(meta.dirty))result[k]=Object.hasOwn(now,k)?now[k]:null;
      const a=hashes(result),b=hashes(now);const changed=Object.keys(a).length!==Object.keys(b).length||Object.keys(a).some(k=>a[k]!==b[k]);
      meta.last=Date.now();meta.account=latest.account;
      const prior=meta.base;meta.base=hashes(Object.fromEntries(latest.records||[]));
      for(const k of Object.keys(meta.conflicts)){if(prior[k]===undefined)delete meta.base[k];else meta.base[k]=prior[k]}
      if(changed)applyRecords(result);else{meta.hashes=hashes(now);persist()}
      setStatus(Object.keys(meta.conflicts).length?'Review conflicts':Object.keys(meta.dirty).length?'Pending':'Synced');
      if(manual)toast(Object.keys(meta.conflicts).length?'Review sync conflicts in Settings.':'Planner synced');
      if(Object.keys(meta.dirty).some(k=>!(k in meta.conflicts))){clearTimeout(timeout);timeout=setTimeout(()=>syncNow(),800)}
    }catch(err){setStatus(!navigator.onLine?'Offline':err.auth?'Sign in':'Sync pending',err.message||'Saved on device.');if(manual)toast(error)}
    finally{busy=false}
  }
  window.stillroomResolveConflicts=async mode=>{
    if(busy||!supported||!navigator.onLine){toast('Reconnect and wait for the current sync to finish.');return}
    const keys=Object.keys(meta.conflicts||{});if(!keys.length)return;
    if(mode==='local'){for(const k of keys){if(meta.conflicts[k]===null)delete meta.base[k];else meta.base[k]=meta.conflicts[k]}meta.conflicts={};persist();return syncNow(true)}
    busy=true;try{let cloud=await request({read:true});if(cloud.account!==meta.account)throw Error('Account changed. Export a backup before switching accounts.');markChanges();const remote=Object.fromEntries(cloud.records||[]),rh=hashes(remote),local=encode(state);for(const k of keys){if(Object.hasOwn(remote,k))local[k]=remote[k];else delete local[k];delete meta.dirty[k];if(rh[k]===undefined)delete meta.base[k];else meta.base[k]=rh[k]}meta.conflicts={};applyRecords(local);setStatus('Pending');toast('Cloud versions restored for conflicting entries.')}catch(e){setStatus('Sync pending',e.message);toast(e.message)}finally{busy=false}syncNow();
  };
  window.paintSyncBadge=updateBadge;
  window.stillroomChanged=()=>{markChanges();if(!meta.paused&&supported){setStatus(navigator.onLine?'Pending':'Offline');clearTimeout(timeout);timeout=setTimeout(()=>syncNow(),950)}};
  window.stillroomSyncNow=syncNow;
  window.stillroomSyncPause=()=>{meta.paused=!meta.paused;persist();if(meta.paused)setStatus('Sync paused');else syncNow(true)};
  window.addEventListener('online',()=>syncNow());
  window.addEventListener('offline',()=>setStatus('Offline','Local changes will sync when connected.'));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncNow()});
  window.addEventListener('storage',e=>{if(e.key==='stillroom-v1'&&!busy){try{state={...defaults(),...JSON.parse(e.newValue)};meta={...meta,...JSON.parse(localStorage.getItem(key)||'{}')};render()}catch{}}});
  setInterval(()=>{if(!document.hidden)syncNow()},20000);
  updateBadge();setTimeout(()=>syncNow(),600);
})();
