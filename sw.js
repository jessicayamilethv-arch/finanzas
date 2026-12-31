// NEMBI · © 2026 Jessica y Rodrigo. Todos los derechos reservados. Huella: NEMBI-JV-2026-7F3A9C1E
// Funciona sin internet y avisa un día antes (Android con la app instalada).
// Solo guarda fechas y tipo de aviso; nombres y montos quedan dentro del archivo cifrado.
const C='nembi-v14',A=['./','./index.html','./manifest.webmanifest','./icon-192.png?v=nembi2','./icon-512.png?v=nembi2','./apple-touch-icon.png?v=nembi2','./favicon-32.png?v=nembi3','./icon-r-192.png?v=nembi3','./icon-r-512.png?v=nembi3','./nembi-mark.png','https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const u=new URL(q.url);if(u.origin!=location.origin&&u.hostname!='cdnjs.cloudflare.com')return;// OneDrive y Microsoft nunca pasan por la caché

 if(q.mode=='navigate'){e.respondWith(fetch(q).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp));return r}).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(q,{ignoreVary:true}).then(r=>r||fetch(q).then(r2=>{if(r2.ok||r2.type=='opaque'){const cp=r2.clone();caches.open(C).then(c=>c.put(q,cp))}return r2})))});
const idb=()=>new Promise((r,j)=>{const q=indexedDB.open('fin',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const get=async k=>{const d=await idb();return new Promise(r=>{const g=d.transaction('k').objectStore('k').get(k);g.onsuccess=()=>r(g.result);g.onerror=()=>r(null)})};
const put=async(k,v)=>{const d=await idb();return new Promise(r=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(v,k);t.oncomplete=r;t.onerror=r})};
async function chk(){const R=await get('rem')||[],done=await get('nt')||[],t=new Date();t.setDate(t.getDate()+1);const M=t.toLocaleDateString('sv');
 const due=R.filter(x=>x.d==M);if(!due.length||done.includes(M))return;const n={pago:0,tarjeta:0,corte:0,fijo:0};due.forEach(x=>n[x.k]=(n[x.k]||0)+1);
 const p=[n.pago&&`${n.pago} pago${n.pago>1?'s':''}`,n.tarjeta&&`${n.tarjeta} pago${n.tarjeta>1?'s':''} de tarjeta`,n.corte&&`${n.corte} corte${n.corte>1?'s':''} de tarjeta`,n.fijo&&`${n.fijo} cargo${n.fijo>1?'s':''} fijo${n.fijo>1?'s':''}`].filter(Boolean).join(', ');
 await self.registration.showNotification('Mañana en NEMBI',{body:'Tienes '+p+'. Abre la app para ver el detalle.',icon:'icon-192.png',badge:'icon-192.png',tag:'fin-'+M});await put('nt',[...done.slice(-40),M])}
self.addEventListener('periodicsync',e=>{if(e.tag=='fin-avisos')e.waitUntil(chk())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
