# Formato de guion declarativo v2 (para JarBees)

Este contrato permite que **JarBees** (u otra herramienta editorial) genere un archivo `.json` reproducible directamente en [`/relato/index.html`](../public/relato/index.html) sin escribir JavaScript específico para cada historia.

El lienzo lógico es siempre **`1280 × 720`**. La franja inferior (`y: 578..720`) está reservada a subtítulos y barra de progreso, por lo que la escena visual útil va de **`x: 0..1280`**, **`y: 0..578`**.

## Estructura mínima

```json
{
  "version": 2,
  "series": "RESUMEN",
  "title": "Título del episodio o sección",
  "note": "Nota opcional de fuente o referencia al libro",
  "duration": 300,
  "backdrop": {
    "sky": ["#0f203d", "#335c85", "#d99d7a"],
    "ground": "#1a302d",
    "groundY": 448,
    "stars": false
  },
  "backdropTracks": {
    "warmth": [[0, 0.1], [150, 0.5], [300, 0.2]],
    "dusk": [[0, 0.2], [60, 0.0], [300, 0.15]]
  },
  "cues": [
    { "at": 0, "label": "Apertura", "text": "Primer fragmento narrado..." },
    { "at": 15, "label": "Idea 1", "text": "Segundo fragmento..." }
  ],
  "entities": [
    {
      "id": "viajera",
      "type": "person",
      "z": 5,
      "tracks": {
        "x": [[0, 200], [45, 920]],
        "y": [[0, 480], [45, 468]],
        "opacity": [[0, 0], [3, 1], [295, 1], [300, 0]]
      }
    }
  ]
}
```

## Primitivas soportadas (`entities[].type`)

| `type` | Uso sugerido | Propiedades opcionales |
| --- | --- | --- |
| `sun` | Sol, luna o foco luminoso | `width`, `color`, `accent` |
| `cloud` | Nube plana en el cielo | `width`, `height`, `color` |
| `mountain` | Montaña o relieve con cumbre | `width`, `height`, `color`, `accent` |
| `house` | Casa / edificio simple con ventana cálida | `width`, `height`, `color`, `accent` |
| `tree` | Árbol / bosque | `width`, `height`, `color` |
| `path` | Sendero curvo entre `(x, y)` y `(toX, toY)` | `toX`, `toY`, `width`, `color`, `accent` |
| `person` | Figura humana (camina automáticamente al variar `x`/`y`) | `color`, `accent` |
| `arrow` | Flecha explicativa de `(x, y)` a `(toX, toY)` | `toX`, `toY`, `width`, `color` |
| `label` | Rótulo / concepto clave en pantalla | `text`, `color`, `accent` |
| `symbol` | Símbolo geométrico (`circle`, `diamond`, `box`) + rótulo | `shape`, `text`, `width`, `color`, `accent` |

> Si JarBees propone un `type` no listado arriba, el motor no falla: lo dibuja automáticamente como un `symbol` con su `text` / `label` / `id`.

## Propiedades animables (`entities[].tracks`)

Cada pista es un arreglo de pares `[tiempoEnSegundos, valor]` con tiempos estrictamente crecientes dentro de `[0, duration]`:
- `x`, `y`: posición en píxeles (`0..1280`, `0..578`).
- `opacity`: `0` (invisible) a `1` (visible) — sirve para **aparecer** y **desvanecer**.
- `scale`: factor de escala (`0` a `10`).

## Flujo rápido para probar un corto de 5 minutos con JarBees

1. Generar en JarBees el texto resumido revisado, el audio completo (`.wav`/`.mp3`) y el guion `.json` v2 con `duration` acorde a los fragmentos.
2. Abrir `http://localhost:5173/relato/index.html`.
3. Pulsar **Cargar guion JSON** y elegir el `.json` generado.
4. En **Usar narración propia y exportar WebM**, cargar el audio de JarBees.
5. Revisar los saltos entre escenas y pulsar **Exportar WebM**.
