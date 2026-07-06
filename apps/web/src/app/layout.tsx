import type { Metadata } from 'next';
import { JetBrains_Mono, Orbitron, Rajdhani } from 'next/font/google';

import { Toaster } from '@/components/ui/toaster';
import { QueryProvider } from '@/providers/query-provider';

import './globals.css';

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
});

const rajdhani = Rajdhani({
  subsets: ['latin'],
  variable: '--font-rajdhani',
  weight: ['400', '500', '600', '700'],
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'SCOP | Strategic Crisis Operations Platform',
  description: 'Mission-critical command center for strategic crisis response and simulation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`${orbitron.variable} ${rajdhani.variable} ${jetbrains.variable}`}>
        <QueryProvider>
          {children}
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
