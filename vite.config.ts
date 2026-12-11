import { copyFileSync, cpSync, existsSync, readFileSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const DIR_DATOS = join(import.meta.dirname, 'data');
const DIR_SALIDA = join(import.meta.dirname, 'dist');

/**
 * Los datos viven en data/ (fuera de web/) porque los escribe n8n, no el código.
 * Este plugin los sirve en /data/ mientras desarrollás y los copia a dist/data/ al compilar,
 * así la web los pide siempre con la misma URL.
 */
function datosDelRepo(): Plugin {
  let base = '/';
  return {
    name: 'termometro:datos',
    configResolved(config) {
      base = config.base;
    },
    configureServer(server) {
      server.middlewares.use(`${base}data`, (req, res, next) => {
        const archivo = decodeURIComponent((req.url ?? '').split('?')[0] ?? '');
        const ruta = normalize(join(DIR_DATOS, archivo));
        // Solo JSON de adentro de data/ (evita pedir archivos de otras carpetas con ../).
        if (!ruta.startsWith(DIR_DATOS + sep) || !ruta.endsWith('.json') || !existsSync(ruta)) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(readFileSync(ruta));
      });
    },
    closeBundle() {
      cpSync(DIR_DATOS, join(DIR_SALIDA, 'data'), { recursive: true });
      // GitHub Pages no conoce las rutas de React Router: si alguien entra directo a
      // /termometro-tech/tecnologia/react, Pages sirve 404.html, que es la misma app.
      copyFileSync(join(DIR_SALIDA, 'index.html'), join(DIR_SALIDA, '404.html'));
    },
  };
}

export default defineConfig(({ command }) => ({
  root: 'web',
  // En GitHub Pages la web vive en usuario.github.io/termometro-tech/.
  base: command === 'build' ? '/termometro-tech/' : '/',
  plugins: [react(), datosDelRepo()],
  build: { outDir: DIR_SALIDA, emptyOutDir: true },
}));
