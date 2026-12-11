import { Link } from 'react-router';
import { ConDatos } from '../componentes/Estado';
import { Termograma } from '../componentes/Termograma';
import { Variacion } from '../componentes/Variacion';
import { useCatalogo, useRankings, useResumen } from '../datos/cargar';
import { filas, type Fila } from '../datos/consultas';
import type { Destacado } from '../datos/tipos';
import { fecha, numeroCompacto, periodo } from '../lib/formato';
import estilos from './Inicio.module.css';

export function Inicio() {
  const catalogo = useCatalogo();
  const rankings = useRankings();
  const resumen = useResumen();

  return (
    <ConDatos estados={{ catalogo, rankings, resumen }}>
      {({ catalogo, rankings, resumen }) => {
        const todas = filas(catalogo, rankings);
        const porId = new Map(todas.map((f) => [f.id, f]));
        return (
          <div className={estilos.pagina}>
            <header className={estilos.encabezado}>
              <h1>Qué tecnologías web se calientan y cuáles se enfrían</h1>
              <p className={estilos.bajada}>
                Descargas de npm del {periodo(rankings.semana)}, comparadas con cuatro semanas antes. Actualizado el{' '}
                {fecha(rankings.generadoEn)}.
              </p>
            </header>

            <Termograma categorias={catalogo.categorias} filas={todas} />

            <div className={estilos.columnas}>
              {resumen.texto && (
                <section className={estilos.resumen} aria-labelledby="titulo-resumen">
                  <h2 id="titulo-resumen">La semana en pocas palabras</h2>
                  {resumen.texto.split(/\n{2,}/).map((parrafo, i) => (
                    <p key={i}>{parrafo}</p>
                  ))}
                  <p className={estilos.nota}>Resumen escrito por {resumen.modelo ?? 'IA'} a partir de estos mismos datos.</p>
                </section>
              )}

              <div className={estilos.destacados}>
                <ListaDestacados titulo="Más crecieron" items={resumen.masCrecieron} porId={porId} vacio="Ninguna tecnología creció más de un 3 % en el mes." />
                <ListaDestacados titulo="Más cayeron" items={resumen.masCayeron} porId={porId} vacio="Ninguna tecnología bajó en el último mes." />
              </div>
            </div>
          </div>
        );
      }}
    </ConDatos>
  );
}

function ListaDestacados({ titulo, items, porId, vacio }: { titulo: string; items: Destacado[]; porId: Map<string, Fila>; vacio: string }) {
  return (
    <section className={estilos.lista}>
      <h2>{titulo}</h2>
      {items.length === 0 ? (
        <p className={estilos.vacio}>{vacio}</p>
      ) : (
        <ol>
          {items.map(({ id, variacion }) => {
            const fila = porId.get(id);
            return (
              <li key={id}>
                <Link to={`/tecnologia/${id}`}>{fila?.nombre ?? id}</Link>
                <span className={`cifras ${estilos.descargas}`}>{numeroCompacto(fila?.descargas ?? null)} / semana</span>
                <Variacion valor={variacion} />
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
