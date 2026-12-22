import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Sneaker homme — basse, lacets, bout gomme, semelle épaisse. */
export function Sneaker({ color, title = 'Sneaker' }: IllustrationProps) {
  const light = tint(color, 0.4);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle midsole + outsole */}
      <path
        d="M22 112 H202 C208 112 212 116 212 122 C212 128 207 132 198 132 H38 C28 132 22 127 22 120 Z"
        fill={pale}
        stroke={line}
        strokeWidth="1.3"
      />
      <path d="M24 128 H210" stroke={deep} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      {/* Empeigne */}
      <path
        d="M34 112 C31 94 37 76 53 67 C65 60 80 62 92 69 L110 62 C132 53 158 61 176 81 C186 92 196 98 202 102 C205 105 205 110 202 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Col rembourré + languette */}
      <path d="M84 68 C92 60 104 58 114 62 L110 74 L92 76 Z" fill={dark} />
      <path d="M108 62 C118 56 132 56 144 62 L140 76 L112 76 Z" fill={dark} opacity="0.75" />
      {/* Bout en gomme */}
      <path
        d="M162 86 C178 92 194 98 202 103 C205 106 205 110 202 112 L156 112 C152 103 154 92 162 86 Z"
        fill={pale}
        stroke={deep}
        strokeWidth="1.2"
      />
      {/* Bande latérale */}
      <path d="M60 98 C84 90 106 80 126 70 L138 82 C116 92 94 102 74 108 Z" fill={dark} opacity="0.9" />
      <path d="M72 98 C92 92 110 84 126 76" stroke={light} strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.85" />
      {/* Talon */}
      <path d="M34 112 C31 96 36 80 46 71 L58 79 C51 89 49 100 51 112 Z" fill={deep} opacity="0.6" />
      {/* Couture */}
      <path
        d="M38 107 H196"
        stroke={light}
        strokeWidth="1.2"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
      {/* Lacets + œillets */}
      {[
        [110, 68, 118, 78],
        [120, 66, 128, 76],
        [130, 68, 138, 78],
        [140, 72, 148, 82],
      ].map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={pale} strokeWidth="2.2" strokeLinecap="round" />
      ))}
      {[
        [110, 68],
        [120, 66],
        [130, 68],
        [140, 72],
        [118, 78],
        [128, 76],
        [138, 78],
        [148, 82],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill={deep} />
      ))}
    </ShoeSvg>
  );
}
