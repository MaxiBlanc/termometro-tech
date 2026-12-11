/**
 * Valida todos los JSON de data/ antes de publicar la web.
 *
 * Corre en GitHub Actions antes del build: si n8n sube un archivo roto o incoherente,
 * el deploy falla y sigue publicada la última versión buena de la web.
 * También se puede correr a mano: npm run validar
 *
 * Revisa dos cosas:
 *  1. Que cada archivo cumpla su esquema (ver web/src/datos/esquemas.ts).
 *  2. Que los archivos sean coherentes entre sí (mismos ids, misma semana, etc.).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { z } from 'zod';
import { Catalogo, FotoSemanal, Historial, Rankings, Resumen } from '../web/src/datos/esquemas';

// Se puede apuntar a otra carpeta (útil para probar el validador con datos de ejemplo).
const DIR_DATOS = process.env.DIR_DATOS ?? join(import.meta.dirname, '..', 'data');

const errores: string[] = [];
const avisos: string[] = [];

/** Lee y valida un archivo. Devuelve undefined si no existe (y no es obligatorio) o si es inválido. */
function cargar<T>(archivo: string, esquema: z.ZodType<T>, obligatorio = false): T | undefined {
  const ruta = join(DIR_DATOS, archivo);
  if (!existsSync(ruta)) {
    if (obligatorio) errores.push(`${archivo}: no existe y es obligatorio`);
    return undefined;
  }

  let contenido: unknown;
  try {
    contenido = JSON.parse(readFileSync(ruta, 'utf8'));
  } catch (error) {
    errores.push(`${archivo}: no es JSON válido (${(error as Error).message})`);
    return undefined;
  }

  const resultado = esquema.safeParse(contenido);
  if (!resultado.success) {
    for (const problema of resultado.error.issues) {
      const donde = problema.path.length > 0 ? problema.path.join('.') : '(raíz)';
      errores.push(`${archivo} → ${donde}: ${problema.message}`);
    }
    return undefined;
  }
  return resultado.data;
}

// ---------- 1. Cada archivo contra su esquema ----------

const catalogo = cargar('tecnologias.json', Catalogo, true);
const historial = cargar('historial.json', Historial);
const rankings = cargar('rankings.json', Rankings);
const resumen = cargar('resumen.json', Resumen);

const dirSemanas = join(DIR_DATOS, 'semanas');
const archivosSemanas = existsSync(dirSemanas)
  ? readdirSync(dirSemanas).filter((a) => a.endsWith('.json')).sort()
  : [];
const fotos = archivosSemanas.map((archivo) => ({
  archivo,
  foto: cargar(`semanas/${archivo}`, FotoSemanal),
}));

// ---------- 2. Coherencia entre archivos ----------

if (catalogo) {
  const idsActuales = new Set(catalogo.tecnologias.map((t) => t.id));

  /** Los rankings y el resumen describen el presente: solo pueden nombrar tecnologías del catálogo. */
  const exigirEnCatalogo = (archivo: string, ids: Iterable<string>) => {
    for (const id of ids) {
      if (!idsActuales.has(id)) errores.push(`${archivo}: la tecnología "${id}" no está en tecnologias.json`);
    }
  };
  /** El historial y las fotos viejas pueden conservar tecnologías que se quitaron: solo se avisa. */
  const avisarSiNoEstaEnCatalogo = (archivo: string, ids: Iterable<string>) => {
    for (const id of ids) {
      if (!idsActuales.has(id)) avisos.push(`${archivo}: "${id}" ya no está en tecnologias.json (dato histórico)`);
    }
  };

  if (rankings) exigirEnCatalogo('rankings.json', Object.keys(rankings.tecnologias));
  if (resumen) exigirEnCatalogo('resumen.json', [...resumen.masCrecieron, ...resumen.masCayeron].map((d) => d.id));
  if (historial) avisarSiNoEstaEnCatalogo('historial.json', Object.keys(historial.series));
  for (const { archivo, foto } of fotos) {
    if (foto) avisarSiNoEstaEnCatalogo(`semanas/${archivo}`, Object.keys(foto.datos));
  }
}

// El nombre de cada foto tiene que coincidir con su semana.
for (const { archivo, foto } of fotos) {
  if (foto && basename(archivo, '.json') !== foto.semana) {
    errores.push(`semanas/${archivo}: el campo "semana" dice ${foto.semana}`);
  }
}

// Todos los archivos "actuales" tienen que hablar de la misma semana.
const ultimaFoto = archivosSemanas.at(-1)?.replace('.json', '');
const semanasActuales: Record<string, string | undefined> = {
  'historial.json (última semana)': historial?.semanas.at(-1),
  'rankings.json': rankings?.semana,
  'resumen.json': resumen?.semana,
  'semanas/ (última foto)': ultimaFoto,
};
const semanasDistintas = new Set(Object.values(semanasActuales).filter(Boolean));
if (semanasDistintas.size > 1) {
  const detalle = Object.entries(semanasActuales)
    .filter(([, semana]) => semana)
    .map(([archivo, semana]) => `${archivo}=${semana}`)
    .join(', ');
  errores.push(`Los archivos no coinciden en la semana actual: ${detalle}`);
}

// ---------- Resultado ----------

const revisados = 1 + [historial, rankings, resumen].filter(Boolean).length + fotos.length;
for (const aviso of avisos) console.warn(`⚠ ${aviso}`);

if (errores.length > 0) {
  for (const error of errores) console.error(`✖ ${error}`);
  console.error(`\nValidación fallida: ${errores.length} error(es).`);
  process.exit(1);
}

console.log(`✔ Datos válidos (${revisados} archivo(s) revisados, ${catalogo?.tecnologias.length ?? 0} tecnologías).`);
