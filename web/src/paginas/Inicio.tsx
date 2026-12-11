import { ConDatos } from '../componentes/Estado';
import { useResumen } from '../datos/cargar';
import { fecha } from '../lib/formato';
import estilos from './Pagina.module.css';

/** Base del inicio: se completa en el paso 6 con la lectura semanal y los destacados. */
export function Inicio() {
  const resumen = useResumen();

  return (
    <ConDatos estados={{ resumen }}>
      {({ resumen }) => (
        <section className={estilos.seccion}>
          <h1>La temperatura de las tecnologías web</h1>
          <p className={estilos.bajada}>
            Datos de la semana del {fecha(resumen.semana)}. Actualizado el {fecha(resumen.generadoEn)}.
          </p>
          {resumen.texto && <p>{resumen.texto}</p>}
        </section>
      )}
    </ConDatos>
  );
}
