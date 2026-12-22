import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Derby homme — profil droit, lacets, bout rapporté, talon bas. */
export function Derby({ color, title = 'Derby' }: IllustrationProps) {
  const light = tint(color, 0.4);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle et talon */}
      <path
        d="M22 112 H201 C206 112 209 108 212 103 C214 111 210 119 200 121 L64 123 L62 131 C62 132.2 61 133 60 133 H31 C26 133 23 130 23 125 Z"
        fill={deep}
      />
      <path d="M28 113 H200" stroke={light} strokeWidth="1.2" opacity="0.5" fill="none" />
      {/* Empeigne */}
      <path
        d="M33 112 C31 96 34 80 42 69 C48 61 58 59 66 63 C74 67 82 66 90 62 C102 57 116 61 130 73 C148 89 168 100 190 103 C198 104 202 107 202 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Contrefort */}
      <path d="M33 112 C31 96 34 80 42 69 L54 72 C49 84 48 98 50 112 Z" fill={dark} opacity="0.75" />
      {/* Ouverture */}
      <path d="M56 67 C64 71 74 69 84 62 C78 75 67 79 58 74 Z" fill={deep} opacity="0.85" />
      {/* Montage des lacets */}
      <path d="M88 64 C100 59 113 63 126 73 L142 86 L131 98 L102 80 Z" fill={dark} opacity="0.55" />
      {/* Bout rapporté */}
      <path d="M167 95 C180 98 196 99 202 107 L202 112 L160 112 C158 105 161 98 167 95 Z" fill={dark} opacity="0.55" />
      {/* Coutures */}
      <path
        d="M37 107 C70 109 140 109 196 107"
        stroke={light}
        strokeWidth="1.3"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M167 95 C163 101 161 106 160 112" stroke={light} strokeWidth="1.2" fill="none" opacity="0.8" />
      <path
        d="M44 73 C40 84 39 98 41 110"
        stroke={light}
        strokeWidth="1.1"
        strokeDasharray="2 4"
        fill="none"
        opacity="0.7"
      />
      {/* Lacets */}
      {[
        [98, 66, 104, 77],
        [106, 68, 112, 79],
        [114, 72, 120, 83],
        [122, 76, 128, 87],
      ].map(([x1, y1, x2, y2]) => (
        <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={pale} strokeWidth="2" strokeLinecap="round" />
      ))}
      {[
        [98, 66],
        [106, 68],
        [114, 72],
        [122, 76],
        [104, 77],
        [112, 79],
        [120, 83],
        [128, 87],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill={deep} />
      ))}
    </ShoeSvg>
  );
}
