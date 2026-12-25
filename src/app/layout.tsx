import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";
import NavbarWrapper from "@/components/NavbarWrapper";
import ReviewToast from "@/components/ReviewToast";
import ReviewCTA from "@/components/ReviewCTA";
import NavigationProgressBar from "@/components/NavigationProgressBar";
import ChunkErrorHandler from "@/components/ChunkErrorHandler";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { WebsiteAndOrgJsonLd } from "@/components/JsonLd";

const inter = Inter({ subsets: ["latin"] });

const siteUrl = process.env.NEXTAUTH_URL || 'https://press.bittonik.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PressTonik | Actualités, Enquêtes & Presse Rédactionnelle en Continu",
    template: "%s | PressTonik",
  },
  description: "Plateforme indépendante de journalisme et de rédaction en temps réel. Enquêtes exclusives, actualités politiques, économiques, technologiques et sportives.",
  keywords: [
    "actualités",
    "presse en ligne",
    "journalisme indépendant",
    "enquêtes exclusives",
    "politique",
    "économie",
    "technologie",
    "sports",
    "PressTonik",
    "Haïti actualités",
    "international",
  ],
  authors: [{ name: "La Rédaction PressTonik", url: siteUrl }],
  creator: "Blessed Wing Technology & PressTonik",
  publisher: "PressTonik",
  verification: {
    google: ['googledb161bb0134ce6ec', 'google224dd1e6bfd589b0'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32', type: 'image/x-icon' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: siteUrl,
    siteName: 'PressTonik',
    title: 'PressTonik | Actualités, Enquêtes & Presse Rédactionnelle en Continu',
    description: 'Plateforme indépendante de journalisme et de rédaction en temps réel. Enquêtes exclusives, actualités politiques, économiques, technologiques et sportives.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'PressTonik | Média d Actualités et d Investigations',
        type: 'image/jpeg',
      },
      {
        url: '/logo-share.jpg',
        width: 800,
        height: 800,
        alt: 'Logo PressTonik',
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PressTonik | Actualités, Enquêtes & Presse Rédactionnelle en Continu',
    description: 'Plateforme indépendante de journalisme et de rédaction en temps réel.',
    images: ['/og-image.jpg'],
  },
  alternates: {
    canonical: siteUrl,
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
  other: {
    'google-adsense-account': 'ca-pub-7700349313493923',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning className="dark scroll-smooth">
      <head>
        {/* Google AdSense Script officiel */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7700349313493923"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  if (stored === 'light') {
                    document.documentElement.classList.remove('dark');
                  } else {
                    document.documentElement.classList.add('dark');
                  }
                } catch(e) {}

                // Protection anti-crash pour Google AdSense et scripts tiers (évite NotFoundError removeChild / insertBefore)
                try {
                  if (typeof Node !== 'undefined' && Node.prototype) {
                    var origRemove = Node.prototype.removeChild;
                    Node.prototype.removeChild = function(child) {
                      if (child && child.parentNode !== this) {
                        return child;
                      }
                      return origRemove.apply(this, arguments);
                    };
                    var origInsert = Node.prototype.insertBefore;
                    Node.prototype.insertBefore = function(newNode, refNode) {
                      if (refNode && refNode.parentNode !== this) {
                        return newNode;
                      }
                      return origInsert.apply(this, arguments);
                    };
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className={`${inter.className} bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen flex flex-col antialiased overflow-x-hidden`}
      >
        <WebsiteAndOrgJsonLd baseUrl={siteUrl} />
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        <ChunkErrorHandler />
        <SessionProvider>
          <NavbarWrapper />
          <main className="flex-grow flex flex-col min-w-0">
            {children}
          </main>
          <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400 w-full">
            <div className="max-w-7xl mx-auto px-4 space-y-3">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Image
                  src="/logo-presstonik.svg"
                  alt="PressTonik"
                  width={20}
                  height={20}
                  className="object-contain filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)] dark:hidden"
                />
                <Image
                  src="/logo-presstonik-dark.svg"
                  alt="PressTonik"
                  width={20}
                  height={20}
                  className="object-contain filter drop-shadow-[0_0_6px_rgba(56,189,248,0.45)] hidden dark:block"
                />
                <span className="font-serif font-black tracking-tight text-sm">
                  <span className="text-[#0f2038] dark:text-sky-400">Press</span>
                  <span className="text-[#ce1126] dark:text-rose-500">Tonik</span>
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:inline">&bull; L'Actualité Avec Dynamisme</span>
              </div>
              <p className="font-semibold text-slate-500 dark:text-slate-400">Presse Rédactionnelle © {new Date().getFullYear()}</p>
              <p>Powered by <a href="https://bwt.bittonik.com" target="_blank" rel="noopener noreferrer" className="text-slate-600 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 font-medium transition-colors">Blessed Wing Technology</a></p>
              <div className="pt-1 flex flex-wrap justify-center items-center gap-x-3 gap-y-2 text-[10px] uppercase font-bold tracking-wider">
                <Link href="/a-propos" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">À propos</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <Link href="/charte" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">Charte éditoriale</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <Link href="/faq" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">FAQ</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <Link href="/request-account" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">Demander un compte</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <Link href="/terms" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">Conditions d&apos;utilisation</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <Link href="/privacy" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">Politique de confidentialité</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <Link href="/avis" className="text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors whitespace-nowrap">Avis des lecteurs</Link>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">•</span>
                <ReviewCTA />
              </div>
            </div>
          </footer>
          <ReviewToast currentSite="PRESSTONIK" hubUrl={process.env.NEXT_PUBLIC_AVIS_HUB_URL || 'https://avis.bittonik.com'} intervalMinutes={3} />
        </SessionProvider>
      </body>
    </html>
  );
}
