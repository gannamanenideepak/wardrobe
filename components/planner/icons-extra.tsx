export {
  CheckIcon, CloseIcon, HeartIcon, LockIcon, MirrorIcon, ShuffleIcon, WeatherIcon,
} from '@/components/icons';

export const RefreshIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" width="1em" height="1em" style={{ display: 'inline', verticalAlign: '-0.12em' }} {...props}>
    <path d="M20 11a8 8 0 10-2.3 6.3M20 5v6h-6" />
  </svg>
);
