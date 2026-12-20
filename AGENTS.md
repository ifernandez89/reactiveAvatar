# Regla obligatoria de dirección visual

**Regla fundamental para los episodios de ReactiveAvatar.** Usar exclusivamente [Pulso Austral 2D](docs/PULSO-AUSTRAL-2D.md). Toda simbología nueva debe ser geometría de entidades `pulse` reactiva al audio mediante `drawPulse`. Prohibido sustituirlo por otro dibujante. Esta regla se aplica a personas, IA y automatizaciones.


Para cada video nuevo o revisado, antes de publicar o exportar:

1. Leer la locución escena por escena. Identificar el objeto, la acción y el momento en que se nombran. Mostrar literalmente lo concreto. Si se pide dibujar un círculo, el primer cuadro y la reproducción deben mostrar una circunferencia reconocible. La música nunca debe deformar una geometría que el relato necesita precisa.
2. Comparar el storyboard con los episodios anteriores. Registrar en docs/revision-visual.json qué recursos se conservan, por qué y qué conceptos exigen ilustraciones nuevas. Crear esas ilustraciones antes de publicar. Cambiar el color, la rotación o el rótulo de una plantilla no cuenta como ilustración nueva.
3. Repetir un objeto solo con propósito narrativo explícito, por continuidad de una acción, comparación o retorno a una imagen anterior. Evitar parejas de símbolos genéricos y movimientos sin relación con la voz.
4. Verificar en el reproductor el fotograma inicial en pausa, el inicio de la reproducción, el cierre y los saltos de capítulo. Revisar una hoja de contacto de todas las escenas y cotejar con el audio cuándo aparecen las acciones importantes. Corregir repeticiones y contradicciones antes de aprobar.
5. Añadir pruebas para los motivos esenciales y ejecutar node --test scripts/check-timeline.mjs, npm test y npm run build. El registro y las pruebas no sustituyen el visionado. Una publicación para revisión no autoriza exportar el video final.
