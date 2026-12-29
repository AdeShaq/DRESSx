import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Rethink_Sans } from 'next/font/google';

const rethink = Rethink_Sans({ subsets: ['latin'], variable: '--font-rethink', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://dres-sx.vercel.app'),
  title: 'DRESSX: see it worn before it’s sewn',
  description: 'A fitting room for clothing designers. Hang your design, pick who wears it, and draw the curtain.',
  openGraph: { images: ['/og.jpg'] },
};

export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#dedfdb' }, { media: '(prefers-color-scheme: dark)', color: '#2a2b2c' }], viewportFit: 'cover' };

// Set the light before the first paint, so the room never flashes from day to night.
const LIGHT = `try{if(localStorage.getItem('dressx_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={rethink.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: LIGHT }} /></head>
      <body className="font-body antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
