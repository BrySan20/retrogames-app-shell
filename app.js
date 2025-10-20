// ============================================
// REGISTRO DEL SERVICE WORKER
// ============================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('✅ Service Worker registrado:', registration.scope);
            })
            .catch(error => {
                console.error('❌ Error al registrar Service Worker:', error);
            });
    });
}

// ============================================
// ESTADO DE CONEXIÓN
// ============================================
function updateConnectionStatus() {
    const statusIndicator = document.getElementById('connectionStatus');
    const indicator = statusIndicator.querySelector('.status-indicator');

    if (navigator.onLine) {
        indicator.classList.remove('offline');
        indicator.classList.add('online');
        indicator.textContent = '●';
        indicator.title = 'Conectado';
    } else {
        indicator.classList.remove('online');
        indicator.classList.add('offline');
        indicator.textContent = '●';
        indicator.title = 'Modo Offline';
    }
}

// Actualizar estado inicial
updateConnectionStatus();

// Escuchar cambios de conexión
window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);

// ============================================
// NAVEGACIÓN DEL MENÚ LATERAL
// ============================================
const menuToggle = document.getElementById('menuToggle');
const closeMenu = document.getElementById('closeMenu');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const navLinks = document.querySelectorAll('.nav-link');

// Abrir menú
function openSidebar() {
    sidebar.classList.add('active');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Cerrar menú
function closeSidebar() {
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

menuToggle.addEventListener('click', openSidebar);
closeMenu.addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

// Cerrar menú con tecla Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('active')) {
        closeSidebar();
    }
});

// Cerrar menú al hacer clic en un enlace
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.dataset.view;

        // Actualizar enlaces activos
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Cargar vista
        loadView(view);

        // Cerrar menú siempre después de seleccionar
        closeSidebar();
    });
});

// ============================================
// SISTEMA DE VISTAS
// ============================================
function loadView(viewName) {
    // Ocultar todas las vistas
    const views = document.querySelectorAll('.view');
    views.forEach(view => view.classList.remove('active'));

    // Mostrar la vista seleccionada
    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) {
        targetView.classList.add('active');

        // Actualizar enlaces del menú
        navLinks.forEach(link => {
            if (link.dataset.view === viewName) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        // Si es la vista de catálogo y no se ha cargado, cargar consolas
        if (viewName === 'catalog' && !targetView.dataset.loaded) {
            loadConsoles();
            targetView.dataset.loaded = 'true';
        }
    }

    // Scroll al inicio
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// CARGA DINÁMICA DE DATOS (JSON)
// ============================================
async function loadConsoles() {
    const container = document.getElementById('consolesContainer');
    const loading = document.getElementById('loading');

    // Mostrar indicador de carga
    loading.style.display = 'block';

    try {
        // Fetch del JSON de consolas
        const response = await fetch('/data/consoles.json');

        if (!response.ok) {
            throw new Error('Error al cargar consolas');
        }

        const data = await response.json();

        // Ocultar indicador de carga
        loading.style.display = 'none';

        // Renderizar consolas
        renderConsoles(data.consoles);

    } catch (error) {
        console.error('❌ Error cargando consolas:', error);
        loading.innerHTML = `
            <div class="error-message">
                <p>⚠️ Error al cargar el catálogo</p>
                <p>Intenta recargar la página</p>
            </div>
        `;

        // Si estamos offline, intentar cargar desde caché
        if (!navigator.onLine) {
            loading.innerHTML = `
                <div class="error-message">
                    <p>📱 Modo Offline</p>
                    <p>El catálogo se cargará desde el caché</p>
                </div>
            `;
        }
    }
}

// Renderizar consolas en el DOM
function renderConsoles(consoles) {
    const container = document.getElementById('consolesContainer');
    container.innerHTML = '';

    consoles.forEach(console => {
        const card = createConsoleCard(console);
        container.appendChild(card);
    });
}

// Crear tarjeta de consola
function createConsoleCard(console) {
    const card = document.createElement('div');
    card.className = 'console-card';
    card.setAttribute('role', 'article');

    // Generar tags de especificaciones
    const specsHTML = console.specs
        ? console.specs.map(spec => `<span class="spec-tag">${spec}</span>`).join('')
        : '';

    card.innerHTML = `
        <img 
            src="${console.image}" 
            alt="${console.name}"
            class="console-image"
            onerror="this.src='images/icon-192.png'"
        >
        <div class="console-info">
            <h3 class="console-name">${console.name}</h3>
            <p class="console-year">📅 ${console.year}</p>
            <p class="console-description">${console.description}</p>
            ${specsHTML ? `<div class="console-specs">${specsHTML}</div>` : ''}
        </div>
    `;

    // Efecto de clic
    card.addEventListener('click', () => {
        showConsoleDetails(console);
    });

    return card;
}

// Mostrar detalles de consola (puede expandirse más adelante)
function showConsoleDetails(console) {
    alert(`🎮 ${console.name}\n\n${console.description}\n\nAño: ${console.year}`);
}

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 RetroGames PWA iniciada');

    // Cargar vista inicial
    loadView('home');

    // Log de información de PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(() => {
            console.log('✅ PWA lista para funcionar offline');
        });
    }
});

// ============================================
// FUNCIONES GLOBALES AUXILIARES
// ============================================

// Exponer loadView globalmente para uso en HTML
window.loadView = loadView;

// Detectar si la app está instalada
window.addEventListener('beforeinstallprompt', (e) => {
    console.log('💾 App puede ser instalada');
});

// Detectar cuando la app es instalada
window.addEventListener('appinstalled', () => {
    console.log('✅ PWA instalada exitosamente');
});

// Manejo de actualizaciones del Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('🔄 Service Worker actualizado');
        //notificar al usuario sobre la actualización
    });
}