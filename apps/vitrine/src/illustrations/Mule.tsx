import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Mule femme — dos ouvert, bout fermé, petit talon, boucle. */
export function Mule({ color, title = 'Mule' }: IllustrationProps) {
  const light = tint(color, 0.5);
  const pale = tint(color, 0.76);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.64);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle + petit talon */}
      <path
        d="M58 112 H200 C206 112 210 108 213 103 C214 111 210 118 200 120 L86 121 L84 129 C84 130.3 83 131 82 131 H69 C65 131 63 128 63 124 L60 118 Z"
        fill={deep}
      />
      <path d="M64 114 H198" stroke={light} strokeWidth="1.3" opacity="0.45" fill="none" />
      {/* Empeigne (dos ouvert) */}
      <path
        d="M60 112 C58 99 61 88 70 82 C84 73 105 71 123 79 C145 89 168 99 196 103 C203 104 205 108 203 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Intérieur visible à l'arrière */}
      <path d="M62 88 C74 78 92 74 108 77 C94 82 78 88 66 96 Z" fill={dark} opacity="0.8" />
      <path d="M64 88 C78 78 96 74 112 79" stroke={light} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* Boucle */}
      <g transform="rotate(16 142 95)">
        <rect x="134" y="90" width="16" height="11" rx="1.5" fill={pale} stroke={deep} strokeWidth="1.2" />
        <rect x="138" y="93" width="8" height="5" rx="1" fill={dark} />
      </g>
      {/* Coutures */}
      <path d="M112 82 C130 88 152 98 176 104" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" fill="none" opacity="0.7" />
      <path d="M74 84 C77 90 80 96 84 100" stroke={light} strokeWidth="1" strokeDasharray="2 3" fill="none" opacity="0.6" />
    </ShoeSvg>
  );
}
