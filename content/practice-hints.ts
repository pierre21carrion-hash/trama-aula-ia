// Pistas de arranque. Dan una estrategia sin resolver el caso de la consigna.
export const practiceHints: Record<string, string> = {
  "0.1":
    "Antes de etiquetar un sistema, subraya qué dice el caso sobre cómo se construyó. Una descripción de lo que hace puede dejar dudas sobre cómo lo logra.",
  "0.2":
    "Cambia una sola palabra del inicio y conserva el resto. Así puedes atribuir la diferencia a ese cambio.",
  "0.3":
    "Coloca las dos versiones de la nota en paralelo. Marca en el resumen qué condiciones deben seguir iguales.",
  "0.4":
    "Numera las reglas. Junto a cada respuesta, deja un lugar para anotar la regla que la sostiene o la falta de evidencia.",
  "0.5":
    "Escribe la unidad de cada tarifa antes de multiplicar. Mantén las cuentas de entrada y salida separadas.",
  "0.6":
    "Imagina que solo puedes conservar una parte del cartel. Anota cuál aporta evidencia para la fecha y la hora.",
  "1.1":
    "Antes de reescribir el prompt, decide quién va a leer la respuesta y cómo podrá comprobar que recibió lo que pidió.",
  "1.2":
    "Marca con separadores dónde empieza y termina el dato citado. Luego busca en tu prompt qué oración define la tarea.",
  "1.3":
    "Mantén el mismo formato en los tres pares. Reserva una forma de indicar que la información de un caso no alcanza.",
  "1.4":
    "Deja intacta la nota original en ambos ensayos. Cambia solo el papel desde el que se explica.",
  "1.5":
    "Haz una lista de los campos que deben aparecer siempre. Decide de antemano cómo representar un dato que la entrada omite.",
  "1.6":
    "Compara tu cálculo con la respuesta de ensayo. Revisa cada operación antes de juzgar el saldo.",
  "1.7":
    "Escribe una condición para pasar de cada etapa a la siguiente. Comprueba si la nota incompleta satisface esa condición.",
  "2.1":
    "Pregúntate si quitar cada fuente cambiaría la decisión. En documentos con versiones distintas, fíjate en cuál sigue en vigor.",
  "2.2":
    "Marca la regla y la excepción antes de decidir qué detalles quitar. Comprueba que ambas sigan en el contexto reducido.",
  "2.3":
    "Anota el fragmento y su procedencia antes de combinar los documentos. Toda afirmación de la respuesta debería poder rastrearse.",
  "2.4":
    "Conserva las dos notas con un estado claro. Piensa qué información necesitaría alguien para saber cuál puede reutilizar.",
  "2.5":
    "Distingue las ideas iniciales de las decisiones confirmadas. Luego asigna a cada encargo solo el contexto que necesita.",
  "2.6":
    "Numera las secciones antes de escribir las respuestas. Así podrás rastrear dónde se apoya cada caso.",
  "3.1":
    "Escribe quién actúa en cada etapa. Proponer una consulta y ejecutarla son acciones distintas.",
  "3.2":
    "Empieza por el dato mínimo que hace posible la consulta. Después imagina qué ocurre si ese dato falta.",
  "3.3":
    "Distingue si ya tienes la fuente, debes localizarla o necesitas hacer un cálculo sobre ella.",
  "3.4":
    "Para cada tarea separa las herramientas que leen de las que producen un cambio. Revisa cuáles necesita ver el asistente.",
  "3.5":
    "Antes de decidir si repites una operación, comprueba si la acción anterior pudo haber cambiado algo.",
  "3.6":
    "Sigue un dato desde la pregunta hasta la respuesta. Identifica qué pieza lo pide y cuál puede proporcionarlo.",
  "4.1":
    "Elige una tarea que repetirías con distintas entradas. Describe qué observarías para darla por terminada.",
  "4.2":
    "Esboza qué recibe la skill y qué entrega. Ordena las instrucciones para que otro lector pueda reproducir la revisión.",
  "4.3":
    "Pregunta qué necesita leerse en ambos informes y qué referencia solo ayuda en uno de ellos.",
  "4.4":
    "Incluye solicitudes parecidas a las correctas pero que persiguen otra tarea. Te ayudarán a ajustar los límites de la descripción.",
  "4.5":
    "Para cada necesidad, distingue si falta una instrucción puntual, un procedimiento reutilizable o acceso a un dato externo.",
  "4.6":
    "Escribe qué esperas de cada caso antes de ensayar. Conserva las mismas entradas al repetir la prueba.",
  "5.1":
    "Anota qué decisión depende del dato nuevo. Define cuándo puedes parar aunque quede incertidumbre.",
  "5.2":
    "Marca qué partes del trabajo se conocen de antemano y dónde el resultado obliga a elegir el siguiente paso.",
  "5.3":
    "Debajo de cada dato del ensayo, anota su fuente. Revisa qué permiso necesita el asistente para consultarla.",
  "5.4":
    "Dibuja una flecha cuando una tarea necesite el resultado de otra. Identifica lo que puede suceder al mismo tiempo.",
  "5.5":
    "Da a cada revisor una pregunta concreta. Antes de combinar resultados, decide cómo resolverías un desacuerdo.",
  "5.6":
    "En cada recorrido, señala quién conserva la responsabilidad y qué información necesita la siguiente persona o sistema.",
  "5.7":
    "Antes de añadir autonomía, escribe la solución más simple que probarías y qué resultado usarías como referencia.",
  "6.1":
    "Decide por adelantado qué frase de la política podría respaldar cada respuesta y qué error sería más grave.",
  "6.2":
    "Redacta los niveles con rasgos observables de la respuesta. Prueba si dos personas podrían reconocer el mismo nivel.",
  "6.3":
    "Piensa qué hace difícil decidir una etiqueta. Reserva al menos un caso donde falte información.",
  "6.4":
    "Compara lo que cada evaluador puede observar. Una comprobación automática y un juicio humano pueden cubrir aspectos distintos.",
  "6.5":
    "Mantén fijas las entradas y los criterios. Anota qué cambia entre A y B antes de revisar sus salidas.",
  "6.6":
    "Lee la tabla caso por caso antes de mirar el total. Busca un acierto de A que B haya perdido.",
  "6.7":
    "Guarda tu primera impresión por escrito. Luego decide qué evidencia podría hacerte cambiar de opinión.",
  "7.1":
    "Describe una persona y una tarea concreta. Formula el éxito como algo que podrías observar.",
  "7.2":
    "Aplica la misma prueba a las tres opciones. Incluye qué solución usarías hoy como referencia.",
  "7.3":
    "Dibuja primero el flujo normal. Después marca dónde fallaría y quién puede recuperar la consulta.",
  "7.4":
    "Incluye una pregunta que el documento no pueda responder. Anota qué hizo el prototipo en ese caso.",
  "7.5":
    "Junto a cada dato, escribe para qué se usa. Si no encuentras una finalidad concreta, revisa su inclusión.",
  "7.6":
    "Mantén la tarifa y sus unidades a la vista. Decide qué resultado del piloto te haría detenerlo.",
  "7.7":
    "Anota la versión de la fuente en cada paso que la consulta. Usa identificadores inventados.",
  "7.8":
    "Asigna una persona responsable y una prueba para confirmar la recuperación de cada incidente.",
  "8.1":
    "Separa lo que pide la persona de lo que el aviso aporta como dato. Indica la procedencia de cada fragmento.",
  "8.2":
    "Sigue el dato ficticio a través del diseño. Señala qué componentes lo necesitan para cumplir su función.",
  "8.3":
    "Plantea una fila por acción. Para cada una comprueba qué identidad y qué alcance serían suficientes.",
  "8.4":
    "Muestra el antes y el después sin ejecutar el cambio. Sigue por separado qué ocurriría al aceptar o rechazar.",
  "8.5":
    "Produce el mensaje más breve que cumpla la tarea. Después justifica qué campos necesita para que sea útil.",
  "8.6":
    "Conserva la misma pregunta de fondo en las cuatro entradas. Define el criterio antes de comparar las respuestas.",
  "9.1":
    "Elige un problema pequeño. Piensa en una evidencia que otra persona pueda revisar para comprobar tu decisión.",
  "9.2":
    "Escoge una decisión con una evidencia concreta. Úsala para explicar por qué diseñaste el proyecto así.",
  "9.3":
    "Parte de dos actividades que disfrutaste. Convierte una debilidad detectada en algo que puedas practicar cada semana.",
  "9.4":
    "Fija primero la habilidad que quieres demostrar. Compara los recursos según la evidencia que te ayudan a producir.",
};
