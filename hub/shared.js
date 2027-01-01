/* The lock and the shared saving for the wedding hub pages. Nothing private is in this file.
   Each page's content.bin is scrambled. Its key is the "hub-key" row of the private Sheet, which only answers to the passcode.
   Edits are rows in that Sheet whose ID starts with "hub-"; the guest list skips those rows. */
window.HUB=(()=>{
  const URL_='https://script.google.com/macros/s/AKfycbx5UOPBWEN6m0bantr6hNbT266ajZtVfWPQEhV06HXptQ7il1Blo8ccTGj5CzIpNXbW7w/exec',PASS='wedding-passcode',K='hub-key',EVERY=8000,GROUP='Wedding hub (not a guest)';
  const get=(s,k)=>{try{return s.getItem(k)||''}catch{return''}},put=(s,k,v)=>{try{v?s.setItem(k,v):s.removeItem(k)}catch{}};
  let pass=get(localStorage,PASS),server=null,queue=[],sending=[],busy=false,sends=0,timer=0,last='';
  const subs=[],tells=[],status=t=>tells.forEach(f=>f(t));
  async function call(ops,code=pass){
    const r=await fetch(URL_,{method:'POST',body:JSON.stringify({passcode:code,ops}),signal:AbortSignal.timeout(40000)});
    if(!r.ok)throw{code:'unavailable'};
    const j=await r.json();if(j.error||!j.guests)throw{code:j.error||'unavailable'};
    return new Map(Object.entries(j.guests).filter(([id])=>id.startsWith('hub-')))}
  const relock=()=>{put(localStorage,PASS,'');put(sessionStorage,K,'');location.reload()};
  const apply=(m,o)=>{o.type==='delete'?m.delete(o.id):m.set(o.id,{...m.get(o.id),...o.value})};
  const show=()=>{if(!server)return;const m=new Map(server);[...sending,...queue].forEach(o=>apply(m,o));m.delete(K);
    const sig=JSON.stringify([...m]);if(sig!==last){last=sig;subs.forEach(f=>f(m))}};
  async function flush(){
    if(busy||!queue.length)return;busy=true;sending=queue;queue=[];sends++;status('Saving…');const mine=sending;
    try{server=await call(mine.map(({id,type,value})=>({id,type,value})));sending=[];mine.forEach(o=>o.ok());status('Saved for both of you')}
    catch(e){sending=[];mine.forEach(o=>o.no(e));status('Not saved. Check your connection and try again.');if(e.code==='wrong_passcode')relock()}
    busy=false;show();if(queue.length)flush()}
  const send=(id,type,value)=>new Promise((ok,no)=>{queue.push({id,type,value,ok,no});show();setTimeout(flush,50)});
  async function poll(){
    clearTimeout(timer);
    if(!document.hidden&&!busy&&!queue.length){const n=sends;
      try{const got=await call([]);if(n===sends&&!busy&&!queue.length){server=got;show();status('Saved for both of you')}}
      catch(e){if(e.code==='wrong_passcode')return relock();if(n===sends)status(server?'Offline. Showing the last version that loaded.':'Couldn’t load your edits yet. Trying again…')}}
    clearTimeout(timer);timer=setTimeout(poll,EVERY)}
  const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  async function reveal(key,file){
    const r=await fetch(file);if(!r.ok)throw{code:'unavailable'};const b=new Uint8Array(await r.arrayBuffer());
    const k=await crypto.subtle.importKey('raw',bytes(key.slice(2)),'AES-GCM',false,['decrypt']);
    const t=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12)));
    document.open();document.write(t);document.close()}
  return{
    /* rows: f gets a Map of id → {name,role,on}. say: f gets a short saving message. */
    on(f,say){subs.push(f);if(say)tells.push(say);if(subs.length===1){document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
      addEventListener('beforeunload',e=>{if(queue.length||sending.length)e.preventDefault()});poll()}else{last='';show()}},
    set:(id,v)=>send(id,'set',{side:'L',group:GROUP,on:true,o:900000,changed:Date.now(),...v}),
    drop:id=>send(id,'delete'),
    async start(file){
      const $=i=>document.getElementById(i),SAY={wrong_passcode:'That passcode didn’t work. Try again.',setup:'This page isn’t ready yet. Try again in a few minutes.'};
      const open=async code=>{
        $('go').disabled=true;$('go').textContent='Opening…';$('why').textContent='';
        try{const m=await call([],code),key=(m.get(K)||{}).role||'';if(!key.startsWith('k:'))throw{code:'setup'};
          pass=code;put(localStorage,PASS,code);put(sessionStorage,K,key);server=m;await reveal(key,file);return}
        catch(e){if(e.code==='wrong_passcode')put(localStorage,PASS,'');$('gate').hidden=false;$('wait').hidden=true;$('why').textContent=SAY[e.code]||'Couldn’t open it. Check your connection and try again.'}
        $('go').disabled=false;$('go').textContent='Open'};
      $('gate').onsubmit=e=>{e.preventDefault();const c=$('pass').value.trim();c?open(c):$('why').textContent='Type the passcode first.'};
      if(!pass){$('wait').hidden=true;$('gate').hidden=false;$('pass').focus();return}
      const key=get(sessionStorage,K);
      if(key)try{return await reveal(key,file)}catch{put(sessionStorage,K,'')}
      $('pass').value=pass;open(pass)}}
})();
