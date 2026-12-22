import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Escarpin femme — talon aiguille, bout effilé, ligne basse. */
export function Escarpin({ color, title = 'Escarpin' }: IllustrationProps) {
  const light = tint(color, 0.5);
  const dark = shade(color, 0.76);
  const deep = shade(color, 0.55);
  const line = shade(color, 0.66);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Talon aiguille */}
      <path d="M46 110 L62 114 L56 141 L49 141 Z" fill={deep} />
      <path d="M52 118 L56 136" stroke={light} strokeWidth="1.2" opacity="0.35" fill="none" />
      {/* Semelle et cambrure */}
      <path
        d="M32 107 C50 114 84 119 126 119 C160 119 188 113 210 103 L211 107 L196 117 C170 124 132 126 96 124 L64 120 L62 113 Z"
        fill={deep}
      />
      {/* Empeigne */}
      <path
        d="M35 108 C33 97 37 86 48 80 C60 74 74 75 86 81 C102 89 122 100 150 107 C172 112 194 109 210 102 L208 109 C192 113 170 114 150 114 L60 115 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Chaussant (intérieur) */}
      <path d="M50 82 C62 78 74 80 84 85 C74 88 62 88 52 86 Z" fill={deep} opacity="0.85" />
      <path d="M51 81 C62 78 74 80 83 84" stroke={light} strokeWidth="1.6" fill="none" opacity="0.55" strokeLinecap="round" />
      {/* Contrefort */}
      <path d="M46 82 C41 90 39 100 40 108" stroke={dark} strokeWidth="2" fill="none" />
      <path d="M49 84 C44 92 43 100 44 107" stroke={light} strokeWidth="1" strokeDasharray="2 3" fill="none" opacity="0.7" />
      {/* Couture de vampire */}
      <path d="M120 96 C104 92 92 88 82 84" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" fill="none" opacity="0.7" />
      {/* Reflet de bout */}
      <path d="M170 108 C184 108 196 105 204 101" stroke={light} strokeWidth="1.4" fill="none" opacity="0.6" strokeLinecap="round" />
    </ShoeSvg>
  );
}
