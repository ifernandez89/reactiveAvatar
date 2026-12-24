# Changelog

## EP06 · El arquitecto de los sueños · En revisión

- Freud y Jung en nueve capítulos, 63 escenas Pulso Austral y voz argentina de Tomás.
- [Guion](docs/ep6-locucion.txt), [fuentes](docs/ep6-fuentes.md) y [subtítulos SRT](public/relato/ep6.srt) con opción de lectura en pantalla.
- Acceso directo desde el selector y el panel de capítulos del reproductor.


## Registro de episodios aprobados

Aprobaciones editoriales confirmadas el 20 de diciembre de 2026. La duración corresponde al guion sincronizado de cada revisión.

| Episodio | Obra | Estado | Duración | Escenas | Revisión aprobada |
| --- | --- | --- | ---: | ---: | --- |
| 01 | [El Ser Uno · Libro I — Los Arcanos de Thoth](public/relato/el-ser-uno-libro-1.json) | Aprobado | 13:55 | 55 | [7a312c0](https://github.com/ifernandez89/reactiveAvatar/commit/7a312c0) |
| 02 | [La doctrina secreta · Estancia VII de Dzyan y los antepasados lunares](public/relato/ep2-pulso.json) | Aprobado | 14:10 | 56 | [bb73c7b](https://github.com/ifernandez89/reactiveAvatar/commit/bb73c7b) |
| 03 | [El plano astral — Más allá de los sentidos](public/relato/ep3-pulso.json) | Aprobado | 13:42 | 70 | [07657e1](https://github.com/ifernandez89/reactiveAvatar/commit/07657e1) |
| 04 | [Cómo conocer los mundos superiores — El camino del umbral](public/relato/ep4-pulso.json) | Aprobado | 13:59 | 70 | [c6f0b79](https://github.com/ifernandez89/reactiveAvatar/commit/c6f0b79) |
| 05 | [La teoría sintérgica — ¿Quién construye la realidad?](public/relato/ep5-pulso.json) | Aprobado | 16:33 | 70 | [d4bb737](https://github.com/ifernandez89/reactiveAvatar/commit/d4bb737) |

El 20 de diciembre de 2026 se exportó y verificó el episodio 02 en `exports/La-Doctrina-Secreta-v1.mp4` (H.264, 1920 × 1080, 24 fps, audio AAC a 48 kHz). El 21 de diciembre de 2026 se aprobó, exportó y verificó el episodio 03 en `exports/El-Plano-Astral-v1.mp4` (H.264 NVENC, 1920 × 1080, 24 fps, audio AAC a 48 kHz, 13:42, 19.728 fotogramas) junto a `exports/El-Plano-Astral-v1.srt`. El 22 de diciembre de 2026 se aprobó, exportó y verificó el episodio 04 en `exports/Como-Conocer-los-Mundos-Superiores-v1.mp4` (H.264 NVENC, 1920 × 1080, 24 fps, audio AAC a 48 kHz, 13:59, 20.139 fotogramas) junto a `exports/Como-Conocer-los-Mundos-Superiores-v1.srt` (180 bloques ANSI). El 22 de diciembre de 2026 se aprobó, exportó y verificó el episodio 05 en `exports/La-Teoria-Sintergica-v1.mp4` (H.264 NVENC, 1920 × 1080, 24 fps, audio AAC a 48 kHz, 16:33, 23.841 fotogramas, 897,8 MB) junto a `exports/La-Teoria-Sintergica-v1.srt` (210 bloques ANSI). Los archivos MP4 y SRT se conservan localmente fuera de Git.

## 2026-12-22 · Episodio 05 · La teoría sintérgica — ¿Quién construye la realidad? (aprobado y exportado)

- **Regla en piedra (anti-spoilers futuros):** incorporada en [AGENTS.md](AGENTS.md), [docs/PULSO-AUSTRAL-2D.md](docs/PULSO-AUSTRAL-2D.md) y [docs/VISION_Y_JARBEES.md](docs/VISION_Y_JARBEES.md), y validada automáticamente en [scripts/check-timeline.mjs](scripts/check-timeline.mjs) para prohibir nombrar o anticipar episodios/autores posteriores en guiones, subtítulos o rótulos.
- Propuesta editorial ([docs/EP05_TEORIA_SINTERGICA_PROPUESTA.md](docs/EP05_TEORIA_SINTERGICA_PROPUESTA.md)), mapa de fuentes ([docs/ep5-fuentes.md](docs/ep5-fuentes.md)) y guion didáctico de 10 capítulos y 70 escenas ([docs/ep5-locucion.txt](docs/ep5-locucion.txt)) cotejado contra *La teoría sintérgica* (1991, `jarbees_data` `id=57`, 145 chunks completos), *El Potencial Transferido* (`id=58` reparado y re-vectorizado en `jarbees_data`, 76 chunks) y el artículo de 1994 en *Physics Essays* (`doi:10.4006/1.3029159`).
- Narración sintetizada con voz argentina de Tomás (`es-AR-TomasNeural`, Microsoft Edge TTS, normalizando `lattice`, `Zylberbaum`, `Faraday`, `Sunyata`, `Physics Essays` y `Attie` en `prepareSpokenText`) y sincronizada en `public/relato/ep5-pulso.mp3` + `public/relato/ep5-pulso.json` (`16:33`, 70 escenas, 158 entidades `pulse`, 70 motivos).
- Dirección visual didáctica exclusiva en Pulso Austral 2D ([scripts/pulso-ep5.mjs](scripts/pulso-ep5.mjs)): continuidad exacta desde el punto luminoso del EP04, retícula de alta y baja sintergia, experimento de la hoja con orificio, Luna vs. árboles desde el auto, embudo retiniano (300 M → 1 M fibras), barras de 30/50/150 ms, patrón de interferencia de dos ondas en un estanque, orbitales, cimática 2D→3D, linterna del Factor de Direccionalidad, Meditación Autoalusiva, dos cámaras de Faraday aisladas con 100 destellos y trazas EEG vs. control plano, lupa metodológica ($N=7$ y picos de ruido) y horizonte abierto final sin spoilers. Revisión visual registrada en [docs/revision-visual.json](docs/revision-visual.json) tras inspección de las 70 escenas en Playwright.
- Integrado en Pages ([public/relato/index.html](public/relato/index.html), [public/relato/player.mjs](public/relato/player.mjs)) con panel `#ep5-review` de 10 capítulos y pruebas en [scripts/check-timeline.mjs](scripts/check-timeline.mjs) (`23/23` PASS, Vitest `9/9` PASS, `npm run build` OK).
- Exportado y verificado tras aprobación editorial mediante [scripts/render-ep5.mjs](scripts/render-ep5.mjs) (`exports/La-Teoria-Sintergica-v1.mp4`: H.264 NVENC RTX 5070, 1920×1080, 24 fps, AAC 48 kHz, `16:33`, `23.841` fotogramas, `897,8 MB`) junto a sus subtítulos ANSI `exports/La-Teoria-Sintergica-v1.srt` (`210` bloques).

## 2026-12-22 · Episodio 04 · Cómo conocer los mundos superiores — El camino del umbral (aprobado y exportado)

- Guion completo de 10 capítulos y 70 escenas ([docs/ep4-locucion.txt](docs/ep4-locucion.txt)) cotejado contra *Cómo conocer los mundos superiores* (GA 10) de Rudolf Steiner en `jarbees_data` (`id=120`, ficha de fuentes por bloque en [docs/ep4-fuentes.md](docs/ep4-fuentes.md)).
- Narración sintetizada con voz argentina de Tomás (`es-AR-TomasNeural`, Microsoft Edge TTS) y sincronizada en `public/relato/ep4-pulso.mp3` + `public/relato/ep4-pulso.json` (`13:59`, 70 escenas, 162 entidades `pulse`, 68 motivos). Subtítulos ANSI de respaldo generados en `exports/Como-Conocer-los-Mundos-Superiores-v1.srt` (`180` bloques).
- Dirección visual exclusiva en Pulso Austral 2D ([scripts/pulso-ep4.mjs](scripts/pulso-ep4.mjs)) con continuidad exacta desde la esfera del EP03 hacia la puerta del Acto II, reloj de 5 minutos, brote/planta marchita, piedra/animal, pruebas de fuego/agua/aire, cuatro flores de loto radiales (`16`, `12`, `10` y `6` pétalos), tríada escindida, Guardián Menor y Guardián Mayor con bifurcación y punto luminoso final hacia Grinberg (EP05). Revisión visual registrada en [docs/revision-visual.json](docs/revision-visual.json).
- Integrado en Pages ([public/relato/index.html](public/relato/index.html), [public/relato/player.mjs](public/relato/player.mjs)) con panel de 10 capítulos y pruebas en [scripts/check-timeline.mjs](scripts/check-timeline.mjs) (`22/22` PASS, Vitest `9/9` PASS, `npm run build` OK). Sin exportación de video final hasta aprobación editorial.

## 2026-12-21 · Episodio 03 · El plano astral — Más allá de los sentidos (aprobado y exportado)

- Guion completo de 10 capítulos y 70 escenas ([docs/ep3-locucion.txt](docs/ep3-locucion.txt)) cotejado con *El plano astral* de Charles Webster Leadbeater (`leadbeater-el-plano-astral.pdf`, ficha de procedencia por bloque en [docs/ep3-fuentes.md](docs/ep3-fuentes.md)).
- Narración sintetizada con voz argentina de Tomás (`es-AR-TomasNeural`, Microsoft Edge TTS) y sincronizada en `public/relato/ep3-pulso.mp3` + `public/relato/ep3-pulso.json` (`13:42`, 70 escenas, 216 entidades `pulse`).
- Dirección visual exclusiva en Pulso Austral 2D ([scripts/pulso-ep3.mjs](scripts/pulso-ep3.mjs)) con continuidad exacta desde el cierre del EP02, cifras vectoriales legibles `139` / `931`, huevo áureo, figura conocida en Cap. 7 y Cap. 9, tres movimientos de habitantes y esfera luminosa final hacia EP04. Revisión visual registrada en [docs/revision-visual.json](docs/revision-visual.json).
- Integración en el reproductor de Pages ([public/relato/index.html](public/relato/index.html), [public/relato/player.mjs](public/relato/player.mjs)) con panel de salto a los 10 capítulos y pruebas en [scripts/check-timeline.mjs](scripts/check-timeline.mjs) (`21/21` PASS, Vitest `9/9` PASS, `npm run build` OK). Sin exportación de video final hasta aprobación editorial.

## 2026-12-19 · Revisión de locución y cierre del piloto

- Narración colectiva con un nuevo cierre sobre la armonía, la malla y el reconocimiento, a partir de las tres primeras partes del audiolibro.
- Voz del navegador a 1,07× con avance visual coordinado. Se conservan la identidad de la voz y la velocidad de los archivos de audio.
- Ajustes de pronunciación separados de la ortografía de los subtítulos.

## 2026-12-19 · El Ser Uno en diálogo con otras lecturas

- El ensayo empieza en 7:04 y amplía el piloto a 55 fragmentos y 13:55. Incluye hermetismo, Doreal, Ra, individuación y una reflexión sobre el servicio a los demás.
- Nuevos dibujos vectoriales reactivos, accesos por capítulo, lecturas y enlaces directos mediante `?t=424`.
- Solicitudes de narración en JSON compacto para conservar las pistas del episodio ampliado.

## 2026-12-19 · JarBees Producer

- Revisión del episodio piloto y conservación local de la voz del navegador.
- Editor por fragmentos, descarga de borradores y solicitudes de narración.
- Montaje WAV con reajuste de pistas, revisión de transcripciones y aprobación explícita antes de exportar WebM.

Todos los cambios relevantes de **Avatar Reactivo** se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/es/).

## Sin publicar · 2026-12-19

### Cambiado
- **Bailarín de siluetas Pulso Austral en el laboratorio principal** (`src/scene/AvatarScene.ts`, `src/avatar/AvatarController.ts`, `index.html`):
  - Descartado el maniquí 3D de cápsulas con ojos, cejas y boca (`HumanoidSkeleton.ts`, `poses.ts` y bundle Three.js) que cruzaba los brazos dentro del torso.
  - Reemplazado por una silueta luminosa **Pulso Austral** en Canvas 2D (sin rostro ni línea naranja), con brazos siempre proyectados hacia los costados del torso y coreografía reactiva al espectro real de 32 bandas (`AudioEngine`), graves y envolvente.
  - Selector en vivo de silueta (**Hombre** / **Mujer**) y paleta (**Austral** / **Chakras**), conservando el anillo de 6 nodos luminosos reactivos y el manejo estricto de CORS.

### Corregido
- **Pronunciación en español, acentos y apertura introductoria (`public/relato/timeline.mjs`, `player.mjs`, `el-ser-uno-libro-1.json`)**:
  - Agregado normalizador `prepareSpokenText()` y campo opcional `cue.spoken`: evita que `Libro I` se pronuncie «Libro y», reemplaza rayas/guiones por pausas suaves, normaliza nombres propios extranjeros (`Thoth` → `Tot`, `Jung` → `Yung`, `Kryon` → `Krión`, `Cyrius` → `Sirius`, `Ein Sof` → `Ain Sof`, `TERA` → `Tera`) manteniendo la grafía fiel en subtítulos, y escucha `voiceschanged` conservando intacta la voz femenina predeterminada (`es-AR` / `es`).
  - Agregada una introducción narrativa al inicio del Episodio 01 (`00:00`, 30 fragmentos / 438 s) presentando de qué trata el primer libro antes de nombrar el título, revisados todos los acentos/tildes del guion y encuadrados los 7 mundos aislados dentro de la barrera de cuarentena.
- **Sincronización fluida de la voz del navegador (`public/relato/player.mjs`)**: mantiene intacta la voz femenina predeterminada (`es-AR` / `es`), pero espera el evento `onend` + una pausa respiratoria de 380 ms antes de cruzar al siguiente fragmento para que nunca se corte la última palabra al final de cada oración.
- **Caminata y coordinación entre siluetas (`public/relato/pulso.mjs`)**: `walk` y `run` ajustan la inclinación a la dirección de desplazamiento (`facing`), amplifican la elevación alternada de pasos y se detienen al reposo cuando la entidad llega a su destino.

### Agregado
- **16 formas narrativas cósmicas y simbólicas en Pulso Austral** (`public/relato/pulso.mjs`): `nave`, `planeta`, `planeta-anillado`, `galaxia`, `magnetismo`, `gravedad`, `neurona`, `nimeo`, `onda`, `adn`, `libro`, `ojo`, `alas`, `pilar`, `horizonte` y `barrera`, evitando reutilizar sólidos platónicos arbitrarios para razas o mundos.
- **Escenas descriptivas e interactivas en Episodio 01** (`public/relato/el-ser-uno-libro-1.json`, 424 s): las 4 civilizaciones ayaplianas llegan como naves hacia el planeta T·E·R·A; las siluetas caminan coordinadas sobre el horizonte de Tera e interactúan con su entorno; la Gran Distorsión anima el vórtice de gravedad, el campo magnético, el descenso del chakra y la pérdida de memoria; los 7 mundos quedan rodeados por la barrera de cuarentena; Evolución/Elevación contraponen ADN y alas; y el regreso muestra tres pilares coronados con libro, neurona y corazón.
- **Avisos explícitos de derechos de autor y propiedad intelectual**: agregado `LICENSE` (*Todos los derechos reservados*) protegiendo el proyecto, motor y metodología de animación para libros y resúmenes guionados, más avisos visibles en `index.html`, `public/relato/index.html`, la banda de subtítulos exportable (`scene.mjs`), `README.md` y `docs/FORMATO_GUION_V2.md`.
- **Episodio 01 · Libro I — El Ser Uno: Los Arcanos de Thoth** (`public/relato/el-ser-uno-libro-1.json`):
  - Primer guion completo (29 fragmentos, 6 minutos) basado en la síntesis temática del Libro I, puesto como relato principal por defecto en `public/relato/index.html` y enlazado desde `index.html`.
  - Recorre el Principio Único, las siete manifestaciones, El Ser Uno como organismo viviente, las nueve dimensiones con su correspondencia corporal, nimeos y energías-pensamientos, Ayaplianos y T·E·R·A, la Gran Distorsión y los siete mundos aislados, Luzbel y la sombra universal, ser energético (evolución vs. elevación), los tres pilares (Conocimiento, Entendimiento, Amor) y el cierre filosófico.
- **Plantillas completas de poses humanoides en Pulso Austral** (`public/relato/pulso.mjs`):
  - 9 poses reutilizables para `hombre` y `mujer` (aceptando español e inglés): `stand` (`pie`), `walk` (`caminar`), `run` (`correr`), `jump` (`saltar`), `lie` (`acostado`), `fly` (`volar`), `meditate` (`loto`), `kneel` (`arrodillado`) y `open` (`despertar`), con los 7 chakras alineados automáticamente en cualquier inclinación u orientación (incluso horizontal o en vuelo).
  - Ajuste automático de subtítulos en `public/relato/scene.mjs` (2 o 3 líneas sin recortes) y barra de capítulos con desplazamiento para guiones extensos.
- **Pulso Austral 2D** (`public/relato/pulso.mjs`), portado de la escena homónima de AetherWalls sin la línea naranja de eco:
  - Nueva entidad `pulse` (y soporte `style: "pulse"` en `person`) con catálogo de 25 formas en español e inglés: básicas, geometría sagrada (`vesica`, semilla/flor de la vida, Metatrón), sólidos platónicos 3D girando + merkaba + esfera, siluetas humanoides `hombre` y `mujer` (poses `stand`, `meditate`/`loto`, `walk` y brazos/piernas animables) y contornos libres mediante `svgPath`.
  - *Morphing* suave entre contornos mediante `morphTo` y pista `morph` (`0..1`).
  - Colores por chakra (`1..7`, nombre, elemento o color) con fundido continuo por pista e iluminación de centros sobre el cuerpo. Los sólidos toman por defecto el chakra de su elemento, según la tabla de ArcheoScope.
  - Reactividad real a la narración/música cargada mediante `AnalyserNode` (energía, graves y 32 bandas), con niveles sintéticos deterministas cuando se usa la voz del navegador o al retroceder.
  - Fondo `backdrop.style: "cosmos"`, relato demo «Geometrías del pulso» (`pulso-geometrias.json`) y pruebas unitarias de formas, chakras, sólidos, siluetas, morphing y SVG.
- **Publicación en GitHub Pages** (`.github/workflows/pages.yml`): build automático con Vite (`base: './'` y rutas relativas de audio/relatos) y ejecución de pruebas en cada push a `main`.
- **Motor declarativo v2 para relatos ilustrados**:
  - Esquema JSON `version: 2` en `public/relato/timeline.mjs` con `backdrop`, `backdropTracks`, entidades ordenadas por capa (`z`) y pistas animables (`x`, `y`, `opacity`, `scale`) evaluadas de forma determinista al buscar hacia adelante o atrás.
  - Catálogo de primitivas reutilizables en `public/relato/scene.mjs` (`sun`, `cloud`, `mountain`, `path`, `house`, `tree`, `person`, `arrow`, `label`, `symbol`) con fallback automático a símbolo rotulado ante tipos desconocidos, manteniendo compatibilidad total con escenas `version: 1`.
  - Segundo relato de prueba 100 % declarativo: **«El camino a la montaña»** (`public/relato/viaje-montana.json`, 72 s, *casa → camino → montaña*) sin código específico por frase.
  - Selector de relatos y carga de guiones `.json` externos (pensado para importar directamente guiones de JarBees) en `public/relato/index.html` y `public/relato/player.mjs`, con nombre automático de descarga WebM según el título.
  - Documentación del contrato para JarBees en `docs/FORMATO_GUION_V2.md` y pruebas de validación/seek v1 + v2 en `scripts/check-timeline.mjs`.
- Guía de visión e integración con JarBees para producir animaciones reactivas en tiempo real a partir de contenido resumido y guionado para redes sociales.
- Relato ilustrado «La segunda silueta» con ocho fragmentos, guion JSON, pistas interpoladas, subtítulos, voz opcional, pausa y navegación temporal.
- Carga de audio completo y exportación WebM con audio local desde Canvas. Pruebas de validación y búsqueda temporal con Node.

### Corregido
- La voz anima la boca independientemente de la postura. Los archivos locales ya no heredan las acciones ni la síntesis del relato de la viajera.

## [0.1.0] - 2026-12-17

### Agregado
- **Prototipo visual 3D (Three.js + TypeScript + Vite)**:
  - Escena minimalista con fondo discreto, iluminación de estudio y anillo de 6 nodos luminosos reactivos inspirado en `LHDance/Data/lights.txt`.
  - Avatar humanoide minimalista construido con primitivas geométricas organizadas en una jerarquía de huesos humanoide estándar (`Hips`, `Spine`, `Chest`, `Neck`, `Head`, brazos y piernas) preparada para futuro reemplazo por modelos `.glb` / `.vrm`.
- **Motor de movimiento y contrato de dirección actoral**:
  - Estados iniciales `idle`, `speaking`, `attentive`, `cautious` y `dance` con interpolación exponencial suave configurable.
  - Niveles de energía de baile (`b0`–`b3`) inspirados en la máquina de estados de `LHDance` (`bbored`, `blisten`, `b0`–`b3`).
  - Validación y normalización segura de `{ emotion, action, energy }` a estado de reposo sin interrumpir la reproducción.
- **Modo Relato**:
  - Párrafo de prueba original (*"Al llegar al claro, la viajera se detuvo..."*), botón `▶ Reproducir relato` / `⏸ Pausar` / `▶ Reanudar relato` y retorno automático a reposo al finalizar.
  - Clip local de narración generado (`public/audio/relato-viajera.wav`) que alimenta directamente el `AnalyserNode` de Web Audio API, sincronizado con cues de dirección actoral locales.
  - Opciones secundarias para cargar un clip de voz local o acompañar con síntesis de voz del navegador (alternativa explícitamente etiquetada).
- **Modo Música y análisis de audio**:
  - Analizador Web Audio (`AudioEngine`) con suavizado de envolvente y bandas de frecuencia (`graves`, `medios`, `agudos`).
  - Selector de las dos emisoras de prueba (**Radio Reggae Brasil** AAC 128k e **Intense Radio - We love Dance 256K** MP3 256k) sin reproducción automática al seleccionar.
  - Resolución opcional por directorio Radio Browser o ingreso manual de URL verificada desde WorldRadio (sin URLs inventadas ni proxies abiertos).
  - Detección explícita de bloqueos CORS: informa al usuario cuando el baile reactivo no está disponible para una emisora en lugar de simular movimiento con temporizadores.
- **Pruebas**:
  - Pruebas unitarias con Vitest para el contrato de dirección actoral (`src/tests/acting.test.ts`).
