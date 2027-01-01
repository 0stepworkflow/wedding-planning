/* Storage for the GitHub Pages copy: a shared Google Sheet, reached through its script (guest-list-sheet/Code.gs).
   Edits show at once, go out in batches one request at a time, and the list is re-read every few seconds. */
{
  const PASS='wedding-passcode',OLD='wedding-guest-list',EVERY=5000,KEY='photo-key';
  let server=null,queue=[],sending=[],busy=false,sends=0,pass=localStorage.getItem(PASS)||'',timer=0;
  const subs=[],$=i=>document.getElementById(i);
  const put=(m,op)=>{if(op.type==='delete')m.delete(op.id);else if(op.type==='set')m.set(op.id,op.value);else if(m.has(op.id))m.set(op.id,{...m.get(op.id),...op.value})};
  const full=()=>{const m=new Map(server);for(const op of[...sending,...queue])put(m,op);return m};
  const view=()=>{const m=full();for(const id of[...m.keys()])if(id===KEY||id.startsWith('hub-'))m.delete(id);return m};
  let last='',lastInv='';const invSubs=[];
  /* the invitation cards: rows whose ID starts with "hub-inv-" */
  const tellInv=()=>{const g=view(),c=new Map([...full()].filter(([id])=>id.startsWith('hub-inv-'))),sig=JSON.stringify([[...g],[...c]]);if(sig===lastInv)return;lastInv=sig;invSubs.forEach(f=>f(g,c))};
  const tell=()=>{if(!server)return;tellInv();const m=view(),sig=JSON.stringify([...m]);if(sig===last)return;last=sig;
    const s={metadata:{fromCache:false},docs:[...m].map(([id,v])=>({id,data:()=>v}))};subs.forEach(f=>f(s))};
  const status=t=>{$('sync').textContent=t;if($('isync'))$('isync').textContent=t};
  async function call(ops,code=pass){
    const r=await fetch(SHEET_URL,{method:'POST',body:JSON.stringify({passcode:code,ops}),signal:AbortSignal.timeout(40000)});
    if(!r.ok)throw{code:'unavailable'};
    const j=await r.json();if(j.error||!j.guests)throw{code:j.error||'unavailable'};
    return new Map(Object.entries(j.guests))}
  /* the same rule as everywhere else: a lost passcode sends you back to the passcode form */
  const refused=e=>{if(e.code==='wrong_passcode'){lock('The passcode has changed. Enter the new one.');return true}};
  async function flush(){
    if(busy||!queue.length)return;busy=true;sending=queue;queue=[];sends++;status('Saving…');
    const mine=sending;
    try{const got=await call(mine.map(({id,type,value})=>({id,type,value})));server=got;sending=[];mine.forEach(o=>o.ok());status('Saved for both of you')}
    catch(e){sending=[];mine.forEach(o=>o.no(e));status('Not saved. Check your connection.');refused(e)}
    busy=false;tell();if(queue.length)flush()}
  const send=(id,type,value)=>new Promise((ok,no)=>{queue.push({id,type,value,ok,no});tell();setTimeout(flush,60)});
  async function poll(){
    clearTimeout(timer);
    if(pass&&server&&!document.hidden&&!busy&&!queue.length){
      const n=sends;
      try{const got=await call([]);if(n===sends&&!busy&&!queue.length){server=got;tell();status('Saved for both of you')}}
      catch(e){if(!refused(e)&&n===sends)status('Offline. Showing the last list that loaded.')}}
    clearTimeout(timer);timer=setTimeout(poll,EVERY)}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
  addEventListener('beforeunload',e=>{if(queue.length||sending.length)e.preventDefault()});

  const SAY={wrong_passcode:'That passcode didn’t work. Try again.',no_passcode_set:'The Sheet’s script still needs its passcode set.'};
  function lock(why){pass='';localStorage.removeItem(PASS);$('gate').hidden=false;$('add').hidden=true;$('gw').textContent=why||'';$('g-pass').focus()}
  async function unlock(code,typed){
    $('gb').disabled=true;$('gb').textContent='Opening…';$('gw').textContent='';
    try{server=await call([],code);pass=code;localStorage.setItem(PASS,code);$('gate').hidden=true;$('add').hidden=false;status('Saved for both of you');picture();tell();leftover();poll();if(typed)$('f-name').focus({preventScroll:true})}
    catch(e){if(e.code==='wrong_passcode')lock(SAY[e.code]);else{$('gate').hidden=false;$('add').hidden=true;$('g-pass').value=code;$('gw').textContent=SAY[e.code]||'Couldn’t reach the list. Check your connection and try again.'}}
    $('gb').disabled=false;$('gb').textContent='Open the list'}

  /* photo.bin is our photo, scrambled. Its key is a row in the Sheet, so only the passcode opens it. Without it the page still works. */
  let pictured=false;
  async function picture(){
    const k=(server.get(KEY)||{}).role||'';if(pictured||!k.startsWith('k:'))return;
    pictured=true;$('pic').hidden=false;
    try{const raw=Uint8Array.from(atob(k.slice(2).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
      const r=await fetch('photo.bin?v='+PHOTO_V);if(!r.ok)throw 0;const b=new Uint8Array(await r.arrayBuffer());
      const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
      const jpg=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12));
      dispatchEvent(new CustomEvent('photo',{detail:URL.createObjectURL(new Blob([jpg],{type:'image/jpeg'}))}))}
    catch{pictured=false;$('pic').hidden=true}}

  /* edits made before the list was shared: kept on this device, or carried in an old changes link */
  function leftover(){
    let old={};
    try{old=JSON.parse(localStorage.getItem(OLD)||'{}')||{}}catch{}
    const m=location.hash.match(/^#c=([\w-]+)$/);
    if(m)try{Object.assign(old,JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))))}catch{}
    const n=Object.keys(old).length;if(!n)return;
    $('left').hidden=false;$('lt').textContent=`This device has ${n} earlier ${n===1?'change that isn’t':'changes that aren’t'} in the shared list yet.`;
    const done=()=>{localStorage.removeItem(OLD);history.replaceState(null,'',location.pathname+location.search);$('left').hidden=true};
    $('ly').onclick=async()=>{$('ly').disabled=true;try{await Promise.all(Object.entries(old).map(([id,v])=>v?send(id,'set',v):send(id,'delete')));done()}catch{}$('ly').disabled=false};
    $('ln').onclick=done}

  const doc=p=>{const id=p.split('/')[1];return{set:v=>send(id,'set',v),update:v=>send(id,'update',v),delete:()=>send(id,'delete')}};
  window.INV={on:f=>{invSubs.push(f);if(server){lastInv='';tellInv()}},set:(id,v)=>send(id,'set',v),update:(id,v)=>send(id,'update',v),drop:id=>send(id,'delete')};
  window.claude={use:async()=>({doc,collection:()=>({limit:()=>({onSnapshot:f=>{subs.push(f);last='';tell()}})})})};
  $('gate').onsubmit=e=>{e.preventDefault();const c=$('g-pass').value.trim();if(c)unlock(c,true);else $('gw').textContent='Type the passcode first.'};
  if(pass)unlock(pass);else $('gate').hidden=false;
}
