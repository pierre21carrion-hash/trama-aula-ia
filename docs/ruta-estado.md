# Ruta Trama: estado en el repositorio

Dirección visual aprobada por Pierre el 2026-12-20: **D, minimalista
colorido geométrico**. No volver a la skill tipo Apple ni a la paleta
naranja de la investigación. No usar el verde típico de Duolingo.

## Curso principal terminado en rama segura

Al 2026-12-21, la **Etapa 1 completa** quedó abierta y funcionando en la
rama segura `ruta-prototipo-dash`:

- 5 unidades, 25 tareas y 250 actividades reales jugables.
- 5 checkpoints y las 5 piezas de Mi herramienta guardables/copiables.
- 5 pruebas cortas, 50 ítems en total.
- Repaso espaciado e intercalado entre unidades.
- Enlaces cruzados entre cada tarea y su lección de apoyo en Biblioteca.
- Menú superior: Inicio · Ruta · Biblioteca · Mi progreso.
- Biblioteca = solo información. Ruta = actividades, repaso, herramienta
  y «Mi avance en la ruta».
- Sistema geométrico propio, mapa explorable con scroll y mucho aire.
- Actividad en pantalla fija sin scroll de página, pocos elementos,
  texto largo por pasos u hoja sin recortar, pistas solo donde la fuente
  las permite y error explicado sin vidas ni bloqueo.
- Avance local versionado, exportación/importación y preparación para
  sincronización por estudiante con `/api/ruta` y migración Supabase.
  No se activaron cuentas, secretos ni la migración.

La Etapa 1 se prueba en la rama segura. La auditoría local y los límites
de la evidencia figuran más abajo. La integración a producción requiere
la aprobación de Pierre.

## Editorial

- T3.2-A01: la pista ya no revela la respuesta; el conversor y el
  validador protegen la corrección.
- T4.4-A09: la posición correcta varía por área; ya no es siempre B.
- Las 250 actividades tienen consigna, criterio y explicación; 125
  tienen pista permitida en A01–A05 y A06–A10 recuperan sin pista.
- Las 25 actividades de caso tienen variantes para las cinco áreas.
- Precios y privacidad de T1.5/U5 fueron reverificados contra fuentes
  oficiales el 2026-12-20. Reverificar si la publicación se retrasa.
- Pendiente de aprobación editorial humana: lectura completa de tono y
  respuestas abiertas por Pierre o auditoría Codex; no se inventaron
  respuestas nuevas al abrir las unidades.

## Cómo probarlo localmente

```bash
npm install
python3 scripts/validate-ruta.py
npm run check
npm run build
npm start
```

Abrir `http://127.0.0.1:3107/ruta`.

Pruebas de navegador:

```bash
npx playwright test tests/ruta.spec.ts tests/biblioteca.spec.ts tests/aula.spec.ts tests/learning.spec.ts tests/didactica.spec.ts tests/account.spec.ts
```

## Siguiente paso

Pierre puede revisar la copia de auditoría y decidir su integración en la rama segura. La prueba en teléfono físico corresponde al commit que se despliegue después. La activación de cuentas tiene su propio plan más abajo.

## Auditoría en copia aislada del 21 de diciembre de 2026

Base de GitHub `f678a4669373ab4d4e5b1427713a335b96315d9f`. Los cambios viven en la rama local `ruta-prototipo-dash-auditoria`. El [inventario de controles](ruta-inventario.md) se levantó antes de corregir e identifica 203 declaraciones JSX con archivo y línea, las pantallas que las usan, destinos, estados y pruebas por recorrido. Una declaración puede generar controles para varias lecciones o actividades.

### Hallazgos y correcciones

| Gravedad | Evidencia en el commit base | Resultado local |
| --- | --- | --- |
| Alta antes de activar cuentas | `components/ruta/RutaApp.tsx:184` y `:274`. La misma clave local alimentaba la sincronización de sesiones distintas. | Claves por titular y sesión comprobada antes de enviar. Si las copias difieren, se conserva el borrador y el estudiante elige. Los envíos se serializan. Pendiente de ensayo con cuentas reales. |
| Alta para el avance local | `lib/ruta.ts:125`. La importación confiaba en conversiones de tipo y sustituía el avance directamente. | Esquema compartido con la API, migración de v1, límites de archivo, aviso y confirmación antes de restaurar. Si falla el respaldo o hay escritura concurrente se conserva el borrador para exportar. |
| Media | `app/api/ruta/route.ts:85` y `app/api/avance/route.ts:60`. El contrato admitía campos no declarados y leía todo el cuerpo de la solicitud. | Contratos estrictos, lectura acotada por bytes, comprobación de origen en el navegador, errores genéricos y caché privada desactivada. |
| Media | `app/leccion/[id]/page.tsx:8` y `RutaApp.tsx:1745`. Solo cinco tareas tenían enlace de regreso y el corrector de huecos aceptaba subcadenas. | Las 25 tareas usan la misma fuente para los enlaces de ida y vuelta. Las 17 lecciones citadas enlazan sus tareas y las otras 46 enlazan la ruta general. El corrector respeta palabras completas, alternativas y barras literales del banco. |
| Media | `RutaApp.tsx:201`, `:372` y `:1988`. Un enlace podía saltar actividades de la tarea, la reanudación ignoraba la tarea elegida y los ítems fallados del quiz carecían de recorrido de repaso individual. | Las cinco unidades y sus tareas siguen abiertas. Dentro de una tarea, un enlace nuevo abre como máximo la primera actividad pendiente y permite repetir anteriores. El avance normal actualiza la URL. Mi avance permite retomar las preguntas marcadas para repasar en cada unidad. |
| Baja | `RutaApp.tsx:992`, `:1308` y `:2250`. Foco fuera del diálogo, indicadores de progreso sin rol y falso éxito al copiar. | Foco y retorno al disparador, navegación de teclado dentro del diálogo, progreso con rol y valor, resultado explícito al copiar la ficha. |

### Datos, acceso y operación

- El avance de Biblioteca y el de Ruta se exportan por separado. Los formatos históricos conservan su finalidad. Una sesión invitada conserva su clave anterior y cada cuenta usa un espacio de almacenamiento propio. Un archivo exportado puede contener texto del estudiante.
- Las dos APIs verifican el token con Auth, filtran por el titular de la sesión y comparan la revisión en la escritura. En el sitio local sin configuración, GET y POST devolvieron 503 con `private, no-store`; DELETE devolvió 405. Las pruebas de contrato usan un sustituto de Auth y PostgREST. Para dos escrituras sobre la misma revisión, tanto en alta como en actualización, se observó un 200 y un 409. La identidad o el rol enviado como campo adicional se rechaza.
- El progreso es un cuaderno personal importable y las preguntas abiertas y el quiz usan autoevaluación. El servidor valida la forma del cuaderno. La autoría de una respuesta correcta y el mérito académico no quedan certificados. Si se requieren calificaciones oficiales, Pierre debe definir las reglas y la corrección autoritativa antes de usar estas cifras.
- El cliente no ejecuta SQL ni recibe la clave de servicio. Las llamadas de aplicación usan rutas fijas o el origen configurado de Supabase. La revisión de `app`, `components` y `lib` no encontró HTML inyectado con `dangerouslySetInnerHTML`, telemetría de respuestas ni registros de credenciales. Se comprobaron `nosniff`, `no-referrer` y la política contra marcos, objetos y bases externas. La CSP actual no restringe scripts por nonce.
- La limitación por bytes reduce el coste por petición. Antes de abrir cuentas se debe definir el volumen esperado y probar el control de frecuencia para Auth y sincronización en el entorno elegido. La protección del preview existente de **la base** devolvió 302 al inicio de sesión de Vercel. No se desplegaron los commits de auditoría.

### Activación posterior de Supabase y vuelta atrás

1. Con autorización de Pierre, usar un proyecto aislado y datos ficticios. Revisar los privilegios efectivos heredados y la exposición del esquema. Las dos tablas usan PK por estudiante, RLS y borrado en cascada al eliminar la cuenta. Las migraciones se mantienen preparadas en el repositorio.
2. La migración adicional revoca permisos por defecto y concede SELECT, INSERT y UPDATE al rol de servicio. La política de lectura por titular no concede acceso directo a clientes. La clave de servicio omite RLS y la autorización de cada operación debe seguir en el manejador. No hay vistas ni funciones nuevas.
3. En ese entorno, verificar que anónimo y autenticado no leen ni escriben directamente en las tablas. Con dos cuentas de prueba, comprobar que consultar, crear, actualizar y exportar solo afectan al titular. Probar token revocado, dos escrituras con la misma revisión, cierre de sesión en un dispositivo compartido y recuperación sin conexión.
4. Confirmar con Pierre la política de retención, exportación y borrado, quién custodia la clave y los límites de uso. No registrar tokens, correos ni contenido de respuestas al medir errores.
5. Si la activación falla, volver al flujo local y conservar las tablas, revisiones y respaldos. Exportar los borradores antes de cambiar de cuenta o entorno. La reversión de la aplicación no requiere eliminar filas, tablas ni cuentas.

### Evidencia anterior del preview

El documento en `74fc3b49128c6a4c8b71af8663bdc11805836824` conserva el recorrido móvil del preview de **72e6879**. La base **f678a46** no contenía ese registro. Para integrarlo, revisar `git show 74fc3b4 -- docs/ruta-estado.md` y añadir su sección histórica en un commit documental con enlace al commit y al despliegue originales. Conservar solo la URL del despliegue en Git, sin el enlace temporal de acceso. El registro original permanece en su copia local. El enlace de acceso temporal no se copió al repositorio.

### Pruebas y alcance

- Base sin correcciones: 50 pruebas originales aprobadas. Se observaron pruebas nuevas fallidas para importación, enlaces, corrección de huecos, portapapeles, foco, salto por URL, indicadores accesibles, repaso del quiz y contratos de API. Resultado final: 67 de 67 pruebas aprobadas en 3,9 minutos, incluidos los seis archivos de regresión originales. Pasaron también el validador Python, TypeScript y la construcción de Next.js (86 páginas generadas).
- Se recorrieron las cinco herramientas y los diez ítems de cada quiz desde la interfaz con datos ficticios. Tras recargar, Mi avance mostró 5/5 piezas y 50/50 preguntas, con 0 de 250 actividades acreditadas por ese recorrido.
- Se comprobaron los enlaces internos de 81 documentos HTML generados. Hubo 1.327 referencias; el destino dinámico del glosario se comprobó por HTTP y sus filtros mediante Playwright. El validador cotejó las fuentes de tareas, actividades, orígenes de quiz y referencias entre tareas. Ocho referencias de repaso mencionan etapas futuras; son metadatos editoriales y no destinos navegables actuales.
- En nueve pantallas móviles de 390 × 844 px, axe-core comprobó reglas WCAG A/AA y no informó infracciones. Tampoco se observaron errores de consola en ese recorrido. La regresión móvil recorre 250 pantallas de actividad a 360 × 740 px y comprueba sus dimensiones. La revisión automática no cubre lectores de pantalla reales ni todos los estados de cada visual. En una ejecución intermedia, el navegador avanzó de fotograma antes de que la prueba leyera el primero. La regresión ahora observa la transición desde el fotograma cero y comprueba el último sin depender del instante de lectura.
- Rendimiento con un navegador Chromium móvil emulado en localhost. En tres cargas sin caché la mediana del primer pintado con contenido fue 668 ms y la de la aparición del botón de entrada de Ruta fue 1.005 ms. En cada muestra también se pulsó ese botón y se alcanzó la primera pregunta. Se transfirieron 392.247 bytes de subrecursos por carga. El JSON fuente ocupa 238.297 bytes (48.411 con gzip). Estas cifras dependen de la máquina, el origen local y la carga concurrente.
- Se descargó y volvió a restaurar una copia real de navegador. Cancelar mantuvo el contador, confirmar restauró la actividad y el resultado persistió al recargar. La sesión ya abierta permite trabajar sin red y recuperar el guardado tras reconectar. No se ha verificado el arranque desde cero sin red en un teléfono. No hay garantía de funcionamiento como aplicación instalada sin conexión.
- `npm audit` informó cero vulnerabilidades conocidas para el lockfile consultado. Gitleaks revisó el historial alcanzable de la copia local con salida redactada. Los registros externos, los permisos efectivos de un proyecto alojado, correos de alta y recuperación y borrado/exportación de una cuenta real quedan sin verificar.
- Los 203 controles son declaraciones de código y no 203 pruebas individuales. Se ejercitaron los recorridos principales, todas las lecciones, los cinco checkpoints, las 50 preguntas y cada tipo de actividad. Queda pendiente la evaluación humana de la corrección semántica de respuestas abiertas, las 125 variantes editoriales, tecnologías de asistencia reales y el flujo con dos dispositivos físicos.

Las referencias utilizadas para la validación y el acceso por recurso fueron las guías oficiales de [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), [Next.js](https://nextjs.org/docs/app/guides/data-security), [Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) y [Vercel](https://vercel.com/docs/deployment-protection).

## Preview verificado el 21 de diciembre de 2026

- Rama `ruta-prototipo-dash`, commit `72e687941359d65556447877c5cbd4c9d8d5037c`, confirmado en GitHub y en la copia local.
- Vercel ya tenía el [preview de ese commit](https://trama-aula-pl1jj6hi6-pierre21carrion-hashs-projects.vercel.app) en estado `READY`. La URL permanente requiere acceso a Vercel.
- En un navegador móvil emulado (390 × 664), se abrió Inicio y se desplegó el menú superior con Inicio, Ruta, Biblioteca y Mi progreso.
- En `/ruta` se abrió la primera tarea de cada una de las cinco unidades. Las cinco tareas de cada unidad estaban habilitadas. Se completaron T1.1-A01 y T5.1-A01 con respuesta correcta y el mapa registró 2 de 250 actividades.
- Biblioteca mostró 10 módulos. La lección 0.1 abrió como lectura con un enlace para practicar en la ruta. Mi progreso mostró esa lección como vista.
- El dominio de producción seguía en el mismo despliegue de `main` (`a3ca80c`) antes y después de la prueba. Inicio devolvió HTTP 200 y `/ruta` devolvió HTTP 404.

Fuente histórica: `74fc3b49128c6a4c8b71af8663bdc11805836824`.
