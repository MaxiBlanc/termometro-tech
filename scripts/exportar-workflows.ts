/**
 * Exporta del n8n local los workflows del proyecto (los que empiezan con "Termómetro ·")
 * a n8n/workflows/, listos para importar en otra instancia.
 *
 * Uso: npm run exportar-workflows   (con el contenedor "n8n" corriendo)
 *
 * Deja solo lo necesario para importar (id, nombre, nodos, conexiones y ajustes):
 * así los diffs muestran cambios reales y no metadatos de la instancia.
 * Las credenciales quedan como referencia (id y nombre), nunca con sus valores.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CONTENEDOR = 'n8n';
const PREFIJO = 'Termómetro · ';
const DESTINO = join(import.meta.dirname, '..', 'n8n', 'workflows');

interface WorkflowExportado {
  id: string;
  name: string;
  nodes: unknown[];
  connections: Record<string, unknown>;
  settings?: Record<string, unknown>;
}

/** "Termómetro · Subir archivos a GitHub" → "subir-archivos-a-github" */
function nombreDeArchivo(nombre: string): string {
  return nombre
    .slice(PREFIJO.length)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const salida = execFileSync('docker', ['exec', CONTENEDOR, 'n8n', 'export:workflow', '--all'], {
  encoding: 'utf8',
  maxBuffer: 50 * 1024 * 1024,
});
// El CLI imprime algunas líneas de log antes del JSON.
const workflows = JSON.parse(salida.slice(salida.indexOf('['))) as WorkflowExportado[];

mkdirSync(DESTINO, { recursive: true });
const propios = workflows.filter((w) => w.name.startsWith(PREFIJO));
for (const { id, name, nodes, connections, settings } of propios) {
  const archivo = `${nombreDeArchivo(name)}.json`;
  writeFileSync(join(DESTINO, archivo), `${JSON.stringify({ id, name, nodes, connections, settings }, null, 2)}\n`);
  console.log(`✔ ${name} → n8n/workflows/${archivo}`);
}
console.log(`${propios.length} workflow(s) exportados.`);
