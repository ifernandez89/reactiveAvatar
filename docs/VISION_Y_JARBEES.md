# ReactiveAvatar · Visión y guía para JarBees

**El objetivo final de ReactiveAvatar es crear animaciones reactivas en tiempo real para videos de redes sociales a partir de contenido resumido y guionado.**

La experiencia buscada es simple. Pulsar **Reproducir** y ver cómo se representan los acontecimientos a medida que avanza la voz, aunque las primeras ilustraciones sean muy sencillas.

## Qué queremos publicar

El primer destino es YouTube. Para comenzar, apuntamos a episodios de 15 a 30 minutos en total. Un libro o audiolibro aporta el material de partida. Ignacio selecciona las partes que más le interesan, incorpora su interpretación y decide qué quiere contar. JarBees propone una síntesis original que Ignacio puede corregir antes de generar la voz y las escenas. La duración corresponde al episodio completo, que puede dividirse en secciones para producirlo.

Cada propuesta debería incluir un título tentativo, una pregunta de apertura, las ideas centrales en orden narrativo, una escena sugerida por idea y una reflexión final. Conservar aparte las referencias al capítulo o bloque de origen para revisar la fidelidad del resumen. Distinguir las afirmaciones del autor, los comentarios personales y las imágenes inventadas para explicar una idea.

El producto principal es el video guionado para redes. La lectura íntegra ilustrada queda como posibilidad secundaria. JarBees aporta procesamiento y voz. Quedan fuera del objetivo darle un cuerpo a JarBees o vincularlo con Auren. Un presentador virtual es opcional.

## Qué significa que la animación sea reactiva

- **El guion define qué ocurre.** Personas, objetos, mapas, flechas y símbolos aparecen, cambian y se relacionan según el significado de cada frase.
- **El audio define cuándo ocurre.** El reloj del reproductor gobierna los cortes y subtítulos. La intensidad y las pausas pueden modular gestos, luz o énfasis.
- **El motor dibuja en tiempo real.** Se puede preparar el guion y la voz por adelantado. Al pausar, buscar o repetir un instante, la composición debe coincidir con ese punto del relato sin esperar una nueva inferencia.

La referencia musical de Bear y LHDance inspira la respuesta al sonido. La animación explicativa de Memorias de Pez inspira el uso de recursos visuales simples para aclarar ideas. Buscamos una identidad propia con siluetas, colores planos, capas 2D o 2.5D y movimientos legibles. El modo musical sigue disponible como laboratorio independiente.

## Punto de partida comprobable

[La segunda silueta](../public/relato/guion.json) es una ficción original de 75 segundos y ocho fragmentos inspirada en el tema del cuerpo astral. La figura luminosa aparece, se separa del cuerpo dormido y se eleva. Es una representación ilustrativa de una idea, no una cita ni una afirmación científica.

- [player.mjs](../public/relato/player.mjs) reproduce, permite saltar entre escenas y exporta WebM en tiempo real con audio local. La voz del navegador sirve para ensayar y queda fuera de la grabación.
- [timeline.mjs](../public/relato/timeline.mjs) valida y evalúa cinco pistas. [scene.mjs](../public/relato/scene.mjs) dibuja una habitación y dos figuras en Canvas 2D. Cambiar únicamente el texto todavía deja la misma habitación.
- El [avatar 3D](../src/avatar/AvatarController.ts) y las radios son otra prueba. El relato ilustrado todavía no llama a JarBees ni interpreta libros automáticamente.

Para probar en casa, ejecutar `npm ci`, `npm run dev` y abrir [el relato](http://localhost:5173/relato/index.html). Ejecutar `node --test scripts/check-timeline.mjs` para verificar la línea temporal.

## Reparto de trabajo propuesto

1. **Backend local de JarBees.** Revisar el [lector existente](https://github.com/ifernandez89/productos_crud_bkd/tree/main/src/modules/reader). Usar los bloques del documento como fuente. Probar el modelo local en la RTX 5070 para proponer el resumen y las escenas. Medir tiempos y memoria con la síntesis de voz activa.
2. **Revisión editorial.** Mostrar el texto que se va a narrar junto a las referencias y sugerencias visuales. Permitir corregir secciones y aprobar el guion.
3. **Voz.** Sintetizar el texto aprobado por fragmentos. El audio de un bloque original del libro puede diferir del resumen. Verificar que el lector pueda sintetizar el texto editado o agregar esa capacidad. Identificar los audios de prueba y excluirlos de la exportación. Derivar los tiempos de los audios reales.
4. **Plan visual.** Generar instrucciones JSON validadas con identificadores estables de entidades, acciones permitidas, tiempos y subtítulos. Mantener continuidad entre fragmentos. Si falta un recurso, usar un símbolo o rótulo. El modelo propone datos y el motor ejecuta acciones conocidas.
5. **ReactiveAvatar.** Reproducir y revisar la composición localmente. Exportar desde la misma línea temporal con narración y subtítulos, sin filmar la pantalla. El WebM actual permite ensayos cortos. Para episodios largos evaluar renderizado por secciones y montaje con FFmpeg.

La división actual en este repositorio es experimental. Conviene trasladar al backend la interpretación, síntesis y preparación de escenas cuando el formato esté probado. El reproductor debe poder abrir un proyecto ya preparado sin necesitar el modelo activo.

## Primera tarea al retomar con JarBees

Antes de producir un episodio largo, demostrar que el dibujo puede cambiar con el guion. Conservar la escena actual y preparar un segundo ejemplo de 60 a 90 segundos donde una persona sale de una casa, recorre un camino y llega a una montaña. Reutilizar las primitivas de aparecer, mover y desvanecer.

La prueba se considera lograda cuando ambos relatos se pueden elegir sin editar el reproductor, el segundo se representa sin programar cada frase en JavaScript, retroceder reconstruye la escena correcta y el video exportado conserva la narración y los subtítulos. Después, repetir con una sección resumida por JarBees y revisada por Ignacio.
