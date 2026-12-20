# La Doctrina Secreta · revisión del episodio 02

El reproductor ofrece la prueba inicial de JarBees y una segunda versión en
`relato/?story=ep2-pulso.json`. Ambas son borradores. El botón de aprobación
del reproductor habilita una exportación local. No registra una aprobación
editorial en el servidor.

## Procedencia

JarBees aporta el documento 21, el tomo I de La Doctrina Secreta. El buscador
local ordena los fragmentos por frecuencia de términos de cada tema. Se
seleccionaron tres pasajes por bloque entre los seis candidatos. La selección
está ajustada a esta copia del libro. Revisar los índices en edit-ep2.mjs
si cambia el corpus. La comparación usa las primeras siete intervenciones
del episodio 01. No se consultó el texto íntegro de El Ser Uno.

Qwen 3 8B mediante Ollama redactó las intervenciones y eligió dos figuras y
una acción por escena. La dirección editorial, las opciones de símbolos y los
movimientos disponibles son decisiones de producción. ReactiveAvatar traduce
las elecciones a curvas y fotogramas. No se ejecuta código generado por el modelo.

## Reproducción local

Usar Node 24 desde la raíz. Los pasos guardan resultados en exports/ep2,
fuera de Pages y de Git. Para otra prueba usar una carpeta de trabajo limpia.
Se reutilizan bloques ya generados. No publicar el caché de pasajes.

1. Con JarBees en localhost:4000 y JARBEES_TOKEN en el entorno local,
   ejecutar `node scripts/produce-ep2.mjs`. El token solo se usa en este paso.
2. Con qwen3:8b en Ollama local, ejecutar `node scripts/edit-ep2.mjs`
   y `node scripts/storyboard-ep2.mjs`. Revisar los archivos final-N.json
   contra los pasajes de N.json y revisar los planos stage-N.json.
3. `node scripts/narrate-ep2.mjs` envía los textos narrados a Microsoft
   Edge TTS mediante el script Python de JarBees del repo vecino. Usar solo
   con permiso para compartir esos textos. Requiere edge-tts y FFmpeg.
4. `node scripts/compose-ep2.mjs` ensambla la pista MP3 y el guion v2 en
   public/relato. Verifica los tiempos y el desplazamiento de cada escena.
   El montaje usa Tomás al 94 % de velocidad y pausas más largas entre temas.
5. `node scripts/render-ep2.mjs` crea el MP4 de revisión en exports con
   Chrome para Windows y FFmpeg. La vista de Pages usa Canvas y MP3 para
   evitar subir el video pesado. Los analizadores de voz pueden producir
   pequeñas diferencias de intensidad.

## Antes de aprobar

- Revisar la comparación cosmológica en la escena 12. La descripción de una
  explosión es imprecisa.
- Revisar la atribución de las afirmaciones sobre karma y los principios
  humanos a los pasajes seleccionados.
- En las escenas 46 y 47 hay un error de artículo y una formulación que
  presupone la supervivencia del alma. Distinguir creencia y evidencia.
- Contrastar el cierre sobre Alfa Centauri con el episodio anterior.
- Verificar la pronunciación de los términos en sánscrito. No hay validación
  automática con Whisper en este flujo.
