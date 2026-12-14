/**
 * Security rules verification harness covering the Dirty Dozen adversarial payloads.
 * Intended for validation with @firebase/rules-unit-testing against local emulator.
 */

export const dirtyDozenCases = [
  {
    name: '1. Unauthenticated siteConfig write rejected',
    uid: null,
    path: 'siteConfig/main',
    op: 'write',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Non-admin product update rejected',
    uid: 'user-123',
    path: 'products/prod-1',
    op: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Self-escalation to admins collection rejected',
    uid: 'user-123',
    path: 'admins/user-123',
    op: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Shadow field injection in user profile rejected',
    uid: 'user-123',
    path: 'users/user-123',
    op: 'create',
    payload: { uid: 'user-123', displayName: 'Test', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Unverified admin email spoof rejected',
    uid: 'spoof-uid',
    email: 'xyzxyz012026@gmail.com',
    emailVerified: false,
    path: 'siteConfig/main',
    op: 'update',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Cross-user PII read rejected',
    uid: 'user-123',
    path: 'users/user-456/private/info',
    op: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Oversized siteTitle rejected',
    uid: 'admin-uid',
    path: 'siteConfig/main',
    op: 'update',
    payload: { siteTitle: 'A'.repeat(200) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Invalid hex primaryColor rejected',
    uid: 'admin-uid',
    path: 'siteConfig/main',
    op: 'update',
    payload: { primaryColor: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Oversized document ID rejected',
    uid: 'admin-uid',
    path: `products/${'x'.repeat(200)}`,
    op: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Unbounded subcategories array rejected',
    uid: 'admin-uid',
    path: 'categories/cat-1',
    op: 'create',
    payload: { subcategories: Array.from({ length: 25 }, (_, i) => `sub-${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Forged order userId rejected',
    uid: 'user-123',
    path: 'orders/ord-1',
    op: 'create',
    payload: { userId: 'user-456', itemsCount: 1, totalBDT: 500, status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Terminal completed order modification by non-admin rejected',
    uid: 'user-123',
    path: 'orders/ord-completed',
    op: 'update',
    payload: { status: 'pending' },
    expected: 'PERMISSION_DENIED',
  },
];
