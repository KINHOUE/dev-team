import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Bottine Chelsea femme — empiècement élastique côtelé, talon bloc, tirette. */
export function BottineChelsea({ color, title = 'Bottine Chelsea' }: IllustrationProps) {
  const light = tint(color, 0.44);
  const dark = shade(color, 0.74);
  const deep = shade(color, 0.55);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle + talon bloc */}
      <path
        d="M28 113 H203 C207 113 210 108 213 104 C214 111 210 118 200 120 L76 122 L74 134 C74 135.5 73 136 71 136 H40 C33 136 28 131 28 124 Z"
        fill={deep}
      />
      <path d="M34 114 H200" stroke={light} strokeWidth="1.2" opacity="0.4" fill="none" />
      {/* Tige */}
      <path
        d="M34 113 L34 53 C34 46 38 42 45 42 H82 C89 42 93 47 95 55 C101 69 114 81 136 91 C158 101 184 104 202 106 C206 108 206 113 204 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Ouverture + revers */}
      <path d="M40 46 C54 50 74 49 90 45 L92 52 C74 57 54 57 40 52 Z" fill={deep} />
      <path d="M35 45 C52 50 76 49 93 43" stroke={light} strokeWidth="2" fill="none" opacity="0.7" strokeLinecap="round" />
      {/* Empiècement élastique côtelé */}
      <path
        d="M58 50 C68 47 82 46 92 48 L93 86 C82 86 68 90 58 97 Z"
        fill={dark}
        stroke={deep}
        strokeWidth="1"
      />
      {[64, 71, 78, 85].map((x) => (
        <path
          key={x}
          d={`M${x} ${x < 70 ? 52 : x < 80 ? 50 : 49} V${x < 70 ? 92 : x < 80 ? 89 : 87}`}
          stroke={light}
          strokeWidth="1.2"
          opacity="0.5"
          fill="none"
        />
      ))}
      {/* Tirette */}
      <path d="M28 43 L38 40 L40 52 L30 54 Z" fill={dark} stroke={deep} strokeWidth="1" />
      {/* Contrefort + bout */}
      <path d="M34 113 L34 56 C38 74 42 94 46 113 Z" fill={dark} opacity="0.6" />
      <path
        d="M164 95 C180 99 197 101 203 107 C206 110 205 113 204 113 L156 113 C154 105 157 98 164 95 Z"
        fill={dark}
        opacity="0.55"
      />
      {/* Coutures */}
      <path d="M164 96 C160 102 158 107 158 113" stroke={light} strokeWidth="1.1" fill="none" opacity="0.7" />
      <path
        d="M40 110 H198"
        stroke={light}
        strokeWidth="1.3"
        strokeDasharray="2.5 4"
        fill="none"
        strokeLinecap="round"
      />
    </ShoeSvg>
  );
}
