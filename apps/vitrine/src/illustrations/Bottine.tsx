import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Bottine homme — tige montante, lacets, bout rapporté, talon. */
export function Bottine({ color, title = 'Bottine' }: IllustrationProps) {
  const light = tint(color, 0.42);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle + talon */}
      <path
        d="M22 112 H201 C206 112 209 108 212 103 C214 111 210 119 200 121 L70 123 L68 133 H34 C28 133 24 129 24 123 Z"
        fill={deep}
      />
      <path d="M28 113 H200" stroke={light} strokeWidth="1.2" opacity="0.45" fill="none" />
      {/* Tige */}
      <path
        d="M32 112 L32 56 C32 49 36 45 43 45 H80 C88 45 93 49 96 57 C102 70 114 81 132 90 C154 100 180 104 200 106 C205 108 205 112 203 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Revers de tige */}
      <path d="M32 53 C46 58 68 58 90 51 L95 62 C72 68 48 68 32 63 Z" fill={dark} />
      <path d="M38 49 C52 52 70 52 86 48 L89 55 C72 59 52 59 38 55 Z" fill={deep} />
      {/* Contrefort */}
      <path d="M32 112 L32 60 C36 76 40 94 44 112 Z" fill={dark} opacity="0.65" />
      {/* Bout rapporté */}
      <path d="M166 96 C180 99 196 100 202 107 L202 112 L158 112 C156 105 159 98 166 96 Z" fill={dark} opacity="0.55" />
      {/* Montage lacets */}
      <path d="M84 48 C90 48 95 53 98 60 C104 72 116 83 132 91 L126 100 C106 90 92 78 84 62 Z" fill={dark} opacity="0.4" />
      {/* Lacets + œillets */}
      {[
        [86, 56, 100, 60],
        [88, 64, 104, 68],
        [92, 72, 110, 77],
        [98, 80, 118, 86],
      ].map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={pale} strokeWidth="2.2" strokeLinecap="round" />
      ))}
      {[
        [86, 56],
        [88, 64],
        [92, 72],
        [98, 80],
        [100, 60],
        [104, 68],
        [110, 77],
        [118, 86],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill={deep} />
      ))}
      {/* Coutures */}
      <path
        d="M41 58 C43 78 46 96 50 109"
        stroke={light}
        strokeWidth="1.1"
        strokeDasharray="2 4"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M38 108 H198"
        stroke={light}
        strokeWidth="1.3"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
    </ShoeSvg>
  );
}
