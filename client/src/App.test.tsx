import React from 'react';
import { render, screen } from '@testing-library/react';
import HomePage from './pages/HomePage';
import { problemsApi } from './services/api';

class ResizeObserverFixture {
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.ResizeObserver = ResizeObserverFixture;

jest.mock('./services/api', () => ({
  problemsApi: {
    getProblems: jest.fn(),
  },
}));

test('loads the dashboard and asks for logged problems', async () => {
  (problemsApi.getProblems as jest.Mock).mockResolvedValue({ success: true, data: {} });
  render(<HomePage />);
  expect(await screen.findByRole('heading', { name: 'GrindLog' })).toBeInTheDocument();
  expect(problemsApi.getProblems).toHaveBeenCalledTimes(1);
});
