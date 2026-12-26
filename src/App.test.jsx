import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import App from './App.jsx';

// A key from somebody's own .env file must not change the tests
vi.stubEnv('VITE_OMDB_KEY', '');

it('asks for a key once and remembers it', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByLabelText('Your OMDb key'), {
    target: { value: ' abc ' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save key' }));
  expect(screen.queryByLabelText('Your OMDb key')).toBeNull();
  expect(localStorage.getItem('omdb-key')).toBe('"abc"');

  unmount();
  render(<App />);
  expect(screen.queryByLabelText('Your OMDb key')).toBeNull();
});
