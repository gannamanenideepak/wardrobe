import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/components/app-provider';

export const metadata: Metadata = {
  title: 'Almirah — your personal wardrobe',
  description: 'A warm, private wardrobe that keeps every piece you own and plans your week. Everything stays on your device.',
  applicationName: 'Almirah',
};

export const viewport: Viewport = {
  themeColor: '#efe6d7',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
