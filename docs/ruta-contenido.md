# Ruta Trama — contenido Etapa 1 (`content/ruta/etapa-1.json`)

Datos estructurados convertidos fielmente desde el mega documento
`Plan_Curricular_Trama_Etapa_1.docx` (sección «2. Contenido completo de
Etapa 1»). No incluye la sección de método/arquitectura ni el informe de
control de calidad del documento. Ninguna respuesta ni explicación fue
inventada: todo el texto en español viene de la fuente.

## Conteos exactos

| Elemento | Cantidad |
|---|---|
| Unidades | 5 (U1–U5) |
| Tareas | 25 (5 por unidad) |
| Actividades | 250 (10 por tarea, A01–A10) |
| Con pista (`hintAllowed: true`, A01–A05) | 125 |
| Sin pista (A06–A10) | 125 |
| Variantes por área (A09 × V/O/N/E/G) | 125 |
| Checkpoints de herramienta | 5 (Piezas 1–5) |
| Pruebas cortas | 5 × 10 ítems = 50 ítems |
| Con `keyIdea` | 26 (A01 de cada tarea + T1.1-A02) |

Fases: Intro guiada 50 · Práctica dirigida 75 · Recuperación 50 ·
Intercalado 25 · Aplicación 25 · Repaso espaciado 25.
Criterios: 177 de respuesta (`criterionType: "answer"`) y 73 de lista de
comprobación (`"checklist"`, conservan los marcadores `[ ]` de la fuente).

## Esquema

Raíz: `stage`, `title`, `source`, `transversalRule`, `areas`
(V/O/N/E/G), `glossary`, `counts`, `units[]`.

- Unidad: `id` (`U1`), `number`, `title`, `objective`, `sourceLessons[]`,
  `tasks[]`, `checkpoint`, `quiz`.
- Tarea: `id` (`T1.1`), `unit`, `title`, `sourceLesson` (tal como consta en
  el encabezado, p. ej. `"2.1, 2.2"`), `activities[]`.
- Actividad: `id` estable (`T1.1-A01`), `unit`, `task`, `code` (`A01`),
  `phase`, `family`, `hintAllowed` (boolean), `prompt`, `criterion`,
  `criterionType`, `explanation`, `sourceLesson`; opcionales `keyIdea`,
  `hint` (solo si `hintAllowed`), `variants` (solo A09, claves V/O/N/E/G),
  `reviewTarget` (A10: destino del repaso espaciado, p. ej. `"T2.4"` o
  `"U6 Etapa 2"`) e `interleavesFrom` (A08 cuando la fuente indica de qué
  tarea mezcla).
- Checkpoint: `id` (`U1-checkpoint`), `unit`, `piece` (1–5), `title`,
  `prompt`, `checklist[]`.
- Prueba corta: `id` (`U1-prueba-corta`), `unit`, `title`,
  `hintAllowed: false`, `items[]` con `id` (`U1-Q01`), `sourceTask`,
  `prompt`, `answer`, `hintAllowed: false`.

En `prompt` se retira la etiqueta inicial «Consigna:»/«Plantilla:»; las
etiquetas «Banco:», «Texto:», «Sin banco:» y «Opciones:» se conservan porque
distinguen partes del ejercicio.

### Única limpieza de texto

Se retiraron 38 números de cita pegados al final de palabra o paréntesis
(p. ej. «Gemini5;» → «Gemini;», «($0)5.» → «($0).», «equipo3.» → «equipo.»).
La regla solo actúa tras minúscula o `)`; no toca identificadores (U2, A09,
T1.1) ni cifras ($20/mes, 15%). El conversor reporta cuántos retiró.

## Correcciones editoriales aplicadas (2026-12-20)

El texto sigue siendo fiel a la fuente salvo dos correcciones aprobadas
para la versión final, aplicadas en el conversor
(`EDITORIAL_HINTS`/`EDITORIAL_CRITERIA`/`EDITORIAL_SWAP_VARIANTS` en
`scripts/convert-ruta-docx.py`) para que regenerar produzca el mismo JSON,
y protegidas por `scripts/validate-ruta.py`:

1. **T3.2-A01**: la pista original («Solo queda (c).») revelaba la
   respuesta. Ahora guía sin resolver: «Pregúntate qué necesitas para
   resumir los acuerdos de hoy; lo que no ayuda a decidir sobra.»
2. **T4.4-A09**: la opción correcta ya no es siempre B; se alternó la
   posición A/B en las variantes V/N/G con los textos intactos y el
   criterio indica que la posición varía según el área.
3. **Precios y privacidad (T1.5 y U5) reverificados** el 2026-12-20 contra
   fuentes oficiales (OpenAI, Google One, Anthropic): Go 8, Plus 20,
   Google AI Plus 4,99 y Pro 19,99, Claude Pro 20 dólares/mes en EE. UU.;
   Temporary Chat con retención de hasta 30 días y feedback con pulgar que
   puede entrenar aun con el ajuste desactivado. Detalle y enlaces en
   `docs/ruta-estado.md`. El contenido se mantiene tal cual.
4. `keyIdea` solo existe donde la fuente la trae (26 actividades); no se
   completó en el resto.

## Regenerar y validar

Requiere `python-docx` (`pip install python-docx`; verificado con 1.1.0).
Nota: el repo ya tiene un `scripts/docx.py` propio que sombrea al paquete;
el conversor lo esquiva retirando su carpeta de `sys.path`.

```bash
python3 scripts/convert-ruta-docx.py   # DOCX -> content/ruta/etapa-1.json
python3 scripts/validate-ruta.py       # conteos, IDs únicos, campos obligatorios
```

El conversor acepta `--docx` y `--out` para otras rutas, imprime los conteos
y las limpiezas de citas, y sale con código ≠ 0 si algo no parsea limpio o un
conteo no cuadra (5/25/250/5/5/50/125). La validación comprueba además 10
actividades por tarea en orden A01–A10, coherencia id/unit/task/code,
`hintAllowed` coherente con la presencia de `hint`, variantes completas en
A09, `reviewTarget` en A10 y checkpoints con checklist. La regeneración es
determinista: correrla dos veces produce el mismo archivo.
