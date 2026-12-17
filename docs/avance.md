# Avance y evaluaciones

## Curso sin cuenta

El alumno puede exportar y recuperar su cuaderno completo desde **Mi progreso**. Los registros antiguos se leen por ID estable y se incorporan a una instantánea en la primera escritura. Se conservan los borradores de módulos todavía bloqueados. Las revisiones anteriores no equivalen a exámenes aprobados. Un archivo local se valida antes de ofrecer la sustitución del cuaderno. El alumno puede cancelar o descargar el estado actual.

Las evaluaciones constan de cinco preguntas de vocabulario tomadas del glosario de cada módulo. Tras revisar las prácticas, cuatro aciertos aprueban el módulo. Un primer suspenso deja un intento. El segundo abre un nuevo ciclo y borra las marcas de lectura y revisión del módulo. Conserva las respuestas como borradores. En el módulo 9 también se desmarcan las comprobaciones del proyecto. Los aprobados y el trabajo de otros módulos se conservan.

## Activar Supabase

1. Elegir un proyecto Supabase autorizado para Trama. Aplicar la migración versionada en supabase/migrations. El esquema requiere Supabase Auth y sus roles de base de datos.
2. Habilitar el proveedor de correo y contraseña y la confirmación de correo. Configurar la URL del sitio y la redirección a /progreso en Auth. Configurar la entrega de correos antes de abrir el registro a alumnos.
3. Configurar NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY y SUPABASE_SERVICE_ROLE_KEY en el entorno de producción de Vercel. La tercera variable se usa exclusivamente en la ruta del servidor. Volver a desplegar para que las variables públicas lleguen al navegador.
4. Validar registro, confirmación, sesión y recuperación en dos dispositivos con una cuenta de prueba. Comprobar el aislamiento con otra cuenta. En Mi progreso, exportar el cuaderno local antes de iniciar sesión e importar la copia en la cuenta. La importación incorpora registros ausentes y conserva los registros ya sincronizados. Los resultados de examen de la cuenta solo se obtienen al evaluarse en ella.

Cada petición autenticada verifica el token y selecciona la fila de ese estudiante. Las escrituras comparan la revisión de la fila, incluidas las calificaciones y los reinicios. Un conflicto de sincronización avisa al alumno y permite exportar su borrador antes de recargar. La base deniega el acceso directo de los roles del navegador. Confirmar la sesión y aplicar la migración son requisitos para habilitar las cuentas.

El bloqueo del modo local orienta el estudio y puede alterarse editando el almacenamiento del navegador. En modo cuenta, el servidor comprueba el acceso, los intentos y la calificación. Los materiales de lectura son públicos y el despliegue conserva páginas estáticas. La confidencialidad de los materiales requeriría servirlos únicamente tras comprobar la sesión y el módulo autorizado.

## Auditoría

Con Node 24, ejecutar `node scripts/audit-course.mjs` desde la raíz. Cada fila indica módulo, lección, presencia de práctica y minutos del modelo y de la consigna. El script termina con error si difieren. Las cifras por módulo incluyen solo prácticas. El total es 1.350 minutos, equivalentes a 22 h 30 min. Las diez evaluaciones de módulo se cuentan aparte.

## Archivos de esta actualización

| Archivo | Cambio |
|---|---|
| scripts/audit-course.mjs | Inventario por lección y comprobación de minutos frente a la consigna. |
| components/catalog.tsx | Portada, descripción de la ilustración, acceso al mapa completo, tiempos y siguiente paso. |
| content/exams.json | Diez evaluaciones de cinco preguntas a partir del glosario del curso. |
| lib/learning.ts | Esquema de copia, avance, desbloqueo, calificación y reinicio. |
| lib/review.ts | Verificación de las prácticas declaradas completas al sincronizar con una cuenta. |
| components/store.tsx | Migración del cuaderno anterior, guardado local y sincronización con control de revisión. |
| components/exam.tsx | Vista de evaluación y aviso al abrir una ruta bloqueada. |
| app/layout.tsx | Aplica el bloqueo a las rutas de módulo, lección y proyecto. |
| app/modulo/[id]/page.tsx | Incorpora la evaluación al final del módulo. |
| components/backup.tsx | Descarga JSON, validación, confirmación de restauración y acceso por correo cuando se habilita Supabase. |
| app/progreso/page.tsx | Integra los controles de recuperación en Mi progreso. |
| lib/account.ts | Configura el cliente de autenticación cuando existen las variables públicas. |
| app/api/avance/route.ts | Verifica la identidad, lee el cuaderno del titular, controla revisiones y califica en el servidor. |
| supabase/migrations/20261216184310_trama_student_progress.sql | Tabla privada por estudiante, con RLS y permisos exclusivos del servidor. |
| package.json y package-lock.json | Fijan el cliente Supabase y sus dependencias. |
| .gitignore | Excluye archivos locales de configuración y de la CLI. |
| tests/learning.spec.ts | Pruebas de cifras, bloqueo, dos intentos, repetición y recuperación JSON. |
| tests/aula.spec.ts | Las pruebas de lecciones avanzadas parten de un estudiante con módulos previos aprobados. La prueba de migración usa una lección inicial. |
| README.md y docs/avance.md | Instrucciones de uso, verificación y activación. |
| tests/account.spec.ts | Contrato de sesión, aislamiento por titular, control de revisión y rechazo de prácticas incompletas con Auth y PostgREST simulados. |
