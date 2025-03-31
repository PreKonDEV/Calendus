import type { Metadata } from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Geist, Geist_Mono } from 'next/font/google';
import { GlobalHeader } from '@/components/global-header';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { RulesProvider } from '@/context/rules-context';
import { Toaster } from '@/components/ui/toaster';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Calendus',
  description: 'Le calendrier intelligent pour tous',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <RulesProvider>
              <GlobalHeader />
              <main>{children}</main>
              <Toaster />
            </RulesProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
