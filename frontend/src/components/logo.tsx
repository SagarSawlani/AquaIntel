import type { SVGProps } from "react";

const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 200 50"
    width="200"
    height="50"
    {...props}
  >
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="hsl(var(--primary))" />
        <stop offset="100%" stopColor="hsl(var(--accent))" />
      </linearGradient>
    </defs>
    <g transform="translate(0, 5)">
      <path d="M 10 25 C 15 10, 25 10, 30 25" stroke="url(#grad1)" fill="none" strokeWidth="4" strokeLinecap="round"/>
      <path d="M 20 20 C 25 35, 35 35, 40 20" stroke="url(#grad1)" fill="none" strokeWidth="4" strokeLinecap="round" opacity="0.6"/>
    </g>
    <text
      x="50"
      y="32"
      fontFamily="'Be Vietnam Pro', sans-serif"
      fontSize="24"
      fontWeight="600"
      fill="hsl(var(--foreground))"
    >
      AquaIntel
    </text>
  </svg>
);

export default Logo;
