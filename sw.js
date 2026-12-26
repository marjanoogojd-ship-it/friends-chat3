self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
const APP="./";
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    const open=list.find(c=>c.url.startsWith(new URL(APP,self.location).href));
    return open?open.focus():clients.openWindow(APP);
  }));
});

self.addEventListener("push",e=>{
  const d=e.data.json();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    if(list.some(c=>c.visibilityState==="visible"))return;
    return self.registration.showNotification(d.t,{body:d.b,tag:d.t,renotify:true,requireInteraction:d.call,vibrate:d.call?[500,300,500,300,500]:[200]});
  }));
});
