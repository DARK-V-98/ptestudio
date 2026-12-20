'use client';
// Creates or updates the shared users/{uid} record after sign-in. One account for smartlabs.lk, the app and both Studios.
import type { User } from 'firebase/auth';
import { addDoc, arrayUnion, collection, doc, getDoc, increment, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase';

export async function ensureAccount(user: User, displayName?: string): Promise<void> {
  const ref = doc(db, 'users', user.uid);
  if ((await getDoc(ref)).exists()) {
    await updateDoc(ref, { lastLogin: serverTimestamp(), apps: arrayUnion('pte-studio') });
    return;
  }
  await setDoc(ref, {
    uid: user.uid, email: user.email, displayName: displayName || user.displayName, photoURL: user.photoURL, role: 'user',
    createdAt: serverTimestamp(), lastLogin: serverTimestamp(), hasCompletedOnboarding: false, signupSource: 'pte-studio', apps: ['pte-studio'],
  });
  // The same two records smartlabs.lk keeps at sign-up; neither may block the new account.
  await Promise.allSettled([
    updateDoc(doc(db, 'site_stats', 'global_stats'), { studentsCount: increment(1), lastUpdated: new Date() }),
    addDoc(collection(db, 'users', user.uid, 'activities'), { activityType: 'enrollment', title: 'Account Created', description: 'Welcome to PTE Studio!', timestamp: new Date(), metadata: { role: 'user' } }),
  ]);
}

/** Only same-site paths may be used after sign-in (blocks open redirects). */
export const safeNext = (v: string | null) => (v && /^\/(?![/\\])/.test(v) ? v : '/');

export function authError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  if (['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential', 'auth/invalid-email'].includes(code)) return 'That email and password don’t match. If you joined with Google, use Continue with Google.';
  if (code === 'auth/email-already-in-use') return 'An account already uses this email. Sign in instead.';
  if (code === 'auth/account-exists-with-different-credential') return 'This email already has a password. Sign in with your email and password.';
  if (code === 'auth/weak-password') return 'Choose a password with at least 8 characters.';
  if (code === 'auth/too-many-requests') return 'Too many attempts. Wait a few minutes, or reset your password.';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
  if (code === 'auth/popup-blocked') return 'Your browser blocked the Google window. Allow pop-ups for this site and try again.';
  if (code === 'auth/network-request-failed') return 'No connection. Check your internet and try again.';
  return 'Something went wrong. Please try again.';
}
