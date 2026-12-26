self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
const APP="./";
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    const open=list.find(c=>c.url.startsWith(new URL(APP,self.location).href));
    const k=e.notification.data?.k;
    if(open){if(k)open.postMessage({open:k});return open.focus()}
    return clients.openWindow(APP);
  }));
});

self.addEventListener("push",e=>{
  if(!e.data)return;
  let d;try{d=e.data.json()}catch(x){return}
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    if(list.some(c=>c.visibilityState==="visible"))return;
    return self.registration.getNotifications({tag:d.t}).then(old=>self.registration.showNotification(d.t,{body:d.b,icon:"icon-192.png",tag:d.t,renotify:d.call||!old.length,requireInteraction:d.call,vibrate:d.call?[500,300,500,300,500]:[200]}));
  }));
});

// অফলাইনে অ্যাপ খোলার জন্য (আগে নেটওয়ার্ক, না পেলে ক্যাশ)
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||(u.origin!==location.origin&&u.host!=="www.gstatic.com")||u.pathname.startsWith("/__/"))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open("fc-v2").then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())));
});
