// Firebase is opt-in. Local validation never needs a live project.
import { initializeApp } from 'firebase/app';
import { browserPopupRedirectResolver, initializeAuth, inMemoryPersistence } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

function configuredAuth() {
  if (import.meta.env.VITE_ENABLE_FIREBASE_AUTH !== 'true' ||
      import.meta.env.VITE_DISABLE_FIREBASE === 'true' ||
      !Object.values(config).every(value => typeof value === 'string' && value.trim())) {
    return null;
  }
  try {
    return initializeAuth(initializeApp(config), {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return null;
  }
}

export const auth = configuredAuth();
