import type { Metadata, Viewport } from 'next';
import { Inter, Barlow_Condensed, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/app-providers';
import { AppShell } from '@/components/layout/app-shell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const assetPrefix = process.env.GITHUB_PAGES === 'true' ? '/siddh-fitness-os' : '';

export const metadata: Metadata = {
  title: 'SIDDH FITNESS OS — BUILD. TRACK. EVOLVE.',
  description:
    'Private personal bodybuilding, progressive overload, nutrition, lifestyle, recovery, and 2028 natural bodybuilding competition preparation OS for Siddh.',
  manifest: `${assetPrefix}/manifest.webmanifest`,
  icons: {
    icon: `${assetPrefix}/icon.svg`,
    apple: `${assetPrefix}/icon.svg`,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'SiddhOS',
  },
};

export const viewport: Viewport = {
  themeColor: '#FFF9EB',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const themeInitScript = `
try {
  var saved = localStorage.getItem('siddh-os-color-scheme');
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = saved === 'dark' || saved === 'light' ? saved : 'light';
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${barlowCondensed.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans antialiased">
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
