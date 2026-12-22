import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Botte de pluie enfant — tige haute, reflet brillant, poignées, semelle lug. */
export function BottePluie({ color, title = 'Botte de pluie' }: IllustrationProps) {
  const light = tint(color, 0.46);
  const dark = shade(color, 0.76);
  const deep = shade(color, 0.54);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle lug */}
      <path
        d="M26 112 H204 C210 112 214 116 214 123 C214 131 206 137 196 137 H34 C25 137 20 131 20 123 C20 117 22 113 26 112 Z"
        fill={deep}
      />
      <path d="M24 118 C70 123 160 123 212 118" stroke={light} strokeWidth="2" fill="none" opacity="0.35" />
      {[34, 56, 78, 100, 122, 144, 166, 188].map((x) => (
        <line key={x} x1={x} y1="131" x2={x} y2="137" stroke={deep} strokeWidth="2" opacity="0.5" />
      ))}
      {/* Tige */}
      <path
        d="M40 112 L40 37 C40 30 44 26 51 26 H86 C93 26 97 31 99 39 C103 55 111 71 127 85 C149 103 177 109 200 111 L200 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Intérieur de l'ouverture */}
      <path d="M47 31 C61 35 77 34 91 29 L93 41 C78 46 60 46 47 41 Z" fill={deep} />
      {/* Bandeau coloré */}
      <path d="M40 40 C58 46 79 44 97 38 L100 50 C80 56 58 58 40 52 Z" fill={light} opacity="0.85" />
      {/* Poignées */}
      <path d="M31 28 C31 23 36 22 39 26 L41 38 L34 40 Z" fill={dark} stroke={deep} strokeWidth="1" />
      <path d="M95 28 C98 23 103 24 103 29 L101 40 L95 39 Z" fill={dark} stroke={deep} strokeWidth="1" />
      {/* Reflet brillant */}
      <path d="M58 56 C57 72 63 88 78 98 C68 88 64 72 65 58 Z" fill={tint(color, 0.72)} opacity="0.55" />
      {/* Bout et coutures */}
      <path d="M160 94 C156 101 155 107 157 112" stroke={dark} strokeWidth="2" fill="none" />
      <path d="M160 94 C176 98 194 103 200 111" stroke={dark} strokeWidth="2" fill="none" />
      <path d="M172 103 C180 105 188 107 194 109" stroke={tint(color, 0.6)} strokeWidth="2" fill="none" opacity="0.6" strokeLinecap="round" />
    </ShoeSvg>
  );
}
