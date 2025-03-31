'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { SignInButton, SignOutButton, useUser } from '@clerk/nextjs';

export function Header() {
  const pathname = usePathname();
  const { isSignedIn } = useUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex items-center h-14">
        <div className="flex mr-4">
          {isSignedIn && (
            <nav className="flex items-center space-x-6 text-sm font-medium">
              <Link
                href="/calendrier"
                className={cn(
                  'transition-colors hover:text-foreground/80',
                  pathname === '/calendrier'
                    ? 'text-foreground'
                    : 'text-foreground/60',
                )}
              >
                Calendrier
              </Link>
              <Link
                href="/regles"
                className={cn(
                  'transition-colors hover:text-foreground/80',
                  pathname === '/regles'
                    ? 'text-foreground'
                    : 'text-foreground/60',
                )}
              >
                Règles
              </Link>
            </nav>
          )}
        </div>
        <div className="flex items-center justify-end flex-1 space-x-4">
          {isSignedIn ? (
            <SignOutButton>
              <Button variant="ghost">Se déconnecter</Button>
            </SignOutButton>
          ) : (
            <SignInButton mode="modal">
              <Button>Se connecter</Button>
            </SignInButton>
          )}
        </div>
      </div>
    </header>
  );
}
