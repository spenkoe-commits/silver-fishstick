const base=self.registration.scope
const prefix='plains-cree:'+base+':'
const name=prefix+'v1'
const urls=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'].map(x=>new URL(x,base).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(urls))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 u.search=''
 const key=u.href===base?urls[0]:u.href
 if(e.request.method!=='GET'||!urls.includes(key))return
 e.respondWith((async()=>{
 const cache=await caches.open(name)
 try{
 const res=await fetch(e.request,{cache:'no-cache'})
 if(res.ok&&!res.redirected)await cache.put(key,res.clone())
 return res
 }catch{return await cache.match(key)||Response.error()}
 })())
})
