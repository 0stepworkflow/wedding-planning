/* Storage for the GitHub Pages copy: starts from guests.json, keeps edits on this device,
   and can pack those edits into a link. Edits are stored as differences from guests.json. */
{
  const KEY='wedding-guest-list',subs=[];
  let diff=new Map();
  const read=t=>{const m=new Map();const o=JSON.parse(t);if(!o||typeof o!=='object')throw 0;for(const[k,v]of Object.entries(o))if(v===null||typeof v==='object')m.set(k,v);return m};
  const load=()=>{try{diff=read(localStorage.getItem(KEY)||'{}')}catch{diff=new Map()}};
  load();
  const now=()=>{const m=new Map(Object.entries(SEED));for(const[k,v]of diff)v?m.set(k,v):m.delete(k);return m};
  const snap=()=>({metadata:{fromCache:false},docs:[...now()].map(([id,v])=>({id,data:()=>v}))});
  const tell=()=>subs.forEach(f=>f(snap()));
  const keep=next=>{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(next)));diff=next;tell()};
  const put=(id,v)=>{load();const n=new Map(diff);n.set(id,v);keep(n)};
  addEventListener('storage',e=>{if(e.key===KEY){load();tell()}});
  const doc=p=>{const id=p.split('/')[1];return{set:async v=>put(id,v),delete:async()=>put(id,null),
    update:async v=>{load();const old=now().get(id);if(!old)throw{code:'invalid_argument'};put(id,{...old,...v})}}};
  window.claude={use:async()=>({doc,collection:()=>({limit:()=>({onSnapshot:f=>{subs.push(f);f(snap())}})})})};
  window.guestLink={
    make(){const b=new TextEncoder().encode(JSON.stringify(Object.fromEntries(diff)));
      return location.href.split('#')[0]+'#c='+btoa(Array.from(b,c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
    /* adds the link's edits to this device's; returns an undo, or null when there is nothing new */
    open(){const m=location.hash.match(/^#c=([\w-]+)$/);if(!m)return null;
      history.replaceState(null,'',location.pathname+location.search);
      const add=read(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
      const before=diff,next=new Map([...diff,...add]);
      if(JSON.stringify([...next])===JSON.stringify([...before]))return null;
      keep(next);return()=>keep(before)}};
}
