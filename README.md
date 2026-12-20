# Avatar Reactivo

**Regla fundamental para los episodios de ReactiveAvatar.** Usar exclusivamente [Pulso Austral 2D](docs/PULSO-AUSTRAL-2D.md). Toda simbología nueva debe ser geometría de entidades `pulse` reactiva al audio mediante `drawPulse`. Prohibido sustituirlo por otro dibujante. Esta regla se aplica a personas, IA y automatizaciones.


**El objetivo final de ReactiveAvatar es crear animaciones reactivas en tiempo real para videos de redes sociales a partir de contenido resumido y guionado.**

La primera aplicación será producir episodios para YouTube de 15 a 30 minutos. Ignacio elige las ideas que quiere compartir, JarBees propone un guion y, al pulsar **Reproducir**, las ilustraciones representan los acontecimientos al ritmo de la narración. La meta es poder revisar y exportar ese mismo episodio para publicarlo.

**[Visión del proyecto y guía para retomarlo con JarBees](docs/VISION_Y_JARBEES.md)** · Objetivo editorial, estado actual, integración local y próxima prueba.
**[Formato de guion declarativo v2 (para JarBees)](docs/FORMATO_GUION_V2.md)** · Esquema JSON y primitivas visuales soportadas para generar relatos sin tocar código.

## Relato ilustrado (v1 + motor declarativo v2)

Con `npm ci` y `npm run dev`, abrí [el relato local](http://localhost:5173/relato/index.html) o entrá por Modo Relato. Esta página Canvas 2D funciona también sin Three.js, JarBees ni GPU dedicada. Volvé a la pantalla principal para probar la radio.

- **Selector de relatos integrado**: abre directamente el **Episodio 01 · Libro I — El Ser Uno: Los Arcanos de Thoth** ([el-ser-uno-libro-1.json](public/relato/el-ser-uno-libro-1.json)), además de **02 · Pulso Austral: geometrías y chakras** ([pulso-geometrias.json](public/relato/pulso-geometrias.json)), **03 · El camino a la montaña** ([viaje-montana.json](public/relato/viaje-montana.json)) y **04 · La segunda silueta** ([guion.json](public/relato/guion.json)), o cargá cualquier `.json` propio generado por JarBees con **Cargar guion JSON**.
- Reproducí los ensayos, saltá entre escenas o arrastrá la barra (retroceder reconstruye exactamente cada entidad). La voz del navegador depende de las voces instaladas y vuelve a empezar la frase al retomar.
- En **Usar narración propia y exportar WebM** cargá un audio completo del mismo texto. El audio manda y los tiempos se escalan proporcionalmente.
- **Exportar WebM** vuelve al inicio y graba el lienzo a 1280 × 720 con audio en tiempo real, hasta 30 fps (el archivo toma el nombre del título del relato). Dejá la pestaña visible. Si se oculta se cancela la toma. No se captura la voz de speechSynthesis.
- Pruebas independientes con `node --test scripts/check-timeline.mjs`. El código de `public` se sirve directamente, sin transpilar.

### Contrato para JarBees

[guion.json](public/relato/guion.json) es la entrada editable. La versión 1 admite un título, una duración en segundos, fragmentos ordenados desde cero con at, label y text, y cinco pistas de pares [segundo, valor entre 0 y 1]. glow controla la aparición del doble, rise la altura, turn la postura, sky la transición a la ciudad y light el amanecer. El dibujo se calcula para cualquier instante con draw(ctx, script, segundos). Los subtítulos están pensados para frases cortas de dos líneas.

El próximo paso en el backend es proponer un resumen original de 15 a 30 minutos por capítulos, revisar el guion, sintetizar el texto definitivo y derivar los tiempos de cada WAV válido. Conservar la referencia a los bloques del libro por separado. Para la maqueta se puede concatenar la voz externamente y cargar el archivo resultante. Aún no hay llamadas al lector ni generación automática de escenarios. Este primer dibujo está especializado en la habitación y el vuelo.

## Laboratorio de silueta y música

Bailarín de silueta luminosa **Pulso Austral** (sin rostro, ojos ni boca) que reacciona en tiempo real a **relato/voz** y **música** usando **TypeScript**, **Canvas 2D** y **Web Audio API**.

## Características incluidas

- **Escena de silueta luminosa**: silueta **Hombre** / **Mujer** con selector de paleta **Austral** / **Chakras**, brazos siempre abiertos hacia los costados y contorno reactivo a 32 bandas reales de frecuencia.
- **Modo Relato**:
  - Muestra el párrafo de prueba y reproduce el clip local [`public/audio/relato-viajera.wav`](public/audio/relato-viajera.wav) a través de `HTMLAudioElement` → `AnalyserNode`.
  - Sincroniza la energía de la voz con cues locales de dirección actoral (`calm`, `attentive`, `tension`/`cautious`) y vuelve automáticamente a `idle` al terminar.
- **Modo Música**:
  - Selector de emisoras (**Radio Reggae Brasil** AAC 128k e **Intense Radio - We love Dance 256K** MP3 256k) con inicio siempre bajo gesto explícito del usuario.
  - Baile reactivo a bandas reales de `graves`, `medios` y `agudos` con niveles de intensidad (`b0`–`b3`) y anillo de 6 luces inspirado en `LHDance`.
  - Manejo transparente de CORS: si una emisora bloquea el análisis Web Audio, la aplicación informa que el baile reactivo no está disponible y mantiene el avatar en reposo sin fingir animación por temporizador.

## Requisitos y ejecución

```bash
npm install
npm run dev
```

### Scripts disponibles

- `npm run dev` — inicia el servidor de desarrollo Vite.
- `npm run build` — verifica tipos TypeScript (`tsc --noEmit`) y genera el bundle de producción.
- `npm run preview` — previsualiza el build de producción.
- `npm test` — ejecuta las pruebas unitarias con Vitest.
- `npm run generate:audio` — regenera `public/audio/relato-viajera.wav`.

## Integración con WorldRadio

Para **Radio Reggae Brasil** (u otras emisoras del catálogo de WorldRadio), no se incluyen URLs inventadas: puedes pegar la URL exacta del catálogo directamente en la interfaz o usar el botón **Buscar catálogo** (consulta a Radio Browser).

## Derechos de autor y propiedad intelectual

**© 2026 Ignacio Gabriel Fernández. Todos los derechos reservados.**

Este proyecto (**ReactiveAvatar**), su motor visual *Pulso Austral 2D*, el sistema de siluetas y plantillas de poses, el formato declarativo JSON v2, los guiones originales y la **metodología de creación de contenido y animación reactiva para libros y resúmenes guionados** son propiedad intelectual exclusiva de su autor. Queda estrictamente prohibida la copia, reproducción, redistribución, uso comercial o derivación de esta metodología o contenido sin autorización previa y por escrito. Consultá [LICENSE](LICENSE) para más detalles.
