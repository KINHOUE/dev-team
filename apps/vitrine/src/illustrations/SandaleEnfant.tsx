import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Sandale enfant — semelle épaisse, brides larges, boucle, bout rembourré. */
export function SandaleEnfant({ color, title = 'Sandale enfant' }: IllustrationProps) {
  const light = tint(color, 0.46);
  const pale = tint(color, 0.74);
  const dark = shade(color, 0.76);
  const deep = shade(color, 0.55);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle épaisse */}
      <path
        d="M22 112 H198 C208 112 213 118 211 129 C209 136 201 137 197 137 H42 C30 137 22 130 22 121 Z"
        fill={tint(color, 0.35)}
        stroke={deep}
        strokeWidth="1.3"
      />
      <path d="M24 130 C70 136 160 136 208 130" stroke={deep} strokeWidth="3" fill="none" opacity="0.8" />
      <path d="M27 111 C80 114 150 114 196 110" stroke={deep} strokeWidth="2.2" fill="none" />
      {/* Contrefort + bride de talon */}
      <path d="M30 111 C32 93 40 81 53 75 L66 85 C56 91 51 101 51 111 Z" fill={color} stroke={line} strokeWidth="1.2" />
      <path d="M51 111 C53 97 61 87 73 83 L82 93 C74 97 68 104 66 112 Z" fill={dark} />
      {/* Bride de milieu + boucle */}
      <path
        d="M90 112 C97 93 114 84 132 88 L134 100 C122 98 112 102 108 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      <rect x="112" y="87" width="13" height="10" rx="1.5" fill={pale} stroke={deep} strokeWidth="1" />
      <path d="M117 89 V95" stroke={deep} strokeWidth="1" />
      {/* Bride de bout */}
      <path
        d="M142 112 C146 94 162 85 180 88 C193 90 202 99 203 108 L199 112 Z"
        fill={dark}
        stroke={deep}
        strokeWidth="1"
      />
      <path d="M156 93 C168 90 180 92 189 98" stroke={light} strokeWidth="1.4" strokeDasharray="2 3" fill="none" opacity="0.8" />
      <path d="M192 100 C200 102 206 106 207 112" stroke={light} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M40 84 C36 92 34 101 35 110" stroke={light} strokeWidth="1.1" strokeDasharray="2 4" fill="none" opacity="0.7" />
    </ShoeSvg>
  );
}
