/**
 * Tipos de TypeScript de los datos, derivados de los esquemas con z.infer.
 * No se escriben a mano: si cambia un esquema, el tipo cambia solo.
 */
import type { z } from 'zod';
import type * as esquemas from './esquemas';

export type Categoria = z.infer<typeof esquemas.Categoria>;
export type Tecnologia = z.infer<typeof esquemas.Tecnologia>;
export type Catalogo = z.infer<typeof esquemas.Catalogo>;
export type Metricas = z.infer<typeof esquemas.Metricas>;
export type ErrorDeCarga = z.infer<typeof esquemas.ErrorDeCarga>;
export type FotoSemanal = z.infer<typeof esquemas.FotoSemanal>;
export type Serie = z.infer<typeof esquemas.Serie>;
export type Historial = z.infer<typeof esquemas.Historial>;
export type EntradaRanking = z.infer<typeof esquemas.EntradaRanking>;
export type Rankings = z.infer<typeof esquemas.Rankings>;
export type Destacado = z.infer<typeof esquemas.Destacado>;
export type Resumen = z.infer<typeof esquemas.Resumen>;
