import { Link, useSearchParams } from 'react-router';
import { ConDatos } from '../componentes/Estado';
import { Variacion } from '../componentes/Variacion';
import { useCatalogo, useRankings } from '../datos/cargar';
import { compararConNulos, filas, type Fila } from '../datos/consultas';
import { numeroCompacto, numeroEntero, periodo } from '../lib/formato';
import estilos from './Rankings.module.css';

const ORDENES = {
  descargas: { nombre: 'Descargas', valor: (f: Fila) => f.descargas },
  crecimiento: { nombre: 'Crecimiento', valor: (f: Fila) => f.variacionMensual },
  estrellas: { nombre: 'Estrellas', valor: (f: Fila) => f.estrellas },
} as const;

type Orden = keyof typeof ORDENES;
const esOrden = (valor: string | null): valor is Orden => valor != null && valor in ORDENES;

export function Rankings() {
  const catalogo = useCatalogo();
  const rankings = useRankings();
  // Categoría y orden viven en la URL (?categoria=backend&orden=crecimiento): se pueden compartir.
  const [parametros, setParametros] = useSearchParams();
  const ordenParam = parametros.get('orden');
  const orden: Orden = esOrden(ordenParam) ? ordenParam : 'descargas';
  const categoria = parametros.get('categoria') ?? 'todas';

  const cambiar = (clave: string, valor: string, porDefecto: string) =>
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales);
        if (valor === porDefecto) nuevos.delete(clave);
        else nuevos.set(clave, valor);
        return nuevos;
      },
      { replace: true },
    );

  return (
    <ConDatos estados={{ catalogo, rankings }}>
      {({ catalogo, rankings }) => {
        const todas = filas(catalogo, rankings);
        const visibles = (categoria === 'todas' ? todas : todas.filter((f) => f.categoria === categoria)).sort((a, b) =>
          compararConNulos(ORDENES[orden].valor(a), ORDENES[orden].valor(b)),
        );
        const maxDescargas = Math.max(...visibles.map((f) => f.descargas ?? 0), 1);
        const hayEstrellasGanadas = visibles.some((f) => f.estrellasGanadas != null);

        return (
          <div className={estilos.pagina}>
            <header className={estilos.encabezado}>
              <h1>Rankings</h1>
              <p className={estilos.bajada}>Semana del {periodo(rankings.semana)}. El crecimiento compara las descargas con cuatro semanas antes.</p>
            </header>

            <nav aria-label="Categorías" className={estilos.categorias}>
              {[{ id: 'todas', nombre: 'Todas' }, ...catalogo.categorias].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={categoria === c.id}
                  className={estilos.categoria}
                  onClick={() => cambiar('categoria', c.id, 'todas')}
                >
                  {c.nombre}
                </button>
              ))}
            </nav>

            <div className={estilos.marcoTabla}>
              <table className={estilos.tabla}>
                <caption className="solo-lectores">
                  Ranking de {categoria === 'todas' ? 'todas las tecnologías' : catalogo.categorias.find((c) => c.id === categoria)?.nombre}, ordenado
                  por {ORDENES[orden].nombre.toLowerCase()}
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className={estilos.posicion}>
                      #
                    </th>
                    <th scope="col">Tecnología</th>
                    <Encabezado orden={orden} propio="descargas" onOrdenar={(o) => cambiar('orden', o, 'descargas')}>
                      Descargas por semana
                    </Encabezado>
                    <th scope="col" className={estilos.numero}>
                      En la semana
                    </th>
                    <Encabezado orden={orden} propio="crecimiento" onOrdenar={(o) => cambiar('orden', o, 'descargas')}>
                      En el mes
                    </Encabezado>
                    <Encabezado orden={orden} propio="estrellas" onOrdenar={(o) => cambiar('orden', o, 'descargas')}>
                      Estrellas en GitHub
                    </Encabezado>
                    {hayEstrellasGanadas && (
                      <th scope="col" className={estilos.numero}>
                        Nuevas en la semana
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((f, i) => (
                    <tr key={f.id}>
                      <td className={estilos.posicion}>{i + 1}</td>
                      <th scope="row" className={estilos.nombre}>
                        <Link to={`/tecnologia/${f.id}`}>{f.nombre}</Link>
                        {categoria === 'todas' && <span className={estilos.deCategoria}>{f.nombreCategoria}</span>}
                      </th>
                      <td className={estilos.numero}>
                        <span className={estilos.conBarra}>
                          <span className={estilos.barra} style={{ width: `${((f.descargas ?? 0) / maxDescargas) * 100}%` }} aria-hidden="true" />
                          {numeroCompacto(f.descargas)}
                        </span>
                      </td>
                      <td className={estilos.numero}>
                        <Variacion valor={f.variacionSemanal} />
                      </td>
                      <td className={estilos.numero}>
                        <Variacion valor={f.variacionMensual} />
                      </td>
                      <td className={estilos.numero}>{numeroEntero(f.estrellas)}</td>
                      {hayEstrellasGanadas && <td className={estilos.numero}>{f.estrellasGanadas == null ? '—' : `+${numeroEntero(f.estrellasGanadas)}`}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }}
    </ConDatos>
  );
}

/** Encabezado de columna que ordena la tabla al hacer clic (de mayor a menor). */
function Encabezado({ orden, propio, onOrdenar, children }: { orden: Orden; propio: Orden; onOrdenar: (o: Orden) => void; children: string }) {
  const activo = orden === propio;
  return (
    <th scope="col" className={estilos.numero} aria-sort={activo ? 'descending' : 'none'}>
      <button type="button" className={estilos.ordenar} data-activo={activo} onClick={() => onOrdenar(propio)}>
        {children}
        <span aria-hidden="true" className={estilos.indicador}>
          ▼
        </span>
      </button>
    </th>
  );
}
