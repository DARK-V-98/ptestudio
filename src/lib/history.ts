'use client';
// Every finished question is also written where smartlabs.lk and the app keep practice results.
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import type { Task } from './tasks';

export function recordAttempt(uid: string, task: Task, questionId: string, score: number) {
  const at = Date.now(), category = task.section[0].toUpperCase() + task.section.slice(1);
  // Extra copies only: the score itself is saved with the student's progress, so a failure here is not shown.
  void Promise.allSettled([
    addDoc(collection(db, 'users', uid, 'activities'), {
      activityType: 'test', title: task.name, description: `Scored ${score} on PTE Academic`, timestamp: new Date(at),
      metadata: { score, testType: 'PTE Academic', source: 'pte-studio', skill: task.section, taskType: task.type, questionId, at },
    }),
    addDoc(collection(db, 'test_results'), { userId: uid, testId: task.type, testType: 'PTE Academic', category, score, maxScore: 90, completedAt: serverTimestamp() }),
  ]);
}
