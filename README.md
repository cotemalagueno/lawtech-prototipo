# Lawtech · Prototipo web

Prototipo navegable del rediseño del sitio de **Lawtech by Carolina Cabrera**.
Es HTML, CSS y JavaScript sin dependencias ni paso de compilación: se abre tal cual en GitHub Pages o en cualquier servidor estático.

## Estructura

```
.
├── index.html                                  Inicio (Home con relato por scroll)
├── nosotros/index.html                         Sobre nosotros
├── soluciones/
│   ├── datos-y-privacidad/index.html           Servicio: Datos y Privacidad
│   ├── contratacion-tecnologica/index.html     Servicio: Contratación tecnológica
│   └── ciberseguridad/index.html               Servicio: Ciberseguridad y riesgo digital
├── noticias/
│   ├── index.html                              Listado con filtro por tema
│   └── ley-proteccion-datos-personales/        Plantilla de nota
├── contacto/index.html                         Formulario + datos de contacto
├── panel/                                      Demo del panel para publicar noticias (no publica de verdad: guarda en el navegador)
└── assets/
    ├── css/tokens.css                          Design tokens de la marca (colores, tipos, radios)
    ├── css/pages/*.css                         Estilos y animaciones de cada página
    ├── js/site.js                              Estados de página (filtros, logos color/verde, envío del formulario)
    ├── js/home.js                              Píxeles animados del Inicio (canvas, bucle optimizado)
    ├── img/                                    Logo, fotos del equipo, imágenes de servicios
    ├── img/clientes/                           Logos de clientes en SVG (color y verde Lawtech)
    └── video/                                  Video y portada del banner
```

Las rutas son relativas, así que el sitio funciona igual en la raíz de un dominio o en `usuario.github.io/repositorio/`.

## Verlo en local

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicarlo con GitHub Pages

1. Crear un repositorio en GitHub y subir el contenido de esta carpeta a la rama `main`.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. A los pocos minutos queda en `https://<usuario>.github.io/<repositorio>/`.

GitHub Pages en un repositorio privado requiere plan GitHub Pro, Team o Enterprise. Con plan gratuito el repositorio debe ser público.

## Comportamiento

- **Animaciones con el scroll**: usan CSS scroll-driven animations (`animation-timeline: view()`), sin librerías. Navegadores sin soporte muestran el diseño estático completo.
- **Movimiento reducido**: con `prefers-reduced-motion` todo queda estático y los píxeles dejan de animarse.
- **Celular (≤ 760 px)**: el scroll avanza un paso por gesto (`scroll-snap`), el menú es de tres líneas y los servicios pasan a carrusel.
- **Píxeles de marca**: según el manual (cuadros chicos que se disuelven desde un borde denso). En el Inicio se dibujan en `<canvas>` a ~14 fps y se pausan cuando la pestaña no está visible; en el resto de páginas son elementos CSS.
- **Estados**: cada estado (filtro de noticias, logos en verde, formulario enviado) viene pre-renderizado en un `<template data-state>`; `site.js` lo intercambia al hacer clic en `[data-goto-state]`.

## Pendiente para producción

- El formulario de contacto es demostrativo: no envía datos. Hay que conectarlo al backend PHP actual.
- Los estilos están en línea en el HTML, tal como salen del prototipo. Al pasar a producción conviene moverlos a clases usando las variables de `tokens.css`.
- Las fuentes se cargan desde Google Fonts.
