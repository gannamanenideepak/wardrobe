import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
};

export const RailIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M4 5h16M6 5v3M18 5v3" /><path d="M9 8h6l1 4v8H8v-8z" /></svg>
);
export const CalendarIcon = (props: IconProps) => (
  <svg {...base} {...props}><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3.5v3M16 3.5v3" /></svg>
);
export const MirrorIcon = (props: IconProps) => (
  <svg {...base} {...props}><rect x="6" y="3" width="12" height="15" rx="6" /><path d="M12 18v3M9 21h6" /><path d="M10 7.5c-1.2 1.2-1.4 2.8-.6 4" /></svg>
);
export const SparkIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 3.5l1.9 4.8 4.8 1.9-4.8 1.9L12 17l-1.9-4.9L5.3 10.2l4.8-1.9z" /><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></svg>
);
export const UserIcon = (props: IconProps) => (
  <svg {...base} {...props}><circle cx="12" cy="8.5" r="3.5" /><path d="M4.5 20c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" /></svg>
);
export const PlusIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 5v14M5 12h14" /></svg>
);
export const SearchIcon = (props: IconProps) => (
  <svg {...base} {...props}><circle cx="11" cy="11" r="6.5" /><path d="M15.8 15.8L21 21" /></svg>
);
export const CloseIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const SunIcon = (props: IconProps) => (
  <svg {...base} {...props}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" /></svg>
);
export const MoonIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" /></svg>
);
export const HeartIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 20s-7.5-4.4-7.5-9.2A4.3 4.3 0 0112 8a4.3 4.3 0 017.5 2.8C19.5 15.6 12 20 12 20z" /></svg>
);
export const LockIcon = (props: IconProps) => (
  <svg {...base} {...props}><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" /></svg>
);
export const ShuffleIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M17 4l3 3-3 3M17 20l3-3-3-3M4 7h4l8 10h4M4 17h4l2-2.5M14 9.5L16 7h4" /></svg>
);
export const CheckIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const ChevronLeft = (props: IconProps) => (
  <svg {...base} {...props}><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
);
export const ChevronRight = (props: IconProps) => (
  <svg {...base} {...props}><path d="M9.5 5.5L16 12l-6.5 6.5" /></svg>
);
export const ListIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const GridIcon = (props: IconProps) => (
  <svg {...base} {...props}><rect x="4" y="4" width="6" height="6" rx="1.4" /><rect x="14" y="4" width="6" height="6" rx="1.4" /><rect x="4" y="14" width="6" height="6" rx="1.4" /><rect x="14" y="14" width="6" height="6" rx="1.4" /></svg>
);
export const TrashIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M4 7h16M9 7V4.8h6V7M6.5 7l.9 13h9.2l.9-13M10 11v5.5M14 11v5.5" /></svg>
);
export const PencilIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M4 20l4-.8L20 7.2 16.8 4 4.8 16z" /><path d="M14.5 6.3l3.2 3.2" /></svg>
);
export const UploadIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v2.5A2.5 2.5 0 006.5 21h11a2.5 2.5 0 002.5-2.5V16" /></svg>
);
export const DownloadIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 16v2.5A2.5 2.5 0 006.5 21h11a2.5 2.5 0 002.5-2.5V16" /></svg>
);
export const WeatherIcon = (props: IconProps) => (
  <svg {...base} {...props}><circle cx="8" cy="8" r="3" /><path d="M8 2.5v1.5M8 12v1.5M2.5 8H4M12 8h1.5M4.2 4.2l1 1M10.8 10.8l1 1M4.2 11.8l1-1M10.8 5.2l1-1" /><path d="M9 18h9a3 3 0 000-6 4 4 0 00-7.7 1" /></svg>
);
export const HangerIcon = (props: IconProps) => (
  <svg {...base} {...props}><path d="M12 7.5a2 2 0 10-2-2" /><path d="M12 7.5v2L3.8 15.4A1.6 1.6 0 004.7 18h14.6a1.6 1.6 0 00.9-2.6L12 9.5" /></svg>
);
