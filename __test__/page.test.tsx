import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import MockPage from './__mocks__/MockPage';

describe('Page Component', () => {
  it('renders without crashing', () => {
    render(<MockPage />);
    // Add basic assertions here
  });
});
