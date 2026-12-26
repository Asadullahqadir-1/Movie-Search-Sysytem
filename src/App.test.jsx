import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import App from './App.jsx';

it('shows the name of the app', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Movie Search',
  );
});
