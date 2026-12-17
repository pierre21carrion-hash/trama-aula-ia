# Trama · Aula de inteligencia artificial

Curso local en español con diez módulos, 63 lecciones y un taller de proyecto en seis fases. Incluye el material didáctico de los diez documentos de Curso-IA, sus rúbricas y 181 entradas de glosario.

## Ejecutar

Con Node.js 22.13 o posterior y npm, desde la raíz del repositorio:

```sh
npm ci
npm run build
npm start
```

Abre **http://127.0.0.1:3107**. Para editar la aplicación usa `npm run dev`. La primera instalación descarga dependencias. Tanto la compilación como el estudio usan archivos y fuentes tipográficas locales. Las referencias externas se abren solamente si el estudiante las elige.

## Contenido y procedencia

- [Manifiesto de las 63 lecciones](docs/cobertura.md). Indica documento, tema, posiciones de los bloques originales y destino en el aula.
- [Inventario de los 2.128 bloques](docs/bloques.json). Incluye las 86 tablas. Sus posiciones empiezan por 1 dentro del cuerpo del DOCX.
- [Notas editoriales](docs/procedencia.json). Conservan los índices, los comentarios de revisión y el pasaje adaptado de 9.4. La aplicación presenta el índice de cada módulo mediante enlaces y los resúmenes en el repaso final.
- [Contenido derivado de los documentos](content/course.json). Incluye objetivos, textos completos por bloques, ejemplos, consignas originales, advertencias, rúbricas, soluciones, comprobaciones, enlaces y glosarios por módulo.
- [Prácticas del aula](content/practices.ts), [selección de fuentes](content/context.ts) y [proyecto](content/project.ts). Las consignas locales, campos y casos ficticios son material didáctico añadido. El comparador de 6.6 contrasta etiquetas introducidas por la persona con expectativas explícitas del ejercicio.

El importador abre cada DOCX directamente dentro del ZIP y recorre `word/document.xml` en orden, incluidos los párrafos de cada celda. Recupera enlaces desde sus relaciones, mantiene saltos internos, listas y numeración literal. Valida el inventario de temas antes de escribir. La verificación compara el resultado con el XML original usando las posiciones del manifiesto.

Con Python 3.10 o posterior:

```sh
python3 scripts/import_course.py "/ruta/Curso-IA.zip"
python3 scripts/verify_course.py "/ruta/Curso-IA.zip"
```

El ZIP y Python solo son necesarios para regenerar el curso o contrastarlo con el original. Los tiempos corresponden exclusivamente a la práctica según el DOCX.

## Avance y autoevaluación

El modo invitado guarda el cuaderno en localStorage. Puedes exportarlo e importarlo en otro navegador desde **Mi progreso**. Usar el mismo navegador, perfil y dirección permite retomar el trabajo. Los datos de otros orígenes y navegadores quedan separados. Eliminar el almacenamiento del sitio elimina el avance. Un perfil compartido también comparte este cuaderno.

La interfaz distingue lecturas, borradores y prácticas revisadas. Las respuestas libres se contrastan con la solución y los niveles de la rúbrica original. Una revisión registrada indica que la persona evaluó su trabajo. Las fases del proyecto requieren evidencias y comprobaciones para la revisión final. La síntesis se puede exportar en JSON también como borrador.

Los registros incluyen una versión de contenido. Ante un cambio de revisión se recupera el texto y se reinicia su revisión. La migración conserva las claves antiguas y respalda los registros dañados. Si el navegador impide escribir, se muestra un aviso y se puede seguir trabajando en memoria.

## Verificación

```sh
node scripts/audit-course.mjs
npm run check
npm run build
npm run test:e2e
```

Las pruebas usan Playwright, Microsoft Edge si está instalado en macOS, o Chromium. Para un entorno nuevo con Chromium, ejecuta `npx playwright install chromium`. Puedes especificar otro canal compatible con `PLAYWRIGHT_CHANNEL`. Las pruebas arrancan el servidor de producción si hace falta y utilizan perfiles de navegador aislados.

La aplicación vincula el servidor a la interfaz de bucle local. Zod comprueba el contenido importado y la forma de los registros persistentes. React representa el texto como datos. El material importado no se interpreta como HTML ni se ejecuta. El modo invitado funciona sin cuentas ni servicios externos. La sincronización opcional usa Supabase Auth y una ruta de servidor. Consulta la [configuración y las reglas de evaluación](docs/avance.md).
