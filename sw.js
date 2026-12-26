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
  const d=e.data.json();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    if(list.some(c=>c.visibilityState==="visible"))return;
    return self.registration.getNotifications({tag:d.t}).then(old=>self.registration.showNotification(d.t,{body:d.b,tag:d.t,renotify:d.call||!old.length,requireInteraction:d.call,vibrate:d.call?[500,300,500,300,500]:[200]}));
  }));
});
