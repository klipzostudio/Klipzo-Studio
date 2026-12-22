// Klipzo Studio - Firebase Cloud Messaging service worker (free web push)
// Upload to GitHub repo root next to index.html, exact name: firebase-messaging-sw.js
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({"apiKey": "AIzaSyAZm9p45A8N2i4EecfZjTf5Vqptyl7LLUE", "authDomain": "sajid-studio-2bf8e.firebaseapp.com", "projectId": "sajid-studio-2bf8e", "storageBucket": "sajid-studio-2bf8e.firebasestorage.app", "messagingSenderId": "529805997408", "appId": "1:529805997408:web:2495516c963a2a6bf5da05"});
const messaging=firebase.messaging();
messaging.onBackgroundMessage(function(payload){
  const n=payload.notification||{};
  var link=(payload.fcmOptions&&payload.fcmOptions.link)||"./";try{if(new URL(link,self.location.href).origin!==self.location.origin)link="./"}catch(e){link="./"}self.registration.showNotification(n.title||"Klipzo Studio",{body:n.body||"",icon:"icon-192.png",badge:"icon-192.png",data:{url:link}});
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||"./";
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(const c of list){if("focus" in c){if(c.navigate)try{c.navigate(new URL(url,self.location.href).href)}catch(e){}return c.focus();}}
    return clients.openWindow(url);
  }));
});
