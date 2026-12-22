'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useAlmirah } from '@/lib/store';
import {
  CalendarIcon, GridIcon, MirrorIcon, MoonIcon, SparkIcon, SunIcon, UserIcon,
} from './icons';

const links = [
  { href: '/wardrobe', label: 'Wardrobe', icon: GridIcon },
  { href: '/planner', label: 'Week', icon: CalendarIcon },
  { href: '/mirror', label: 'Mirror', icon: MirrorIcon },
  { href: '/insights', label: 'Insights', icon: SparkIcon },
  { href: '/profile', label: 'You', icon: UserIcon },
];

function WardrobeMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="1.6" fill="none" stroke="var(--brass-light)" strokeWidth="1.4" />
      <path d="M12 4v16M4 7h7M13 7h7M4 16h7M13 16h7" stroke="var(--brass-light)" strokeWidth="0.9" opacity="0.75" />
      <circle cx="10" cy="11" r="1" fill="var(--brass-light)" />
      <circle cx="14" cy="11" r="1" fill="var(--brass-light)" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const theme = useAlmirah((state) => state.settings.theme);
  const updateSettings = useAlmirah((state) => state.updateSettings);
  const hydrated = useAlmirah((state) => state.hydrated);
  const items = useAlmirah((state) => state.items);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="app-frame">
      <header className="topbar">
        <Link href="/wardrobe" className="wordmark" aria-label="Almirah — go to wardrobe">
          <span className="wordmark-mark"><WardrobeMark /></span>
          <span className="wordmark-text serif">Almirah</span>
        </Link>
        <nav className="nav-links" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link"
              aria-current={isActive(link.href) ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span className="tiny faint hide-mobile" aria-live="polite">
            {hydrated ? `${items.length} pieces · on this device` : 'opening…'}
          </span>
          <button
            type="button"
            className="chip"
            onClick={() => void updateSettings({ theme: theme === 'day' ? 'night' : 'day' })}
            aria-label={`Switch to ${theme === 'day' ? 'night' : 'day'} theme`}
            style={{ minHeight: 38, width: 38, justifyContent: 'center', padding: 0 }}
          >
            {theme === 'day' ? <MoonIcon width={17} height={17} /> : <SunIcon width={17} height={17} />}
          </button>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <nav className="tabbar" aria-label="Main">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className="tab" aria-current={isActive(link.href) ? 'page' : undefined}>
              <Icon />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
