/**
 * La metáfora del sitio en código: crecer es "calor" y caer es "frío".
 * Escala divergente de dos tonos con gris neutro en el medio.
 */

/** Por debajo de este cambio (±3 %) lo consideramos estable: es ruido semanal normal. */
export const UMBRAL_ESTABLE = 0.03;

/** Variación en la que el color llega a su intensidad máxima. */
const SATURACION = 0.3;

export type Tendencia = 'sube' | 'baja' | 'estable' | 'sin-dato';

export function tendencia(v: number | null): Tendencia {
  if (v == null) return 'sin-dato';
  if (v >= UMBRAL_ESTABLE) return 'sube';
  if (v <= -UMBRAL_ESTABLE) return 'baja';
  return 'estable';
}

/**
 * Color de fondo para una variación: mezcla el color de calor o frío con la superficie,
 * más fuerte cuanto mayor el cambio. Usa variables CSS, así funciona en ambos temas.
 * Tope de 60 % para que el texto encima siempre se lea.
 */
export function colorDeVariacion(v: number | null): string {
  if (v == null) return 'var(--superficie)';
  const intensidad = Math.min(Math.abs(v) / SATURACION, 1);
  const porcentaje = Math.round(8 + intensidad * 52);
  const tono = v >= 0 ? 'var(--calor)' : 'var(--frio)';
  return `color-mix(in oklab, ${tono} ${porcentaje}%, var(--superficie))`;
}
