# Inventario de controles de Trama

Base `f678a46`. Una fila por declaración JSX de control, incluidas plantillas repetidas por módulo, lección, tarea y actividad. Las referencias de línea corresponden a esa base. La tabla incluye controles históricos sin entrada desde Biblioteca. El estado y las pruebas por recorrido se detallan en `ruta-estado.md`. La presencia de un manejador no acredita por sí sola su funcionamiento.

| Archivo y línea | Control | Texto o entrada | Destino, acción o estado |
| --- | --- | --- | --- |
| app/biblioteca/page.tsx:16 | a | Consultar el glosario | href "/glosario" |
| app/biblioteca/page.tsx:18 | a | Ir a las actividades en la ruta | href "/ruta" |
| app/leccion/[id]/page.tsx:32 | Link | Módulo {m.id} · {m.title} | href {"/modulo/" + m.id} |
| app/leccion/[id]/page.tsx:56 | summary | Errores comunes | Abrir/cerrar detalle nativo |
| app/leccion/[id]/page.tsx:62 | summary | Glosario de la lección | Abrir/cerrar detalle nativo |
| app/leccion/[id]/page.tsx:75 | summary | Fuentes y procedencia | Abrir/cerrar detalle nativo |
| app/leccion/[id]/page.tsx:83 | Link | Practicar esto en la ruta | href {rutaTaskByLesson[id] ? "/ruta?t=" + rutaTaskByLesson[id] : "/ruta"} |
| app/leccion/[id]/page.tsx:93 | Link | Anterior · {prev.id} | href {"/leccion/" + prev.id} |
| app/leccion/[id]/page.tsx:98 | Link | Siguiente · {next.id} | href {"/leccion/" + next.id} |
| app/leccion/[id]/page.tsx:103 | Link | Repasar el módulo | href {"/modulo/" + m.id + "#repaso"} |
| app/leccion/[id]/page.tsx:108 | Link | Siguiente · {next.id} | href {"/leccion/" + next.id} |
| app/leccion/[id]/page.tsx:123 | a | {name} | href {"#" + a} |
| app/leccion/[id]/page.tsx:129 | Link | Repasar el módulo anterior ↗ | href {"/modulo/" + (m.id - 1) + "#repaso"} |
| app/modulo/[id]/page.tsx:18 | Link | Volver a Biblioteca | href "/biblioteca" |
| app/modulo/[id]/page.tsx:50 | summary | Fuentes del módulo | Abrir/cerrar detalle nativo |
| app/modulo/[id]/page.tsx:55 | Link | {t.id} · {t.title} | href {"/leccion/" + t.id + "#fuentes"} |
| app/modulo/[id]/page.tsx:69 | Link | Repasar términos | href {"/glosario?modulo=" + id} |
| app/modulo/[id]/page.tsx:73 | Link | Siguiente módulo | href {"/modulo/" + (m.id + 1)} |
| app/modulo/[id]/page.tsx:77 | Link | Practicar en la ruta | href "/ruta" |
| app/not-found.tsx:7 | Link | Ver mapa del curso | href "/biblioteca" |
| app/page.tsx:20 | Link | Ver los 10 módulos en Biblioteca | href "/biblioteca" |
| app/progreso/page.tsx:11 | Link |  | href "/ruta?vista=progreso" |
| components/backup.tsx:61 | button | Exportar avance JSON | onClick {download} |
| components/backup.tsx:66 | input | Importar copia de avance | onChange {async (ev) => { const file = ev.target.files?.[0]; ev.target.value = ""; preview(null); message(""); if (!file) re |
| components/backup.tsx:94 | button | Confirmar importación | onClick {async () => { working(true); try { await restore(pending); preview(null); message("Copia importada."); } catch (e) |
| components/backup.tsx:112 | button | Cancelar | onClick {() => preview(null)} |
| components/backup.tsx:123 | button | Cerrar sesión | onClick {() => logout().catch((e) => message(e.message))} |
| components/backup.tsx:131 | form | {" "} | onSubmit {(e) => { e.preventDefault(); void auth(false); }} |
| components/backup.tsx:143 | input | Correo | value {login} · onChange {(e) => address(e.target.value)} |
| components/backup.tsx:152 | input | Contraseña | value {password} · onChange {(e) => secret(e.target.value)} |
| components/backup.tsx:160 | button | Entrar | Enviar formulario o control del componente |
| components/backup.tsx:163 | button | Crear cuenta | onClick {() => auth(true)} |
| components/blocks.tsx:41 | a | {b.text} ↗ | href {b.url} |
| components/catalog.tsx:42 | Link | Empezar la ruta con Nudo | href "/ruta" |
| components/catalog.tsx:45 | Link | Explorar la biblioteca | href "/biblioteca" |
| components/catalog.tsx:48 | Link | {begun && next ? "Continuar lectura" : "Leer desde el inicio"} | href {next ? "/leccion/" + next.id : "/biblioteca"} |
| components/catalog.tsx:117 | Link |  | href {"/modulo/" + m.id} |
| components/catalog.tsx:162 | Link | {t.id} · {t.title} | href {"/leccion/" + t.id} |
| components/catalog.tsx:200 | Link |  | href {"/leccion/" + t.id} |
| components/catalog.tsx:254 | Link |  | href {"/leccion/" + next.id} |
| components/catalog.tsx:275 | Link | {t.id} · {t.title} | href {"/leccion/" + t.id} |
| components/chrome.tsx:21 | Link | "Trama, inicio" | href "/" |
| components/chrome.tsx:37 | a | Saltar al contenido | href "#principal" |
| components/chrome.tsx:53 | Link | {n.name} | href {n.to} · onClick {() => show(false)} |
| components/chrome.tsx:66 | Link | Mi progreso | onClick {() => show(false)} · href "/progreso" |
| components/chrome.tsx:75 | button | {open ? "Cerrar menú" : "Abrir menú"} | onClick {() => show(!open)} |
| components/comparison.tsx:32 | summary | Comparador de cinco casos ficticios | Abrir/cerrar detalle nativo |
| components/comparison.tsx:60 | select | {"Caso " + (i + 1) + ", salida " + v} | value {e.picks[1 + i * 2 + j] ?? -1} · onChange {(ev) => record(1 + i * 2 + j, Number(ev.target.value)) } |
| components/comparison.tsx:95 | button | Añadir comparación a mi respuesta | onClick {() => { const text = paired .map((c) => [ c.text, "Esperada: " + c.expected, "A: " + c.a, "B: " + c.b, ].join(" \\| |
| components/exam.tsx:40 | Link | {id} {" "} | href {"/leccion/" + id + "#practica"} |
| components/exam.tsx:46 | form | {questions[module].map((q, i) => ( <label className="field" key={q.prompt}> {i + 1}. ¿Qué término | onSubmit {async (ev) => { ev.preventDefault(); if (busy) return; working(true); try { const score = await examine(module, an |
| components/exam.tsx:66 | select | {q.options.map((v, j) => ( <option key={v} value={j}> {v} </option> ))} | value {answers[i] ?? ""} · onChange {(e) => { const a = [...answers]; a[i] = Number(e.target.value); set(a); }} |
| components/exam.tsx:84 | button | Enviar intento | Enviar formulario o control del componente |
| components/glossary.tsx:39 | input | "Por ejemplo, contexto" | value {q} · onChange {(ev) => search(ev.target.value)} |
| components/glossary.tsx:49 | select | {groups.map((g) => ( <option key={g.id} value={g.id}> {g.id} · {g.title} </option> ))} | value {mod} · onChange {(ev) => filter(ev.target.value)} |
| components/glossary.tsx:71 | Link | Lección {t} ↗ | href {"/leccion/" + t} |
| components/library.tsx:45 | input | "Tema, concepto o palabra clave" | value {query} · onChange {(e) => setQuery(e.target.value)} |
| components/library.tsx:55 | select | {modules.map((m) => ( <option key={m.id} value={m.id}> {m.id} · {m.title} </option> ))} | value {moduleId} · onChange {(e) => setModuleId(e.target.value)} |
| components/library.tsx:67 | button | Limpiar filtros | onClick {clear} |
| components/library.tsx:79 | button | Ver toda la biblioteca | onClick {clear} |
| components/practice.tsx:94 | a | Ver el ejemplo trabajado | href "#ejemplo" |
| components/practice.tsx:99 | summary | Ver pista | Abrir/cerrar detalle nativo |
| components/practice.tsx:103 | summary | Consigna del documento | Abrir/cerrar detalle nativo |
| components/practice.tsx:122 | Link | Abrir mi proyecto | href "/proyecto" |
| components/practice.tsx:135 | summary | Criterios del proyecto integrador | Abrir/cerrar detalle nativo |
| components/practice.tsx:139 | summary | Consultar la solución modelo | Abrir/cerrar detalle nativo |
| components/practice.tsx:146 | Link | Consultar mis evidencias del proyecto ↗ | href "/proyecto" |
| components/practice.tsx:151 | Link | Consultar mi skill de 4.2 ↗ | href "/leccion/4.2#practica" |
| components/practice.tsx:180 | input |  | onChange {(ev) => { const value = ev.target.checked; edit((v) => ({ ...v, checks: setAt(v.checks, i, value, false), })); }} |
| components/practice.tsx:207 | button | Comprobar fuentes | onClick {() => setCheckedSources(true)} |
| components/practice.tsx:238 | select | {q.options.map((c, j) => ( <option key={c} value={j}> {c} </option> ))} | value {pick ?? -1} · onChange {(ev) => edit((v) => ({ ...v, picks: setAt( v.picks, i, Number(ev.target.value), -1, ), })) } |
| components/practice.tsx:281 | button | {"Subir: " + options[v]} | onClick {() => move(i, -1)} |
| components/practice.tsx:288 | button | {"Bajar: " + options[v]} | onClick {() => move(i, 1)} |
| components/practice.tsx:318 | textarea | {f} | value {e.fields[i] ?? ""} · onChange {(ev) => { const value = ev.target.value; edit((v) => ({ ...v, fields: setAt(v.fields, i, value, ""), })); }} |
| components/practice.tsx:334 | summary | Ver el borrador de mi SKILL.md | Abrir/cerrar detalle nativo |
| components/practice.tsx:362 | summary | Comparar con la solución modelo | Abrir/cerrar detalle nativo |
| components/practice.tsx:372 | select | {levels.map((s, j) => ( <option key={s} value={j}> {["Excelente", "Suficiente", "Por trabajar"][j] | value {e.ratings[i] ?? -1} · onChange {(ev) => edit( (v) => ({ ...v, ratings: setAt( v.ratings, i, Number(ev.target.value), -1, ), }), true, ) } |
| components/practice.tsx:418 | button | {done ? ( <> <Check size={16} /> Práctica revisada </> ) : ( "Registrar mi revisión" )} | onClick {() => { setAttempted(true); if ( fieldsOK && choicesOK && selectionOK && orderOK && scored ) update(t.id, (v) => ( |
| components/project.tsx:94 | button | {s.name} {phaseReady(entries["fase-" + i], i) && ( <> <Check size={15} aria-hidden="true" /> <span | onClick {() => go(i)} |
| components/project.tsx:109 | button | Síntesis y exportación | onClick {() => go(6)} |
| components/project.tsx:132 | summary | {i + 1} . {phase.name} · {" "} {phaseReady(entries["fase-" + i], i) ? "Revisada" : "Pendiente"} | Abrir/cerrar detalle nativo |
| components/project.tsx:148 | button | Editar esta fase | onClick {() => go(i)} |
| components/project.tsx:154 | button | Exportar JSON | onClick {exportProject} |
| components/project.tsx:157 | button | {done ? "Revisión registrada" : "Registrar revisión final"} | onClick {() => update("9.1", (v) => ({ ...v, done: true })) } |
| components/project.tsx:181 | summary | Lecciones y respuestas de apoyo | Abrir/cerrar detalle nativo |
| components/project.tsx:184 | Link | Lección {id} ↗ | href {"/leccion/" + id + "#practica"} |
| components/project.tsx:194 | summary | Ver pista | Abrir/cerrar detalle nativo |
| components/project.tsx:206 | textarea | {f} | value {e.fields[i] ?? ""} · onChange {(ev) => { const value = ev.target.value; edit((v) => ({ ...v, fields: setAt(v.fields, i, value, ""), checks: [], } |
| components/project.tsx:224 | input | {c} | onChange {(ev) => { const value = ev.target.checked; edit((v) => ({ ...v, checks: setAt(v.checks, i, value, false), })); }} |
| components/project.tsx:257 | button | {tab === 5 ? "Ver la síntesis" : "Siguiente fase"} {" "} | onClick {() => { if (phaseReady(e, tab)) go(tab + 1); else message( [ missingEvidence.length ? "Falta completar: " + missin |
| components/reading-mark.tsx:15 | button | {read ? "Marcado como leído" : "Marcar como leído"} | onClick {() => update(id, (entry) => ({ ...entry, seen: true, read: !entry.read })) } |
| components/ruta/RutaApp.tsx:408 | button | Trama | onClick {() => setView(state.onboarded ? "map" : "welcome")} |
| components/ruta/RutaApp.tsx:415 | Link | Inicio | href "/" |
| components/ruta/RutaApp.tsx:418 | button | Ruta | onClick {() => setView(state.onboarded ? "map" : "welcome")} |
| components/ruta/RutaApp.tsx:425 | Link | Biblioteca | href "/biblioteca" |
| components/ruta/RutaApp.tsx:428 | button | Mi progreso | onClick {() => setView("progress")} |
| components/ruta/RutaApp.tsx:455 | button | {state.onboarded ? "Continuar mi ruta" : "Empezar"} | onClick {() => state.onboarded ? setView("map") : setView("onboarding") } |
| components/ruta/RutaApp.tsx:464 | Link | Biblioteca libre | href "/biblioteca" |
| components/ruta/RutaApp.tsx:616 | button | Seguir con {nextTask.id} · {nextTask.title} | onClick {() => startTask(nextTask)} |
| components/ruta/RutaApp.tsx:664 | button | "Volver" | onClick {onBack} |
| components/ruta/RutaApp.tsx:678 | button |  | onClick {() => onPick(label, code)} |
| components/ruta/RutaApp.tsx:720 | button |  | onClick {() => { setPicked(option.key); setFeedback(null); }} |
| components/ruta/RutaApp.tsx:743 | button | Guardar mi avance y ver el camino | onClick {() => onDone(true, attempts)} |
| components/ruta/RutaApp.tsx:749 | button | Seguir y repasarla luego | onClick {() => onDone(false, attempts)} |
| components/ruta/RutaApp.tsx:753 | button | Comprobar | onClick {check} |
| components/ruta/RutaApp.tsx:828 | button | Continuar: {nextTask.id} | onClick {() => onTask(nextTask)} |
| components/ruta/RutaApp.tsx:832 | button | Mi herramienta | onClick {() => onTool(nextTask.unit)} |
| components/ruta/RutaApp.tsx:836 | button | Repaso breve ( {dueCount} ) | onClick {onReview} |
| components/ruta/RutaApp.tsx:846 | a |  | href {`#ruta-unidad-${unit.number}`} |
| components/ruta/RutaApp.tsx:913 | button | {`${task.id} ${task.title}, ${doneCount} de 10 actividades${isCurrent ? ", sigue aquí" : ""}`} | onClick {() => setSelected(task)} |
| components/ruta/RutaApp.tsx:947 | button | {`Checkpoint Unidad ${unit.number}, pieza ${unit.checkpoint?.piece} de tu herramienta`} | onClick {() => onTool(unit.id)} |
| components/ruta/RutaApp.tsx:966 | button | {`Prueba corta de la Unidad ${unit.number}`} | onClick {() => onQuiz(unit.id)} |
| components/ruta/RutaApp.tsx:985 | Link | biblioteca libre | href "/biblioteca" |
| components/ruta/RutaApp.tsx:989 | div |  | onClick {() => setSelected(null)} |
| components/ruta/RutaApp.tsx:990 | div | {`${selected.id} ${selected.title}`} | onClick {(event) => event.stopPropagation()} |
| components/ruta/RutaApp.tsx:1011 | Link | Ver la lección de apoyo {lessonId} en la biblioteca | href {`/leccion/${lessonId}#explicacion`} |
| components/ruta/RutaApp.tsx:1017 | button | {taskDone(selected, state) ? "Continuar" : "Empezar"} | onClick {() => onTask(selected)} |
| components/ruta/RutaApp.tsx:1023 | button | Volver al camino | onClick {() => setSelected(null)} |
| components/ruta/RutaApp.tsx:1099 | button | Siguiente: {next.id} · {next.title} | onClick {() => onNextTask(next)} |
| components/ruta/RutaApp.tsx:1104 | button | Pieza {unit.checkpoint?.piece} de mi herramienta | onClick {() => onTool(unit.id)} |
| components/ruta/RutaApp.tsx:1110 | button | Repasar ahora | onClick {onReview} |
| components/ruta/RutaApp.tsx:1114 | button | Volver al camino | onClick {onMap} |
| components/ruta/RutaApp.tsx:1211 | button | "Salir al mapa" | onClick {onExit} |
| components/ruta/RutaApp.tsx:1236 | button | "Ver idea clave" | onClick {() => setSheet("example")} |
| components/ruta/RutaApp.tsx:1246 | ActivityBody |  | onChange {(isReady, checkFn, summary) => { setReady(isReady); setChecker(() => checkFn); setAnswer(summary); if (feedback?.k |
| components/ruta/RutaApp.tsx:1263 | button | Pista | onClick {() => { setSheet("hint"); setHintUsed(true); }} |
| components/ruta/RutaApp.tsx:1279 | button | {index === total - 1 ? "Cerrar sesión" : "Seguir"} | onClick {onNext} |
| components/ruta/RutaApp.tsx:1285 | button | Repasarla luego | onClick {continueReview} |
| components/ruta/RutaApp.tsx:1288 | button | Comprobar otra vez | onClick {check} |
| components/ruta/RutaApp.tsx:1293 | button | Comprobar | onClick {check} |
| components/ruta/RutaApp.tsx:1305 | div |  | onClick {() => setSheet(null)} |
| components/ruta/RutaApp.tsx:1306 | div | {sheet === "hint" ? "Pista" : "Idea clave"} | onClick {(event) => event.stopPropagation()} |
| components/ruta/RutaApp.tsx:1316 | button | "Cerrar" | onClick {() => setSheet(null)} |
| components/ruta/RutaApp.tsx:1325 | button | Entendido, sigo | onClick {() => setSheet(null)} |
| components/ruta/RutaApp.tsx:1403 | ChoiceList |  | onChange {(picked) => onChange(!!picked, () => picked === expected, picked) } |
| components/ruta/RutaApp.tsx:1414 | MatchActivity | MatchActivity | onChange {onChange} |
| components/ruta/RutaApp.tsx:1416 | OrderActivity | OrderActivity | onChange {onChange} |
| components/ruta/RutaApp.tsx:1418 | CompleteActivity | CompleteActivity | onChange {onChange} |
| components/ruta/RutaApp.tsx:1420 | ClassifyActivity | ClassifyActivity | onChange {onChange} |
| components/ruta/RutaApp.tsx:1422 | DetectActivity | DetectActivity | onChange {onChange} |
| components/ruta/RutaApp.tsx:1424 | OpenActivity | OpenActivity | onChange {onChange} |
| components/ruta/RutaApp.tsx:1446 | button | {picked === option.key && <Check size={18} strokeWidth={2} />} | onClick {() => { setPicked(option.key); onChange(option.key); }} |
| components/ruta/RutaApp.tsx:1498 | button | {picked.includes(item.key) && <Check size={18} strokeWidth={2} />} | onClick {() => toggle(item.key)} |
| components/ruta/RutaApp.tsx:1557 | button | {item.text} | onClick {() => setSelected(item.key)} |
| components/ruta/RutaApp.tsx:1576 | button | {category} | onClick {() => { if (!selected) return; update({ ...assignment, [selected]: category }); setSelected(""); }} |
| components/ruta/RutaApp.tsx:1590 | button | {item.text} | onClick {() => { const next = { ...assignment }; delete next[item.key]; setSelected(item.key); update(next); }} |
| components/ruta/RutaApp.tsx:1641 | button | {pairs[item.key] && ( <span>→ {right.find((r) => r.key === pairs[item.key])?.text}</span> )} | onClick {() => setSelected(item.key)} |
| components/ruta/RutaApp.tsx:1659 | button | {option.text} | onClick {() => { if (!selected) return; const next = { ...pairs }; for (const key of Object.keys(next)) if (next[key] === o |
| components/ruta/RutaApp.tsx:1723 | button | {`Subir ${item.text}`} | onClick {() => move(index, -1)} |
| components/ruta/RutaApp.tsx:1730 | button | {`Bajar ${item.text}`} | onClick {() => move(index, 1)} |
| components/ruta/RutaApp.tsx:1808 | button | {`Hueco ${index + 1}${fills[index] ? `: ${fills[index]}. Toca para quitar` : " vacío"}`} | onClick {() => { const next = [...fills]; next[index] = ""; update(next); }} |
| components/ruta/RutaApp.tsx:1822 | input | {`Hueco ${index + 1}`} | value {fills[index]} · onChange {(event) => { const next = [...fills]; next[index] = event.target.value; update(next); }} |
| components/ruta/RutaApp.tsx:1843 | button | {word} | onClick {() => { const index = fills.findIndex((value) => !value); if (index === -1) return; const next = [...fills]; next[ |
| components/ruta/RutaApp.tsx:1922 | textarea | {labels.placeholder} | value {text} · onChange {(event) => { setText(event.target.value); update(event.target.value, checks, false); }} |
| components/ruta/RutaApp.tsx:1933 | button | Contrastar con los criterios | onClick {() => { setStep("contrast"); update(text, checks, true); }} |
| components/ruta/RutaApp.tsx:1949 | button | Editar | onClick {() => { setStep("write"); update(text, checks, false); }} |
| components/ruta/RutaApp.tsx:1964 | input |  | onChange {(event) => { const next = [...checks]; next[index] = event.target.checked; setChecks(next); update(text, next, tru |
| components/ruta/RutaApp.tsx:2018 | button | "Salir al mapa" | onClick {onExit} |
| components/ruta/RutaApp.tsx:2043 | textarea | "Escríbela sin mirar…" | value {text} · onChange {(event) => setText(event.target.value)} |
| components/ruta/RutaApp.tsx:2062 | button | Contrastar | onClick {() => setRevealed(true)} |
| components/ruta/RutaApp.tsx:2071 | button | Aún no, a repasar | onClick {() => advance("review")} |
| components/ruta/RutaApp.tsx:2074 | button | La tenía | onClick {() => advance("correct")} |
| components/ruta/RutaApp.tsx:2160 | button | ← Volver al camino | onClick {onBack} |
| components/ruta/RutaApp.tsx:2174 | button | {`Pieza ${u.checkpoint?.piece}: ${u.title}`} | onClick {() => onUnit(u.id)} |
| components/ruta/RutaApp.tsx:2191 | button | {fields.type === type && <Check size={18} strokeWidth={2} />} | onClick {() => setFields({ ...fields, type })} |
| components/ruta/RutaApp.tsx:2207 | textarea | "Escríbelo con tus datos, sin datos sensibles reales…" | value {fields[String(index)] ?? ""} · onChange {(event) => setFields({ ...fields, [String(index)]: event.target.value }) } |
| components/ruta/RutaApp.tsx:2222 | input |  | onChange {(event) => { const next = [...checks]; next[index] = event.target.checked; setChecks(next); }} |
| components/ruta/RutaApp.tsx:2247 | button | Copiar ficha | onClick {async () => { await navigator.clipboard?.writeText(markdown()); setCopied(true); }} |
| components/ruta/RutaApp.tsx:2256 | button | Guardar pieza {checkpoint.piece} | onClick {() => { onSave(unit.id, { fields, checks, updatedAt: new Date().toISOString(), }); setSavedNow(true); }} |
| components/ruta/RutaApp.tsx:2353 | button | Calentamiento de repaso ( {dueCount} ) | onClick {onReview} |
| components/ruta/RutaApp.tsx:2399 | button | Descargar copia | onClick {exportCopy} |
| components/ruta/RutaApp.tsx:2404 | input | Restaurar copia | onChange {async (event) => { const file = event.target.files?.[0]; if (!file) return; const parsed = parseRutaState(await fi |
| components/ruta/RutaApp.tsx:2416 | button | Volver al camino | onClick {onMap} |
| components/visuals/kit.tsx:153 | button | {label} | onClick {() => onChange(i)} |
| components/visuals/kit.tsx:176 | Choices | Choices | value {value} · onChange {set} |
| components/visuals/kit.tsx:196 | input | {label} · {value} | value {value} · onChange {(e) => onChange(Number(e.target.value))} |
| components/visuals/kit.tsx:221 | button | {label} | onClick {() => set((p) => (p.includes(i) ? p.filter((v) => v !== i) : [...p, i])) } |
| components/visuals/module-0.tsx:41 | g |  | onClick {() => set(k)} |
| components/visuals/module-0.tsx:56 | Choices | Choices | value {i} · onChange {set} |
| components/visuals/module-0.tsx:101 | input | Frase para tokenizar | value {phrase} · onChange {(e) => write(e.target.value)} |
| components/visuals/module-0.tsx:136 | Choices | Choices | value {selected} · onChange {set} |
| components/visuals/module-0.tsx:192 | button | Añadir mensaje | onClick {() => set((n) => n + 1)} |
| components/visuals/module-0.tsx:195 | Slider | Slider | value {model} · onChange {choose} |
| components/visuals/module-0.tsx:202 | Slider | Slider | value {temp} · onChange {tune} |
| components/visuals/module-0.tsx:248 | Choices | Choices | value {m} · onChange {set} |
| components/visuals/module-0.tsx:253 | Slider | Slider | value {input} · onChange {changeIn} |
| components/visuals/module-0.tsx:259 | Slider | Slider | value {out} · onChange {changeOut} |
| components/visuals/module-1.tsx:53 | g |  | onClick {() => { if (active >= 0) drop(i); }} · onDragOver {(e) => e.preventDefault()} · onDrop {(e) => { e.preventDefault(); drop(i, Number(e.dataTransfer.getData("text/plain"))); }} |
| components/visuals/module-1.tsx:78 | button | {s} | onClick {() => pick(i)} · onDragStart {(e) => { pick(i); e.dataTransfer.setData("text/plain", String(i)); }} |
| components/visuals/module-1.tsx:95 | button | Carpeta: {n} | onDragOver {(e) => e.preventDefault()} · onDrop {(e) => { e.preventDefault(); drop(i, Number(e.dataTransfer.getData("text/plain"))); }} · onClick {() => drop(i)} |
| components/visuals/module-2.tsx:56 | button | {name} · {sizes[i]} | onClick {() => { if (docs.includes(i)) { set(docs.filter((d) => d !== i)); say("Documento retirado."); } else if (used + si |
| components/visuals/module-3.tsx:38 | Choices | Choices | value {task} · onChange {setTask} |
| components/visuals/module-3.tsx:93 | Slider | Slider | value {n} · onChange {set} |
| components/visuals/module-3.tsx:222 | g |  | onClick {() => select(k)} |
| components/visuals/module-4.tsx:42 | input | Describe qué quieres guardar | value {q} · onChange {(e) => set(e.target.value)} |
| components/visuals/module-4.tsx:121 | g |  | onClick {() => select(k)} |
| components/visuals/module-5.tsx:46 | Slider | Slider | value {v} · onChange {set} |
| components/visuals/module-6.tsx:57 | button | Añadir: {n} | onClick {() => set(values.map((v, j) => (j === i ? v + 1 : v)))} |
| components/visuals/module-7.tsx:64 | Choices | Choices | value {job} · onChange {choose} |
| components/visuals/module-7.tsx:67 | select | {tasks.map((t, i) => ( <option key={t} value={i}> {t} </option> ))} | value {assigned[job]} · onChange {(e) => assign( assigned.map((v, i) => (i === job ? Number(e.target.value) : v)), ) } |
| components/visuals/module-7.tsx:114 | Slider | Slider | value {pct} · onChange {set} |
| components/visuals/module-9.tsx:55 | input | {n} | value {lines[i]} · onChange {(e) => set(lines.map((s, j) => (j === i ? e.target.value : s))) } |
| components/visuals/module-9.tsx:192 | Link | { [ "Leer sobre recuperación de contexto", "Leer sobre regresiones", "Leer sobre mínimo privilegio | href {"/leccion/" + ["2.3", "6.6", "8.3"][i] + "#explicacion"} |

## Recorridos y evidencia

| Pantalla o contrato | Entrada y destino | Estado, vacíos y errores | Pruebas |
| --- | --- | --- | --- |
| Inicio y cabecera | Marca, menú móvil, saltar contenido, enlaces a Ruta, Biblioteca, módulos y progreso | Menú abierto/cerrado y página actual | aula, biblioteca, ruta |
| Biblioteca, diez módulos, 63 lecciones | Búsqueda, filtro, objetivos, visuales, lectura, anterior/siguiente, fuentes y glosario | Filtros locales, lección vista/leída, cero resultados, 404 para ID desconocido | aula, biblioteca, didactica |
| Glosario | Término y módulo → definición/lección | Filtros en memoria | aula |
| /progreso | Lecturas y datos históricos, JSON → previsualizar, cancelar o restaurar | Cuaderno vacío, pendiente, inválido, guardado, conflicto o error de acceso | learning, aula, account |
| /mapa y /proyecto | Redirecciones de compatibilidad a Biblioteca y herramienta | Conservan el cuaderno | aula |
| /ruta | Bienvenida → cuatro preguntas → primera victoria → mapa | Perfil local, carga, error y confirmación de respuesta | ruta |
| Mapa y sesión | Cinco anclas de unidad, 25 tareas, diálogo con enlaces a lecciones, continuar, clasificar, emparejar, ordenar, completar, detectar, elegir y respuesta abierta | Selección, pista si procede, error, reintento, acierto, confianza, siguiente, salir | ruta |
| Checkpoint, repaso y prueba corta | Pieza por unidad, ficha copiable, vencimientos y cola, diez ítems por unidad, contraste con respuesta de la fuente | Campos y checks, fecha, revisión, autoevaluación del alumno, repaso vacío y finalización | ruta |
| Mi avance en la ruta | Totales, aciertos, pendientes, calibración, exportar/restaurar | Estado de Ruta independiente de las lecturas y del cuaderno histórico | ruta |
| /api/avance y /api/ruta | GET lee; POST recibe revisión y comando o estado | Identidad verificada con getUser; filtro por titular y revisión, primer insert con PK única; 400/401/409/503; avance también 422 | account y contrato HTTP local |
| sitemap.xml, robots.txt y página ausente | Rutas públicas declaradas, orientación al buscador, navegación de recuperación | Sin escritura | ruta, aula |

### Datos y límites de activación

- Ruta usa `trama-ruta-v1` (versión interna 2) y `trama-ruta-respaldo`. El cuaderno usa `trama:avance:2`, migra `trama:aula:1:<id>`, conserva `trama:respaldo:…` y usa `trama:recovery` en la sesión para avisar de recuperación.
- Hay dos manejadores de ruta y ninguna acción declarada con `use server`. Las migraciones preparan `trama_student_progress` y `trama_ruta_progress`, con PK sobre student_id, referencia a auth.users con borrado en cascada, RLS y revocación a public/anon/authenticated. Ambos manejadores operan en el servidor. El cliente espera NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, el servidor espera SUPABASE_SERVICE_ROLE_KEY. No se necesitan para estudiar localmente.
- Los controles históricos de práctica, examen y proyecto siguen presentes en componentes de compatibilidad. Las páginas públicas de lectura muestran visuales y ejemplos. Las pruebas de Biblioteca comprueban la separación de prácticas y lectura.

## Hallazgos de la revisión inicial

| Gravedad | Referencia en f678a46 | Evidencia e impacto |
| --- | --- | --- |
| Alta, antes de activar cuentas | RutaApp.tsx:184, 265, 312 | El caché global se lee para cualquier sesión y se envía al abrir una cuenta. Un equipo compartido puede mezclar avances; un caché viejo puede sustituir una copia más reciente. |
| Alta, integridad | lib/ruta.ts:125 y RutaApp.tsx:2440 | La restauración usa conversiones de tipo sin validar los registros. Un archivo ilegible no da explicación y un estado incompatible puede sustituir el avance. |
| Media | app/api/ruta/route.ts:85 y app/api/avance/route.ts:60 | Lectura del JSON completa antes del límite y campos desconocidos descartados. Un estado almacenado incompatible tampoco se distingue siempre del estado nuevo. |
| Media | RutaApp.tsx:1745 | El corrector de huecos compara subcadenas y separa términos que contienen una barra. Puede aprobar una letra o rechazar una opción literal del banco. |
| Media | app/leccion/[id]/page.tsx:8 | El índice de regreso a la Ruta solo conoce las cinco tareas de U1. Las tareas restantes sí declaran sus lecciones. |
| Media | RutaApp.tsx:372, 391, 648 | Se escribe resume y no se consulta al continuar. Volver desde el progreso abre el mapa antes de completar el alta inicial. |
| Baja | RutaApp.tsx:2250 | La ficha puede informar que se copió cuando el portapapeles está ausente; si se deniega, falta aviso recuperable. |
| Baja, evidencia | docs/ruta-estado.md | El registro local 74fc3b4 documenta el preview de 72e6879, anterior a f678a46. Corresponde conservar ambos SHA y contrastar el diff de ese documento al integrar, sin atribuir esa prueba a la versión actual. |
