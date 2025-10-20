// ============================================
// SERVICE WORKER - Patrón App Shell + Caché
// ============================================

const CACHE_NAME = 'retrogames-v1';
const RUNTIME_CACHE = 'retrogames-runtime-v1';

// APP SHELL: Recursos estáticos críticos que se almacenan en caché
const APP_SHELL_FILES = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/manifest.json',
    '/data/consoles.json',
    '/images/icon-192.png',
    '/images/icon-512.png',
    '/images/3ds.png',
    '/images/switch.png',
    '/images/psvita.png',
    '/images/steamdeck.png'
];

// ============================================
// INSTALACIÓN: Pre-cachear App Shell
// ============================================
self.addEventListener('install', (event) => {
    console.log('📦 Service Worker: Instalando...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('✅ Caché del App Shell creado');
                // Intentar cachear todos los archivos
                return cache.addAll(APP_SHELL_FILES);
            })
            .then(() => {
                console.log('✅ App Shell almacenado en caché');
                // Activar inmediatamente el nuevo Service Worker
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('❌ Error al cachear App Shell:', error);
            })
    );
});

// ============================================
// ACTIVACIÓN: Limpiar cachés antiguos
// ============================================
self.addEventListener('activate', (event) => {
    console.log('🔄 Service Worker: Activando...');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // Eliminar cachés antiguos que no coincidan con el nombre actual
                    if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
                        console.log('🗑️ Eliminando caché antiguo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
        .then(() => {
            console.log('✅ Service Worker activado y listo');
            // Tomar control de todas las páginas inmediatamente
            return self.clients.claim();
        })
    );
});

// ============================================
// FETCH: Estrategia de caché
// ============================================
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Solo manejar solicitudes HTTP/HTTPS
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    // Estrategia: Cache First para App Shell y recursos estáticos
    if (isAppShellRequest(request)) {
        event.respondWith(cacheFirst(request));
    } 
    // Estrategia: Network First para contenido dinámico (JSON)
    else if (request.url.includes('/data/')) {
        event.respondWith(networkFirst(request));
    }
    // Estrategia: Cache First con fallback de red para imágenes
    else if (request.destination === 'image') {
        event.respondWith(cacheFirst(request));
    }
    // Para todo lo demás: Network First
    else {
        event.respondWith(networkFirst(request));
    }
});

// ============================================
// ESTRATEGIA: Cache First
// Intenta servir desde caché, si falla va a la red
// ============================================
async function cacheFirst(request) {
    try {
        // Buscar en caché
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            console.log('📦 Servido desde caché:', request.url);
            return cachedResponse;
        }
        
        // Si no está en caché, ir a la red
        console.log('🌐 Buscando en red:', request.url);
        const networkResponse = await fetch(request);
        
        // Almacenar en caché para futuras solicitudes
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
        
    } catch (error) {
        console.error('❌ Error en cacheFirst:', error);
        
        // Si falla todo, retornar una respuesta de fallback
        return new Response('Recurso no disponible offline', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({
                'Content-Type': 'text/plain'
            })
        });
    }
}

// ============================================
// ESTRATEGIA: Network First
// Intenta la red primero, si falla usa caché
// ============================================
async function networkFirst(request) {
    try {
        // Intentar obtener de la red con timeout
        const networkResponse = await fetchWithTimeout(request, 3000);
        
        // Si la respuesta es exitosa, actualizar caché
        if (networkResponse.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            cache.put(request, networkResponse.clone());
            console.log('🌐 Actualizado desde red:', request.url);
        }
        
        return networkResponse;
        
    } catch (error) {
        console.log('⚠️ Red no disponible, buscando en caché:', request.url);
        
        // Si la red falla, intentar servir desde caché
        const cachedResponse = await caches.match(request);
        
        if (cachedResponse) {
            console.log('📦 Servido desde caché (fallback):', request.url);
            return cachedResponse;
        }
        
        // Si no hay caché disponible, retornar error
        console.error('❌ Recurso no disponible:', error);
        
        // Retornar respuesta de error personalizada
        return new Response(
            JSON.stringify({
                error: 'Contenido no disponible offline',
                message: 'Por favor, verifica tu conexión a internet'
            }),
            {
                status: 503,
                statusText: 'Service Unavailable',
                headers: new Headers({
                    'Content-Type': 'application/json'
                })
            }
        );
    }
}

// ============================================
// UTILIDADES
// ============================================

// Verificar si la solicitud es parte del App Shell
function isAppShellRequest(request) {
    const url = new URL(request.url);
    return APP_SHELL_FILES.some(file => url.pathname.endsWith(file));
}

// Fetch con timeout para evitar esperas largas
function fetchWithTimeout(request, timeout = 3000) {
    return Promise.race([
        fetch(request),
        new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timeout')), timeout)
        )
    ]);
}

// ============================================
// MENSAJES: Comunicación con la app
// ============================================
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('⏭️ Saltando espera del Service Worker');
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        console.log('🗑️ Limpiando cachés...');
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => caches.delete(cacheName))
                );
            })
        );
    }
});

// ============================================
// BACKGROUND SYNC (Opcional para futuras mejoras)
// ============================================
self.addEventListener('sync', (event) => {
    console.log('🔄 Background sync:', event.tag);
    
    if (event.tag === 'sync-consoles') {
        event.waitUntil(syncConsoles());
    }
});

// Función de sincronización de consolas
async function syncConsoles() {
    try {
        const response = await fetch('/data/consoles.json');
        if (response.ok) {
            const cache = await caches.open(RUNTIME_CACHE);
            await cache.put('/data/consoles.json', response);
            console.log('✅ Consolas sincronizadas en background');
        }
    } catch (error) {
        console.error('❌ Error en background sync:', error);
    }
}

console.log('🎮 Service Worker de RetroGames cargado');