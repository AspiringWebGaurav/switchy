import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  type Auth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseClientConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let persistenceInitialized = false;
let cachedGoogleProvider: GoogleAuthProvider | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseClientConfigured) return null;
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getClientAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (!cachedAuth) {
    cachedAuth = getAuth(app);
  }
  if (!persistenceInitialized && typeof window !== "undefined") {
    persistenceInitialized = true;
    setPersistence(cachedAuth, browserLocalPersistence).catch(() => {
      // Best-effort — keep running if storage is restricted
    });
  }
  return cachedAuth;
}

export function getGoogleProvider(): GoogleAuthProvider {
  if (!cachedGoogleProvider) {
    cachedGoogleProvider = new GoogleAuthProvider();
  }
  return cachedGoogleProvider;
}

/**
 * Lazy Proxy exports for backward compatibility with Switchy components.
 * Always check `isFirebaseClientConfigured` before invoking auth methods.
 */
export const auth = new Proxy({} as Auth, {
  get(_target, prop) {
    const clientAuth = getClientAuth();
    if (!clientAuth) {
      throw new Error(
        "Firebase client SDK is not configured. Copy .env.example to .env.local and fill in NEXT_PUBLIC_FIREBASE_* values."
      );
    }
    const value = Reflect.get(clientAuth, prop, clientAuth);
    return typeof value === "function" ? value.bind(clientAuth) : value;
  },
});

export const googleProvider = new GoogleAuthProvider();
