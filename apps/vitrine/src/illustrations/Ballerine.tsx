import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Ballerine femme — plate, col en V, nœud sur le bout. */
export function Ballerine({ color, title = 'Ballerine' }: IllustrationProps) {
  const light = tint(color, 0.5);
  const dark = shade(color, 0.74);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.64);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle plate + petit talon */}
      <path
        d="M26 113 H200 C206 113 209 109 212 107 C213 113 209 118 198 120 L38 121 C30 121 26 118 26 113 Z"
        fill={deep}
      />
      <path d="M28 119 H46 V125 H31 C29 125 28 123 28 121 Z" fill={deep} />
      <path d="M30 114 H198" stroke={light} strokeWidth="1.3" opacity="0.5" fill="none" />
      {/* Empeigne */}
      <path
        d="M32 113 C30 99 37 86 52 80 C68 73 86 79 102 91 C124 103 156 107 196 107 C202 107 205 110 203 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Col en V */}
      <path d="M52 80 C68 76 85 83 101 93 C88 92 74 90 62 92 C56 89 53 84 52 80 Z" fill={deep} opacity="0.85" />
      <path d="M55 82 C68 78 84 84 98 92" stroke={light} strokeWidth="1.8" fill="none" opacity="0.6" strokeLinecap="round" />
      {/* Nœud */}
      <path d="M168 97 C160 88 150 90 152 98 C154 103 163 101 168 97 Z" fill={dark} stroke={deep} strokeWidth="0.8" />
      <path d="M168 97 C176 88 186 90 184 98 C182 103 173 101 168 97 Z" fill={dark} stroke={deep} strokeWidth="0.8" />
      <circle cx="168" cy="97" r="3" fill={deep} />
      <path d="M166 100 L160 108 M170 100 L175 108" stroke={dark} strokeWidth="2" strokeLinecap="round" />
      {/* Détails */}
      <path d="M160 97 C157 102 156 108 157 113" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" fill="none" opacity="0.7" />
      <path d="M39 98 C37 104 37 109 39 112" stroke={light} strokeWidth="1" strokeDasharray="2 4" fill="none" opacity="0.7" />
    </ShoeSvg>
  );
}
