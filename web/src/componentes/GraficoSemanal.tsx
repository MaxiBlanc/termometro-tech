import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts';
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';
import { fechaBreve, periodo } from '../lib/formato';
import estilos from './GraficoSemanal.module.css';

export type SerieDelGrafico = {
  id: string;
  nombre: string;
  color: string;
  valores: (number | null)[];
};

type Props = {
  semanas: string[];
  series: SerieDelGrafico[];
  formato: (n: number | null) => string;
  /** Describe el gráfico para lectores de pantalla. */
  descripcion: string;
};

/**
 * Líneas semanales (una por serie) con cursor y tooltip. Un solo eje Y: para comparar
 * tecnologías de tamaños muy distintos se usa la escala "base 100", no un segundo eje.
 */
export function GraficoSemanal({ semanas, series, formato, descripcion }: Props) {
  // Recharts quiere una fila por punto del eje X: { semana, react: 123, vue: 456 }.
  const filas = useMemo(
    () => semanas.map((semana, i) => Object.fromEntries([['semana', semana], ...series.map((s) => [s.id, s.valores[i] ?? null])])),
    [semanas, series],
  );

  return (
    <figure className={estilos.figura}>
      <figcaption className="solo-lectores">{descripcion}</figcaption>
      {series.length > 1 && (
        <ul className={estilos.leyenda} aria-hidden="true">
          {series.map((s) => (
            <li key={s.id}>
              <span className={estilos.muestra} style={{ background: s.color }} />
              {s.nombre}
            </li>
          ))}
        </ul>
      )}
      <div className={estilos.lienzo} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filas} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--linea)" strokeDasharray="0" />
            <XAxis
              dataKey="semana"
              tickFormatter={fechaBreve}
              tick={{ fill: 'var(--tinta-suave)', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--neutro)' }}
              minTickGap={32}
            />
            <YAxis
              tickFormatter={(v: number) => formato(v)}
              tick={{ fill: 'var(--tinta-suave)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={64}
            />
            <Tooltip content={(props) => <Detalle {...props} series={series} formato={formato} />} cursor={{ stroke: 'var(--neutro)' }} />
            {series.map((s) => (
              <Line
                key={s.id}
                dataKey={s.id}
                name={s.nombre}
                stroke={s.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--superficie)' }}
                isAnimationActive={false}
                connectNulls={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

function Detalle({
  active,
  payload,
  label,
  series,
  formato,
}: TooltipContentProps<ValueType, NameType> & { series: SerieDelGrafico[]; formato: Props['formato'] }) {
  if (!active || !payload?.length || typeof label !== 'string') return null;
  // Ordenado de mayor a menor, para leerlo igual que las líneas de arriba a abajo.
  const valores = series
    .map((s) => {
      const valor = payload.find((p) => p.dataKey === s.id)?.value;
      return { ...s, valor: typeof valor === 'number' ? valor : null };
    })
    .sort((a, b) => (b.valor ?? -Infinity) - (a.valor ?? -Infinity));
  return (
    <div className={estilos.detalle}>
      <p className={estilos.semana}>Semana del {periodo(label)}</p>
      <ul>
        {valores.map((s) => (
          <li key={s.id}>
            <span className={estilos.muestra} style={{ background: s.color }} />
            <span>{s.nombre}</span>
            <span className="cifras">{formato(s.valor)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
