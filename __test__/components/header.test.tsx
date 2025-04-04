import React from 'react';
import { render, screen } from '@testing-library/react';
import { Header } from '@/components/header';
import '@testing-library/jest-dom';

// mock all needed UI components
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  usePathname: () => '/calendrier',
}));

const mockUseUser = jest.fn();

jest.mock('@clerk/nextjs', () => ({
  SignInButton: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="sign-in-button">{children}</div>
  ),
  SignOutButton: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="sign-out-button">{children}</div>
  ),
  useUser: () => mockUseUser(),
}));

jest.mock('@/lib/utils', () => {
  interface Utils {
    cn: (...classes: (string | false | null | undefined)[]) => string;
  }

  const utils: Utils = {
    cn: (...classes: (string | false | null | undefined)[]): string =>
      classes.filter(Boolean).join(' '),
  };

  return utils;
});

describe('Header Component', () => {
  beforeEach(() => {
    mockUseUser.mockReset();
  });

  it('renders without crashing', () => {
    mockUseUser.mockReturnValue({ isSignedIn: false });
    const { container } = render(<Header />);
    expect(container.querySelector('header')).toBeInTheDocument();
  });

  it('displays sign in button when user is not signed in', () => {
    mockUseUser.mockReturnValue({ isSignedIn: false });

    render(<Header />);

    expect(screen.getByTestId('sign-in-button')).toBeInTheDocument();
    expect(screen.getByText('Se connecter')).toBeInTheDocument();
    expect(screen.queryByTestId('sign-out-button')).not.toBeInTheDocument();
    expect(screen.queryByText('Calendrier')).not.toBeInTheDocument();
  });

  it('displays navigation and sign out button when user is signed in', () => {
    mockUseUser.mockReturnValue({ isSignedIn: true });

    render(<Header />);

    expect(screen.getByTestId('sign-out-button')).toBeInTheDocument();
    expect(screen.getByText('Se déconnecter')).toBeInTheDocument();
    expect(screen.queryByTestId('sign-in-button')).not.toBeInTheDocument();

    expect(screen.getByText('Calendrier')).toBeInTheDocument();
    expect(screen.getByText('Règles')).toBeInTheDocument();
  });
});
