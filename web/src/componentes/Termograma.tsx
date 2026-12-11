import { Link } from 'react-router';
import type { Fila } from '../datos/consultas';
import { compararConNulos } from '../datos/consultas';
import type { Categoria } from '../datos/tipos';
import { numeroCompacto, variacion } from '../lib/formato';
import { colorDeVariacion } from '../lib/temperatura';
import estilos from './Termograma.module.css';

/**
 * Todas las tecnologías de un vistazo: una fila por categoría, ordenadas por descargas,
 * y cada una pintada según su variación mensual (frío = cae, calor = crece).
 */
export function Termograma({ categorias, filas }: { categorias: Categoria[]; filas: Fila[] }) {
  return (
    <section className={estilos.termograma} aria-labelledby="titulo-termograma">
      <div className={estilos.cabecera}>
        <h2 id="titulo-termograma">Variación de descargas en el último mes</h2>
        <Escala />
      </div>

      <div className={estilos.filas}>
        {categorias.map((categoria) => {
          const deLaCategoria = filas.filter((f) => f.categoria === categoria.id).sort((a, b) => compararConNulos(a.descargas, b.descargas));
          if (deLaCategoria.length === 0) return null;
          return (
            <div key={categoria.id} className={estilos.fila}>
              <h3 className={estilos.categoria}>
                <Link to={`/rankings?categoria=${categoria.id}`}>{categoria.nombre}</Link>
              </h3>
              <ul className={estilos.celdas}>
                {deLaCategoria.map((f) => (
                  <li key={f.id}>
                    <Link
                      to={`/tecnologia/${f.id}`}
                      className={estilos.celda}
                      style={{ background: colorDeVariacion(f.variacionMensual) }}
                      aria-label={`${f.nombre}: ${variacion(f.variacionMensual)} en el mes, ${numeroCompacto(f.descargas)} descargas por semana`}
                    >
                      <span className={estilos.nombre} title={f.nombre}>
                        {f.nombre}
                      </span>
                      <span className={estilos.valor}>{variacion(f.variacionMensual)}</span>
                      <span className={estilos.descargas}>{numeroCompacto(f.descargas)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Referencia de colores: de frío (cae) a calor (crece). */
function Escala() {
  const pasos = [-0.3, -0.15, -0.03, 0, 0.03, 0.15, 0.3];
  return (
    <div className={estilos.escala} aria-hidden="true">
      <span>Se enfría</span>
      <span className={estilos.barra}>
        {pasos.map((p) => (
          <span key={p} style={{ background: colorDeVariacion(p) }} />
        ))}
      </span>
      <span>Se calienta</span>
    </div>
  );
}
