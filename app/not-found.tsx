import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap pageTitle">
      <h1>Página no encontrada</h1>
      <p>Consulta el mapa para volver a una lección del curso.</p>
      <Link className="button primary" href="/biblioteca">
        Ver mapa del curso
      </Link>
    </div>
  );
}
