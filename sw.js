// 0kComputah offline cache. Bump the version when you change files.
const CACHE = 'okcomputah-v2';
const ASSETS = [
  './',
  './index.html',
  './lib/qrcode.js',
  "./lib/mediapipe/hand_landmark_full.tflite",
  "./lib/mediapipe/hand_landmark_lite.tflite",
  "./lib/mediapipe/hands.binarypb",
  "./lib/mediapipe/hands.js",
  "./lib/mediapipe/hands_solution_packed_assets.data",
  "./lib/mediapipe/hands_solution_packed_assets_loader.js",
  "./lib/mediapipe/hands_solution_simd_wasm_bin.data",
  "./lib/mediapipe/hands_solution_simd_wasm_bin.js",
  "./lib/mediapipe/hands_solution_simd_wasm_bin.wasm",
  "./lib/mediapipe/hands_solution_wasm_bin.js",
  "./lib/mediapipe/hands_solution_wasm_bin.wasm",
];
// Wallpaper is optional: cached if it's in the folder, skipped if not.
const OPTIONAL = ['./windowsxpbg.jpeg', './windowsxpbg.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c =>
    Promise.all(ASSETS.concat(OPTIONAL).map(u => c.add(u).catch(() => {})))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isPage = e.request.mode === 'navigate' || url.pathname.endsWith('/index.html');
  if (isPage) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok && url.origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    })));
  }
});
