/**
 * Carga de los JSON de data/.
 *
 * - Cada archivo se pide una sola vez por visita y se comparte entre páginas (caché).
 * - Se valida con su esquema de zod: si n8n publicara algo con otra forma, la página
 *   muestra un error claro en vez de romperse en un lugar cualquiera.
 */
import { useEffect, useState } from 'react';
import type { z } from 'zod';
import { Catalogo, Historial, Rankings, Resumen } from './esquemas';

const cache = new Map<string, Promise<unknown>>();

export class ErrorDeDatos extends Error {}

function cargarJson<T>(archivo: string, esquema: z.ZodType<T>): Promise<T> {
  let pedido = cache.get(archivo) as Promise<T> | undefined;
  if (!pedido) {
    pedido = fetch(`${import.meta.env.BASE_URL}data/${archivo}`)
      .then(async (respuesta) => {
        if (respuesta.status === 404) throw new ErrorDeDatos(`Todavía no se publicó ${archivo}.`);
        if (!respuesta.ok) throw new ErrorDeDatos(`No se pudo cargar ${archivo} (error ${respuesta.status}).`);
        const resultado = esquema.safeParse(await respuesta.json());
        if (!resultado.success) throw new ErrorDeDatos(`${archivo} tiene un formato inesperado.`);
        return resultado.data;
      })
      .catch((error: unknown) => {
        cache.delete(archivo); // permite reintentar en la próxima visita a la página
        throw error instanceof ErrorDeDatos ? error : new ErrorDeDatos('No hay conexión para cargar los datos.');
      });
    cache.set(archivo, pedido);
  }
  return pedido;
}

export type EstadoDatos<T> = { estado: 'cargando' } | { estado: 'error'; mensaje: string } | { estado: 'listo'; datos: T };

function useJson<T>(archivo: string, esquema: z.ZodType<T>): EstadoDatos<T> {
  const [estado, setEstado] = useState<EstadoDatos<T>>({ estado: 'cargando' });

  useEffect(() => {
    let vigente = true; // si el componente se desmonta antes de que llegue la respuesta, no se actualiza
    cargarJson(archivo, esquema).then(
      (datos) => vigente && setEstado({ estado: 'listo', datos }),
      (error: Error) => vigente && setEstado({ estado: 'error', mensaje: error.message }),
    );
    return () => {
      vigente = false;
    };
  }, [archivo, esquema]);

  return estado;
}

export const useCatalogo = () => useJson('tecnologias.json', Catalogo);
export const useRankings = () => useJson('rankings.json', Rankings);
export const useResumen = () => useJson('resumen.json', Resumen);
export const useHistorial = () => useJson('historial.json', Historial);
