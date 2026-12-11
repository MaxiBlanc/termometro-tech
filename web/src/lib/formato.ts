/** Formatos de números y fechas en español (Argentina), en un solo lugar. */

const compacto = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });
const entero = new Intl.NumberFormat('es-AR');
const porcentaje = new Intl.NumberFormat('es-AR', {
  style: 'percent',
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const fechaLarga = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const fechaCorta = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const SIN_DATO = '—';

/** 291153095 → "291,2 M" */
export const numeroCompacto = (n: number | null) => (n == null ? SIN_DATO : compacto.format(n));

/** 252533 → "252.533" */
export const numeroEntero = (n: number | null) => (n == null ? SIN_DATO : entero.format(n));

/** 0.052 → "+5,2 %" */
export const variacion = (v: number | null) => (v == null ? SIN_DATO : porcentaje.format(v));

/** "2026-12-11" → "11 de diciembre de 2026" */
export const fecha = (iso: string) => fechaLarga.format(new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso));

/** "2026-12-11" → "11 dic" */
export const fechaBreve = (iso: string) => fechaCorta.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));

/** Fecha ISO → "hace 3 días", "hace 2 meses"… (para la salud del proyecto). */
export function hace(iso: string | null, ahora = Date.now()): string {
  if (!iso) return SIN_DATO;
  const dias = Math.floor((ahora - Date.parse(iso)) / 86_400_000);
  if (dias < 1) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 30) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  if (meses < 12) return meses === 1 ? 'hace 1 mes' : `hace ${meses} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? 'hace 1 año' : `hace ${anios} años`;
}
