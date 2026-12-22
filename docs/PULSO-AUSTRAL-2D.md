# Pulso Austral 2D · Norma de producción de episodios de ReactiveAvatar

**Uso exclusivo y obligatorio para toda persona, IA o automatización que produzca episodios de ReactiveAvatar, incluidos los destinados a YouTube.** Rige en guion técnico, previsualización, revisión y exportación. Solo una decisión explícita del titular del proyecto puede cambiar esta norma. Su alcance se limita a los episodios de este repositorio. Los ejemplos históricos y las herramientas de otros proyectos conservan su funcionamiento independiente.

## Método

1. Desglosar la voz en escenas con tiempos reales. Para cada una registrar motivo, acción, símbolos, correspondencias cromáticas y movimiento. Comparar con episodios anteriores y justificar la reutilización en [el registro visual](revision-visual.json).
2. Usar JSON v2, fondo cosmos y exclusivamente entidades de tipo `pulse`. Elegir una figura del catálogo o diseñar un contorno nuevo con `svgPath` en la sintaxis que interpreta Pulso Austral. Un trazado es geometría de entrada. El motor lo normaliza, remuestrea y convierte en líneas luminosas. Toda extensión del catálogo debe seguir ese recorrido.
3. Animar por pistas declarativas de posición, escala, rotación, opacidad, brillo, onda, pose o transformación. La representación concreta debe conservar su identidad. Ajustar el valor positivo de `wave` para mantener reconocible la geometría bajo la voz.
4. Conectar la narración o música al analizador. La previsualización obtiene 32 bandas mediante Web Audio, energía y graves. El render de episodios obtiene 32 bandas del PCM y comparte el dibujante. Los dos analizadores tienen ventanas y suavizado propios. Los niveles sintéticos solo permiten ensayar sin pista. Comprobar la señal real antes de aprobar.
5. [Pulso Austral](../public/relato/pulso.mjs) distribuye el espectro a lo largo del contorno, desplaza puntos según sus normales y modula la luz. Aplica la paleta Austral o la de chakras y cuatro pasadas de brillo aditivo. Frecuencias, colores, chakras y símbolos forman el lenguaje artístico y espiritual de la serie. Las asociaciones místicas o cuánticas son interpretaciones narrativas. La medición del motor corresponde a la señal de audio.
6. Toda entidad pasa por `drawPulse` en [la escena compartida](../public/relato/scene.mjs). Se prohíben dibujantes por episodio, gráficos planos superpuestos, imágenes prerenderizadas, motores alternativos y código de dibujo incrustado en el guion. Si falta un símbolo, crear su contorno dentro de Pulso Austral antes de avanzar.

## Control de entrega

El [validador](../public/relato/episodio.mjs) se usa en composición, reproducción del episodio 02 y preparación de su render. La CI ejecuta [las pruebas](../scripts/check-timeline.mjs) antes de publicar Pages. Cada episodio nuevo en public/relato debe superar el contrato, tener revisión visual y probar su correspondencia con la voz. No agregar excepciones para eludir esos controles.

Examinar la apertura, las transiciones, una vista conjunta de todos los planos y el cierre. Probar el mismo instante cambiando las bandas de entrada y comprobar movimiento del contorno, legibilidad y sincronía. El control automático no acredita por sí solo calidad artística ni fidelidad narrativa. Guardar revisión de Git, guion, audio y procedencia de las formas. La aprobación editorial y la exportación final son pasos separados.

**Paquete obligatorio para YouTube Studio (regla a fuego):** Al exportar un episodio o cargar sus metadatos en YouTube Studio, generar SIEMPRE el archivo de **subtítulos sincronizados (`.srt`, codificación ANSI / Windows-1252)** junto al MP4 y subirlo a YouTube Studio en el mismo paso junto con el título (con autor), la descripción con capítulos exactos y derechos de autor, las etiquetas, el idioma y la categoría.

## Fidelidad al libro · Regla editorial obligatoria

Para cada episodio, priorizar las imágenes, escenas, términos y ejemplos del texto fuente. Ante un concepto difícil, recuperar primero los pasajes que lo explican. No sustituirlos por historias inventadas ni trasladarlos a situaciones modernas ajenas al libro. Revisar también símbolos, rótulos y transiciones. Una analogía excepcional debe ser breve, necesaria, identificada como editorial y compatible con el tono de la obra. Nunca convertirla en una trama paralela.

Registrar la procedencia por bloque. Separar texto, comentarios del autor y lectura editorial. Al conectar libros, indicar qué pasaje respalda cada lado y evitar atribuirles una historia compartida sin evidencia. Si el tomo consultado solo anticipa un tema, explicitar ese límite antes de ampliarlo.

## Prohibición absoluta de spoilers de episodios futuros · Regla en piedra (Fundamental)

**REGLA FUNDAMENTAL.** En los guiones, subtítulos y rótulos visuales de un episodio está estrictamente prohibido mencionar el título, el autor o el tema explícito de episodios posteriores de la temporada. Conservar siempre la **sorpresa** de qué obra viene después: cerrar únicamente con una pregunta abierta y un motivo visual puente, sin nombrar ni anticipar el próximo episodio.
