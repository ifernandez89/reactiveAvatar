# Regla obligatoria de dirección visual

**Regla fundamental para los episodios de ReactiveAvatar.** Usar exclusivamente [Pulso Austral 2D](docs/PULSO-AUSTRAL-2D.md). Toda simbología nueva debe ser geometría de entidades `pulse` reactiva al audio mediante `drawPulse`. Prohibido sustituirlo por otro dibujante. Esta regla se aplica a personas, IA y automatizaciones.


Para cada video nuevo o revisado, antes de publicar o exportar:

1. Leer la locución escena por escena. Identificar el objeto, la acción y el momento en que se nombran. Mostrar literalmente lo concreto. Si se pide dibujar un círculo, el primer cuadro y la reproducción deben mostrar una circunferencia reconocible. La música nunca debe deformar una geometría que el relato necesita precisa.
2. Comparar el storyboard con los episodios anteriores. Registrar en docs/revision-visual.json qué recursos se conservan, por qué y qué conceptos exigen ilustraciones nuevas. Crear esas ilustraciones antes de publicar. Cambiar el color, la rotación o el rótulo de una plantilla no cuenta como ilustración nueva.
3. Repetir un objeto solo con propósito narrativo explícito, por continuidad de una acción, comparación o retorno a una imagen anterior. Evitar parejas de símbolos genéricos y movimientos sin relación con la voz.
4. Verificar en el reproductor el fotograma inicial en pausa, el inicio de la reproducción, el cierre y los saltos de capítulo. Revisar una hoja de contacto de todas las escenas y cotejar con el audio cuándo aparecen las acciones importantes. Corregir repeticiones y contradicciones antes de aprobar.
5. Añadir pruebas para los motivos esenciales y ejecutar node --test scripts/check-timeline.mjs, npm test y npm run build. El registro y las pruebas no sustituyen el visionado. Una publicación para revisión no autoriza exportar el video final.

## Fidelidad al libro · Regla editorial obligatoria

Para cada episodio, priorizar las imágenes, escenas, términos y ejemplos del texto fuente. Ante un concepto difícil, recuperar primero los pasajes que lo explican. No sustituirlos por historias inventadas ni trasladarlos a situaciones modernas ajenas al libro. Revisar también símbolos, rótulos y transiciones. Una analogía excepcional debe ser breve, necesaria, identificada como editorial y compatible con el tono de la obra. Nunca convertirla en una trama paralela.

Registrar la procedencia por bloque. Separar texto, comentarios del autor y lectura editorial. Al conectar libros, indicar qué pasaje respalda cada lado y evitar atribuirles una historia compartida sin evidencia. Si el tomo consultado solo anticipa un tema, explicitar ese límite antes de ampliarlo.

## Prohibición absoluta de spoilers de episodios futuros · Regla en piedra (Fundamental)

**REGLA FUNDAMENTAL E INQUEBRANTABLE.** En ningún guion de locución, subtítulo ni rótulo en pantalla de un episodio se puede mencionar, nombrar ni anticipar el título, el autor ni la obra de **episodios que vendrán después** en la temporada (por ejemplo, nunca decir «en el próximo episodio veremos a...», ni adelantar nombres de autores o libros futuros). El cierre debe dejar la **sorpresa intacta**: formular una pregunta abierta, íntima o filosófica y una transición visual sugerente sin revelar qué obra ni qué autor sigue. Sí se permite aludir brevemente a episodios *ya emitidos* cuando suma continuidad, pero JAMÁS anticipar los que vendrán.

## Preferencia de narración y revisión

Cuando el titular pida reeditar un episodio de ReactiveAvatar y dejarlo disponible para revisar, su preferencia es conservar la voz argentina de Tomás (es-AR-TomasNeural), sintetizar con Microsoft Edge TTS solo las líneas de locución nuevas o modificadas y publicar la revisión sincronizada en GitHub Pages del mismo repositorio. Recordar esta elección entre revisiones y evitar reconfirmaciones rutinarias dentro de ese alcance.

Enviar exclusivamente el texto narrable del episodio destinado a publicación. Mantener locales los libros, el corpus, las notas privadas y las credenciales. Respetar cambios de decisión y los controles de autorización del entorno. La preferencia no incluye otros proveedores, otros proyectos, exportación final ni publicación en YouTube.

## Publicación en YouTube Studio · Regla obligatoria a fuego (Subtítulos + Metadatos completos)

Cuando el titular pida completar metadatos de un episodio en YouTube Studio (título, descripción, etiquetas, categoría, etc.), es **ESTRICTAMENTE OBLIGATORIO** incluir SIEMPRE el paquete completo sin omitir los subtítulos:

1. **Generar el archivo `.srt` sincronizado** a partir del JSON oficial del episodio (`node scripts/generate-srt.mjs <json> <salida.srt>`), en **codificación ANSI (Windows-1252 / `latin1`)**, limpiando caracteres Unicode conflictivos (`—`, `…`, comillas curvas).
2. **Completar Título (incluyendo el autor), Descripción (con `⏱️ Capítulos del episodio:` y timestamps exactos + nota editorial + aviso de derechos de autor), Etiquetas, Audiencia, Idioma y Categoría.**
3. **Subir y guardar los subtítulos `.srt` con marcas de tiempo en YouTube Studio** (sección *Subtítulos* / *Elementos del video*) en el mismo paso, para que queden disponibles de inmediato al revisar o publicar el episodio. Nunca entregar un episodio en YouTube Studio sin subtítulos cargados.
