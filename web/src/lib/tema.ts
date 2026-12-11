import { useCallback, useState } from 'react';

export type Tema = 'claro' | 'oscuro';

/**
 * Tema claro/oscuro. El valor inicial lo pone el script de index.html antes de pintar
 * (preferencia guardada o, si no hay, la del sistema); acá solo se lee y se cambia.
 */
export function useTema() {
  const [tema, setTema] = useState<Tema>(() => (document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro'));

  const alternar = useCallback(() => {
    setTema((actual) => {
      const nuevo: Tema = actual === 'oscuro' ? 'claro' : 'oscuro';
      document.documentElement.dataset.tema = nuevo;
      localStorage.setItem('tema', nuevo);
      return nuevo;
    });
  }, []);

  return { tema, alternar };
}
