# Formato de guion declarativo v2 (para JarBees)

**Regla fundamental para los episodios de ReactiveAvatar.** Usar exclusivamente [Pulso Austral 2D](PULSO-AUSTRAL-2D.md). Toda simbología nueva debe ser geometría de entidades `pulse` reactiva al audio mediante `drawPulse`. Prohibido sustituirlo por otro dibujante. Esta regla se aplica a personas, IA y automatizaciones.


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
    {
      "at": 0,
      "label": "Introducción",
      "text": "El primer libro que trataremos narra...",
      "spoken": "Opcional: texto fonético para la voz sin cambiar el subtítulo en pantalla."
    },
    { "at": 14, "label": "Idea 1", "text": "Segundo fragmento narrado..." }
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
| `pulse` | Contorno luminoso **Pulso Austral** (anillo de 3 colores reactivo a voz/música) con cualquier forma del catálogo, morphing o SVG | `shape`, `morphTo`, `svgPath`, `pose`, `size`, `chakra`, `element`, `text`, `rotation`, `arms`, `armL`, `armR`, `legs`, `wave`, `glow`, `spin`, `chakras` |

> Si JarBees propone un `type` no listado arriba, el motor no falla: lo dibuja automáticamente como un `symbol` con su `text` / `label` / `id`.

## Propiedades animables (`entities[].tracks`)

Cada pista es un arreglo de pares `[tiempoEnSegundos, valor]` con tiempos estrictamente crecientes dentro de `[0, duration]`:
- `x`, `y`: posición en píxeles (`0..1280`, `0..578`).
- `opacity`: `0` (invisible) a `1` (visible) — sirve para **aparecer** y **desvanecer**.
- `scale`: factor de escala (`0` a `10`).
- `rotation`: grados (formas 2D).
- `size`: radio en píxeles (o media altura para humanoides).
- `arms`, `armL`, `armR`: brazos de `0` (colgando) a `1` (arriba). `0.5` ≈ brazos en cruz.
- `legs`: piernas de `0` (juntas) a `1` (abiertas).
- `chakra`: `1..7`. Los valores intermedios funden los colores (por ejemplo, `1 → 4` pasa de rojo a verde).
- `morph`: `0..1`. Transforma suavemente `shape` hacia `morphTo` (por ejemplo, de `circulo` a `cuadrado` o `hombre`).
- `wave`: amplitud de la ondulación (`0..4`). `glow`: intensidad del brillo (`0..3`).

## Pulso Austral: formas y chakras (`type: "pulse"`)

Es el efecto **Pulso Austral** de AetherWalls sin la línea naranja de eco. Solo queda el anillo de tres colores. Recorre el contorno de la forma y late con la narración cargada (análisis real de Web Audio) o con niveles sintéticos deterministas cuando se usa la voz del navegador. Se recomienda `"backdrop": { "style": "cosmos" }` (fondo oscuro con nebulosas, sin suelo).

`shape` acepta nombres en español o inglés, sin importar tildes ni mayúsculas. Si la forma es desconocida, se dibuja un círculo.

| Familia | Formas |
| --- | --- |
| Básicas | `circulo`, `triangulo`, `cuadrado`, `rombo`, `pentagono`, `hexagono`, `octogono`, `estrella`, `hexagrama`, `corazon`, `infinito`, `espiral` |
| Geometría sagrada | `vesica`, `semilla de la vida`, `flor de la vida`, `metatron` |
| Sólidos 3D (giran solos, `spin` regula la velocidad) | `tetraedro`, `cubo`, `octaedro`, `dodecaedro`, `icosaedro`, `merkaba`, `esfera` |
| Narrativas cósmicas y simbólicas (16) | `nave`, `planeta`, `planeta-anillado`, `galaxia`, `magnetismo`, `gravedad`, `neurona`, `nimeo`, `onda`, `adn`, `libro`, `ojo`, `alas`, `pilar`, `horizonte`, `barrera` |
| Humanoides (origen en los pies, como `person`) | `hombre`, `mujer` (silueta con cintura más angosta y caderas más amplias). Plantillas en `pose`: `stand` (`pie`), `walk` (`caminar`), `run` (`correr`), `jump` (`saltar`), `lie` (`acostado`), `fly` (`volar`), `meditate` (`loto`), `kneel` (`arrodillado`) y `open` (`despertar`) |
| Contorno libre SVG | Cualquier trazado SVG en `svgPath` (`M/L/H/V/Q/C/Z`), normalizado automáticamente al tamaño de la entidad |

`chakra` acepta número (`1..7`), nombre, elemento o color. Sin `chakra`, los sólidos toman el chakra de su elemento y el resto usa la paleta Austral original. Con `"chakra": "austral"` se fuerza la paleta original.

| # | Chakra | Elemento / alias | Color | Sólido por defecto |
| --- | --- | --- | --- | --- |
| 1 | Raíz (Muladhara) | `tierra`, `rojo`, `raiz` | rojo | cubo |
| 2 | Sacro (Svadhisthana) | `agua`, `naranja`, `sacro` | naranja | icosaedro |
| 3 | Plexo solar (Manipura) | `fuego`, `amarillo`, `plexo` | amarillo | tetraedro |
| 4 | Corazón (Anahata) | `aire`, `verde`, `corazon`, `amor` | verde | octaedro |
| 5 | Garganta (Vishuddha) | `eter`, `azul`, `garganta`, `voz` | azul | dodecaedro |
| 6 | Tercer ojo (Ajna) | `luz`, `indigo`, `tercer ojo`, `intuicion` | índigo | merkaba |
| 7 | Corona (Sahasrara) | `cosmos`, `violeta`, `corona`, `espiritu` | violeta | esfera |

En los humanoides, el chakra activo brilla sobre la línea media del cuerpo. Usá `"chakras": "all"` para mostrar los siete o `false` para ocultarlos.

```json
{
  "id": "hombre", "type": "pulse", "shape": "hombre", "x": 470, "y": 535, "size": 112,
  "tracks": {
    "opacity": [[0, 0], [2, 1]],
    "chakra": [[0, 1], [10, 4]],
    "arms": [[0, 0.1], [6, 0.5]]
  }
}
```

Ejemplos completos: [`el-ser-uno-libro-1.json`](../public/relato/el-ser-uno-libro-1.json) (Episodio 01 · Libro I — El Ser Uno) y [`pulso-geometrias.json`](../public/relato/pulso-geometrias.json).

---

## Derechos de autor y propiedad intelectual

> **© 2026 Ignacio Gabriel Fernández · Todos los derechos reservados.**  
> Este contrato declarativo, el motor visual *Pulso Austral 2D* y la metodología de producción de contenido y animación guionada para libros y resúmenes son propiedad intelectual exclusiva de su autor (ver [`LICENSE`](../LICENSE)). Prohibida su copia, redistribución, uso comercial o replicación sin autorización escrita.

## Flujo rápido para probar un corto de 5 minutos con JarBees

1. Generar en JarBees el texto resumido revisado, el audio completo (`.wav`/`.mp3`) y el guion `.json` v2 con `duration` acorde a los fragmentos.
2. Abrir `http://localhost:5173/relato/index.html`.
3. Pulsar **Cargar guion JSON** y elegir el `.json` generado.
4. En **Usar narración propia y exportar WebM**, cargar el audio de JarBees.
5. Revisar los saltos entre escenas y pulsar **Exportar WebM**.
