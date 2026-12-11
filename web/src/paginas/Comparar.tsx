import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ConDatos } from '../componentes/Estado';
import { GraficoSemanal } from '../componentes/GraficoSemanal';
import { Variacion } from '../componentes/Variacion';
import { useCatalogo, useHistorial, useRankings } from '../datos/cargar';
import { filas, type Fila } from '../datos/consultas';
import type { Historial } from '../datos/tipos';
import { fecha, numeroCompacto, numeroEntero } from '../lib/formato';
import estilos from './Comparar.module.css';

const MAXIMO = 5;
const POR_DEFECTO = ['react', 'vue', 'angular', 'svelte'];

type Escala = 'descargas' | 'base100';

export function Comparar() {
  const catalogo = useCatalogo();
  const rankings = useRankings();
  const historial = useHistorial();
  const [parametros, setParametros] = useSearchParams();
  const colores = useColoresEstables();

  const elegidas = parametros.has('t') ? (parametros.get('t') ?? '').split(',').filter(Boolean).slice(0, MAXIMO) : POR_DEFECTO;
  const escala: Escala = parametros.get('escala') === 'base100' ? 'base100' : 'descargas';

  const actualizar = (cambios: Record<string, string | null>) =>
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales);
        for (const [clave, valor] of Object.entries(cambios)) {
          if (valor == null) nuevos.delete(clave);
          else nuevos.set(clave, valor);
        }
        return nuevos;
      },
      { replace: true },
    );

  const alternar = (id: string) => {
    const nuevas = elegidas.includes(id) ? elegidas.filter((e) => e !== id) : [...elegidas, id];
    actualizar({ t: nuevas.join(',') });
  };

  return (
    <ConDatos estados={{ catalogo, rankings, historial }}>
      {({ catalogo, rankings, historial }) => {
        const porId = new Map(filas(catalogo, rankings).map((f) => [f.id, f]));
        const seleccion = elegidas.flatMap((id) => {
          const fila = porId.get(id);
          const serie = historial.series[id];
          return fila && serie ? [{ fila, descargas: serie.descargas }] : [];
        });
        const color = colores(seleccion.map((s) => s.fila.id));
        const lleno = seleccion.length >= MAXIMO;

        return (
          <div className={estilos.pagina}>
            <header className={estilos.encabezado}>
              <h1>Comparar</h1>
              <p className={estilos.bajada}>Elegí hasta {MAXIMO} tecnologías para ver sus descargas semanales lado a lado.</p>
            </header>

            <fieldset className={estilos.selector}>
              <legend className="solo-lectores">Tecnologías a comparar</legend>
              {catalogo.categorias.map((categoria) => (
                <div key={categoria.id} className={estilos.grupo}>
                  <span className={estilos.nombreGrupo}>{categoria.nombre}</span>
                  <div className={estilos.opciones}>
                    {catalogo.tecnologias
                      .filter((t) => t.categoria === categoria.id && porId.has(t.id))
                      .map((t) => {
                        const activa = elegidas.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            className={estilos.opcion}
                            aria-pressed={activa}
                            disabled={!activa && lleno}
                            onClick={() => alternar(t.id)}
                          >
                            {activa && <span className={estilos.muestra} style={{ background: color(t.id) }} aria-hidden="true" />}
                            {t.nombre}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
              <p className={estilos.ayuda} aria-live="polite">
                {lleno ? `Ya elegiste ${MAXIMO}: sacá una para sumar otra.` : `${seleccion.length} de ${MAXIMO} elegidas.`}
              </p>
            </fieldset>

            {seleccion.length === 0 ? (
              <p className={estilos.vacio}>Elegí al menos una tecnología de la lista para ver el gráfico.</p>
            ) : (
              <section className={estilos.resultado} aria-labelledby="titulo-grafico">
                <div className={estilos.barraGrafico}>
                  <h2 id="titulo-grafico">{escala === 'descargas' ? 'Descargas por semana' : 'Crecimiento en el último año (base 100)'}</h2>
                  <div className={estilos.escala} role="group" aria-label="Escala del gráfico">
                    <button type="button" aria-pressed={escala === 'descargas'} onClick={() => actualizar({ escala: null })}>
                      Descargas
                    </button>
                    <button type="button" aria-pressed={escala === 'base100'} onClick={() => actualizar({ escala: 'base100' })}>
                      Crecimiento
                    </button>
                  </div>
                </div>
                {escala === 'base100' && (
                  <p className={estilos.ayuda}>
                    Cada línea arranca en 100. Una línea en 150 creció un 50 %: sirve para comparar tecnologías de tamaños muy distintos.
                  </p>
                )}
                <GraficoSemanal
                  semanas={historial.semanas}
                  series={seleccion.map(({ fila, descargas }) => ({
                    id: fila.id,
                    nombre: fila.nombre,
                    color: color(fila.id),
                    valores: escala === 'base100' ? base100(descargas) : descargas,
                  }))}
                  formato={escala === 'base100' ? (n) => (n == null ? '—' : Math.round(n).toString()) : numeroCompacto}
                  descripcion={`Gráfico de líneas de ${seleccion.map((s) => s.fila.nombre).join(', ')}. Los mismos datos están en la tabla de abajo.`}
                />
                <TablaComparacion seleccion={seleccion} historial={historial} color={color} />
              </section>
            )}
          </div>
        );
      }}
    </ConDatos>
  );
}

function TablaComparacion({
  seleccion,
  historial,
  color,
}: {
  seleccion: { fila: Fila; descargas: (number | null)[] }[];
  historial: Historial;
  color: (id: string) => string;
}) {
  return (
    <div className={estilos.marcoTabla}>
      <table className={estilos.tabla}>
        <thead>
          <tr>
            <th scope="col">Tecnología</th>
            <th scope="col">Descargas por semana</th>
            <th scope="col">En la semana</th>
            <th scope="col">En el mes</th>
            <th scope="col" title={`Desde la semana del ${fecha(historial.semanas[0] ?? '')}`}>
              En el año
            </th>
            <th scope="col">Estrellas</th>
          </tr>
        </thead>
        <tbody>
          {seleccion.map(({ fila, descargas }) => {
            const serie = base100(descargas);
            const ultimo = serie.at(-1);
            return (
              <tr key={fila.id}>
                <th scope="row">
                  <span className={estilos.muestra} style={{ background: color(fila.id) }} aria-hidden="true" />
                  <Link to={`/tecnologia/${fila.id}`}>{fila.nombre}</Link>
                </th>
                <td>{numeroCompacto(fila.descargas)}</td>
                <td>
                  <Variacion valor={fila.variacionSemanal} />
                </td>
                <td>
                  <Variacion valor={fila.variacionMensual} />
                </td>
                <td>
                  <Variacion valor={ultimo == null ? null : ultimo / 100 - 1} />
                </td>
                <td>{numeroEntero(fila.estrellas)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Lleva una serie a "base 100": su primer valor con dato vale 100 y el resto es proporcional. */
function base100(valores: (number | null)[]): (number | null)[] {
  const base = valores.find((v): v is number => v != null && v > 0);
  return base == null ? valores.map(() => null) : valores.map((v) => (v == null ? null : (v / base) * 100));
}

/**
 * Cada tecnología conserva su color mientras siga elegida, aunque se saquen otras:
 * el color identifica a la tecnología, no su posición en la lista.
 */
function useColoresEstables() {
  const asignados = useRef(new Map<string, number>());
  return (ids: string[]) => {
    const mapa = asignados.current;
    for (const id of mapa.keys()) if (!ids.includes(id)) mapa.delete(id);
    for (const id of ids) {
      if (mapa.has(id)) continue;
      const usados = new Set(mapa.values());
      let libre = 1;
      while (usados.has(libre)) libre++;
      mapa.set(id, libre);
    }
    return (id: string) => `var(--serie-${mapa.get(id) ?? 1})`;
  };
}
