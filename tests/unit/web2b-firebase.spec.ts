import { afterEach, expect, it, vi } from 'vitest';
const sdk = vi.hoisted(() => ({ app: vi.fn(), auth: vi.fn(), memory: {} }));
vi.mock('firebase/app', () => ({ initializeApp: sdk.app }));
vi.mock('firebase/auth', () => ({
  browserPopupRedirectResolver: {}, initializeAuth: sdk.auth, inMemoryPersistence: sdk.memory,
}));

function settings() {
  vi.stubEnv('VITE_ENABLE_FIREBASE_AUTH', 'true');
  vi.stubEnv('VITE_DISABLE_FIREBASE', 'false');
  for (const key of ['API_KEY', 'AUTH_DOMAIN', 'PROJECT_ID', 'APP_ID']) {
    vi.stubEnv('VITE_FIREBASE_' + key, 'fictitious');
  }
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.resetAllMocks();
});

it.each(['off','incomplete','disabled'])('does not start Firebase when %s', async mode => {
  settings();
  if (mode === 'off') vi.stubEnv('VITE_ENABLE_FIREBASE_AUTH', '');
  if (mode === 'incomplete') vi.stubEnv('VITE_FIREBASE_APP_ID', ' ');
  if (mode === 'disabled') vi.stubEnv('VITE_DISABLE_FIREBASE', 'true');
  expect((await import('@/lib/firebase')).auth).toBeNull();
  expect(sdk.app).not.toHaveBeenCalled();
});

it('keeps sessions in memory only when enabled', async () => {
  settings();
  sdk.app.mockReturnValue('fixture');
  sdk.auth.mockReturnValue('session');
  expect((await import('@/lib/firebase')).auth).toBe('session');
  expect(sdk.auth).toHaveBeenCalledWith('fixture',expect.objectContaining({persistence:sdk.memory}));
});

it('stays anonymous when initialization fails', async () => {
  settings();
  sdk.auth.mockImplementation(()=>{ throw new Error('fixture'); });
  expect((await import('@/lib/firebase')).auth).toBeNull();
});
