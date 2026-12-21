# Ruta Trama: estado de la primera integración

Rama de trabajo: `ruta-prototipo-dash`. No publicar ni unir a `main` sin aprobación de Pierre.

## Qué quedó funcionando

- `/ruta` con entrada, cuatro preguntas iniciales y primera victoria antes de guardar el perfil.
- Mapa como camino de la Unidad 1: cinco tareas reales, cincuenta actividades, progreso y estado En camino / Lo tengo.
- Sesión de una decisión por pantalla con Nudo en estados saluda, señala, piensa, pista, preocupa y celebra.
- Interacciones según la familia del mega documento: comparar con tarjetas grandes, clasificar en zonas, emparejar, ordenar, completar con banco de palabras o huecos, y actividades abiertas con contraste por criterios.
- Pistas solo donde la fuente las permite. Las actividades de recuperación no muestran pista.
- Error explicado sin vidas ni bloqueo: reintentar o seguir marcándola para repaso.
- Nivel de confianza antes de comprobar.
- Celebración al cerrar una tarea.
- Mi herramienta: ficha inicial de la Unidad 1, guardada localmente y copiable en Markdown.
- Biblioteca libre intacta y enlazada desde la ruta y desde cada tarea a su lección fuente.
- Contenido completo de Etapa 1 convertido y validado: cinco unidades, veinticinco tareas, doscientas cincuenta actividades, cinco checkpoints y cincuenta ítems de pruebas cortas. Solo la Unidad 1 está abierta para aprobación; las demás se muestran como siguientes pasos aunque sus datos ya existen.

## Guardado y backend futuro

El avance de ruta se guarda en el navegador con la clave `trama-ruta-v1`. El estado es JSON versionado (`version: 1`) e incluye perfil, resultados por actividad, intentos, uso de pista, confianza, herramienta y días de práctica.

Ese mismo JSON está pensado para guardarse después por estudiante en Supabase, sin activar nada en esta entrega. La ruta recomendada es añadir una columna o tabla privada de estado de ruta asociada al estudiante autenticado, reutilizando el patrón actual de `/api/avance`: verificar token en servidor, aislar por estudiante, controlar revisión para conflictos entre dispositivos y nunca exponer la clave de servicio al navegador. No se configuraron secretos, cuentas ni migraciones.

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
npx playwright install chromium
npx playwright test tests/ruta.spec.ts
```

## Pendientes editoriales y decisiones

1. Aprobar la experiencia de la Unidad 1 con contenido real antes de abrir las unidades dos a cinco.
2. T3.2-A01: la pista de la fuente revela la respuesta; necesita reescritura aprobada.
3. T4.4-A09: la respuesta correcta es siempre B en las variantes; conviene rebalancear.
4. Reverificar precios y privacidad de T1.5 y la Unidad 5 contra fuentes oficiales antes de publicar.
5. Decidir si el registro/cuenta se ofrece después de la primera victoria y cómo se sincroniza el estado local con Supabase.
6. Cuando la rama de Codex aparezca en GitHub, compararla antes de unir cualquier cosa; esta rama no la sobrescribe.

## Siguiente paso recomendado

Pierre prueba la Unidad 1 completa en teléfono y escritorio. Con su aprobación de la interacción, abrir las unidades dos a cinco usando el mismo motor y revisar editorialmente las actividades que el motor marque como abiertas o predecibles.
