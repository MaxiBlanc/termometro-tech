import { isRouteErrorResponse, Link, useParams, useRouteError } from 'react-router';
import estilos from './Pagina.module.css';

/*
 * Páginas base. Cada una se completa en el paso 6; por ahora solo fijan la ruta y el título,
 * para probar la navegación, el tema y la carga de datos de punta a punta.
 */

export function Rankings() {
  return <Base titulo="Rankings" bajada="Las tecnologías de cada categoría, ordenadas por descargas, estrellas o crecimiento." />;
}

export function Comparar() {
  return <Base titulo="Comparar" bajada="Elegí dos o más tecnologías y mirá sus curvas lado a lado." />;
}

export function Tecnologia() {
  const { id } = useParams();
  return <Base titulo={id ?? 'Tecnología'} bajada="Historial completo y salud del proyecto." />;
}

export function ComoFunciona() {
  return <Base titulo="Cómo funciona" bajada="De las APIs de npm y GitHub a esta página, sin servidor ni base de datos." />;
}

export function NoEncontrada() {
  return (
    <section className={estilos.seccion}>
      <h1>Esta página no existe</h1>
      <p className={estilos.bajada}>
        Revisá la dirección o volvé al <Link to="/">inicio</Link>.
      </p>
    </section>
  );
}

/** Se muestra si una página falla al renderizar (en vez de dejar la pantalla en blanco). */
export function ErrorDeRuta() {
  const error = useRouteError();
  const detalle = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : null;
  return (
    <section className={estilos.seccion} style={{ padding: 'var(--espacio-8)' }}>
      <h1>Algo salió mal al mostrar esta página</h1>
      {detalle && <p className={estilos.bajada}>{detalle}</p>}
      <p>
        Probá <a href=".">recargar</a> o volvé al <Link to="/">inicio</Link>.
      </p>
    </section>
  );
}

function Base({ titulo, bajada }: { titulo: string; bajada: string }) {
  return (
    <section className={estilos.seccion}>
      <h1>{titulo}</h1>
      <p className={estilos.bajada}>{bajada}</p>
    </section>
  );
}
