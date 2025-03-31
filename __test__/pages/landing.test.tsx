import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import LandingPage from '../../app/landing/page';

jest.mock('@clerk/nextjs', () => ({
  useUser: () => ({
    isSignedIn: false,
    user: null,
    isLoaded: true,
  }),
  ClerkProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  SignIn: () => <div>Sign In</div>,
  SignUp: () => <div>Sign Up</div>,
  SignInButton: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sign-in-button">{children}</div>
  ),
  SignUpButton: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="sign-up-button">{children}</div>
  ),
}));

jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

describe('Landing Page', () => {
  it('renders without crashing', () => {
    render(<LandingPage />);
  });

  it('displays the landing page content', () => {
    render(<LandingPage />);

    expect(
      screen.getByRole('heading', { name: 'Calendus', level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Le calendrier intelligent qui s'adapte à votre vie"),
    ).toBeInTheDocument();
  });

  it('includes the sign buttons', () => {
    render(<LandingPage />);

    expect(screen.getByTestId('sign-in-button')).toBeInTheDocument();
    expect(screen.getByTestId('sign-up-button')).toBeInTheDocument();
    expect(screen.getByText('Se connecter')).toBeInTheDocument();
    expect(screen.getByText("S'inscrire")).toBeInTheDocument();
  });
});
