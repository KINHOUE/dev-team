export interface LineSeries {
  name: string;
  color: string;
  values: (number | null)[];
}

interface LineChartProps {
  labels: string[];
  series: LineSeries[];
  formatValue?: (value: number) => string;
  height?: number;
  ariaLabel?: string;
}

/**
 * Courbe SVG multi-séries — une ligne par série, un point par étiquette.
 * Aucune dépendance : SVG brut, responsive via viewBox.
 */
export default function LineChart({
  labels,
  series,
  formatValue,
  height = 220,
  ariaLabel = 'Courbe',
}: LineChartProps) {
  const W = 720;
  const pad = { top: 14, right: 14, bottom: 28, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...series.flatMap((s) => s.values.filter((v): v is number => v !== null)));
  const xAt = (i: number) =>
    pad.left + (labels.length <= 1 ? plotW / 2 : (i / (labels.length - 1)) * plotW);
  const yAt = (v: number) => pad.top + plotH - Math.min(1, Math.max(0, v / max)) * plotH;
  const step = Math.max(1, Math.floor(labels.length / 6));

  return (
    <div role="img" aria-label={ariaLabel}>
      <svg viewBox={`0 0 ${W} ${height}`} className="block h-auto w-full">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const value = max * f;
          const y = yAt(value);
          return (
            <g key={f}>
              <line
                x1={pad.left}
                x2={W - pad.right}
                y1={y}
                y2={y}
                style={{ stroke: 'rgb(var(--ds-border))' }}
                strokeWidth={1}
                strokeDasharray={f === 0 ? undefined : '3 3'}
              />
              <text
                x={pad.left - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                style={{ fill: 'rgb(var(--ds-text-muted))' }}
              >
                {formatValue ? formatValue(Math.round(value)) : Math.round(value)}
              </text>
            </g>
          );
        })}
        {series.map((s) => {
          const runs: { start: number; points: number }[] = [];
          let current: { start: number; points: number } | null = null;
          s.values.forEach((v, i) => {
            if (v === null) {
              current = null;
              return;
            }
            if (!current) {
              current = { start: i, points: 0 };
              runs.push(current);
            }
            current.points += 1;
          });
          return (
            <g key={s.name}>
              {runs.map((run, ri) => (
                <polyline
                  key={ri}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={s.values
                    .slice(run.start, run.start + run.points)
                    .map((v, k) => `${xAt(run.start + k)},${yAt(v as number)}`)
                    .join(' ')}
                />
              ))}
              {s.values.map((v, i) =>
                v === null ? null : (
                  <circle key={i} cx={xAt(i)} cy={yAt(v)} r={2.5} fill={s.color} />
                ),
              )}
            </g>
          );
        })}
        {labels.map((label, i) =>
          i % step === 0 ? (
            <text
              key={`${label}-${i}`}
              x={xAt(i)}
              y={height - 8}
              textAnchor="middle"
              fontSize="10"
              style={{ fill: 'rgb(var(--ds-text-muted))' }}
            >
              {label}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
