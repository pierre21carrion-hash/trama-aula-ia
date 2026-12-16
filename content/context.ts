// Banco ficticio para seleccionar contexto en el taller 2.1.
export const sources = [
  {
    name: "Política vigente · versión 2",
    body: "Las devoluciones se aceptan hasta 15 días después de la compra.",
    relevant: true,
    reason: "Define el plazo aplicable hoy.",
  },
  {
    name: "Política archivada · versión 1",
    body: "Antes se permitían devoluciones hasta 30 días después de la compra.",
    relevant: false,
    reason: "La versión archivada no determina el plazo actual.",
  },
  {
    name: "Ficha del pedido de prueba",
    body: "El artículo se compró ayer.",
    relevant: true,
    reason: "Permite comprobar si la compra está dentro del plazo.",
  },
  {
    name: "Anuncio de la tienda",
    body: "Esta semana cambia el escaparate.",
    relevant: false,
    reason: "El escaparate no modifica el plazo.",
  },
  {
    name: "Nota de decoración",
    body: "Las paredes son azules.",
    relevant: false,
    reason: "El color carece de relación con la devolución.",
  },
  {
    name: "Firma del correo",
    body: "Gracias por visitar nuestra tienda.",
    relevant: false,
    reason: "La despedida no contiene condiciones del pedido.",
  },
];
