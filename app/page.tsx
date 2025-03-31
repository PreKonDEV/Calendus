'use client';

import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SignInButton, SignUpButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { GlobalHeader } from '@/components/global-header';

export default function LandingPage() {
  const { isSignedIn } = useUser();

  return (
    <>
      <GlobalHeader />
      <div className="flex flex-col min-h-[calc(100vh-4rem)]">
        {/* Main */}
        <section className="flex flex-col items-center justify-center px-4 py-24 md:py-32">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
              Calendus
            </h1>
            <p className="mt-4 text-xl text-muted-foreground">
              Le calendrier intelligent qui s&apos;adapte à votre vie
            </p>
            <div className="flex flex-col justify-center gap-4 mt-8 sm:flex-row">
              {isSignedIn ? (
                <Link href="/calendar">
                  <Button size="lg" variant="default">
                    Aller sur le calendrier
                  </Button>
                </Link>
              ) : (
                <>
                  <SignInButton mode="modal">
                    <Button size="lg" variant="default">
                      Se connecter
                    </Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button size="lg" variant="outline">
                      S&apos;inscrire
                    </Button>
                  </SignUpButton>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 py-16 bg-muted/30">
          <div className="max-w-4xl mx-auto">
            <div className="grid gap-8 md:grid-cols-3">
              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-primary/10 text-primary">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-medium">Vue intuitive</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Visualisez votre emploi du temps simplement
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-primary/10 text-primary">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6"
                  >
                    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
                    <path d="m9 12 2 2 4-4"></path>
                  </svg>
                </div>
                <h3 className="mt-4 font-medium">Rappels intelligents</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Ne manquez plus jamais un événement important
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center w-12 h-12 mx-auto rounded-full bg-primary/10 text-primary">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6"
                  >
                    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </div>
                <h3 className="mt-4 font-medium">Génération automatique</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Créez des emplois du temps optimisés en quelques clics
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="px-4 py-8 mt-auto border-t">
          <div className="flex flex-col items-center justify-between max-w-4xl gap-4 mx-auto md:flex-row">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              <span className="font-medium">Calendus</span>
            </div>
            <div className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Calendus
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
