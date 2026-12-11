import React from 'react';
import { render, screen } from '@testing-library/react';
import MovieList from './MovieList';

beforeEach(() => {
  global.fetch = jest.fn(() => Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ movies: [{ id: '123', title: 'Top Gun: Maverick' }] }),
  }));
});

afterEach(() => jest.restoreAllMocks());

test('requests movie data and renders a title', async () => {
  render(<MovieList />);
  expect(await screen.findByText('Top Gun: Maverick')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining('/movies'));
});
