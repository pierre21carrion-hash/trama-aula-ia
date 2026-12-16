export const phases = [
  {
    name: "Problema",
    links: ["0.1", "7.1", "7.2"],
    hint: "Una academia publica varios calendarios. Las familias necesitan saber cuál sigue vigente.",
    fields: [
      "Usuario, tarea y dificultad",
      "Alcance y línea de base",
      "Tres criterios de éxito",
    ],
    checks: [
      "Acoté la tarea a una persona y una necesidad.",
      "Definí cómo comparar el resultado con una solución sencilla.",
    ],
  },
  {
    name: "Diseño",
    links: ["1.2", "2.1", "3.2", "4.1", "5.2", "7.3"],
    hint: "Un flujo fijo puede buscar la fecha en un calendario vigente y citar el apartado que la contiene.",
    fields: [
      "Prompt y fuente de contexto",
      "Diagrama del flujo y responsabilidades",
      "Elección de herramientas, skill o agente",
    ],
    checks: [
      "Puedo seguir la entrada hasta su salida.",
      "Justifiqué cada componente y la fuente de verdad.",
    ],
  },
  {
    name: "Prototipo",
    links: ["1.7", "2.4", "3.1", "4.2", "5.3", "7.4"],
    hint: "Simula una consulta a mano. Conserva la entrada, el pasaje del calendario y la respuesta que obtuviste.",
    fields: [
      "Documento ficticio y versión",
      "Entrada y recorrido de prueba",
      "Salida observada y evidencia",
    ],
    checks: [
      "El ensayo se puede repetir con mis materiales.",
      "Distinguí los datos proporcionados de la salida.",
    ],
  },
  {
    name: "Evaluación",
    links: ["6.2", "6.3", "6.6"],
    hint: "Para cada caso registra entrada, expectativa, salida observada y juicio. Incluye un dato ausente y documenta la repetición tras corregir un fallo.",
    fields: [
      "Caso 1 · normal",
      "Caso 2 · normal",
      "Caso 3 · ambiguo",
      "Caso 4 · dato ausente",
      "Caso 5 · límite",
      "Fallo, corrección y resultado al repetir",
    ],
    checks: [
      "Contrasté cinco salidas con criterios previos.",
      "Documenté una corrección y su nueva prueba.",
    ],
  },
  {
    name: "Seguridad",
    links: ["8.1", "8.3", "8.4", "8.5"],
    hint: "Para consultar fechas públicas basta con leer el calendario. Cambiar una inscripción exige otra autorización.",
    fields: [
      "Datos necesarios y datos excluidos",
      "Permisos, límites y comprobaciones",
      "Cuándo pedir aprobación y qué pasa si se rechaza",
    ],
    checks: [
      "Usé datos ficticios y permisos mínimos.",
      "Describí la intervención humana ante acciones sensibles.",
    ],
  },
  {
    name: "Despliegue",
    links: ["7.6", "7.7", "7.8"],
    hint: "Un piloto puede empezar con revisión humana y detenerse si aparece una fecha inventada.",
    fields: [
      "Alcance del piloto, costo y responsables",
      "Medidas, umbrales y plan ante fallos",
      "Decisión justificada: continuar, corregir o detener",
    ],
    checks: [
      "Relacioné mi decisión con calidad y riesgos observados.",
      "Definí cómo detener el piloto y quién lo revisa.",
    ],
  },
];
