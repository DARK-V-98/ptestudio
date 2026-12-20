// XP, streaks and badges, saved as one map field (pteStudio) on the student's shared users/{uid} record.
// Nothing here is worth money: credits and plans are separate, server-only fields.
export interface StudioState {
  avatar?: number; goal?: number; weak?: string; motionOff?: boolean; contrast?: boolean;
  xp?: number; streak?: number; best?: number; lastDay?: string; mocks?: number;
  /** Questions finished per task id, all time. */
  done?: Record<string, number>;
  /** Last 14 study days: yyyy-mm-dd -> "task:question" keys. */
  days?: Record<string, string[]>;
  /** Saved questions, and the latest 0 to 90 score, by "task:question". */
  saved?: string[]; scores?: Record<string, number>;
}

export const missions = [
  { id: 'read-aloud', title: 'Read aloud', goal: 3, art: 2 },
  { id: 'write-essay', title: 'Write an essay', goal: 1, art: 3 },
  { id: 'write-from-dictation', title: 'Write from dictation', goal: 5, art: 6 },
];

/** Local calendar day, yyyy-mm-dd. */
export function dayKey(offset = 0, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export const countDone = (s: StudioState, task: string, day: string) => (s.days?.[day] ?? []).filter(k => k.startsWith(task + ':')).length;
export const level = (s: StudioState) => 1 + Math.floor((s.xp ?? 0) / 100);
/** A streak survives until a whole day is missed. */
export const currentStreak = (s: StudioState, now = new Date()) => (s.lastDay === dayKey(0, now) || s.lastDay === dayKey(-1, now) ? s.streak ?? 0 : 0);

/** New state after finishing a question: 10 XP once per question per day, 20 more when a daily mission completes. */
export function earn(s: StudioState, key: string, now = new Date()): StudioState {
  const today = dayKey(0, now), list = s.days?.[today] ?? [];
  if (list.includes(key)) return s;
  const task = key.split(':')[0], goal = missions.find(m => m.id === task)?.goal;
  const streak = s.lastDay === today ? s.streak ?? 1 : currentStreak(s, now) + 1;
  const days = Object.fromEntries(Object.entries({ ...s.days, [today]: [...list, key] }).sort().slice(-14));
  return {
    ...s, days, streak, lastDay: today, best: Math.max(s.best ?? 0, streak),
    xp: (s.xp ?? 0) + 10 + (goal === countDone(s, task, today) + 1 ? 20 : 0),
    done: { ...s.done, [task]: (s.done?.[task] ?? 0) + 1 },
  };
}

export function badges(s: StudioState, speakingTasks: string[]) {
  const done = s.done ?? {}, sum = (ids: string[]) => ids.reduce((n, id) => n + (done[id] ?? 0), 0);
  return [
    { name: 'Fresh Starter', how: 'Finish one question', won: sum(Object.keys(done)) > 0 },
    { name: 'Speaking Star', how: 'Finish 3 speaking questions', won: sum(speakingTasks) >= 3 },
    { name: 'Essay Expert', how: 'Finish 5 essays', won: (done['write-essay'] ?? 0) >= 5 },
    { name: 'Seven-Day Champion', how: 'Practise 7 days in a row', won: (s.best ?? 0) >= 7 },
    { name: 'Mock Test Master', how: 'Finish a full mock test', won: (s.mocks ?? 0) > 0 },
  ];
}
