self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",function(e){if(e.request.method!=="GET"||e.request.url.indexOf(self.location.origin)!==0)return;
e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open("sajid-v1").then(function(x){x.put(e.request,c)});return r}).catch(function(){return caches.match(e.request)}))});
