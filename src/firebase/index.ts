'use client';
// Same Firebase project as smartlabs.lk: same accounts, same Firestore, same Storage.
import { useEffect, useState } from 'react';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, onAuthStateChanged, type User } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Local testing only (npm run dev with NEXT_PUBLIC_EMULATORS=1): fake accounts, no live data.
if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_EMULATORS === '1' && !auth.emulatorConfig) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

/** The signed-in student; isUserLoading while Firebase restores the session. */
export function useUser(): { user: User | null; isUserLoading: boolean } {
  const [state, setState] = useState<{ user: User | null; isUserLoading: boolean }>({ user: auth.currentUser, isUserLoading: !auth.currentUser });
  useEffect(() => onAuthStateChanged(auth, user => setState({ user, isUserLoading: false })), []);
  return state;
}
