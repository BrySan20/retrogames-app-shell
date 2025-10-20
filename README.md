# 🎮 RetroGames - Catálogo de Consolas

 **App Shell** de Aplicación Web Progresiva que presenta un catálogo interactivo de consolas portátiles con soporte offline.

---

## 📋 Descripción

Este proyecto consiste en una PWA que demuestra la implementación de un App Shell, permitiendo una experiencia de usuario fluida tanto online como offline. La aplicación carga dinámicamente información de consolas de videojuegos desde un archivo JSON y almacena todo en caché para acceso sin conexión.

---

## 🏗️ Arquitectura: App Shell

### ¿Qué es el App Shell?

El **App Shell** es un patrón de diseño que separa la estructura base de la aplicación (shell) del contenido dinámico:

- **Shell (Estructura)**: HTML, CSS, JS, imágenes estáticas → se cachean al instalar
- **Contenido Dinámico**: Datos de consolas (JSON) → se actualiza de la red cuando está disponible

### Componentes del App Shell

```
┌─────────────────────────────────┐
│            HEADER               │ ← App Shell (estático)
│  [☰]    RetroGames        [●]  │
├──────────┬──────────────────────┤
│  SIDEBAR │   MAIN CONTENT       │
│          │                      │
│ 🏠 Inicio│   [Contenido        │ ← Contenido dinámico
│ 📱 Catál│    Dinámico]         │   (cargado desde JSON)
│ ℹ️ About│                      │
│          │                      │
├──────────┴──────────────────────┤
│         FOOTER                  │ ← App Shell (estático)
│  © 2025 RetroGames              │
└─────────────────────────────────┘
```

---

## 📁 Estructura de Archivos

```
retrogames-pwa/
│
├── index.html             # Estructura del App Shell
├── style.css              # Estilos responsivos
├── app.js                 # Lógica de la app + registro SW
│
├── data/
│   └── consoles.json      # Contenido dinámico (consolas)
│
├── images/                # Íconos e imágenes
│   ├── icon-192.png       # Ícono PWA 192x192
│   ├── icon-512.png       # Ícono PWA 512x512
│   ├── 3ds.png           # Imagen 1
│   ├── switch.png        # Imagen 2
│   ├── psvita.png        # Imagen 3
│   └── steamdeck.png     # Imagen 4
│
├── manifest.json         # Configuración PWA
├── service-worker.js     # Caché y modo offline
└── README.md             # Documentación
```

---

## ⚙️ Configuración e Instalación

### Requisitos Previos

- Servidor web local (puede ser cualquiera de estos):
  - **Python**: `python -m http.server 8000`
  - **Node.js (http-server)**: `npx http-server -p 8000`
  - **Live Server** (extensión de VS Code)

⚠️ **IMPORTANTE**: Los Service Workers requieren HTTPS o localhost para funcionar.

### Pasos de Instalación

1. **Descargar/Clonar el proyecto**
   ```bash
   git clone https://github.com/BrySan20/retrogames-app-shell
   cd retrogames-app-shell
   ```

2. **Iniciar servidor local**
   ```bash
   python -m http.server 8000
   # o en node
   npx http-server -p 8000
   ```

3. **Abrir en navegador**
   ```
   http://localhost:8000
   ```

   Nota: Para probar la instalación de la App de manera más precisa se recomienda crear un túnel en el puerto 8000 con ayuda de VS Code, de modo que nos permite abrir una conexión https temporal.

4. **Configurar puerto túnel (HTTPS en VS Code)**

   Para probar correctamente las funcionalidades de una PWA (como el Service Worker o la instalación en el dispositivo), es necesario que la aplicación se ejecute bajo una conexión HTTPS.
   VS Code permite crear un túnel seguro directamente desde el puerto local.

   Pasos:

   - Abre el proyecto en VS Code.
   - Inicia el servidor local en el puerto 8000 (como se indica en el paso anterior).
   - En la parte inferior del VS Code, haz clic en el ícono de Ports o abre el panel con:
   ```
   Ctrl + Shift + P → "Ports: Focus on Ports View"
   ```
   - Localiza el puerto 8000 en la lista.
   - Haz clic derecho sobre el puerto y selecciona “Make Public” o “Copiar enlace del túnel”.
   - VS Code generará una URL segura del tipo:
   ```
   https://<nombre-del-túnel>-8000.app.devtunnels.ms
   ```
      o similar, dependiendo de configuración.
   - Abre ese enlace en tu navegador para ejecutar la app con HTTPS y probar la instalación como una PWA real.

5. **Verificar Service Worker**
   - Abrir DevTools (F12)
   - Ir a la pestaña **Application** → **Service Workers**
   - Verificar que el SW esté registrado y activo

---

## 🧪 Cómo Probar el Modo Offline

### Método 1: DevTools (Recomendado)

1. Abrir la aplicación en Chrome/Edge
2. Presionar **F12** para abrir DevTools
3. Ir a la pestaña **Network**
4. Activar el checkbox **Offline**
5. Recargar la página (F5)

✅ La aplicación debe seguir funcionando completamente

### Método 2: Desconectar Wi-Fi/Red

1. Visitar la aplicación mientras estás conectado
2. Desconectar tu conexión a internet
3. Recargar la página
4. Navegar por las diferentes vistas

✅ Todo debe funcionar sin problemas

### Método 3: Service Worker Manual

En la consola del navegador:
```javascript
// Verificar si el SW está activo
navigator.serviceWorker.ready.then(reg => {
    console.log('Service Worker activo:', reg);
});

// Ver recursos en caché
caches.keys().then(keys => console.log('Cachés:', keys));
```

---

## 🔧 Características Técnicas

### 1. **Service Worker - Estrategias de Caché**

#### Cache First (App Shell)
```javascript
// Para recursos estáticos (HTML, CSS, JS, imágenes)
1. Buscar en caché
2. Si existe → servir desde caché ⚡
3. Si no existe → ir a la red → cachear para futuro uso
```

#### Network First (Contenido Dinámico)
```javascript
// Para datos JSON
1. Intentar obtener de la red (timeout 3s)
2. Si tiene éxito → actualizar caché → servir
3. Si falla → servir desde caché
4. Si no hay caché → mostrar error
```

### 2. **Manifest.json - Configuración PWA**

```json
{
  "name": "RetroGames",
  "display": "standalone",        // Se abre como app nativa
  "theme_color": "#E60012",       // Color del tema
  "background_color": "#F5F5F5",  // Fondo claro
  "orientation": "portrait",      // Orientación móvil
  "icons": [...]                  // Íconos 192px y 512px
}
```

### 3. **Contenido Dinámico - JSON**

El archivo `data/consoles.json` contiene la información dinámica:
- Nombre y año de lanzamiento
- Descripción detallada
- Especificaciones técnicas
- Ruta de imagen

### 4. **Navegación SPA (Single Page Application)**

La aplicación usa un sistema de vistas sin recargar la página:
- Vista Home: Página de bienvenida
- Vista Catálogo: Lista de consolas (cargada dinámicamente)
- Vista About: Información técnica

### 5. **Diseño Responsivo**

- **Todos los dispositivos**: Menú lateral desplegable con botón
- **Móvil (<480px)**: Layout optimizado para pantallas pequeñas
- **Tablet (768-1023px)**: Grid de 2 columnas para consolas
- **Laptop/Desktop (>1024px)**: Grid adaptativo hasta 4 columnas

---

## 📊 Estructura del Código

### app.js - Funciones Principales

```javascript
// Registro del Service Worker
if ('serviceWorker' in navigator) { ... }

// Sistema de navegación
function loadView(viewName) { ... }

// Carga dinámica
async function loadConsoles() { ... }

// Renderizado de tarjetas
function renderConsoles(consoles) { ... }
```

### service-worker.js - Eventos

```javascript
// Instalación: Pre-cachear App Shell
self.addEventListener('install', ...)

// Activación: Limpiar cachés antiguos
self.addEventListener('activate', ...)

// Intercepción de requests
self.addEventListener('fetch', ...)
```

---

## 🎨 Paleta de Colores

```css
--primary: #E60012        /* Rojo */
--primary-dark: #C40010   /* Rojo oscuro */
--secondary: #00A3E0      /* Azul vibrante */
--accent: #FFD500         /* Amarillo */
--background: #F5F5F5     /* Gris claro */
--surface: #FFFFFF        /* Blanco */
```

---

## 🐛 Troubleshooting

### El Service Worker no se registra
- ✅ Verifica que estés usando `localhost` o HTTPS
- ✅ Revisa la consola del navegador por errores
- ✅ Asegúrate que `service-worker.js` esté en la raíz

### Las imágenes no cargan
- ✅ Verifica que las imágenes existan en `/images/`
- ✅ Revisa las rutas en `consoles.json`
- ✅ Usa DevTools → Network para ver requests fallidos

### La app no funciona offline
- ✅ Espera a que el SW se instale completamente
- ✅ Recarga la página una vez después de la instalación
- ✅ Verifica en DevTools → Application → Cache Storage

### El manifest no se detecta
- ✅ Valida el JSON en https://jsonlint.com
- ✅ Verifica que `<link rel="manifest">` esté en el HTML
- ✅ Revisa DevTools → Application → Manifest

---

## 📱 Instalación como App Nativa

### Android (Chrome)
1. Abrir la PWA en Chrome
2. Tocar el menú (⋮)
3. Seleccionar "Agregar a pantalla de inicio"
4. Confirmar instalación

### iOS (Safari)
1. Abrir la PWA en Safari
2. Tocar el botón compartir (cuadro con flecha)
3. Seleccionar "Agregar a pantalla de inicio"
4. Confirmar

### Desktop (Chrome/Edge)
1. Buscar el ícono de instalación en la barra de direcciones
2. Click en "Instalar RetroGames"
3. La app se abrirá en una ventana independiente del navegador

---

## 👨‍💻 Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS**: Diseño responsivo con Flexbox y Grid
- **JavaScript ES6+**: Lógica con async/await
- **Service Workers API**: Caché y offline
- **Web App Manifest**: Configuración PWA
- **Fetch API**: Carga de datos JSON