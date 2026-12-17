import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Public_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import GradientBackdrop from '@/components/glass/GradientBackdrop';
import GlassTabBar from '@/components/glass/GlassTabBar';
import Footer from '@/components/Footer';
import MainContentWrapper from '@/components/layout/MainContentWrapper';
import { I18nProvider } from '@/lib/i18n';
import SkipLink from '@/components/layout/SkipLink';
import { ToastProvider } from '@/components/ui/Toast';
import QueryProvider from '@/lib/providers/QueryProvider';
import { SupabaseAuthProvider } from '@/lib/supabase/auth';

const publicSans = Public_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-public-sans',
});

// Display face: Barlow Condensed, drawn from highway and road-sign lettering, the
// world street-hazard reports live in. Headings only; body and UI stay in Public Sans.
const barlow = Barlow_Condensed({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-barlow',
  weight: ['600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'CivicFix — AI-Powered City Infrastructure Reporting & Operations',
  description: 'Report potholes, dark streetlights and road hazards anywhere in Maryland. Computer vision triage, duplicate detection and crew dispatch, from Garrett to Worcester.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    siteName: 'CivicFix',
    locale: 'en_US',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/logo.webp', sizes: '512x512', type: 'image/webp' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffc72c' },
    { media: '(prefers-color-scheme: dark)', color: '#08111b' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-translucency="regular" className={`${publicSans.variable} ${barlow.variable}`} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint, so dark mode doesn't flash light on load. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement,t=localStorage.getItem('civicfix_theme'),r=localStorage.getItem('civicfix_translucency');if(t==='dark'){d.classList.add('dark');d.setAttribute('data-theme','dark')}if(r)d.setAttribute('data-translucency',r)}catch(e){}`,
          }}
        />
      </head>
      <body className="bg-surface-canvas text-content-primary min-h-screen flex flex-col antialiased relative selection:bg-md-gold-subtle selection:text-md-black font-sans">
        <QueryProvider>
          <SupabaseAuthProvider>
            <I18nProvider>
              <ToastProvider>
                <SkipLink />
                {/* Soft Drifting Maryland Mesh Gradient Atmosphere */}
                <GradientBackdrop />

                {/* Floating Liquid Glass Navigation Bar */}
                <Navbar />

                {/* Main Content (Responsive app shell wrapper) */}
                <MainContentWrapper>
                  {children}
                </MainContentWrapper>

                {/* Mobile Floating Glass Tab Bar (Thumb Zone) */}
                <GlassTabBar />

                {/* Solid White/Warm-White Footer (Hidden automatically on /map) */}
                <Footer />
              </ToastProvider>
            </I18nProvider>
          </SupabaseAuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
