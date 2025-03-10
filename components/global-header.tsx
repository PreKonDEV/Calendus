'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, User, LogOut, Menu, X, Settings, Ruler } from 'lucide-react';
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
  useClerk,
} from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function GlobalHeader() {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = [
    { name: 'Profil', href: '/profil', icon: User },
    { name: 'Calendrier', href: '/calendar', icon: Calendar },
    { name: 'Règles', href: '/regles', icon: Ruler },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex items-center justify-between max-w-full p-4 h-14">
      <div className="flex items-center gap-2 mr-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Calendar className="w-5 h-5" />
            <span className="hidden sm:inline-block">Calendus</span>
          </Link>
        </div>
        
        <div>
          {/* Navigation sur ordinateur */}
          <nav className="items-center flex-1 hidden gap-5 md:flex">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 text-sm font-medium transition-colors hover:text-foreground/80 active:text-foreground",
                    isActive ? "text-foreground" : "text-foreground/60"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center justify-end gap-4">
          <Link href="/settings">
            <Settings className="w-5 h-5" />
          </Link>
          {/* Bouton du menu mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>

      {/* Navigation mobile */}
      {menuOpen && (
        <div className="border-t md:hidden">
          <div className="container py-4">
            <nav className="flex flex-col space-y-4">
              {menuItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 text-sm font-medium transition-colors hover:text-foreground/80 p-2 rounded-md",
                      isActive ? "bg-accent text-foreground" : "text-foreground/60"
                    )}
                    onClick={() => setMenuOpen(false)}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
              
              <SignedOut>
                <div className="flex flex-col gap-2 pt-4 border-t">
                  <SignInButton mode="modal">
                    <Button variant="ghost" className="justify-start w-full">
                      Sign In
                    </Button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <Button className="justify-start w-full">
                      Sign Up
                    </Button>
                  </SignUpButton>
                </div>
              </SignedOut>
              
              <SignedIn>
                <div className="pt-4 border-t">
                  <Button 
                    variant="ghost" 
                    className="justify-start w-full gap-2"
                    onClick={() => {
                      signOut();
                      setMenuOpen(false);
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </Button>
                </div>
              </SignedIn>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}