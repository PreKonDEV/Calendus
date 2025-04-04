window.matchMedia =
  window.matchMedia ||
  function (query) {
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: function () {},
      removeListener: function () {},
      addEventListener: function () {},
      removeEventListener: function () {},
      dispatchEvent: function () {
        return false;
      },
    };
  };

import React from 'react';
import { render } from '@testing-library/react';
import { ThemeProvider } from '@/components/theme-provider';
import '@testing-library/jest-dom';

// mock all needed UI components
jest.mock('next-themes', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  useTheme: () => ({ theme: 'light', setTheme: jest.fn() }),
}));

describe('ThemeProvider Component', () => {
  it('renders children without crashing', () => {
    const { container } = render(
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <div data-testid="child">Child Component</div>
      </ThemeProvider>,
    );

    expect(
      container.querySelector('[data-testid="child"]'),
    ).toBeInTheDocument();
  });
});
