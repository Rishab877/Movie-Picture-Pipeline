import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn(() => Promise.resolve({
    ok: true,
    json: () => Promise.resolve({
      movies: [{ id: '1', title: 'Example Film' }],
    }),
  }));
});

afterEach(() => jest.restoreAllMocks());

test('renders the Movie List heading and fetched movie', async () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Movie List' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Example Film' })).toBeInTheDocument();
});
