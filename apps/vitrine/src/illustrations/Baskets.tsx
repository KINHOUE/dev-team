import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Baskets homme — trainer épais, panneaux superposés, semelle crantée. */
export function Baskets({ color, title = 'Baskets' }: IllustrationProps) {
  const light = tint(color, 0.42);
  const pale = tint(color, 0.68);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle crantée */}
      <path
        d="M20 110 H204 C210 110 214 115 214 122 C214 130 207 134 197 134 H37 C26 134 20 128 20 120 Z"
        fill={tint(color, 0.55)}
        stroke={line}
        strokeWidth="1.3"
      />
      <path d="M22 130 H212" stroke={deep} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
      {[44, 68, 92, 116, 140, 164, 188].map((x) => (
        <line key={x} x1={x} y1="127" x2={x} y2="134" stroke={deep} strokeWidth="1.5" opacity="0.4" />
      ))}
      {/* Empeigne */}
      <path
        d="M33 110 C30 92 38 74 56 66 C70 60 85 62 98 70 L116 61 C136 53 160 59 178 79 C188 91 198 97 204 101 C207 105 206 110 204 110 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Col + languette */}
      <path d="M90 68 C98 60 112 58 124 62 L120 76 L96 78 Z" fill={dark} />
      {/* Bout pare-pierre */}
      <path
        d="M158 86 C174 92 194 98 204 102 C207 105 206 110 204 110 L152 110 C148 102 150 91 158 86 Z"
        fill={dark}
        opacity="0.85"
        stroke={deep}
        strokeWidth="1"
      />
      {/* Panneau latéral + bande */}
      <path d="M64 100 C90 92 114 82 132 72 L146 86 C124 98 98 108 76 110 Z" fill={dark} opacity="0.7" />
      <path d="M78 98 C98 92 114 84 130 76" stroke={light} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Talon */}
      <path d="M33 110 C30 94 36 78 48 69 L60 78 C53 88 51 100 53 110 Z" fill={deep} opacity="0.65" />
      <path d="M42 64 L50 60 L53 68 L46 71 Z" fill={light} />
      {/* Lacets + œillets */}
      {[
        [112, 67, 120, 78],
        [122, 64, 130, 75],
        [132, 66, 140, 77],
        [142, 70, 150, 81],
      ].map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={pale} strokeWidth="2.4" strokeLinecap="round" />
      ))}
      {[
        [112, 67],
        [122, 64],
        [132, 66],
        [142, 70],
        [120, 78],
        [130, 75],
        [140, 77],
        [150, 81],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill={deep} />
      ))}
      {/* Couture */}
      <path
        d="M36 106 H198"
        stroke={light}
        strokeWidth="1.2"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
    </ShoeSvg>
  );
}
