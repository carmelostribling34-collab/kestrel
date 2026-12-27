// Keeps a copy so Kestrel opens without a connection. Online, the newest version always wins.
const NAME='kestrel-76aab3ce',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kestrel-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  const saved=()=>caches.open(NAME).then(c=>c.match(key));
  const fresh=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(NAME).then(c=>c.put(key,copy)))}return r});
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved).then(r=>r||fresh);
  e.respondWith(Promise.race([fresh,slow]).catch(()=>saved().then(r=>r||Response.error())));
});
