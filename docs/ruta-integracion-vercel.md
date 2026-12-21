# Trama: integración de la Ruta (dirección D) y despliegue en Vercel

Plan verificado contra el repositorio real el 2026-12-20 (noche, Ecuador).
Nada de esto está desplegado ni fusionado: es el mapa para decidir.
No se cambió configuración de Vercel, no se activó Supabase y `main`
sigue intacta.

## Estado verificado hoy

| Pieza | Estado real |
|---|---|
| `main` en GitHub | `a3ca80c` — biblioteca abierta, 63 lecciones con visuales. Sin ruta. |
| Rama `ruta-prototipo-dash` en GitHub | `dd98434` — Ruta con Nudo, **solo Unidad 1 abierta**, dirección D. |
| Producción `trama-aula-ia.vercel.app` | En vivo desde `main`: `/` 200, `/biblioteca` 200, `/ruta` **404** (todavía no existe en producción). |
| Árbol local `~/workspace/trama-aula-ia-review` | Rama local `ruta-final-etapa-1` sobre `a3ca80c`, con el trabajo de la ruta sin confirmar. Coincide con `dd98434` (mismos SHA en `app/page.tsx` y `components/chrome.tsx`) **más** una apertura local de unidades 2–5 hecha el 2026-12-20 y **no subida**, en pausa por decisión de Pierre. |
| Verificación local | `python3 scripts/validate-ruta.py` OK (5 unidades, 25 tareas, 250 actividades, 5 checkpoints, 50 ítems). `npm run check` OK. `npm run build` OK (84 páginas). Pruebas de aula + biblioteca: 19/19 OK con la integración presente. Las pruebas `tests/ruta.spec.ts` aún describen la Unidad 1 sola: hay que actualizarlas antes de subir la apertura 2–5. |
| Acceso Vercel del asistente | Conector conectado, pero **sin acceso al equipo**: `list_teams` devuelve vacío y la API responde 403 para el alcance `pierre21carrion-hashs-projects`. No se puede ver proyecto, despliegues ni variables hasta que Pierre autorice ese equipo (ver Fase B). |
| Acceso GitHub del asistente | Conectado; lectura del repo verificada (`main` y rama). La subida se hace por snapshot a la rama segura, nunca a `main` sin aprobación. |

## Arquitectura actual de la web

- **Next.js 16.5 + React 19**, App Router, TypeScript. `npm run build`
  genera 84 páginas: casi todo estático (SSG), solo `/api/avance` y
  `/api/ruta` son funciones dinámicas.
- **Páginas públicas**: `/` (hero del curso + primeros módulos),
  `/biblioteca` (10 módulos, 63 lecciones, búsqueda y filtros),
  `/modulo/[id]`, `/leccion/[id]` (lectura + práctica + rúbrica),
  `/mapa`, `/glosario`, `/proyecto`, `/progreso`.
- **Navegación global** (`components/chrome.tsx`): Inicio, Ruta (nuevo),
  Biblioteca, Mapa del curso, Glosario, Proyecto final + enlace
  «Mi progreso». Menú móvil con botón hamburguesa.
- **Datos del curso**: `content/course.json` validado con zod en
  `lib/course.ts` (10 módulos, 63 lecciones `0.1`–`9.4`), prácticas en
  `content/practices.ts`. Si el inventario no cuadra, el build falla:
  red de seguridad buena.
- **Datos de la ruta**: `content/ruta/etapa-1.json` (236 KB), convertido
  del mega documento, validado por `scripts/validate-ruta.py`. Se importa
  solo en `/ruta`, así que su peso no toca biblioteca ni lecciones.
- **Estado local, dos mundos separados**:
  - Curso/biblioteca: clave `trama:avance:2` (`components/store.tsx`),
    con respaldo automático si el dato se daña.
  - Ruta: clave `trama-ruta-v1` (`lib/ruta.ts`), estado v2 con migración
    desde el prototipo, respaldo `trama-ruta-respaldo`, exportar/importar
    JSON desde «Mi progreso» de la ruta.
  - No se pisan entre sí. Tampoco se conocen: completar una lección no
    marca actividades de la ruta ni al revés (decisión de producto, abajo).
- **Cuenta y sincronización (preparado, no activado)**: `lib/account.ts`
  crea cliente Supabase solo si existen
  `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
  `/api/avance` (curso) y `/api/ruta` (ruta) verifican el token en
  servidor, aíslan por `student_id`, usan revisión contra conflictos y
  responden **503** si faltan variables: la web sigue funcionando 100 %
  local. Migraciones en `supabase/migrations/`
  (`trama_student_progress`, `trama_ruta_progress` con RLS), **sin
  aplicar**. La clave de servicio (`SUPABASE_SERVICE_ROLE_KEY`) solo se
  usa en servidor, nunca llega al navegador.
- **Estilos**: `app/style.css` global (1.527 líneas) + `app/ruta/ruta.css`
  (1.448 líneas) cargado solo en `/ruta`. La ruta oculta el header/footer
  globales con `body:has(.ruta-shell)` y usa su propia barra superior:
  experiencia inmersiva tipo app, pero pierde enlaces a Inicio, Glosario
  y Proyecto (solo quedan Mapa, Herramienta, Progreso, Biblioteca).
  Ojo: el comentario inicial de `ruta.css` aún dice «premium tipo Apple»;
  la dirección D vive en los overrides del final del archivo. Hay que
  limpiar ese comentario y, a medio plazo, consolidar variables.
- **Seguridad**: `next.config.ts` pone CSP y cabeceras en todas las rutas
  (verificado en producción). Sin `sitemap`, `robots` ni Open Graph
  todavía.

## Integración ya hecha en la rama (auditoría)

Ya funciona y está verificado localmente:

1. `/ruta` existe como página propia (`app/ruta/page.tsx`) con metadatos
   propios («Ruta de aprendizaje · Trama» + descripción).
2. «Ruta» entró en la navegación global en segundo lugar, con estado
   activo también en subrutas.
3. La home enlaza «Empezar la ruta con Nudo» junto a «Ver los 10 módulos
   en Biblioteca», sobre las tarjetas de módulos.
4. La ruta enlaza de vuelta a la biblioteca libre (barra superior, hero y
   nota al pie del mapa). La biblioteca no se tocó: sigue libre, sin
   candados, y sus pruebas pasan.
5. Herramienta por piezas, repaso espaciado/intercalado, pruebas cortas
   y progreso viven dentro de `/ruta` con guardado local y copia JSON.
6. Cada tarea de la ruta ya trae su lección de origen (`sourceLesson`,
   p. ej. T1.1 → `0.1`, T5.5 → `8.6, 5.7, 0.1`): el puente
   actividad ↔ lección existe en datos, falta mostrarlo en pantalla.

Falta para una integración completa (propuesta exacta):

1. **Home**: hoy el botón principal del hero sigue siendo «Empezar el
   curso» (lección) y la ruta es un enlace secundario más abajo.
   Decisión de Pierre: (a) dos caminos iguales en el hero —
   «Empezar la ruta con Nudo» / «Explorar la biblioteca» — recomendado;
   (b) ruta como principal y curso como consulta; (c) dejar como está.
2. **Enlaces actividad ↔ lección**: en la hoja de cada tarea, «Ver la
   lección 0.1 en la biblioteca»; y en cada lección, «Practicar esto en
   la ruta» cuando exista tarea mapeada. Solo enlaces, sin mezclar
   progresos. Archivos: `components/ruta/RutaApp.tsx`,
   `app/leccion/[id]/page.tsx` (un bloque pequeño).
3. **Salida de la ruta**: añadir «Inicio» a la barra de la ruta o hacer
   que la marca «Trama» lleve a `/`. Hoy un usuario puede sentirse
   atrapado fuera de la web principal.
4. **Progreso**: hay dos «Mi progreso» (curso en `/progreso`, ruta dentro
   de `/ruta`). Para preview alcanza con renombrar el de la ruta a
   «Mi avance en la ruta»; unificar en una sola página es fase posterior.
5. **SEO**: añadir `app/sitemap.ts`, `app/robots.ts` y Open Graph básico
   en `app/layout.tsx` + `/ruta`. Sin esto, compartir el enlace se ve
   pobre y Google descubre la ruta solo por enlaces internos.
6. **Accesibilidad**: la ruta ya usa botones reales, `aria-label`,
   `aria-live` en feedback, foco visible global y
   `prefers-reduced-motion`. Pendiente revisar contraste de nodos
   geométricos con texto blanco (triángulo frambuesa, rombo mostaza) y
   que las hojas (pista/tarea) cierren con Escape y devuelvan el foco.
7. **Rendimiento**: el JSON de 236 KB viaja solo en el chunk de `/ruta`
   (~224 KB). Aceptable para preview; si crece la Etapa 2, partir por
   unidad con carga diferida. Fuentes ya son locales (Fontsource).
8. **Móvil**: actividad en pantalla fija sin scroll de página verificado;
   clasificar/emparejar largos aún desplazan por dentro a 360×740
   (medido: hasta ~250 px internos). Antes de producción, compactar
   esas familias o pasarlas a pasos de una tarjeta.

### Archivos: tocar / no tocar

- **Tocar en integración**: `app/page.tsx`, `components/chrome.tsx`,
  `components/catalog.tsx` (hero), `app/ruta/page.tsx`,
  `components/ruta/*`, `app/ruta/ruta.css`, `lib/ruta.ts`,
  `app/leccion/[id]/page.tsx` (solo el enlace de vuelta),
  `app/layout.tsx` (OG), nuevos `app/sitemap.ts` / `app/robots.ts`,
  `tests/ruta.spec.ts`, `docs/ruta-*.md`.
- **No tocar sin necesidad**: `content/course.json`,
  `content/practices.ts`, `lib/course.ts`, `components/library.tsx`,
  `components/store.tsx`, `app/api/avance/route.ts`,
  `supabase/migrations/*` ya aplicadas o preparadas, `next.config.ts`.
  La biblioteca pública se protege no tocando su cadena de datos.

## Despliegue en Vercel, paso a paso

Hechos: el proyecto ya existe y producción responde en
`trama-aula-ia.vercel.app` desde `main`. Lo que falta es acceso del
asistente al equipo `pierre21carrion-hashs-projects` y la decisión de
Pierre. Nadie debe crear un proyecto nuevo ni reconectar el repo.

### Fase A — Integración local en rama (sin publicar)

1. Decidir alcance del preview: **Unidad 1 sola** (rama remota actual
   `dd98434`) o **Etapa 1 completa** (subir antes la apertura 2–5 local,
   actualizando `tests/ruta.spec.ts` y corriendo la suite completa).
2. Aplicar los puntos 1–5 de integración (hero, enlaces, salida, nombre
   de progreso, SEO) en la rama segura.
3. Verificar: validación de contenido, `npm run check`, `npm run build`,
   pruebas e2e completas (aula, biblioteca, ruta, cuenta, didáctica,
   learning) y recorrido móvil manual.
4. Subir snapshot solo a `ruta-prototipo-dash`. `main` intacta.

### Fase B — Preview en Vercel

1. **Autorización faltante**: Pierre autoriza el acceso del asistente al
   equipo `pierre21carrion-hashs-projects` en Vercel (el conector hoy
   recibe 403; la guía del propio error pide autorizar el equipo, no
   reconectar la cuenta). Sin esto, el asistente no puede ver ni el
   proyecto ni los despliegues; el preview lo tendría que abrir Pierre
   desde su panel.
2. Confirmar en el proyecto existente (solo lectura primero): repo
   conectado `pierre21carrion-hash/trama-aula-ia`, rama de producción
   `main`, dominio `trama-aula-ia.vercel.app`, framework Next.js,
   raíz del repo, sin comandos especiales de build.
3. Variables de entorno: para preview **no hace falta ninguna nueva**.
   Sin variables Supabase, `/api/ruta` responde 503 y la ruta guarda
   local: es el comportamiento deseado. No copiar la clave de servicio
   a preview sin decidir activar Supabase (fuera de alcance).
4. Al subir la rama, Vercel crea automáticamente un despliegue
   *preview* con URL propia (no toca producción ni el dominio).
   Verificar que la protección de preview del equipo deja abrirla a
   Pierre en su teléfono; si pide login de Vercel, es normal y seguro.
5. Probar en la URL preview: `/`, `/biblioteca`, una lección, `/ruta`
   completa, guardado al recargar, y que `/ruta` en producción sigue
   404 (prueba de que producción no se movió).

### Fase C — Prueba de Pierre

1. Pierre recorre el preview en su teléfono: entrada, primera victoria,
   mapa, una sesión por familia, error/pista/acierto, herramienta,
   repaso, prueba corta y vuelta a la biblioteca.
2. Lista corta de correcciones; se iteran en la misma rama y cada subida
   regenera el preview. Producción sigue intacta todo este tiempo.
3. Decisión explícita de Pierre: «sí, a producción» o «todavía no».

### Fase D — Producción

1. Fusionar la rama a `main` (pull request o merge aprobado por Pierre).
   Vercel despliega producción automáticamente desde `main`.
2. Verificar en `trama-aula-ia.vercel.app`: `/ruta` 200, biblioteca y
   lecciones sin cambios, cabeceras de seguridad presentes, sin errores
   en logs de runtime (con acceso ya autorizado).
3. **Rollback**: si algo sale mal, en Vercel se promueve el despliegue
   anterior de producción (un clic, sin tocar código) y/o se revierte el
   merge en GitHub. La biblioteca nunca depende de la ruta, así que el
   peor caso es esconder el enlace «Ruta» y volver al estado actual.
4. **Monitoreo** primera semana: errores de runtime en Vercel, 404 de
   `/ruta`, y que el guardado local no genere avisos de respaldo dañado.
5. Supabase (cuentas y sincronización) es una fase separada posterior:
   aplicar migración, cargar variables en producción y preview, probar
   con una cuenta real. Nada de eso bloquea publicar la ruta local.

## Riesgos y cómo no romper la biblioteca pública

- **Riesgo mayor: mezclar progresos.** Hoy curso y ruta guardan aparte;
  mantenerlo así hasta decidir un modelo único. Un error en la ruta no
  puede borrar el avance del curso porque ni comparten clave.
- **CSS global**: `ruta.css` solo carga en `/ruta`; su única regla que
  toca fuera es ocultar header/footer cuando existe `.ruta-shell`.
  Verificado: aula y biblioteca pasan sus 19 pruebas con eso presente.
- **Datos**: el build valida el curso con zod y la ruta con su validador;
  un JSON roto rompe el build en preview, nunca en producción a medias.
- **Preview ≠ producción**: la rama nunca toca el dominio público hasta
  el merge a `main` aprobado. El 404 actual de `/ruta` en producción es
  la prueba viva.
- **Editorial pendiente** (no bloquea preview): T3.2-A01 y T4.4-A09 ya
  corregidas en datos; precios/privacidad reverificados el 2026-12-20,
  reverificar si la publicación se retrasa semanas.

## Decisión que Pierre debe aprobar

Para abrir el preview hacen falta dos síes, en este orden:

1. **Alcance**: ¿preview con Unidad 1 sola (ya subida, `dd98434`) o con
   la Etapa 1 completa (subir primero la apertura 2–5 local tras
   actualizar pruebas)?
2. **Acceso Vercel**: autorizar al asistente en el equipo
   `pierre21carrion-hashs-projects` para ver proyecto/despliegues y
   confirmar la URL preview; o, si prefiere, Pierre abre el preview
   desde su panel y pasa la URL.

Con esos dos síes, la Fase A se cierra en local y la Fase B es solo
subir la rama y verificar la URL. Producción no se toca hasta la
Fase D, con otro sí explícito.
