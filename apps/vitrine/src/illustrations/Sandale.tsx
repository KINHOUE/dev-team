import { shade, tint } from '../lib/color';
import { ShoeSvg } from './ShoeSvg';
import type { IllustrationProps } from './types';

/** Sandale femme — plate, brides croisées, boucle. */
export function Sandale({ color, title = 'Sandale' }: IllustrationProps) {
  const light = tint(color, 0.42);
  const pale = tint(color, 0.72);
  const dark = shade(color, 0.78);
  const deep = shade(color, 0.56);
  const line = shade(color, 0.62);

  return (
    <ShoeSvg title={title} shadow={deep}>
      {/* Semelle */}
      <path
        d="M24 115 H198 C206 115 209 111 212 107 C213 114 209 121 198 122 L38 123 C29 123 24 120 24 115 Z"
        fill={deep}
      />
      <path d="M28 116 H200" stroke={light} strokeWidth="1.5" opacity="0.5" fill="none" />
      <path d="M30 112 C80 115 150 115 200 111" stroke={dark} strokeWidth="2" fill="none" />
      {/* Contrefort arrière */}
      <path
        d="M34 113 C34 96 41 83 54 76 L66 85 C57 91 52 102 52 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      {/* Bride de cheville */}
      <path
        d="M56 106 C64 88 76 76 92 72 C104 69 116 72 124 82 L132 94 C122 86 110 84 100 87 C88 91 80 100 76 112 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      <rect x="118" y="76" width="12" height="9" rx="1.5" fill={pale} stroke={deep} strokeWidth="1" />
      <path d="M122 78 V83" stroke={deep} strokeWidth="1" />
      {/* Bride de milieu */}
      <path d="M98 113 C108 102 124 95 142 94 L148 103 C132 104 118 109 110 113 Z" fill={dark} />
      <path d="M108 104 C120 98 132 95 142 96" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" fill="none" opacity="0.8" />
      {/* Bride de bout */}
      <path
        d="M150 113 C153 98 165 88 180 90 C191 92 198 99 200 108 L198 113 Z"
        fill={color}
        stroke={line}
        strokeWidth="1.2"
      />
      <path d="M164 93 C172 92 180 94 186 98" stroke={light} strokeWidth="1.2" strokeDasharray="2 3" fill="none" opacity="0.8" />
      <path d="M46 82 C42 90 40 100 40 110" stroke={light} strokeWidth="1.1" strokeDasharray="2 4" fill="none" opacity="0.7" />
    </ShoeSvg>
  );
}
