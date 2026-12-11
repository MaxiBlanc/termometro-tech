import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import estilos from './Pagina.module.css';

/* Páginas de error: ruta inexistente y fallo inesperado al mostrar una página. */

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
