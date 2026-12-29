import {readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const assets=['./','index.html','favicon.svg',...readdirSync('dist/assets').map(f=>'assets/'+f)];
const version=createHash('sha256').update(assets.join()).digest('hex').slice(0,12);
writeFileSync('dist/sw.js',`const prefix='practiceethics:'+self.registration.scope+':',cacheName=prefix+'${version}';
const resources=${JSON.stringify(assets)};
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(resources)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  event.respondWith(caches.open(cacheName).then(async cache=>{
    const cached=await cache.match(req,{ignoreSearch:true});
    if(cached)return cached;
    try{return await fetch(req)}
    catch(error){if(req.mode==='navigate')return cache.match('index.html');throw error}
  }));
});`);
