import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from '@/components/theme-toggle';
import '@testing-library/jest-dom';

// Mock the UI components
jest.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, className, variant, size }: any) => (
    <button
      data-testid="theme-button"
      onClick={onClick}
      className={className}
      data-variant={variant}
      data-size={size}
    >
      {children}
    </button>
  ),
}));

jest.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: any) => (
    <div data-testid="dropdown-menu">{children}</div>
  ),
  DropdownMenuTrigger: ({ children, asChild }: any) => (
    <div data-testid="dropdown-trigger" data-as-child={asChild}>
      {children}
    </div>
  ),
  DropdownMenuContent: ({ children, align }: any) => (
    <div data-testid="dropdown-content" data-align={align}>
      {children}
    </div>
  ),
  DropdownMenuItem: ({ children, onClick }: any) => (
    <button data-testid="dropdown-item" onClick={onClick}>
      {children}
    </button>
  ),
}));

jest.mock('lucide-react', () => ({
  Moon: () => <svg data-testid="moon-icon" />,
  Sun: () => <svg data-testid="sun-icon" />,
}));

const mockSetTheme = jest.fn();
let mockTheme = 'light';

jest.mock('@/components/theme-provider', () => ({
  useTheme: () => ({
    theme: mockTheme,
    setTheme: mockSetTheme,
  }),
}));

describe('ThemeToggle Component', () => {
  beforeEach(() => {
    mockSetTheme.mockClear();
    mockTheme = 'light';
  });

  it('renders without crashing', () => {
    render(<ThemeToggle />);
    expect(screen.getByTestId('theme-button')).toBeInTheDocument();
  });

  it('contains both theme icons', () => {
    render(<ThemeToggle />);
    expect(screen.getByTestId('sun-icon')).toBeInTheDocument();
    expect(screen.getByTestId('moon-icon')).toBeInTheDocument();
  });

  it('has dropdown menu items for each theme option', () => {
    render(<ThemeToggle />);

    const dropdownItems = screen.getAllByTestId('dropdown-item');
    expect(dropdownItems).toHaveLength(3);

    // Check if we have all theme options
    expect(dropdownItems[0]).toHaveTextContent('Light');
    expect(dropdownItems[1]).toHaveTextContent('Dark');
    expect(dropdownItems[2]).toHaveTextContent('System');
  });

  it('sets theme to light when light option is clicked', () => {
    render(<ThemeToggle />);

    const lightOption = screen.getAllByTestId('dropdown-item')[0];
    fireEvent.click(lightOption);

    expect(mockSetTheme).toHaveBeenCalledWith('light');
  });

  it('sets theme to dark when dark option is clicked', () => {
    render(<ThemeToggle />);

    const darkOption = screen.getAllByTestId('dropdown-item')[1];
    fireEvent.click(darkOption);

    expect(mockSetTheme).toHaveBeenCalledWith('dark');
  });

  it('sets theme to system when system option is clicked', () => {
    render(<ThemeToggle />);

    const systemOption = screen.getAllByTestId('dropdown-item')[2];
    fireEvent.click(systemOption);

    expect(mockSetTheme).toHaveBeenCalledWith('system');
  });
});

describe('ThemeToggle Component with dark theme', () => {
  beforeEach(() => {
    mockSetTheme.mockClear();
    mockTheme = 'dark';
  });

  it('renders correctly with dark theme', () => {
    render(<ThemeToggle />);
    expect(screen.getByTestId('theme-button')).toBeInTheDocument();
    expect(screen.getByTestId('sun-icon')).toBeInTheDocument();
    expect(screen.getByTestId('moon-icon')).toBeInTheDocument();
  });
});
