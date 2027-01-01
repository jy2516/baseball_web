/* 안드로이드 크롬이 '앱 설치' 안내를 띄우려면 fetch 처리기가 있어야 함.
 * 기록이 늘 최신이어야 해서 아무것도 저장(캐시)하지 않음 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  e.respondWith(fetch(e.request).catch(()=>new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>큐런 Qrun</title><body style="font-family:sans-serif;background:#F7F5EF;color:#12224A;text-align:center;padding:30vh 24px 0"><b>인터넷 연결 없음</b><p style="color:#666">연결되면 다시 열기</p>',
    {headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
