import { Link } from 'react-router';
import estilos from './ComoFunciona.module.css';

const REPO = 'https://github.com/MaxiBlanc/termometro-tech';

/** Recorrido de los datos, en el orden en que pasan las cosas cada semana. */
const PASOS = [
  { titulo: 'n8n', detalle: 'Cada viernes a las 12. Si la compu estaba apagada, corre apenas se prende.' },
  { titulo: 'Repositorio en GitHub', detalle: 'n8n calcula variaciones y destacados, y guarda los JSON en data/ con un commit.' },
  { titulo: 'GitHub Actions', detalle: 'Valida los datos con los esquemas y compila la web.' },
  { titulo: 'GitHub Pages', detalle: 'Publica la web como archivos estáticos.' },
  { titulo: 'Tu navegador', detalle: 'Descarga los JSON y arma las páginas.' },
];

const FUENTES = [
  { nombre: 'npm', detalle: 'descargas y versión' },
  { nombre: 'GitHub', detalle: 'estrellas y actividad' },
  { nombre: 'Gemini', detalle: 'resumen en texto' },
];

export function ComoFunciona() {
  return (
    <article className={estilos.pagina}>
      <header className={estilos.encabezado}>
        <h1>Cómo funciona</h1>
        <p className={estilos.bajada}>
          No hay servidor ni base de datos: una automatización junta los datos una vez por semana y los publica como archivos. La web
          solo los lee.
        </p>
      </header>

      <section aria-labelledby="titulo-recorrido" className={estilos.seccion}>
        <h2 id="titulo-recorrido">El recorrido de los datos</h2>
        <div className={estilos.diagrama}>
          <ul className={estilos.fuentes} aria-label="Fuentes que consulta n8n">
            {FUENTES.map((f) => (
              <li key={f.nombre} className={estilos.fuente}>
                <strong>{f.nombre}</strong>
                <span>{f.detalle}</span>
              </li>
            ))}
          </ul>
          <span className={estilos.union} aria-hidden="true" />
          <ol className={estilos.pasos}>
            {PASOS.map((p, i) => (
              <li key={p.titulo} className={estilos.paso}>
                <span className={estilos.numero} aria-hidden="true">
                  {i + 1}
                </span>
                <strong>{p.titulo}</strong>
                <span>{p.detalle}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="titulo-numeros" className={estilos.seccion}>
        <h2 id="titulo-numeros">Qué significa cada número</h2>
        <dl className={estilos.definiciones}>
          <div>
            <dt>Descargas por semana</dt>
            <dd>Cuántas veces se descargó el paquete de npm entre el viernes y el jueves anteriores a la actualización (hora UTC).</dd>
          </div>
          <div>
            <dt>En la semana y en el mes</dt>
            <dd>
              Cuánto cambiaron las descargas contra la semana anterior y contra cuatro semanas antes. Un cambio menor al 3 % se muestra
              como estable: es la variación normal de una semana a otra.
            </dd>
          </div>
          <div>
            <dt>Estrellas</dt>
            <dd>Las estrellas del repositorio en GitHub. Las ganadas por semana se calculan desde que el sitio empezó a guardarlas.</dd>
          </div>
          <div>
            <dt>Salud del proyecto</dt>
            <dd>Último cambio en el repositorio, commits del último mes, versiones publicadas e issues y pull requests abiertos.</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="titulo-limites" className={estilos.seccion}>
        <h2 id="titulo-limites">Lo que estos datos no dicen</h2>
        <ul className={estilos.limites}>
          <li>
            Las descargas de npm cuentan cada instalación, incluidas las automáticas (servidores de integración continua, dependencias de
            otros paquetes). Miden adopción, no cuánta gente elige una herramienta.
          </li>
          <li>Solo se mide el ecosistema de JavaScript: no hay datos de Python, Go u otros lenguajes.</li>
          <li>El resumen lo escribe un modelo de IA a partir de los números de la semana. Puede equivocarse al interpretarlos.</li>
        </ul>
      </section>

      <section aria-labelledby="titulo-codigo" className={estilos.seccion}>
        <h2 id="titulo-codigo">El código</h2>
        <p>
          Todo es público en <a href={REPO}>GitHub</a>: los workflows de n8n, los datos de cada semana y esta web. El README explica cómo
          correrlo y cómo agregar una tecnología. Si querés ver los datos en acción, empezá por los <Link to="/rankings">rankings</Link>.
        </p>
      </section>
    </article>
  );
}
