import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Basket enfant — trapue, scratchs velcro, bouts ronds, semelle épaisse. */
export function BasketEnfant({ color, title = 'Basket enfant' }: IllustrationProps) {
  const light = tint(color, 0.46);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle épaisse */}
      <path
        d="M18 113 H203 C210 113 215 118 215 125 C215 133 208 138 198 138 H36 C25 138 18 131 18 123 Z"
        fill={tint(color, 0.55)}
        stroke={line}
        strokeWidth="1.3"
      />
      <path d="M20 134 H213" stroke={deep} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
      {[44, 68, 92, 116, 140, 164, 188].map((x) => (
        <line key={x} x1={x} y1="130" x2={x} y2="137" stroke={deep} strokeWidth="1.5" opacity="0.35" />
      ))}
      {/* Empeigne */}
      <path
        d="M29 113 C26 96 32 79 48 69 C62 61 78 63 92 72 L114 63 C138 54 164 62 181 82 C190 93 199 99 205 103 C208 106 207 113 204 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Col rembourré */}
      <path d="M84 71 C92 63 106 61 118 65 L114 79 L90 81 Z" fill={dark} />
      {/* Scratchs velcro */}
      <path d="M84 70 L134 63 L136 76 L88 85 Z" fill={dark} stroke={deep} strokeWidth="1" />
      <path d="M126 64 L136 63 L138 76 L128 77 Z" fill={light} />
      <path d="M110 80 L156 75 L158 88 L114 94 Z" fill={dark} stroke={deep} strokeWidth="1" />
      <path d="M148 76 L158 75 L160 88 L150 89 Z" fill={light} />
      {/* Bout */}
      <path
        d="M160 89 C176 95 196 101 205 104 C208 107 207 113 204 113 L154 113 C150 104 152 94 160 89 Z"
        fill={tint(color, 0.3)}
        stroke={deep}
        strokeWidth="1.1"
      />
      {/* Talon */}
      <path d="M29 113 C26 97 31 81 43 71 L56 80 C48 90 46 102 48 113 Z" fill={dark} opacity="0.65" />
      <path d="M40 67 L48 63 L52 71 L44 75 Z" fill={light} />
      {/* Coutures */}
      <path
        d="M34 108 H197"
        stroke={light}
        strokeWidth="1.2"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
    </ShoeSvg>
  );
}
