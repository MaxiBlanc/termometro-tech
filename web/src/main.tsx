import '@fontsource-variable/schibsted-grotesk';
import './estilos/tokens.css';
import './estilos/base.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Layout } from './componentes/Layout';
import { Inicio } from './paginas/Inicio';
import { Rankings } from './paginas/Rankings';
import { ComoFunciona } from './paginas/ComoFunciona';
import { ErrorDeRuta, NoEncontrada } from './paginas/Secciones';

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      errorElement: <ErrorDeRuta />,
      children: [
        { index: true, element: <Inicio /> },
        { path: 'rankings', element: <Rankings /> },
        // Las páginas con gráficos (Recharts pesa) se descargan recién cuando se visitan.
        { path: 'comparar', lazy: () => import('./paginas/Comparar').then((m) => ({ Component: m.Comparar })) },
        { path: 'tecnologia/:id', lazy: () => import('./paginas/Tecnologia').then((m) => ({ Component: m.Tecnologia })) },
        { path: 'como-funciona', element: <ComoFunciona /> },
        { path: '*', element: <NoEncontrada /> },
      ],
    },
  ],
  // En GitHub Pages la app vive en /termometro-tech/; en desarrollo, en /.
  { basename: import.meta.env.BASE_URL },
);

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Falta el elemento #raiz en index.html');

createRoot(raiz).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
