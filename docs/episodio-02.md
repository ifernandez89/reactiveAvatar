# La doctrina secreta · Episodio 02 en revisión

**Regla fundamental para los episodios de ReactiveAvatar.** Usar exclusivamente [Pulso Austral 2D](PULSO-AUSTRAL-2D.md). Toda simbología nueva debe ser geometría de entidades `pulse` reactiva al audio mediante `drawPulse`. Prohibido sustituirlo por otro dibujante. Esta regla se aplica a personas, IA y automatizaciones.


[Abrir el episodio con Tomás](https://ifernandez89.github.io/reactiveAvatar/relato/?story=ep2-pulso.json) · [Leer la locución](ep2-locucion.txt)

En «Recorrer los ocho capítulos» se puede saltar al inicio de cada bloque. La prueba inicial de JarBees de 52 segundos sigue en el selector. La versión anterior del ensayo está en el commit d415aeb. La aprobación del reproductor habilita una exportación local. No registra una decisión editorial en el servidor.

## Guía de lectura y fuentes

El punto de partida fue el borrador de Qwen 3 8B y la selección local de pasajes del documento 21 de JarBees, tomo I de Helena Blavatsky. Esta edición reescribe la narración y los planos. Los números son identificadores de fragmentos de esa copia, no páginas. El ensayo recorre temas seleccionados. El dibujo y la panadería son apoyos editoriales. Las primeras humanidades pertenecen al relato esotérico. Se extraen del tomo I disponible, que remite el desarrollo de la antropogénesis al tomo III (23983, 24748). La continuidad con El Ser Uno es temática.

| Escenas | Qué contrastar | Evidencia |
| --- | --- | --- |
| 1–7 | Círculo, punto y raíz. La consigna de dibujar es del guion. | 24211, 23977, 24064 |
| 8–14 | Secuencia de las aguas, el rayo, el huevo y el germen. Diferencia entre verso y comentario. | 23993, 24064 |
| 15–21 | Manvantara, pralaya y escalas de reposo. | 23954, 24006, 24369 |
| 22–28 | Rondas y quinta raza. La crítica a la jerarquización es editorial. | 24334, 23910 |
| 29–35 | Estancia VII, versos 1–5. El rayo, las cuentas, la luna reflejada, la chispa de Fohat y Manu. | 23757, 24001–24003, 24479 |
| 36–38 | Verso 7 y transición al comentario. Constructores, Pitris y proyección de dobles. | 24003, 24521, 24574 |
| 39–42 | Ronda planetaria y ciclo terrestre. Primera y segunda rondas, segunda y tercera humanidades e Hijos de la Sabiduría. | 24335, 24413–24414, 24464 |
| 43–45 | Iniciador, peregrinos e instructores de la humanidad. El templo y la lira representan civilización y artes sin identificar una cultura histórica. | 24464, 24466–24467 |
| 46–49 | Peregrinación de las almas y retorno al motivo de los viajeros. | 23970, 24002–24003, apertura del episodio 01 |
| 50–56 | Unidad y diversidad. La comparación se limita a las primeras siete intervenciones del [episodio 01](../public/relato/el-ser-uno-libro-1.json). | 24648, 23966, 23977 |

## Regenerar la revisión

1. Usar Node 24, Python con edge-tts, FFmpeg y el repositorio hermano productos_crud_bkd. Editar el TXT en ocho bloques, cada uno con título y siete líneas de locución. Ajustar los motivos y planos en scripts/pulso-ep2.mjs y actualizar la [revisión visual](revision-visual.json) según la [regla de producción](../AGENTS.md).
2. Con permiso para enviar la locución a Microsoft Edge TTS, ejecutar `node scripts/narrate-ep2.mjs`. La caché local se guarda en exports/ep2-revision. Los pasajes originales de exports/ep2 quedan fuera de Git.
3. Ejecutar `node scripts/compose-ep2.mjs` para montar el MP3 y el JSON y después `node --test scripts/check-timeline.mjs`, `npm test` y `npm run build`. Pages reproduce el MP3 con Canvas. No hace falta renderizar un MP4.
4. Antes de exportar, escuchar en especial la pausa de la escena 15, los términos en las escenas 17, 28, 33, 35 y 37 y los nombres de las escenas 50 y 51. Confirmar el ritmo del cierre y la correspondencia de la voz con el texto.

Los scripts produce-ep2, edit-ep2 y storyboard-ep2 corresponden a la exploración anterior. Los datos de esa exploración no sobrescriben la nueva locución.
