import type { Metadata } from 'next';
import { Inter, Poppins, Space_Grotesk } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import Providers from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'GrowthMark — Digital Marketing for Indian SMBs', template: '%s | GrowthMark' },
  description: 'AI-powered website + creatives + Meta ads for Indian small businesses. Starting ₹999/month.',
  keywords: ['digital marketing', 'SMB marketing India', 'website builder', 'Facebook ads India', 'marketing for small business'],
  authors: [{ name: 'GrowthMark' }],
  creator: 'GrowthMark',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'GrowthMark',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: '12px', fontSize: '14px' },
              success: { iconTheme: { primary: '#0EA5E9', secondary: '#fff' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
