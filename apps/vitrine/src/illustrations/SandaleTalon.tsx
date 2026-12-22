import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Sandale à talon femme — talon bloc, brides fines, plateforme avant. */
export function SandaleTalon({ color, title = 'Sandale à talon' }: IllustrationProps) {
  const light = tint(color, 0.46);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.76);
  const deep = shade(color, 0.55);
  const line = shade(color, 0.64);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Talon bloc */}
      <path d="M42 114 L64 114 L62 141 H48 Z" fill={deep} />
      <path d="M48 120 L50 136" stroke={light} strokeWidth="1.2" opacity="0.35" fill="none" />
      {/* Semelle avant */}
      <path
        d="M62 113 C100 118 148 118 190 111 C199 109 206 105 211 100 C213 106 208 115 198 119 L64 122 Z"
        fill={deep}
      />
      <path d="M66 112 C104 116 150 115 196 108" stroke={light} strokeWidth="1.5" opacity="0.45" fill="none" />
      {/* Contrefort */}
      <path
        d="M40 113 C38 97 45 84 59 76 L72 86 C62 92 57 102 58 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Bride de cheville */}
      <path
        d="M64 96 C70 82 84 73 102 72 C116 72 128 78 136 88 L128 96 C121 88 111 83 100 84 C86 85 76 92 71 102 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      <rect x="110" y="76" width="12" height="9" rx="1.5" fill={pale} stroke={deep} strokeWidth="1" />
      <path d="M114 78 V83" stroke={deep} strokeWidth="1" />
      {/* Brides croisées */}
      <path d="M106 113 C120 102 136 94 154 90 L158 99 C142 102 128 108 118 115 Z" fill={dark} />
      <path d="M134 115 C146 105 160 100 176 99 L178 108 C164 108 152 112 144 117 Z" fill={dark} opacity="0.8" />
      <path d="M120 101 C132 95 144 92 154 92" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" fill="none" opacity="0.75" />
      {/* Bride de bout */}
      <path
        d="M156 113 C160 100 172 93 186 95 C195 97 201 101 203 107 L200 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      <path d="M168 97 C176 96 184 98 190 102" stroke={light} strokeWidth="1.1" strokeDasharray="2 3" fill="none" opacity="0.75" />
      <path d="M46 84 C43 92 42 102 43 111" stroke={light} strokeWidth="1" strokeDasharray="2 4" fill="none" opacity="0.65" />
    </ShoeSvg>
  );
}
