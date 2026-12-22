import type { ReactNode } from 'react';

interface ShoeSvgProps {
  title: string;
  shadow: string;
  children: ReactNode;
}

/** Cadre commun des illustrations chaussures : viewBox 220×150, rôle img, ombre au sol. */
export function ShoeSvg({ title, shadow, children }: ShoeSvgProps) {
  return (
    <svg
      viewBox="0 0 220 150"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full"
    >
      <title>{title}</title>
      <ellipse cx="114" cy="142" rx="88" ry="4.5" fill={shadow} opacity="0.14" />
      {children}
    </svg>
  );
}
