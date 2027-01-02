import { secureStorage } from '@/lib/secureStorage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { GoogleAuthProvider, onIdTokenChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { User } from '@/types/subscription';
import { verifiedPlan } from '@/config/planAccess';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  canSignIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const version = useRef(0);
  const signedOut = useRef(false);
  const owner = useRef<string | null>(null);
  const [generation, setGeneration] = useState(0);
  const changeOwner = React.useCallback((next: string | null) => {
    if (owner.current === next) return;
    owner.current = next;
    try {
      sessionStorage.removeItem('retirement-session-data');
      sessionStorage.removeItem('retirement-backups');
    } catch { /* Storage unavailable in this tab. */ }
    secureStorage.clearTemporary();
    setGeneration(n => n + 1);
  }, []);

  useEffect(() => {
    const client = auth;
    if (!client) return;
    let timer: ReturnType<typeof setTimeout>;
    let expires = 0;
    const reset = (next: string | null = null) => {
      changeOwner(next);
      version.current++;
      clearTimeout(timer);
      expires = 0;
      setUser(null);
      setLoading(false);
    };
    const checkExpiry = () => {
      if (expires && Date.now() >= expires) reset();
    };
    const unsubscribe = onIdTokenChanged(client, async account => {
      reset(signedOut.current ? null : account?.uid ?? null);
      if (!account || signedOut.current) return;
      const request = version.current;
      setLoading(true);
      try {
        const token = await account.getIdTokenResult();
        if (request !== version.current || client.currentUser?.uid !== account.uid) return;
        const end = Date.parse(token.expirationTime);
        if (!Number.isFinite(end) || end <= Date.now()) return;
        expires = end;
        timer = setTimeout(reset, end - Date.now());
        // Only a trusted backend assigns claims. Remote services must enforce them independently.
        setUser({
          id: account.uid,
          email: account.email ?? '',
          displayName: account.displayName ?? '',
          toolPlan: token.claims.plan === 'essential' ? 'essential' : verifiedPlan(token.claims.plan),
          plan: verifiedPlan(token.claims.plan),
          createdAt: new Date(account.metadata.creationTime ?? token.issuedAtTime),
          updatedAt: new Date(token.issuedAtTime),
        });
      } catch {
        if (request === version.current) reset();
      } finally {
        if (request === version.current) setLoading(false);
      }
    }, () => reset());
    window.addEventListener('pageshow', checkExpiry);
    document.addEventListener('visibilitychange', checkExpiry);
    return () => {
      version.current++;
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener('pageshow', checkExpiry);
      document.removeEventListener('visibilitychange', checkExpiry);
    };
  }, [changeOwner]);

  async function signInWithGoogle() {
    if (!auth) return;
    signedOut.current = false;
    await signInWithPopup(auth, new GoogleAuthProvider());
  }

  async function signOut() {
    changeOwner(null);
    signedOut.current = true;
    version.current++;
    setUser(null);
    setLoading(false);
    if (auth) await firebaseSignOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, canSignIn: Boolean(auth), signInWithGoogle, signOut }}>
      <React.Fragment key={generation}>{children}</React.Fragment>
    </AuthContext.Provider>
  );
}
