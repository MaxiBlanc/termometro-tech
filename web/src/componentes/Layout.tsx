import { NavLink, Outlet, ScrollRestoration } from 'react-router';
import { useTema } from '../lib/tema';
import estilos from './Layout.module.css';

const SECCIONES = [
  { a: '/', nombre: 'Inicio' },
  { a: '/rankings', nombre: 'Rankings' },
  { a: '/comparar', nombre: 'Comparar' },
  { a: '/como-funciona', nombre: 'Cómo funciona' },
];

export function Layout() {
  const { tema, alternar } = useTema();
  const siguiente = tema === 'oscuro' ? 'claro' : 'oscuro';

  return (
    <div className={estilos.pagina}>
      <a className={estilos.saltar} href="#contenido">
        Ir al contenido
      </a>

      <header className={estilos.encabezado}>
        <NavLink to="/" className={estilos.marca}>
          <Logo />
          Termómetro Tech
        </NavLink>

        <nav aria-label="Secciones" className={estilos.nav}>
          {SECCIONES.map(({ a, nombre }) => (
            <NavLink key={a} to={a} end={a === '/'} className={({ isActive }) => (isActive ? estilos.activo : undefined)}>
              {nombre}
            </NavLink>
          ))}
        </nav>

        <button type="button" className={estilos.tema} onClick={alternar} aria-label={`Cambiar a modo ${siguiente}`} title={`Modo ${siguiente}`}>
          {tema === 'oscuro' ? <IconoSol /> : <IconoLuna />}
        </button>
      </header>

      <main id="contenido" className={estilos.contenido}>
        <Outlet />
      </main>

      <footer className={estilos.pie}>
        <p>
          Datos públicos de npm y GitHub, actualizados cada viernes con n8n. Las descargas de npm miden adopción (incluyen
          instalaciones automáticas), no popularidad pura.
        </p>
        <p>
          <a href="https://github.com/MaxiBlanc/termometro-tech">Código en GitHub</a>
        </p>
      </footer>

      <ScrollRestoration />
    </div>
  );
}

function Logo() {
  return (
    <svg className={estilos.logo} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="12" y="3" width="8" height="19" rx="4" fill="none" stroke="var(--frio)" strokeWidth="2.5" />
      <circle cx="16" cy="24" r="6" fill="var(--calor)" />
      <rect x="14.5" y="11" width="3" height="10" rx="1.5" fill="var(--calor)" />
    </svg>
  );
}

function IconoLuna() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function IconoSol() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
