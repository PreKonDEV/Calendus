import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import MockPage from './__mocks__/MockPage';

describe('Main Page Component', () => {
  it('renders without crashing', () => {
    render(<MockPage />);
    // base test to test the test framework
    expect(document.body).toBeInTheDocument();
  });
  
  it('contains expected main page elements', () => {
    render(<MockPage />);
  });
});
