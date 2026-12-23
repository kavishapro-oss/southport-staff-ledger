// Keeps the app itself (page, scripts, pictures) on the device, so it opens with no internet after the first visit.
// The players' data is not handled here: Firestore keeps its own copy (see fsInit in index.html).
const CACHE='ledger-app-1';
const CORE=['./','config.js','vendor/firebase-app-compat.js','vendor/firebase-firestore-compat.js','manifest.webmanifest','icon.svg'];
// pictures saved ahead of time; any other picture is saved the first time it is shown
const PICS=['05b2d7e1dbd9a65ed25c975d27d8d89f.png','06c4f909a7c5a04c022c874fce9c4136.png','1a44c53f5e60fa57b29eab57a9298296.webp','5912da87e20ea913688a5576445b1b38.webp','706d159331cc65c1156422b3aaa82b24.png','7521df1bc4fb50b816e60f75a32e981e.webp','783a771d16a76d9610308c112c697d88.webp','989e1b746293af4f639f492f7cc1950d.webp','c0413a25f4a68219e89840c239a9c310.webp','c3928b7fed0ebcfde47d3f8005006f4b.webp','c4ade358191687008542e6ffa7042c7c.png','d19d63aece04a08cbb9a6fcfaddadcba.webp','lilly-fore.png','lilly-hand.png','lilly-plate-hands.png','vic.webp'].map(f=>'img/'+f);
const FONTS=['fonts.googleapis.com','fonts.gstatic.com'];
const PAGE_WAIT=4000; // on a weak connection, show the saved page after this long

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})));
    await Promise.allSettled(PICS.map(u=>c.add(u)));
  })());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('ledger-app-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));

// the page: newest version when online, the saved one when offline or too slow
async function page(e){
  const c=await caches.open(CACHE),saved=await c.match('./');
  const net=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});
  if(!saved)return net;
  e.waitUntil(net.catch(()=>{}));
  const slow=new Promise(r=>setTimeout(r,PAGE_WAIT,saved));
  return Promise.race([net.then(r=>r.ok?r:saved,()=>saved),slow]);
}
// everything else: the saved copy at once, refreshed in the background for next time
async function asset(e){
  const c=await caches.open(CACHE),saved=await c.match(e.request);
  const net=fetch(e.request).then(async r=>{if(r.ok||r.type==='opaque')await c.put(e.request,r.clone());return r});
  if(!saved)return net;
  e.waitUntil(net.catch(()=>{}));return saved;
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url),home=new URL('./',self.location);
  if(e.request.mode==='navigate'){if(u.pathname===home.pathname||u.pathname===home.pathname+'index.html')e.respondWith(page(e));return}
  if(u.href.startsWith(home.href)||FONTS.includes(u.hostname))e.respondWith(asset(e));
});
