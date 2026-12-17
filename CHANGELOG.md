# Changelog

Todos los cambios relevantes de **Avatar Reactivo** se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/lang/es/).

## Sin publicar · 2026-12-17

### Agregado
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
