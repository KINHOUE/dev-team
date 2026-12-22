import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Mocassin homme — sans lacets, couture d'empeigne et barrette à pièce. */
export function Mocassin({ color, title = 'Mocassin' }: IllustrationProps) {
  const light = tint(color, 0.4);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle + talon */}
      <path
        d="M22 112 H203 C208 112 211 108 213 104 C214 112 210 118 200 120 L36 122 C28 122 22 118 22 112 Z"
        fill={deep}
      />
      <path d="M25 120 H58 V128 C58 129.5 57 130 56 130 H30 C27 130 25 127 25 123 Z" fill={deep} />
      <path d="M28 113 H200" stroke={light} strokeWidth="1.2" opacity="0.5" fill="none" />
      {/* Empeigne */}
      <path
        d="M35 112 C35 93 43 77 61 69 C79 61 101 63 117 75 C137 89 165 98 194 102 C200 103 203 107 203 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Couture d'empeigne (apron) */}
      <path d="M75 84 C98 75 126 78 150 93" stroke={dark} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path
        d="M80 89 C100 82 124 85 144 97"
        stroke={light}
        strokeWidth="1.2"
        strokeDasharray="2 4"
        fill="none"
        strokeLinecap="round"
      />
      {/* Barrette à pièce */}
      <path d="M104 71 L130 74 L129 85 L103 82 Z" fill={dark} stroke={deep} strokeWidth="1" />
      <path d="M111 77 L122 78.5" stroke={pale} strokeWidth="2" strokeLinecap="round" />
      {/* Talon + ouverture */}
      <path d="M35 112 C35 94 42 79 57 71 L66 80 C56 88 53 100 55 112 Z" fill={dark} opacity="0.6" />
      <path d="M62 72 C74 74 88 72 100 74 C88 82 74 84 64 80 Z" fill={deep} opacity="0.85" />
      <path d="M164 96 C160 102 160 107 162 112" stroke={light} strokeWidth="1.2" fill="none" opacity="0.8" />
      <path
        d="M38 108 C80 110 150 110 198 107"
        stroke={light}
        strokeWidth="1.3"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M172 99 C180 101 188 103 194 105" stroke={light} strokeWidth="1.5" opacity="0.5" fill="none" strokeLinecap="round" />
    </ShoeSvg>
  );
}
