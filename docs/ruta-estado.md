# Ruta Trama: estado en el repositorio

Dirección visual aprobada por Pierre el 2026-12-20: **D, minimalista
colorido geométrico**. No volver a la skill tipo Apple ni a la paleta
naranja de la investigación. No usar el verde típico de Duolingo.

## Qué quedó en esta rama

- Solo la **Unidad 1 abierta**: 5 tareas y 50 actividades reales jugables.
- Las unidades 2–5 ya tienen datos convertidos y validados
  (250 actividades en total), pero quedan cerradas como horizonte
  «Próximamente» hasta que Pierre pruebe esta versión en el
  repositorio/preview y apruebe abrirlas.
- Sistema geométrico propio: círculo, cuadrado, triángulo, rombo y
  semicírculo; una forma y un color por tarea. Ruta de líneas rectas,
  nodos grandes, mucho aire y Nudo reconstruido con geometría pura.
- Mapa explorable con scroll; el detalle de cada tarea aparece solo al
  tocar su nodo, en una hoja simple con objetivo breve y botón
  Empezar/Continuar.
- Actividad en pantalla fija sin scroll de página y con pocos elementos:
  cerrar, progreso, instrucción, interacción grande y botón principal.
  Nudo aparece solo en pista, resultado o celebración. El texto largo no
  se recorta: se presenta por pasos u hoja superpuesta.
- Entrada, cuatro preguntas iniciales y primera victoria antes de guardar
  el perfil.
- Familias de interacción: clasificar, emparejar, ordenar, completar,
  comparar/elegir, detectar y producción abierta en dos pasos
  (escribir → contrastar con criterios de la fuente).
- Pistas solo donde la fuente las permite. Error explicado sin vidas ni
  bloqueo: reintentar o marcar para repaso.
- Repaso espaciado de la Unidad 1, biblioteca libre enlazada, pieza 1 de
  Mi herramienta guardable/copiable y prueba corta de la Unidad 1.
- Avance local versionado y preparado para sincronización por estudiante
  con el patrón seguro existente (`/api/ruta` + migración Supabase).
  No se activaron cuentas, secretos ni la migración.

## Editorial

- T3.2-A01: la pista ya no revela la respuesta; el conversor y el
  validador protegen la corrección.
- T4.4-A09: la posición correcta varía por área; ya no es siempre B.
- Precios y privacidad de T1.5/U5 fueron reverificados contra fuentes
  oficiales el 2026-12-20. Reverificar si la publicación se retrasa.

## Cómo probarlo localmente

```bash
npm install
npm run check
python3 scripts/validate-ruta.py
npm run build
npm start
```

Abrir `http://127.0.0.1:3107/ruta`.

Pruebas de navegador:

```bash
npx playwright test tests/ruta.spec.ts tests/biblioteca.spec.ts
```

## Siguiente paso

1. Pierre prueba la Unidad 1 con dirección D en teléfono/preview.
2. Si aprueba, abrir unidades 2–5 con el mismo motor y sistema visual.
3. Recién después decidir integración a `main` y despliegue en Vercel.
4. Activar Supabase solo con proyecto, migración y variables confirmadas.

## Preview Unidad 1 e integración Biblioteca/Ruta (2026-12-20)

- Alcance elegido por Pierre: preview con solo la Unidad 1 abierta;
  unidades 2–5 como horizonte «Próximamente».
- Menú superior: Inicio · Ruta · Biblioteca · Mi progreso. Glosario se
  consulta desde Biblioteca. `/mapa` redirige a `/biblioteca` y
  `/proyecto` a la herramienta de `/ruta`.
- Biblioteca = solo información: se retiró la presentación de prácticas
  por lección, exámenes por módulo, preguntas de comprobación y minutos
  de práctica. Quedan módulos, temas, explicación, ejemplo, errores,
  glosario, fuentes, imágenes y búsqueda.
- Ruta = actividades, repaso, herramienta y «Mi avance en la ruta».
  Enlaces cruzados lectura ↔ actividad.
- Datos anteriores de prácticas/exámenes no se borran: quedan en el
  navegador, se cuentan como archivo en `/progreso` y viajan en la copia
  de avance. No se mezclan con el avance de la ruta.
- SEO básico: metadatos sociales, canonical de `/ruta`, sitemap y robots.
