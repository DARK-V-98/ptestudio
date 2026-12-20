'use client';
// Questions, AI marking, mocks and credits all stay on smartlabs.lk; the Studio calls it with the student's sign-in.
import { auth } from '@/firebase';

export const MAIN_SITE = process.env.NEXT_PUBLIC_MAIN_SITE || 'https://www.smartlabs.lk';

/** status 402 means the student has no AI credits left. */
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const json = body !== undefined && !(body instanceof FormData);
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Please sign in again.');
  const res = await fetch(MAIN_SITE + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { Authorization: `Bearer ${token}`, ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(body) : (body as FormData | undefined),
  }).catch(() => { throw new Error('No connection. Check your internet and try again.'); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error || 'Something went wrong. Please try again.', res.status);
  return data as T;
}
