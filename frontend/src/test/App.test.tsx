import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('App', () => {
  it('renders the dashboard title', () => {
    render(<App />);
    expect(screen.getByText('FuelEU Maritime Compliance Dashboard')).toBeInTheDocument();
  });

  it('renders all four tab buttons', () => {
    render(<App />);
    const buttons = screen.getAllByRole('button');
    const tabNames = buttons.map((b) => b.textContent);
    expect(tabNames).toContain('Routes');
    expect(tabNames).toContain('Compare');
    expect(tabNames).toContain('Banking');
    expect(tabNames).toContain('Pooling');
  });

  it('switches tabs when clicked', async () => {
    render(<App />);
    const user = userEvent.setup();

    await user.click(screen.getByText('Banking'));
    expect(screen.getByText('Banking (Article 20)')).toBeInTheDocument();

    await user.click(screen.getByText('Pooling'));
    expect(screen.getByText('Pooling (Article 21)')).toBeInTheDocument();
  });
});
