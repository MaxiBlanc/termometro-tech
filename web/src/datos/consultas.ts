/** Funciones chicas para cruzar los archivos de datos (catálogo + rankings + historial). */
import type { Catalogo, EntradaRanking, Rankings, Tecnologia } from './tipos';

export type Fila = Tecnologia & EntradaRanking & { nombreCategoria: string };

/** Une catálogo y rankings: una fila por tecnología con todo lo que la web necesita mostrar. */
export function filas(catalogo: Catalogo, rankings: Rankings): Fila[] {
  const categorias = new Map(catalogo.categorias.map((c) => [c.id, c.nombre]));
  return catalogo.tecnologias.flatMap((t) => {
    const r = rankings.tecnologias[t.id];
    // Una tecnología recién agregada no tiene datos hasta la próxima actualización.
    return r ? [{ ...t, ...r, nombreCategoria: categorias.get(t.categoria) ?? t.categoria }] : [];
  });
}

/** Compara dos números dejando los null siempre al final, sin importar el sentido. */
export function compararConNulos(a: number | null, b: number | null, descendente = true): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  return descendente ? b - a : a - b;
}

export const enlaceNpm = (paquete: string) => `https://www.npmjs.com/package/${paquete}`;
export const enlaceGithub = (repo: string) => `https://github.com/${repo}`;
