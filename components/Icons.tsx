import type { SVGProps } from "react";
import type { IconName } from "@/data/site";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function ChevronDown(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6 9.5 12 15l6-5.5" />
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.5 12h15M13 5.5l6.5 6.5L13 18.5" />
    </svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  );
}

export function ArrowDown(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 4v16M5.5 13.5 12 20l6.5-6.5" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m4.5 12.5 5 5L19.5 6.5" />
    </svg>
  );
}

export function Globe(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z" />
    </svg>
  );
}

export function Plus(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/* ---- Benefit glyphs: thin, geometric, one idea each ---- */

const glyphs: Record<IconName, React.ReactNode> = {
  value: (
    <>
      <path d="M12 3v18" />
      <path d="M16.5 7.2c-.9-1.3-2.5-2-4.4-2-2.4 0-4.1 1.2-4.1 3 0 4.3 9 2.2 9 6.6 0 1.9-1.9 3.2-4.6 3.2-2.1 0-3.9-.8-4.9-2.3" />
    </>
  ),
  payment: (
    <>
      <rect x="3" y="6" width="18" height="12.5" rx="2.2" />
      <path d="M3 10h18" />
      <circle cx="17" cy="14.6" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  agronomy: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="m15.4 8.6-1.9 4.9-4.9 1.9 1.9-4.9 4.9-1.9Z" />
    </>
  ),
  path: (
    <>
      <path d="M5 19c0-6 4.5-9 8-9.5C16 9 19 7 19 4.5" />
      <circle cx="5" cy="19" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="19" cy="4.5" r="1.6" />
    </>
  ),
  evidence: (
    <>
      <path d="M12 3.2 19 6v5.6c0 4-2.8 7.2-7 9.2-4.2-2-7-5.2-7-9.2V6l7-2.8Z" />
      <path d="m8.8 12.1 2.2 2.2 4.4-4.6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.2" y="5" width="17.6" height="15.5" rx="2.2" />
      <path d="M3.2 9.8h17.6M8 3.4v3.2M16 3.4v3.2" />
      <circle cx="8.6" cy="14" r="1.05" fill="currentColor" stroke="none" />
    </>
  ),
  visibility: (
    <>
      <path d="M2.8 12S6 6.2 12 6.2 21.2 12 21.2 12 18 17.8 12 17.8 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </>
  ),
  scale: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M3.6 12h16.8M12 3.6c2.4 2.3 3.7 5.2 3.7 8.4S14.4 18.1 12 20.4c-2.4-2.3-3.7-5.2-3.7-8.4S9.6 5.9 12 3.6Z" />
    </>
  ),
};

export function BenefitIcon({ name, ...props }: IconProps & { name: IconName }) {
  return (
    <svg {...base} strokeWidth={1.25} {...props}>
      {glyphs[name]}
    </svg>
  );
}

/* ---- Social ---- */

export function LinkedIn(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6.5 0h3.8v1.7h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.75V21h-4v-5.6c0-1.34-.03-3.06-1.9-3.06-1.9 0-2.2 1.45-2.2 2.96V21h-4V9Z" />
    </svg>
  );
}

export function Instagram(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function XSocial(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.3 3h3.3l-7.2 8.3L21.8 21h-6.5l-4.3-5.7L5.9 21H2.6l7.7-8.8L2.2 3h6.7l4 5.3L17.3 3Zm-1.2 16h1.8L7.8 4.9H5.9L16.1 19Z" />
    </svg>
  );
}

export function YouTube(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10.4 9.4 4.9 2.6-4.9 2.6V9.4Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Pin(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21s6.2-5.6 6.2-10.2A6.2 6.2 0 0 0 5.8 10.8C5.8 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.6" r="2.3" />
    </svg>
  );
}
