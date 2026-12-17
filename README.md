# Avatar Reactivo (v1)

Avatar humanoide 3D minimalista que reacciona en tiempo real a **relato/voz** y **música** usando **TypeScript**, **Three.js** y **Web Audio API**.

## Características incluidas en v1

- **Escena 3D minimalista**: avatar humanoide de formas simples con jerarquía de huesos estándar (`Hips`, `Spine`, `Chest`, `Neck`, `Head`, hombros, brazos y piernas) preparada para migrar luego a `.glb` / `.vrm`.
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
