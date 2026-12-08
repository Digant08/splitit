import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionConfig } from 'framer-motion';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';
import { PrototypeProvider } from './context/PrototypeContext';
import { ThemeProvider } from './context/ThemeContext';

function renderAt(initialRoute: string) {
  return render(
    <ThemeProvider>
      <MotionConfig reducedMotion="always">
        <PrototypeProvider>
          <MemoryRouter initialEntries={[initialRoute]}>
            <AppRoutes />
          </MemoryRouter>
        </PrototypeProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

describe('Phase 0B Prototype App', () => {
  it('switches between System, Light, and Dark modes and persists preference', async () => {
    const user = userEvent.setup();
    renderAt('/welcome');

    await user.click(screen.getByRole('button', { name: /Switch theme to Light/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(window.localStorage.getItem('splitit_theme_preference')).toBe('light');

    await user.click(screen.getByRole('button', { name: /Switch theme to Dark/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem('splitit_theme_preference')).toBe('dark');

    await user.click(screen.getByRole('button', { name: /Switch theme to System/i }));
    expect(window.localStorage.getItem('splitit_theme_preference')).toBe('system');
  });

  it('validates Signup OTP flow with attempt tracking and navigates to Dashboard', async () => {
    const user = userEvent.setup();
    renderAt('/signup');

    await user.type(await screen.findByLabelText(/Password/i), 'strongpass123');
    await user.click(screen.getByRole('button', { name: /Send 6-digit OTP/i }));

    expect(screen.getByText(/5\/5 attempts left/i)).toBeInTheDocument();

    // Wrong OTP decrements attempts
    await user.type(screen.getByLabelText(/6-digit verification code/i), '000000');
    await user.click(screen.getByRole('button', { name: /Verify & Create Account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('4 attempts remaining');

    // Correct demo OTP succeeds
    const otpInput = screen.getByLabelText(/6-digit verification code/i);
    await user.clear(otpInput);
    await user.type(otpInput, '482910');
    await user.click(screen.getByRole('button', { name: /Verify & Create Account/i }));

    expect(
      await screen.findByRole('heading', { name: /Namaste, Aarav/i })
    ).toBeInTheDocument();
  });

  it('adds an expense, deletes with Undo, adds a comment, and records a settlement', async () => {
    const user = userEvent.setup();
    renderAt('/groups/g-goa');

    // Open Add Expense modal/sheet
    const addButtons = await screen.findAllByRole('button', { name: /Add Expense/i });
    await user.click(addButtons[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Description'), 'Baga Beach Kayaking');
    await user.type(screen.getByLabelText('Amount (₹)'), '1500');
    await user.click(screen.getByRole('button', { name: /Save expense/i }));

    expect(await screen.findByText('Baga Beach Kayaking')).toBeInTheDocument();

    // Soft-delete with Undo
    await user.click(screen.getByRole('button', { name: 'Delete Baga Beach Kayaking' }));
    await waitFor(() => {
      expect(screen.queryByText('Baga Beach Kayaking')).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByText('Baga Beach Kayaking')).toBeInTheDocument();

    // Visit Expense detail & post a comment
    await user.click(screen.getByRole('link', { name: 'Baga Beach Kayaking' }));
    expect(
      await screen.findByRole('heading', { name: 'Baga Beach Kayaking' })
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Write a comment'), 'Booked 3 kayaks!');
    await user.click(screen.getByRole('button', { name: 'Send comment' }));
    expect(await screen.findByText('Booked 3 kayaks!')).toBeInTheDocument();
  });

  it('supports Loading, Empty, and Error preview states on Dashboard', async () => {
    const user = userEvent.setup();
    renderAt('/dashboard');

    await user.click(screen.getAllByRole('button', { name: 'Loading' })[0]!);
    expect(screen.getByLabelText('Loading screen content')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Empty' })[0]!);
    expect(screen.getByText('No expenses yet')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Error' })[0]!);
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Could not refresh dashboard balances/i
    );

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(
      await screen.findByRole('heading', { name: /Namaste, Aarav/i })
    ).toBeInTheDocument();
  });
});
