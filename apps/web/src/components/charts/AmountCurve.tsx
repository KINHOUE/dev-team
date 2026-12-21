import { useLayoutEffect, useRef, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

/**
 * Tracé lissé passant par tous les points (interpolation cubique monotone) :
 * la courbe ne dépasse jamais les valeurs réelles, donc ne passe pas sous zéro.
 */
function smoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  const n = points.length;
  let d = `M${points[0].x},${points[0].y}`;
  if (n === 1) return d;

  const slopes = points
    .slice(1)
    .map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === n - 1) return slopes[n - 2];
    const before = slopes[i - 1];
    const after = slopes[i];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });

  for (let i = 0; i < n - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const third = (b.x - a.x) / 3;
    d += ` C${a.x + third},${a.y + tangents[i] * third} ${b.x - third},${b.y - tangents[i + 1] * third} ${b.x},${b.y}`;
  }
  return d;
}

/** Mini-courbe d'aperçu, sans axe ni texte : montre seulement la tendance. */
export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const width = 100;
  const height = 32;
  const inset = 3;
  const max = Math.max(1, ...values);
  const points = values.map((value, i) => ({
    x: values.length > 1 ? (i / (values.length - 1)) * width : width / 2,
    y: height - inset - (value / max) * (height - inset * 2),
  }));
  const line = smoothPath(points);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="block h-8 w-full"
      aria-hidden="true"
    >
      <path d={`${line} L${width},${height} L0,${height} Z`} style={{ fill: color }} opacity={0.15} />
      <path
        d={line}
        fill="none"
        style={{ stroke: color }}
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Largeur approximative (px) d'un montant en 13 px semi-gras. */
function textWidth(text: string): number {
  return [...text].reduce((sum, char) => sum + (/\s|[.,]/.test(char) ? 4 : 7.6), 0);
}

interface AmountCurveProps {
  labels: string[];
  values: number[];
  color: string;
  /** Montant écrit sur chaque point. */
  formatPoint: (value: number) => string;
  /** Variante courte, utilisée quand l'écran est trop étroit. */
  formatPointShort: (value: number) => string;
  ariaLabel: string;
}

/**
 * Courbe d'une seule série, montant écrit sur chaque point. Le SVG est dessiné
 * à la largeur réelle du conteneur : le texte garde sa taille sur mobile.
 */
export default function AmountCurve({
  labels,
  values,
  color,
  formatPoint,
  formatPointShort,
  ariaLabel,
}: AmountCurveProps) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const height = 240;
  const full = values.map(formatPoint);
  // Marges latérales : la moitié du premier/dernier montant doit tenir dans le cadre.
  const pad = {
    top: 34,
    right: Math.max(18, textWidth(full[full.length - 1] ?? '') / 2 + 2),
    bottom: 50,
    left: Math.max(18, textWidth(full[0] ?? '') / 2 + 2),
  };
  const plotWidth = Math.max(0, width - pad.left - pad.right);
  const plotHeight = height - pad.top - pad.bottom;
  const baseline = pad.top + plotHeight;
  const max = Math.max(1, ...values);
  const gap = values.length > 1 ? plotWidth / (values.length - 1) : plotWidth;
  const points = values.map((value, i) => ({
    x: values.length > 1 ? pad.left + i * gap : pad.left + plotWidth / 2,
    y: baseline - (value / max) * plotHeight,
  }));

  // Montants complets tant que deux voisins ne se touchent pas, sinon version courte.
  const fits = full.every(
    (text, i) => i === 0 || (textWidth(full[i - 1]) + textWidth(text)) / 2 + 4 <= gap,
  );
  const texts = fits ? full : values.map(formatPointShort);
  const line = smoothPath(points);

  // Dans un creux, la courbe remonte de chaque côté : le montant se lit mieux dessous.
  const isBelow = (i: number) => {
    const neighbours = [values[i - 1], values[i + 1]].filter((v) => v !== undefined);
    return (
      values[i] === 0 ||
      (neighbours.every((v) => values[i] <= v) && neighbours.some((v) => values[i] < v))
    );
  };

  return (
    <div ref={container} className="w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} className="block" role="img" aria-label={ariaLabel}>
          {[0, 0.5, 1].map((ratio) => (
            <line
              key={ratio}
              x1={0}
              x2={width}
              y1={baseline - ratio * plotHeight}
              y2={baseline - ratio * plotHeight}
              style={{ stroke: 'rgb(var(--ds-border))' }}
              strokeDasharray={ratio === 0 ? undefined : '3 4'}
            />
          ))}
          {points.length > 1 && (
            <path
              d={`${line} L${points[points.length - 1].x},${baseline} L${points[0].x},${baseline} Z`}
              style={{ fill: color }}
              opacity={0.15}
            />
          )}
          <path
            d={line}
            fill="none"
            style={{ stroke: color }}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((point, i) => (
            <g key={labels[i]}>
              <circle
                cx={point.x}
                cy={point.y}
                r={5}
                style={{ fill: color, stroke: 'rgb(var(--ds-surface))' }}
                strokeWidth={2}
              />
              <text
                x={point.x}
                y={isBelow(i) ? point.y + 22 : point.y - 13}
                textAnchor="middle"
                fontSize={13}
                fontWeight={600}
                paintOrder="stroke"
                strokeWidth={4}
                strokeLinejoin="round"
                style={{ fill: 'rgb(var(--ds-text))', stroke: 'rgb(var(--ds-surface))' }}
              >
                {texts[i]}
              </text>
              <text
                x={point.x}
                y={height - 8}
                textAnchor="middle"
                fontSize={12}
                style={{ fill: 'rgb(var(--ds-text-muted))' }}
              >
                {labels[i]}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
