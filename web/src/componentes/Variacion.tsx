import { variacion } from '../lib/formato';
import { tendencia } from '../lib/temperatura';
import estilos from './Variacion.module.css';

const SIMBOLO = { sube: '▲', baja: '▼', estable: '', 'sin-dato': '' } as const;
const DESCRIPCION = { sube: 'subió', baja: 'bajó', estable: 'estable', 'sin-dato': 'sin dato' } as const;

/** Variación porcentual con signo, flecha y color. La flecha evita depender solo del color. */
export function Variacion({ valor }: { valor: number | null }) {
  const t = tendencia(valor);
  return (
    <span className={`cifras ${estilos.variacion} ${estilos[t]}`} title={DESCRIPCION[t]}>
      {SIMBOLO[t] && (
        <span className={estilos.flecha} aria-hidden="true">
          {SIMBOLO[t]}
        </span>
      )}
      {variacion(valor)}
    </span>
  );
}
