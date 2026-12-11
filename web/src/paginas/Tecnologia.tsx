import { Link, useParams } from 'react-router';
import { ConDatos } from '../componentes/Estado';
import { GraficoSemanal } from '../componentes/GraficoSemanal';
import { Variacion } from '../componentes/Variacion';
import { useCatalogo, useHistorial, useRankings } from '../datos/cargar';
import { compararConNulos, enlaceGithub, enlaceNpm, filas, type Fila } from '../datos/consultas';
import { fecha, hace, numeroCompacto, numeroEntero } from '../lib/formato';
import estilos from './Tecnologia.module.css';

export function Tecnologia() {
  const { id } = useParams();
  const catalogo = useCatalogo();
  const rankings = useRankings();
  const historial = useHistorial();

  return (
    <ConDatos estados={{ catalogo, rankings, historial }}>
      {({ catalogo, rankings, historial }) => {
        const todas = filas(catalogo, rankings);
        const t = todas.find((f) => f.id === id);
        if (!t) {
          return (
            <section className={estilos.pagina}>
              <h1>No encontramos esa tecnología</h1>
              <p className={estilos.descripcion}>
                Puede que el nombre esté mal escrito o que todavía no tenga datos. Mirá la lista completa en <Link to="/rankings">Rankings</Link>.
              </p>
            </section>
          );
        }

        const deLaCategoria = todas.filter((f) => f.categoria === t.categoria).sort((a, b) => compararConNulos(a.descargas, b.descargas));
        const puesto = deLaCategoria.findIndex((f) => f.id === t.id) + 1;
        const competidora = deLaCategoria.find((f) => f.id !== t.id);
        const serie = historial.series[t.id];

        return (
          <article className={estilos.pagina}>
            <header className={estilos.encabezado}>
              <Link to={`/rankings?categoria=${t.categoria}`} className={estilos.categoria}>
                {t.nombreCategoria}
              </Link>
              <h1>{t.nombre}</h1>
              <p className={estilos.descripcion}>{t.descripcion}</p>
              <p className={estilos.enlaces}>
                <a href={enlaceNpm(t.npm)}>{t.npm} en npm</a>
                {t.github && <a href={enlaceGithub(t.github)}>{t.github} en GitHub</a>}
              </p>
            </header>

            <dl className={estilos.cifras}>
              <div>
                <dt>Descargas por semana</dt>
                <dd>{numeroCompacto(t.descargas)}</dd>
              </div>
              <div>
                <dt>Contra la semana anterior</dt>
                <dd>
                  <Variacion valor={t.variacionSemanal} />
                </dd>
              </div>
              <div>
                <dt>Contra hace 4 semanas</dt>
                <dd>
                  <Variacion valor={t.variacionMensual} />
                </dd>
              </div>
              <div>
                <dt>Puesto en {t.nombreCategoria}</dt>
                <dd>
                  {puesto} de {deLaCategoria.length}
                </dd>
              </div>
            </dl>

            {serie && (
              <section className={estilos.seccion} aria-labelledby="titulo-historial">
                <div className={estilos.tituloConAccion}>
                  <h2 id="titulo-historial">Descargas semanales del último año</h2>
                  {competidora && <Link to={`/comparar?t=${t.id},${competidora.id}`}>Comparar con {competidora.nombre}</Link>}
                </div>
                <GraficoSemanal
                  semanas={historial.semanas}
                  series={[{ id: t.id, nombre: t.nombre, color: 'var(--serie-1)', valores: serie.descargas }]}
                  formato={numeroCompacto}
                  descripcion={`Descargas semanales de ${t.nombre} en npm desde ${fecha(historial.semanas[0] ?? rankings.semana)}.`}
                />
              </section>
            )}

            <Salud t={t} />
          </article>
        );
      }}
    </ConDatos>
  );
}

/** Señales de mantenimiento del repositorio: actividad, versiones y trabajo pendiente. */
function Salud({ t }: { t: Fila }) {
  return (
    <section className={estilos.seccion} aria-labelledby="titulo-salud">
      <h2 id="titulo-salud">Salud del proyecto</h2>
      <p className={estilos.veredicto}>{veredicto(t)}</p>
      <dl className={estilos.salud}>
        <div>
          <dt>Último cambio en el repositorio</dt>
          <dd>{t.ultimoPush ? `${capitalizar(hace(t.ultimoPush))} (${fecha(t.ultimoPush)})` : '—'}</dd>
        </div>
        <div>
          <dt>Commits en los últimos 30 días</dt>
          <dd className="cifras">{numeroEntero(t.commits30d)}</dd>
        </div>
        <div>
          <dt>Última versión en npm</dt>
          <dd>{t.version ?? '—'}</dd>
        </div>
        <div>
          <dt>Último release en GitHub</dt>
          <dd>{t.fechaRelease ? `${capitalizar(hace(t.fechaRelease))} (${fecha(t.fechaRelease)})` : 'Sin releases publicados'}</dd>
        </div>
        <div>
          <dt>Issues abiertos</dt>
          <dd className="cifras">{numeroEntero(t.issuesAbiertos)}</dd>
        </div>
        <div>
          <dt>Pull requests abiertos</dt>
          <dd className="cifras">{numeroEntero(t.prsAbiertos)}</dd>
        </div>
        <div>
          <dt>Estrellas</dt>
          <dd className="cifras">{numeroEntero(t.estrellas)}</dd>
        </div>
        <div>
          <dt>Forks</dt>
          <dd className="cifras">{numeroEntero(t.forks)}</dd>
        </div>
      </dl>
      <p className={estilos.nota}>
        Muchos issues abiertos no son mala señal por sí solos: los proyectos grandes reciben muchos. Importa más que haya commits y
        versiones recientes.
      </p>
    </section>
  );
}

function veredicto(t: Fila): string {
  if (t.archivado) return 'Archivado: el repositorio ya no recibe cambios.';
  if (!t.ultimoPush) return 'Sin datos de GitHub esta semana.';
  const dias = (Date.now() - Date.parse(t.ultimoPush)) / 86_400_000;
  if (dias <= 30 && (t.commits30d ?? 0) > 0) return `Activo: ${numeroEntero(t.commits30d)} commits en el último mes.`;
  if (dias <= 180) return 'Poca actividad: hubo cambios en los últimos 6 meses, pero no en el último mes.';
  return 'Sin actividad: no hubo cambios en más de 6 meses.';
}

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
