import './globals.css'
import Link from 'next/link'
import Script from 'next/script'
import { ThemeProvider } from '@/components/theme-provider'
import { ModeToggle } from '@/components/mode-toggle'

export const metadata = { 
  title: 'Blog - Monish Gosar', 
  description: 'Read my thoughts on artificial intelligence, machine learning systems, and the challenges of building production-ready applications.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', sizes: '32x32', type: 'image/png' }
    ],
    shortcut: '/favicon.ico',
    apple: '/icon.png',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-KEE5Y5ND74"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-KEE5Y5ND74');
          `}
        </Script>
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 transition-colors">
          <div className="max-w-5xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-xl font-medium text-slate-900 dark:text-slate-100 hover:text-slate-700 dark:hover:text-slate-300 transition-colors duration-200">
                Monish Gosar
              </Link>
              <nav className="flex items-center space-x-8">
                <Link href="/" className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-slate-600 dark:hover:text-slate-400 transition-colors duration-200 border-b-2 border-slate-900 dark:border-slate-100 pb-1">
                  Writing
                </Link>
                <ModeToggle />
              </nav>
            </div>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-6">
          {children}
        </main>
        <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
          <div className="max-w-5xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">Monish Gosar</p>
                <p className="text-slate-400 dark:text-slate-500 mt-1">Deep dives into AI, engineering, and production systems.</p>
              </div>
              <div className="flex items-center space-x-6">
                <Link href="/" className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
                  Homepage
                </Link>
                {/* <Link href="/blog" className="hover:text-slate-700 transition-colors">
                  All articles
                </Link> */}
              </div>
            </div>
          </div>
        </footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
