/**
 * Esquemas de los archivos JSON de data/.
 *
 * Son la única fuente de verdad sobre la forma de los datos:
 *  - los tipos de TypeScript se derivan de acá (ver tipos.ts), así no se desincronizan;
 *  - el script scripts/validar-datos.ts los usa para frenar el deploy si n8n sube algo roto.
 *
 * Convenciones:
 *  - Una "semana" se identifica por la fecha de su viernes (AAAA-MM-DD) y mide los
 *    7 días cerrados anteriores, de viernes a jueves, en UTC.
 *  - Las variaciones son proporciones: 0.052 significa +5,2 %.
 *  - null significa "sin dato" (la fuente falló o el dato no existe), nunca cero.
 */
import { z } from 'zod';

// ---------- Piezas comunes ----------

const MS_POR_DIA = 86_400_000;

/** Fecha sin hora, formato AAAA-MM-DD. */
export const Fecha = z.iso.date();

/** Fecha y hora ISO 8601 (la que devuelven npm y GitHub). */
export const FechaHora = z.iso.datetime({ offset: true });

/** Identificador corto en minúsculas: se usa en URLs y como clave en los JSON. */
export const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Debe ser un slug: minúsculas, números y guiones');

const Entero = z.number().int().nonnegative();
const EnteroONulo = Entero.nullable();

/** Suma (o resta) días a una fecha AAAA-MM-DD, sin depender de la zona horaria local. */
export function sumarDias(fecha: string, dias: number): string {
  return new Date(Date.parse(`${fecha}T00:00:00Z`) + dias * MS_POR_DIA).toISOString().slice(0, 10);
}

export function esViernes(fecha: string): boolean {
  return new Date(`${fecha}T00:00:00Z`).getUTCDay() === 5;
}

/** Semana: fecha de su viernes. */
export const Semana = Fecha.refine(esViernes, 'La semana se identifica por la fecha de un viernes');

/** Agrega un error de validación por cada elemento repetido de la lista. */
function verificarUnicos(valores: string[], ctx: z.RefinementCtx, ruta: string, descripcion: string) {
  const vistos = new Set<string>();
  valores.forEach((valor, i) => {
    if (vistos.has(valor)) {
      ctx.addIssue({ code: 'custom', path: [ruta, i], message: `${descripcion} repetido: "${valor}"` });
    }
    vistos.add(valor);
  });
}

// ---------- data/tecnologias.json (configuración que se edita a mano) ----------

export const Categoria = z.strictObject({
  id: Slug,
  nombre: z.string().min(1),
});

export const Tecnologia = z.strictObject({
  id: Slug,
  nombre: z.string().min(1),
  categoria: Slug,
  /** Nombre exacto del paquete en npm (puede tener scope, ej. @angular/core). */
  npm: z.string().regex(/^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/, 'Nombre de paquete npm inválido'),
  /** Repo en formato dueño/nombre, con el nombre actual (no uno viejo que redirige). */
  github: z.string().regex(/^[\w.-]+\/[\w.-]+$/, 'Debe tener el formato dueño/repo'),
  descripcion: z.string().min(1),
});

export const Catalogo = z
  .strictObject({
    categorias: z.array(Categoria).min(1),
    tecnologias: z.array(Tecnologia).min(1),
  })
  .superRefine((catalogo, ctx) => {
    verificarUnicos(catalogo.categorias.map((c) => c.id), ctx, 'categorias', 'id de categoría');
    verificarUnicos(catalogo.tecnologias.map((t) => t.id), ctx, 'tecnologias', 'id de tecnología');
    verificarUnicos(catalogo.tecnologias.map((t) => t.npm), ctx, 'tecnologias', 'paquete npm');

    const categoriasValidas = new Set(catalogo.categorias.map((c) => c.id));
    catalogo.tecnologias.forEach((t, i) => {
      if (!categoriasValidas.has(t.categoria)) {
        ctx.addIssue({
          code: 'custom',
          path: ['tecnologias', i, 'categoria'],
          message: `La categoría "${t.categoria}" no existe en "categorias"`,
        });
      }
    });
  });

// ---------- data/semanas/AAAA-MM-DD.json (foto de una semana) ----------

/** Métricas de una tecnología en una semana. */
export const Metricas = z.strictObject({
  /** Descargas de npm en los 7 días de la semana. */
  descargas: EnteroONulo,
  estrellas: EnteroONulo,
  forks: EnteroONulo,
  /** Solo issues (GitHub mezcla issues y PRs en open_issues_count; acá van separados). */
  issuesAbiertos: EnteroONulo,
  prsAbiertos: EnteroONulo,
  /** Commits en la rama principal durante los últimos 30 días. */
  commits30d: EnteroONulo,
  /** Versión marcada como "latest" en npm. */
  version: z.string().min(1).nullable(),
  /** Fecha del último release de GitHub (sin prereleases). null si el repo no usa Releases. */
  fechaRelease: FechaHora.nullable(),
  /** Último push al repo. */
  ultimoPush: FechaHora.nullable(),
  archivado: z.boolean().nullable(),
});

export const FuenteDeError = z.enum(['npm', 'github', 'gemini']);

export const ErrorDeCarga = z.strictObject({
  /** id de la tecnología afectada, o null si el error es general (ej. Gemini). */
  id: Slug.nullable(),
  fuente: FuenteDeError,
  mensaje: z.string().min(1),
});

export const FotoSemanal = z
  .strictObject({
    semana: Semana,
    periodo: z.strictObject({ desde: Fecha, hasta: Fecha }),
    generadoEn: FechaHora,
    datos: z.record(Slug, Metricas),
    errores: z.array(ErrorDeCarga),
  })
  .superRefine((foto, ctx) => {
    // La semana del viernes V mide del viernes anterior (V-7) al jueves (V-1).
    if (foto.periodo.desde !== sumarDias(foto.semana, -7) || foto.periodo.hasta !== sumarDias(foto.semana, -1)) {
      ctx.addIssue({
        code: 'custom',
        path: ['periodo'],
        message: `Para la semana ${foto.semana} el período debe ser ${sumarDias(foto.semana, -7)} a ${sumarDias(foto.semana, -1)}`,
      });
    }
  });

// ---------- data/historial.json (series semanales consolidadas) ----------

export const Serie = z.strictObject({
  descargas: z.array(EnteroONulo),
  /** Empieza en null: GitHub no da historial de estrellas, se acumula semana a semana. */
  estrellas: z.array(EnteroONulo),
});

export const Historial = z
  .strictObject({
    /** Semanas en orden, consecutivas y sin huecos. El índice i de cada serie corresponde a semanas[i]. */
    semanas: z.array(Semana),
    series: z.record(Slug, Serie),
  })
  .superRefine((historial, ctx) => {
    historial.semanas.forEach((semana, i) => {
      const anterior = historial.semanas[i - 1];
      if (anterior !== undefined && semana !== sumarDias(anterior, 7)) {
        ctx.addIssue({
          code: 'custom',
          path: ['semanas', i],
          message: `Las semanas deben ser consecutivas: después de ${anterior} va ${sumarDias(anterior, 7)}`,
        });
      }
    });
    for (const [id, serie] of Object.entries(historial.series)) {
      for (const campo of ['descargas', 'estrellas'] as const) {
        if (serie[campo].length !== historial.semanas.length) {
          ctx.addIssue({
            code: 'custom',
            path: ['series', id, campo],
            message: `Tiene ${serie[campo].length} valores y debería tener ${historial.semanas.length} (uno por semana)`,
          });
        }
      }
    }
  });

// ---------- data/rankings.json (estado actual, alimenta Inicio, Rankings y Fichas) ----------

export const EntradaRanking = Metricas.extend({
  /** Descargas vs. la semana anterior. */
  variacionSemanal: z.number().nullable(),
  /** Descargas vs. 4 semanas atrás. */
  variacionMensual: z.number().nullable(),
  /** Estrellas ganadas en la última semana. Puede ser negativo. */
  estrellasGanadas: z.number().int().nullable(),
});

export const Rankings = z.strictObject({
  semana: Semana,
  generadoEn: FechaHora,
  tecnologias: z.record(Slug, EntradaRanking),
});

// ---------- data/resumen.json (resumen semanal de la IA) ----------

export const Destacado = z.strictObject({
  id: Slug,
  variacion: z.number(),
});

export const Resumen = z.strictObject({
  semana: Semana,
  generadoEn: FechaHora,
  /** Modelo de Gemini usado, o null si el resumen no se pudo generar. */
  modelo: z.string().min(1).nullable(),
  /** Texto en español; null si Gemini falló (la web oculta ese bloque). */
  texto: z.string().min(1).nullable(),
  masCrecieron: z.array(Destacado).max(5),
  masCayeron: z.array(Destacado).max(5),
});
