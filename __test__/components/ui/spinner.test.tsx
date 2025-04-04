import React from 'react';
import { render } from '@testing-library/react';
import { Spinner } from '@/components/ui/spinner';
import '@testing-library/jest-dom';

describe('Spinner Component', () => {
  it('renders without crashing', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('accepts custom className', () => {
    const { container } = render(<Spinner className="test-class" />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass('test-class');
  });
});
