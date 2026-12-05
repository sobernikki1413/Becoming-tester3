/* Becoming Phoenix Test — public, same-origin app shell only.
 * Never cache Supabase, user records, auth, payments, or cross-origin requests.
 * Offline browser use requires one successful online visit and service-worker installation.
 * Native Capacitor builds package index.html locally via prepare:web.mjs. */
const CACHE='becoming-phoenix-public-shell-v2';
const SHELL=['./','./index.html'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(Promise.all([
   caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('becoming-phoenix-public-shell-')&&k!==CACHE).map(k=>caches.delete(k)))),
   self.clients.claim()
 ]));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||request.mode==='no-cors')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 const scope=new URL(self.registration.scope);
 if(!url.pathname.startsWith(scope.pathname))return;
 const path=url.pathname.slice(scope.pathname.length);
 // Cache only public app shell and static assets. Never cache other paths or query variants.
 const isShell=(path===''||path==='index.html');
 const isAsset=/^assets\/[a-zA-Z0-9_./-]+\.(?:svg|png|jpg|jpeg|webp|gif|css|woff2?)$/.test(path)&&!path.includes('..');
 if(!isShell&&!isAsset)return;
 if(url.search!==''||request.headers.has('Authorization'))return;
 if(isShell){
   event.respondWith(fetch(request).then(response=>{
     if(response.ok&&response.type==='basic'&&url.search===''){
       const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put('./index.html',copy)));
     }
     return response;
   }).catch(async()=> (await caches.match('./index.html')) || new Response('Becoming is offline. Connect once to prepare offline access.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));
   return;
 }
 if(url.search!=='')return;
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
   if(response.ok&&response.type==='basic'){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)))}return response;
 })));
});
