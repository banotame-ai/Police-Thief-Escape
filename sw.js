/* 경찰과 도둑: 감옥 대탈출 v2 — Service Worker
   - 화면(HTML)은 network-first + 3초 타임아웃: 인터넷이 되면 항상 GitHub의 최신 버전을 받아오고,
     3초 안에 응답이 없거나 실패하면 캐시(request → ./index.html → ./)로 연다.
   - 이미지·아이콘은 stale-while-revalidate: 캐시로 바로 보여 주고 뒤에서 최신으로 바꿔 둔다.
   - 프리캐시는 항목마다 따로 받아 담는다(cache.addAll 미사용 — 하나가 실패해도 나머지는 담긴다).
   - 캐시가 완전히 비고 오프라인이면 밝은 HTML 안내 카드를 보여 준다(내비게이션 요청만).
   - 버전을 올리면(CACHE_NAME) activate에서 옛 캐시를 지운다. */
'use strict';

const CACHE_NAME = 'police-thief-v2-12'; /* index.html APP_VER 'v2-12'와 맞춘다 */
const HTML_TIMEOUT_MS = 3000;
const MATCH_OPTS = { ignoreSearch: true };
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './lobby-hero.jpg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await Promise.allSettled(PRECACHE.map(async (url) => {
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (!response || !response.ok) throw new Error('precache ' + url + ' ' + (response && response.status));
      await cache.put(url, response);
      return url;
    }));
    const okCount = results.filter((r) => r.status === 'fulfilled').length;
    // 하나라도 담겼으면 설치를 계속한다(전부 실패하면 설치 실패 → 다음 방문에 다시 시도).
    if (okCount === 0) throw new Error('precache failed');
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isHTMLRequest(request, url) {
  if (request.mode === 'navigate') return true;
  if (request.destination === 'document') return true;
  const path = url.pathname;
  return path.endsWith('/') || path.endsWith('/index.html') || path.endsWith('.html');
}

function isCacheable(response) {
  return !!response && response.ok && (response.type === 'basic' || response.type === 'default');
}

// 리다이렉트로 저장된 응답은 내비게이션에서 거부되므로(ERR_FAILED) 새 Response로 감싼다.
function unredirect(response) {
  if (!response || !response.redirected) return response;
  return response.blob().then((body) => new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  }));
}

function cachedHTML(request) {
  return caches.match(request, MATCH_OPTS)
    .then((hit) => hit || caches.match('./index.html', MATCH_OPTS))
    .then((hit) => hit || caches.match('./', MATCH_OPTS))
    .then(unredirect);
}

const OFFLINE_HTML = '<!doctype html><html lang="ko"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  '<title>오프라인 상태예요 · 경찰과 도둑</title><style>' +
  'html,body{margin:0;height:100%}' +
  'body{display:flex;align-items:center;justify-content:center;' +
  'background:#4fa8ff linear-gradient(180deg,#7cc0ff 0%,#4fa8ff 100%);font-family:system-ui,-apple-system,"Malgun Gothic","Apple SD Gothic Neo",sans-serif;' +
  'color:#16324f;padding:20px;box-sizing:border-box}' +
  '.card{background:#fff;border:5px solid #16324f;border-radius:28px;box-shadow:0 10px 0 rgba(0,0,0,.18);' +
  'max-width:460px;width:100%;padding:28px 22px 26px;text-align:center;box-sizing:border-box}' +
  '.em{font-size:88px;line-height:1.1;margin:0 0 6px}' +
  'h1{font-size:32px;margin:6px 0 10px;word-break:keep-all}' +
  'p{font-size:20px;line-height:1.5;margin:0 0 22px;word-break:keep-all}' +
  'button{font:inherit;font-size:24px;font-weight:800;min-height:60px;min-width:200px;padding:12px 26px;' +
  'border:4px solid #16324f;border-radius:18px;background:#ffd23f;color:#16324f;cursor:pointer;' +
  'box-shadow:0 6px 0 #16324f;touch-action:manipulation}' +
  'button:active{transform:translateY(4px);box-shadow:0 2px 0 #16324f}' +
  '</style></head><body><main class="card" role="alert">' +
  '<div class="em" aria-hidden="true">🚓</div>' +
  '<h1>오프라인 상태예요</h1>' +
  '<p>인터넷에 연결한 뒤 다시 시도해 주세요</p>' +
  '<button type="button" id="retry" onclick="location.reload()">🔄 다시 시도</button>' +
  '</main></body></html>';

function offlinePage() {
  // 200으로 주면 브라우저가 '리소스 로드 실패' 오류 화면/로그 없이 카드를 그대로 그린다(no-store라 캐시에 남지 않음).
  return new Response(OFFLINE_HTML, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function networkFirstHTML(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), HTML_TIMEOUT_MS);
  return fetch(request, { cache: 'no-store', signal: controller.signal })
    .then((response) => {
      clearTimeout(timer);
      if (isCacheable(response)) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
      }
      return response;
    })
    .catch(() => {
      clearTimeout(timer);
      controller.abort();
      return cachedHTML(request).then((hit) => {
        if (hit) return hit;
        // 캐시가 텅 비었을 때: 화면 이동(문서) 요청에만 밝은 안내 카드를 준다.
        if (request.mode === 'navigate' || request.destination === 'document') return offlinePage();
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // 화면(HTML)은 network-first(3초 타임아웃) — 최신 index.html을 받고, 늦거나 실패하면 캐시로 연다.
  if (isHTMLRequest(request, url)) {
    event.respondWith(networkFirstHTML(request));
    return;
  }

  // 이미지·아이콘·매니페스트 등은 stale-while-revalidate.
  event.respondWith(
    caches.match(request, MATCH_OPTS).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (isCacheable(response)) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => null);
      if (cached) return cached;
      return network.then((response) => response || caches.match(request, MATCH_OPTS)
        .then((hit) => hit || new Response('', { status: 504, statusText: 'Offline' })));
    })
  );
});
