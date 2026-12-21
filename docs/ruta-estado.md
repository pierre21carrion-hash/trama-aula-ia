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

Esto significa que el curso principal está terminado en la rama segura,
**no** que ya esté integrado a producción. Producción sigue saliendo de
`main` y la integración final, vista previa y despliegue vienen después,
con aprobación de Pierre y auditoría de Codex.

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

1. Codex crea o verifica la vista previa de Vercel de esta rama.
2. Pierre prueba la Etapa 1 completa en teléfono.
3. Codex audita backend, lógica, seguridad y funcionamiento.
4. Solo después, con aprobación expresa, integrar a `main` y desplegar.
5. Activar Supabase como fase separada, con proyecto, migración y
   variables confirmadas.
