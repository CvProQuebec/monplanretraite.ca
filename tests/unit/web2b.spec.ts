import React, { createElement as h } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { ToolAccess } from '@/routes/ToolAccess';
import { TOOLS_CATALOG } from '@/config/tools-catalog';
import { verifiedPlan, permits, toolRoute } from '@/config/planAccess';
import { ToolCard } from '@/components/ui/ToolCard';

const state = vi.hoisted(() => ({
  auth: { currentUser: null as any },
  notify: null as any,
  stop: vi.fn(),
  logout: vi.fn(),
}));
vi.mock('@/lib/firebase', () => ({ get auth() { return state.auth; } }));
vi.mock('firebase/auth', () => ({
  onIdTokenChanged: (_: unknown, notify: any) => {
    state.notify = notify;
    notify(null);
    return state.stop;
  },
  signOut: () => state.logout(),
  signInWithPopup: vi.fn(),
  GoogleAuthProvider: class {},
}));

let session: ReturnType<typeof useAuth>;
function Probe() {
  session = useAuth();
  return h('span', null, session.user?.id ?? 'guest');
}
function mount(url = '/optimisation-ferr') {
  const tool = TOOLS_CATALOG.find(t => t.id === 'ferr-optimization')!;
  return render(h(MemoryRouter, { initialEntries: [url] },
    h(AuthProvider, {children: h(React.Fragment, null, h(Probe), h(ToolCard, {tool}),
      h(ToolAccess, {children: 'protected-content'}))})));
}
const token = (plan: string, ms = 60000) => ({
  claims: {plan}, expirationTime: new Date(Date.now()+ms).toISOString(), issuedAtTime: new Date().toISOString(),
});
async function account(uid: string, plan: string, ms = 60000) {
  state.auth.currentUser = {uid, metadata: {}, getIdTokenResult: async () => token(plan, ms)};
  await act(async () => { await state.notify(state.auth.currentUser); });
}
beforeEach(() => { state.auth.currentUser = null; vi.clearAllMocks(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

it('deduplicates the catalog and enforces both languages', () => {
  expect(new Set(TOOLS_CATALOG.map(t => t.id)).size).toBe(TOOLS_CATALOG.length);
  expect(toolRoute('/optimisation-ferr')?.plan).toBe('professional');
  expect(toolRoute('/multi-source-tax-optimization')?.plan).toBe('expert');
  for (const tool of TOOLS_CATALOG) {
    for (const url of [tool.routeFr, tool.routeEn]) {
      expect(toolRoute(url.toUpperCase()+'/')?.plan).toBe(tool.plan);
    }
  }
});
it.each(['free','professional','expert','unknown'])('card and route agree for %s', async plan => {
  mount();
  await account('A',plan);
  const allowed = plan === 'professional' || plan === 'expert';
  expect(!!screen.queryByText('protected-content')).toBe(allowed);
  expect(!!document.querySelector('a[href="/optimisation-ferr"]')).toBe(allowed);
  expect(permits(verifiedPlan(plan),'expert')).toBe(plan==='expert');
  expect(session).not.toHaveProperty('updateUserPlan');
});
it('keeps free tools accessible without an account', () => {
  mount('/rrq-quick-compare');
  expect(screen.getByText('protected-content')).toBeTruthy();
  expect(session.user).toBeNull();
});
it('separates two accounts and clears access on sign-out and history restore', async () => {
  mount('/MULTI-SOURCE-TAX-OPTIMIZATION/');
  await account('A','expert');
  expect(screen.getByText('protected-content')).toBeTruthy();
  sessionStorage.setItem('retirement-session-data', 'fiction-A');
  await account('B','professional');
  expect(sessionStorage.getItem('retirement-session-data')).toBeNull();
  sessionStorage.setItem('retirement-session-data', 'fiction-B');
  expect(session.user?.id).toBe('B');
  expect(screen.getByText('Plan required')).toBeTruthy();
  await act(async () => { await session.signOut(); });
  act(() => { window.dispatchEvent(new Event('pageshow')); });
  expect(state.logout).toHaveBeenCalledOnce();
  expect(sessionStorage.getItem('retirement-session-data')).toBeNull();
  expect(session.user).toBeNull();
  expect(screen.queryByText('protected-content')).toBeNull();
});
it('rejects an expired session, including after a suspended tab resumes', async () => {
  vi.useFakeTimers();
  mount();
  await account('A','expert',-1);
  expect(session.user).toBeNull();
  await account('B','expert',5000);
  expect(session.user?.plan).toBe('expert');
  act(() => { vi.setSystemTime(Date.now()+6000); window.dispatchEvent(new Event('pageshow')); });
  expect(session.user).toBeNull();
});
it('does not restore a late token from the previous account', async () => {
  mount();
  let resolve!: (value: any) => void;
  const late = new Promise(r => {resolve=r;});
  const a = {uid:'A',metadata:{},getIdTokenResult:()=>late};
  state.auth.currentUser=a;
  act(()=>{void state.notify(a);});
  await account('B','free');
  await act(async()=>{resolve(token('expert'));await late;});
  expect(session.user?.id).toBe('B');
  expect(screen.queryByText('protected-content')).toBeNull();
});
it('clears privilege on auth failure and unsubscribes at unmount', async () => {
  const view=mount();
  await account('A','expert');
  await act(async()=>{await state.notify({uid:'A',getIdTokenResult: async()=>{throw Error();}});});
  expect(session.user).toBeNull();
  view.unmount();
  expect(state.stop).toHaveBeenCalled();
});

it.each([['free',12],['essential',19],['professional',27],['expert',33],['invalid',12]] as const)('signed claim %s has the expected tool count',async (plan,count)=>{
  mount('/celiapp');
  await account('L',plan);
  const tier=session.user?.toolPlan ?? 'free';
  expect(TOOLS_CATALOG.filter(t=>permits(tier,t.plan))).toHaveLength(count);
  expect(!!screen.queryByText('protected-content')).toBe(count>=19);
  expect(!!document.querySelector('a[href="/optimisation-ferr"]')).toBe(count>=27);
});
