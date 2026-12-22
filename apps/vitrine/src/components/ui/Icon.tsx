import type { ReactNode } from 'react';

export type IconName =
  | 'phone'
  | 'whatsapp'
  | 'pin'
  | 'clock'
  | 'mail'
  | 'arrow-right'
  | 'arrow-left'
  | 'menu'
  | 'close'
  | 'ruler'
  | 'shop'
  | 'exchange'
  | 'chat'
  | 'info'
  | 'external'
  | 'chevron-down'
  | 'star';

interface IconProps {
  name: IconName;
  className?: string;
  /** Remplit le tracé (étoile pleine, WhatsApp). */
  filled?: boolean;
  title?: string;
}

const PATHS: Record<IconName, ReactNode> = {
  phone: (
    <path d="M6.6 3h2.9l1.5 4.1-2 1.5a12.8 12.8 0 0 0 6.4 6.4l1.5-2L21 14.5v2.9A2.6 2.6 0 0 1 18.4 20C10.4 19.5 4.5 13.6 4 5.6A2.6 2.6 0 0 1 6.6 3Z" />
  ),
  whatsapp: (
    <path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.1L3.2 20.8l4.6-1.2A8.7 8.7 0 1 0 12 3.2Zm4.7 12.2c-.2.6-1.2 1.1-1.7 1.2-.5 0-1.1.1-3.4-.9-2.6-1.1-4.2-3.8-4.3-4-.1-.2-1-1.4-1-2.7 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.5-.3.3c-.1.1-.2.3-.1.5.1.3.6 1.1 1.4 1.8 1 .9 1.8 1.1 2 1.2.3.1.5.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l2 .9c.2.1.4.2.4.3.1.2.1.8-.1 1.4Z" />
  ),
  pin: (
    <>
      <path d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21Z" />
      <circle cx="12" cy="9.7" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="1.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  'arrow-right': <path d="M4 12h15m-5.5-5.5L19 12l-5.5 5.5" />,
  'arrow-left': <path d="M20 12H5m5.5-5.5L5 12l5.5 5.5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  ruler: (
    <>
      <rect x="2.5" y="8" width="19" height="8" rx="1" />
      <path d="M7 8v3m4-3v4m4-4v3m4-3v4" />
    </>
  ),
  shop: (
    <>
      <path d="M4 10v9.5h16V10" />
      <path d="M3 8.5 4.8 4h14.4L21 8.5a2.5 2.5 0 0 1-4.5 1.6 2.5 2.5 0 0 1-4.5 0A2.5 2.5 0 0 1 7.5 10 2.5 2.5 0 0 1 3 8.5Z" />
      <path d="M9.5 19.5v-5h5v5" />
    </>
  ),
  exchange: (
    <>
      <path d="M4 8.5h14m-3.5-3.5L18 8.5l-3.5 3.5" />
      <path d="M20 15.5H6m3.5-3.5L6 15.5 9.5 19" />
    </>
  ),
  chat: (
    <path d="M4 5.5h16v11H10l-4.5 3.5v-3.5H4Z" />
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8v.2" />
    </>
  ),
  external: <path d="M13 5h6v6M19 5l-8 8M11 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5V13" />,
  'chevron-down': <path d="m6 9.5 6 6 6-6" />,
  star: (
    <path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" />
  ),
};

/** Pictogrammes maison (SVG inline, trait courant, aucune dépendance externe). */
export function Icon({ name, className = 'h-5 w-5', filled = false, title }: IconProps) {
  const solid = filled || name === 'whatsapp' || name === 'star';
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      fill={solid ? 'currentColor' : 'none'}
      stroke={solid ? 'none' : 'currentColor'}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {title ? <title>{title}</title> : null}
      {PATHS[name]}
    </svg>
  );
}
