// غيّر رقم الإصدار عند تعديل أي ملف غير tech12s.csv
const VERSION="tech12-v2", DATA="tech12-data", CSV="tech12s.csv";
const FILES=["fonts/AppArabic-400.woff", "fonts/AppLatin-400.woff", "fonts/AppLatin-700.woff", "./", "index.html", "manifest.webmanifest", "assets/tech12s.png", "assets/exit.png", "assets/home.png", "assets/speaker.png", "assets/mute.png", "assets/about.png", "assets/facebook.png", "assets/next.png", "assets/prev.png", "assets/result.png", "assets/exceed.png", "assets/review.png", "assets/new.png", "assets/return.png", "assets/timer.png", "assets/n1.png", "assets/n2.png", "assets/n3.png", "assets/n4.png", "assets/t.png", "assets/f.png", "assets/pass.png", "assets/fail.png", "assets/passlogo.png", "assets/timeless.png", "assets/techcover.jpg", "assets/accappend.png", "assets/accdelete.png", "assets/accreatetable.png", "assets/accrunque.png", "assets/accselectab.png", "assets/accshowtab.png", "assets/accupdate.png", "assets/accview.png", "assets/q1222.png", "assets/q1222a.png", "assets/q1222b.png", "assets/q1222c.png", "assets/q1222d.png", "assets/q1310a.png", "assets/q1310b.png", "assets/q1310c.png", "assets/q1310d.png", "assets/q2211.png", "assets/q2214.png", "assets/q2216.png", "assets/q221a.png", "assets/q221b.png", "assets/q221c.png", "assets/q221d.png", "assets/q222.png", "assets/q2220.png", "assets/q2225.png", "assets/q2226.png", "assets/q2228.png", "assets/q2229.png", "assets/q223.png", "assets/q2230a.png", "assets/q2230b.png", "assets/q2230c.png", "assets/q2230d.png", "assets/q227.png", "assets/q229.png", "assets/q3217.png", "assets/q3218.png", "assets/q3219a.png", "assets/q3219b.png", "assets/q3219c.png", "assets/q3219d.png", "assets/q328.png", "assets/sk3d.png", "assets/skcircle.png", "assets/skcolor.png", "assets/skextend.png", "assets/skhand.png", "assets/skmove.png", "assets/skorbit.png", "assets/skrotjoint.png", "assets/skrow.png", "assets/skzoom.png", "assets/click.mp3", "assets/pass.mp3", "assets/fail.mp3", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
const fresh=url=>fetch(url,{cache:"reload"}).then(r=>{if(!r.ok)throw new Error(url);return r});
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const shell=await caches.open(VERSION);
 await Promise.all(FILES.map(async f=>shell.put(f,await fresh(f))));
 await(await caches.open(DATA)).put(CSV,await fresh(CSV));
 await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("tech12-")&&k!==VERSION&&k!==DATA)await caches.delete(k);
 await self.clients.claim()})()));
// الأسئلة: من الخادم أولاً، ومن النسخة المحفوظة عند انقطاع الاتصال أو بطئه
async function data(request){const cache=await caches.open(DATA);
 try{const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4000);
  const res=await fetch(request.url,{cache:"no-store",signal:ctl.signal}),body=await res.arrayBuffer();clearTimeout(timer);
  const head=new TextDecoder().decode(body.slice(0,200));
  if(!res.ok||!/Ch[^;,]*[;,]\s*Lrn/.test(head))throw new Error("bad data");
  const make=()=>new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8"}});
  await cache.put(CSV,make());return make()}
 catch(e){return(await cache.match(CSV))||Response.error()}}
// باقي الملفات: من النسخة المحفوظة (مع دعم طلبات الصوت المجزأة في Safari)
async function asset(request){const cache=await caches.open(VERSION);
 const hit=await cache.match(request,{ignoreSearch:true});if(!hit)return fetch(request);
 const m=/bytes=(\d+)-(\d*)/.exec(request.headers.get("range")||"");if(!m)return hit;
 const buf=await hit.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
 return new Response(buf.slice(start,end+1),{status:206,headers:{"Content-Type":hit.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${start}-${end}/${buf.byteLength}`,"Content-Length":String(end-start+1)}})}
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith("/"+CSV)){if(!url.searchParams.has("fresh"))e.respondWith(data(e.request));return}
 e.respondWith(asset(e.request))});
