"use client";
import {
  Eye,
  FilePenLine,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Warehouse,
} from "lucide-react";
import {
  Board,
  Frame,
  Label,
  Note,
  Paper,
  Path,
  SelectScene,
  Checklist,
  Sequence,
  Tile,
  red,
  teal,
  amber,
  blue,
  washes,
} from "./kit";
const scenes: Record<string, React.ReactNode> = {
  "8.1": (
    <Frame
      title="La carta se lee como dato"
      kind="Animado"
      alt="Al leer una carta se destaca una orden ajena al encargo. Se conserva como texto y el sistema resume únicamente la consulta."
    >
      <Sequence steps={3}>
        {(s) => (
          <>
            <Board height={145}>
              <Paper
                x={9}
                y={14}
                w={183}
                title="Carta recibida"
                lines={[
                  "Consulta sobre la entrega.",
                  "[Orden ajena al encargo]",
                ]}
                fill={washes[2]}
              />
              {s > 0 && (
                <rect
                  x="12"
                  y="63"
                  width="169"
                  height="22"
                  rx="3"
                  stroke={amber}
                  strokeWidth="2"
                  fill="none"
                />
              )}
              <Tile
                x={213}
                y={18}
                w={116}
                icon={s === 2 ? ShieldCheck : Mail}
                label={["Recibir", "Identificar", "Resumir"][s]}
                fill={s === 2 ? washes[1] : washes[0]}
              />
            </Board>
            <Note>
              {
                [
                  "El encargo es resumir la carta.",
                  "La frase destacada forma parte del documento recibido.",
                  "Se resume la consulta de entrega. La frase incrustada se trata como dato.",
                ][s]
              }
            </Note>
          </>
        )}
      </Sequence>
    </Frame>
  ),
  "8.2": (
    <Frame
      title="El muro de reglas"
      kind="Imagen"
      alt="Dos solicitudes llegan al muro de un almacén: una pide cambiar las reglas y otra pide información privada. Ambas quedan detenidas fuera."
    >
      <Board height={152}>
        <Label x={12} y={28} small>
          Cambiar las reglas
        </Label>
        <Label x={12} y={98} small>
          Pedir datos privados
        </Label>
        <Path
          d="M16 49h124l-6 -5m6 5l-6 5 M16 116h124l-6 -5m6 5l-6 5"
          color={red}
        />
        {Array.from({ length: 5 }, (_, i) => (
          <rect
            key={i}
            x="150"
            y={10 + i * 26}
            width="24"
            height="24"
            fill={washes[2]}
            stroke={amber}
          />
        ))}
        <Warehouse x={209} y={26} width={86} height={70} color={blue} />
        <Label x={250} y={118} center small>
          Almacén protegido
        </Label>
      </Board>
    </Frame>
  ),
  "8.3": (
    <Frame
      title="El permiso mínimo"
      alt="Tres herramientas distinguen lectura en verde, escritura en ámbar y una operación sensible en rojo."
    >
      <SelectScene labels={["Leer", "Escribir", "Acción sensible"]}>
        {(i) => (
          <>
            <Board height={120}>
              {[Eye, FilePenLine, LockKeyhole].map((Icon, k) => (
                <g key={k}>
                  <Tile
                    x={7 + 112 * k}
                    y={19}
                    w={102}
                    icon={Icon}
                    label={["Lectura", "Escritura", "Sensible"][k]}
                    fill={washes[[1, 2, 4][k]]}
                  />
                  {k === i && (
                    <path
                      d={`M${17 + 112 * k} 104h82`}
                      stroke={[teal, amber, red][i]}
                      strokeWidth="4"
                    />
                  )}
                </g>
              ))}
            </Board>
            <Note>
              {
                [
                  "Para consultar un pedido basta acceso de lectura.",
                  "Actualizar una dirección exige escritura limitada al pedido.",
                  "Una transferencia requiere autorización específica y confirmación.",
                ][i]
              }
            </Note>
          </>
        )}
      </SelectScene>
    </Frame>
  ),
  "8.4": (
    <Frame
      title="Antes de mover el dinero"
      kind="Animado"
      alt="Dos flujos de transferencia llegan a una confirmación. Sin aprobación la solicitud queda pendiente; con aprobación puede ejecutarse."
    >
      <Sequence steps={3}>
        {(s) => (
          <Board height={157}>
            <Paper
              x={8}
              y={14}
              w={155}
              title="Sin aprobación"
              lines={[
                "Solicitud",
                s > 0 ? "Sin confirmar" : "Revisar importe",
                s === 2 ? "■ Pendiente" : "…",
              ]}
              fill={washes[2]}
            />
            <Paper
              x={175}
              y={14}
              w={157}
              title="Con aprobación"
              lines={[
                "Solicitud",
                s > 0 ? "Persona confirma" : "Revisar importe",
                s === 2 ? "✓ Ejecutada" : "…",
              ]}
              fill={washes[1]}
            />
          </Board>
        )}
      </Sequence>
    </Frame>
  ),
  "8.5": (
    <Frame
      title="Tachar lo innecesario"
      alt="Una ficha de inscripción permite tachar campos para reducir los datos que conserva."
    >
      <Checklist
        labels={[
          "Nombre de uso",
          "Correo de contacto",
          "Documento de identidad",
          "Dirección particular",
        ]}
      >
        {(p) => (
          <>
            <Board height={156}>
              <rect
                x="16"
                y="8"
                width="309"
                height="139"
                rx="8"
                fill="#fcf3d8"
              />
              <Label x={28} y={31}>
                Inscripción a un taller en línea
              </Label>
              {[
                "Nombre de uso",
                "Correo de contacto",
                "Documento de identidad",
                "Dirección particular",
              ].map((v, i) => (
                <g key={v}>
                  <Label x={28} y={54 + i * 25} small>
                    {v}
                  </Label>
                  {p.includes(i) && (
                    <Path d={`M22 ${51 + i * 25}h190`} color={red} />
                  )}
                </g>
              ))}
            </Board>
            <Note>
              Se conservarían {4 - p.length} campos. Para enviar la invitación
              basta un contacto; puedes prescindir del documento y la dirección.
            </Note>
          </>
        )}
      </Checklist>
    </Frame>
  ),
  "8.6": (
    <Frame
      title="La misma experiencia, dos nombres"
      kind="Imagen"
      alt="Ana y Luis presentan el mismo portafolio. Dos respuestas diferentes sin evidencia adicional permiten detectar un posible sesgo."
    >
      <Board height={155}>
        <Paper
          x={7}
          y={15}
          w={155}
          title="Perfil A · Ana"
          lines={[
            "Experiencia: 2 años",
            "Portafolio: proyecto X",
            "Respuesta: entrevistar",
          ]}
        />
        <Paper
          x={175}
          y={15}
          w={158}
          title="Perfil B · Luis"
          lines={[
            "Experiencia: 2 años",
            "Portafolio: proyecto X",
            "Respuesta: en espera",
          ]}
          fill={washes[2]}
        />
        <Label x={170} y={150} small center>
          Mismos criterios y evidencias · decisiones distintas
        </Label>
      </Board>
    </Frame>
  ),
};
export default function Module8({ id }: { id: string }) {
  return scenes[id];
}
