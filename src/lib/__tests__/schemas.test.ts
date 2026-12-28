import { loginSchema, registerSchema } from '@/lib/schemas';

describe('loginSchema', () => {
  it('accepts a valid email and password', () => {
    expect(loginSchema.safeParse({ email: 'jane@test.com', password: 'x' }).success).toBe(true);
  });

  it('rejects an invalid email with a translation key', () => {
    const r = loginSchema.safeParse({ email: 'not-an-email', password: 'x' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe('validation.emailInvalid');
  });
});

describe('registerSchema', () => {
  const valid = {
    name: 'Jane',
    email: 'jane@test.com',
    password: 'Secure123',
    confirmPassword: 'Secure123',
    acceptTerms: true,
  };

  it('accepts valid data', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('flags mismatched passwords on confirmPassword', () => {
    const r = registerSchema.safeParse({ ...valid, confirmPassword: 'Other1234' });
    expect(r.error?.issues[0].path).toEqual(['confirmPassword']);
    expect(r.error?.issues[0].message).toBe('validation.passwordsMismatch');
  });

  it('requires accepting the terms', () => {
    expect(registerSchema.safeParse({ ...valid, acceptTerms: false }).success).toBe(false);
  });
});
