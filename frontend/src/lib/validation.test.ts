import { describe, expect, it } from 'vitest';
import {
  MAX_AVATAR_BYTES,
  loginSchema,
  otpSchema,
  profileSchema,
  resetPasswordSchema,
  signupSchema,
  validateAvatarFile,
} from './validation';

describe('Phase 2 validation schemas', () => {
  it('validates signup, OTP, login, reset password, and profile rules', () => {
    expect(
      signupSchema.safeParse({
        fullName: 'Aarav Mehta',
        email: 'aarav@iitb.ac.in',
        password: 'SplitIt123',
      }).success
    ).toBe(true);

    expect(
      signupSchema.safeParse({
        fullName: 'A',
        email: 'bad',
        password: 'short',
      }).success
    ).toBe(false);

    expect(otpSchema.safeParse({ otp: '482910' }).success).toBe(true);
    expect(otpSchema.safeParse({ otp: '12ab56' }).success).toBe(false);

    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'secret' }).success).toBe(
      true
    );

    expect(
      resetPasswordSchema.safeParse({
        password: 'NewPass123',
        confirmPassword: 'Mismatch999',
      }).success
    ).toBe(false);

    expect(
      profileSchema.safeParse({ fullName: 'Aarav M.', upiId: 'aarav@okaxis' }).success
    ).toBe(true);
    expect(
      profileSchema.safeParse({ fullName: 'Aarav M.', upiId: 'bad-upi' }).success
    ).toBe(false);
  });

  it('validates avatar image extension, MIME type, and 5 MB max limit', () => {
    const okFile = new File([new Uint8Array([1, 2, 3])], 'avatar.png', {
      type: 'image/png',
    });
    expect(validateAvatarFile(okFile)).toBeNull();

    const svgFile = new File(['<svg/>'], 'evil.svg', { type: 'image/svg+xml' });
    expect(validateAvatarFile(svgFile)).toMatch(/JPG, PNG, or WebP/i);

    const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' });
    expect(validateAvatarFile(emptyFile)).toMatch(/empty/i);

    const hugeFile = {
      name: 'huge.webp',
      type: 'image/webp',
      size: MAX_AVATAR_BYTES + 1,
    } as File;
    expect(validateAvatarFile(hugeFile)).toMatch(/5 MB/i);
  });
});
