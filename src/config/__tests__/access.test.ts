import { can, isRole, PERMISSIONS, ROLES } from '@/config/access';

describe('access', () => {
  it('grants permissions by role', () => {
    expect(can('admin', 'items.manage')).toBe(true);
    expect(can('customer', 'items.manage')).toBe(false);
    expect(can('customer', 'cart.use')).toBe(true);
    expect(can(null, 'cart.use')).toBe(false);
  });

  it('only references declared roles', () => {
    for (const roles of Object.values(PERMISSIONS)) for (const r of roles) expect(r in ROLES).toBe(true);
  });

  it('validates role values', () => {
    expect(isRole('admin')).toBe(true);
    expect(isRole('root')).toBe(false);
  });
});
