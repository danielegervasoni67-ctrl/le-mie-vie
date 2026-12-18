const V="le-mie-vie-v5";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=="tiles").map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  // pagina: prima la rete (per gli aggiornamenti), poi la copia salvata
  // (solo la pagina principale va salvata come index.html: le altre pagine del sito hanno la loro copia)
  if(r.mode==="navigate"){const key=/\/(index\.html)?$/.test(u.pathname)?"index.html":u.pathname;
    e.respondWith(fetch(r).then(x=>{const c=x.clone();if(x.ok)caches.open(V).then(k=>k.put(key,c));return x}).catch(()=>caches.match(key)));return}
  // mappa: tessere viste di recente restano disponibili senza campo
  if(u.hostname.endsWith("tile.openstreetmap.org")){e.respondWith(caches.open("tiles").then(async c=>{const hit=await c.match(r);
    const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone()).then(()=>c.keys()).then(k=>{if(k.length>1500)for(const old of k.slice(0,k.length-1500))c.delete(old)});return x}).catch(()=>hit);
    return hit||net}));return}
  // font, Leaflet e file dell'app: copia salvata, aggiornata in background
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.hostname)){
    e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(x=>{if(x.ok||x.type==="opaque")c.put(r,x.clone());return x}).catch(()=>hit);return hit||net}))}
});
