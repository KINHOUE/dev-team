import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Chaussure d'école enfant — robuste, scratch velcro, bout renforcé, semelle crantée. */
export function ChaussureEcole({ color, title = "Chaussure d'école" }: IllustrationProps) {
  const light = tint(color, 0.46);
  const dark = shade(color, 0.76);
  const deep = shade(color, 0.54);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle robuste */}
      <path
        d="M20 112 H203 C209 112 213 116 213 123 C213 131 206 136 196 136 H36 C26 136 20 130 20 122 Z"
        fill={deep}
      />
      <path
        d="M26 114 H202"
        stroke={light}
        strokeWidth="1.3"
        strokeDasharray="2 4"
        fill="none"
        opacity="0.6"
        strokeLinecap="round"
      />
      {/* Empeigne */}
      <path
        d="M31 112 C29 95 37 79 53 71 C67 64 84 67 98 77 C114 89 140 99 172 103 C192 105 202 107 204 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Col + ouverture */}
      <path d="M54 72 C66 66 80 68 92 76 C82 82 68 84 58 80 Z" fill={deep} opacity="0.85" />
      <path d="M58 70 C70 65 82 67 93 74" stroke={light} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* Scratch velcro */}
      <path d="M106 78 L152 88 L148 101 L102 91 Z" fill={dark} stroke={deep} strokeWidth="1" />
      <path d="M142 86 L152 88 L148 101 L139 99 Z" fill={light} />
      {/* Couture d'empeigne */}
      <path d="M74 93 C98 86 126 89 148 99" stroke={light} strokeWidth="1.3" strokeDasharray="2.5 3.5" fill="none" opacity="0.7" />
      {/* Bout renforcé */}
      <path
        d="M162 97 C180 101 198 104 204 108 C205 110 204 112 204 112 L158 112 C154 104 155 100 162 97 Z"
        fill={dark}
        opacity="0.7"
      />
      <path d="M162 98 C158 103 156 108 156 112" stroke={light} strokeWidth="1.1" fill="none" opacity="0.7" />
      {/* Contrefort + tirette */}
      <path d="M31 112 C29 97 35 82 47 74 L59 82 C51 90 48 101 50 112 Z" fill={dark} opacity="0.55" />
      <path d="M40 66 L50 61 L54 70 L45 74 Z" fill={dark} stroke={deep} strokeWidth="1" />
      <path d="M170 104 C180 106 190 107 197 108" stroke={light} strokeWidth="1.3" fill="none" opacity="0.5" strokeLinecap="round" />
    </ShoeSvg>
  );
}
