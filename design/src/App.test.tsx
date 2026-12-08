import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('Phase 0A Design Comparison App', () => {
  it('renders Direction A Midnight & Mint Dashboard by default and switches directions and themes', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    expect(screen.getByRole('heading', { name: /Namaste, Aarav/i })).toBeInTheDocument();
    expect(screen.getByText('+₹4,820.00')).toBeInTheDocument();

    const themedRoot = container.querySelector('[data-direction]');
    expect(themedRoot).toHaveAttribute('data-direction', 'a');
    expect(themedRoot).toHaveAttribute('data-theme', 'dark');

    // Toggle Direction A Light theme
    const lightButtons = screen.getAllByRole('button', {
      name: /Switch theme to Light/i,
    });
    await user.click(lightButtons[0]!);
    expect(container.querySelector('[data-direction]')).toHaveAttribute(
      'data-theme',
      'light'
    );

    // Switch to Direction B and Direction C
    await user.click(screen.getByRole('button', { name: /B · Warm Paper & Coral/i }));
    expect(container.querySelector('[data-direction]')).toHaveAttribute(
      'data-direction',
      'b'
    );
    expect(container.querySelector('[data-direction]')).toHaveAttribute(
      'data-theme',
      'light'
    );

    await user.click(screen.getByRole('button', { name: /C · Campus Khata/i }));
    expect(container.querySelector('[data-direction]')).toHaveAttribute(
      'data-direction',
      'c'
    );
  });

  it('navigates between Group Detail tabs/filters and Settle Up payment controls', async () => {
    const user = userEvent.setup();
    render(<App />);

    const controls = screen.getByRole('region', { name: 'Design comparison controls' });
    await user.click(within(controls).getByRole('button', { name: /Group Detail/i }));
    expect(
      screen.getByRole('heading', { name: /Goa Sem-Break '26/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Anjuna Beach Villa/i)).toBeInTheDocument();

    // Filter to Food expenses
    await user.click(screen.getByRole('button', { name: 'Food' }));
    expect(screen.getByText(/Thalassa Sunset Dinner/i)).toBeInTheDocument();
    expect(screen.queryByText(/Anjuna Beach Villa/i)).not.toBeInTheDocument();

    // Switch to Balances & Totals tabs
    await user.click(screen.getByRole('tab', { name: 'Balances' }));
    expect(screen.getByText('kabirv@okhdfc')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Totals' }));
    expect(screen.getByText(/Spend by category/i)).toBeInTheDocument();

    // Go to Settle Up and record a payment
    await user.click(screen.getAllByRole('button', { name: /Settle Up/i })[0]!);
    expect(screen.getByRole('heading', { name: /Settle up/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cash' }));
    await user.click(screen.getByRole('button', { name: /Record ₹1,840.00 Payment/i }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Recorded ₹1,840.00 Cash payment'
    );
  });
});
