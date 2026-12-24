const CACHE_NAME = 'taoli-v3'

// Perf Parte 1 (code-splitting): o app agora carrega chunks lazy com hash por
// página, então o SW não pode mais confiar num precache fixo do bundle:
// - index.html e rotas SPA são pré-cacheadas (shell + deep links offline);
// - /assets/* (index + chunks lazy) entra no cache no primeiro uso (cache-first);
// - navegação é network-first, para um deploy novo sempre vencer o cache antigo.
const APP_SHELL = ['/', '/index.html', '/manifest.json']

// Rotas SPA pré-cacheadas para deep links offline (o servidor responde com o
// index.html; no offline, o fetch handler cai no index.html em cache).
const SPA_ROUTES = [
  '/dashboard',
  '/tasks',
  '/health',
  '/studies',
  '/analytics',
  '/settings',
  '/social',
  '/finance',
  '/professional',
  '/master',
  '/profile',
  '/login',
  '/reset-password',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll([...APP_SHELL, ...SPA_ROUTES]))
      .catch(() => {
        // Se alguma rota falhar no install (ex.: sem rede no primeiro acesso),
        // não bloquear a ativação: o fetch handler cobre no uso.
      }),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))),
      ),
  )
  self.clients.claim()
})

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== location.origin) return

  // 1) Navegação (documento): network-first — o index.html novo de um deploy
  //    sempre vence; offline cai no shell em cache. O import do chunk lazy
  //    que falhar é recuperado pelo ChunkErrorBoundary (reload 1x por sessão).
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone))
          }
          return response
        })
        .catch(() =>
          caches.match(event.request).then((cached) => cached || caches.match('/index.html')),
        ),
    )
    return
  }

  // 2) Assets com hash (index + chunks lazy): cache-first — estáveis entre
  //    acessos; entram no cache no primeiro download e servem offline depois.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone))
          }
          return response
        })
      }),
    )
    return
  }

  // 3) Demais recursos same-origin (ícones, fontes, imagens locais):
  //    stale-while-revalidate.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone))
          }
          return response
        })
        .catch(() => cached)
      return cached || network
    }),
  )
})
