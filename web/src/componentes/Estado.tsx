import type { ReactNode } from 'react';
import type { EstadoDatos } from '../datos/cargar';
import estilos from './Estado.module.css';

type Datos<E> = { [K in keyof E]: E[K] extends EstadoDatos<infer T> ? T : never };

/**
 * Muestra "cargando" o el error mientras falte algún archivo, y cuando están todos
 * llama a `children` con los datos ya listos (y tipados).
 *
 *   <ConDatos estados={{ rankings, catalogo }}>
 *     {({ rankings, catalogo }) => <Tabla ... />}
 *   </ConDatos>
 */
export function ConDatos<E extends Record<string, EstadoDatos<unknown>>>({
  estados,
  children,
}: {
  estados: E;
  children: (datos: Datos<E>) => ReactNode;
}) {
  const lista = Object.values(estados);
  const conError = lista.find((e) => e.estado === 'error');
  if (conError?.estado === 'error') {
    return (
      <div className={estilos.error} role="alert">
        <p>{conError.mensaje}</p>
        <p className={estilos.ayuda}>Probá recargar la página en unos minutos.</p>
      </div>
    );
  }
  if (lista.some((e) => e.estado === 'cargando')) {
    return (
      <p className={estilos.cargando} role="status">
        Cargando datos…
      </p>
    );
  }
  const datos = Object.fromEntries(Object.entries(estados).map(([clave, e]) => [clave, e.estado === 'listo' ? e.datos : null]));
  return <>{children(datos as Datos<E>)}</>;
}
