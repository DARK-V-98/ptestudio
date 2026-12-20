'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { script, type Question } from '@/lib/questions';
import { speechParts } from '@/lib/speech';
import type { Task } from '@/lib/tasks';
import { Icon } from '../ui';

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
type State = 'idle' | 'loading' | 'playing' | 'paused' | 'failed';

/** Plays a question's recording: the uploaded file, or the smartlabs.lk voice, or the browser's own voice as a last resort. */
export function usePrompt(task: Task, q: Question) {
  const [state, setState] = useState<State>('idle'), [progress, setProgress] = useState(0), [played, setPlayed] = useState(false);
  const el = useRef<HTMLAudioElement | null>(null), voice = useRef<string[] | null>(null), run = useRef(0), bySpeech = useRef(false);

  const stop = useCallback(() => { run.current++; el.current?.pause(); window.speechSynthesis?.cancel(); setState('idle'); }, []);
  useEffect(() => stop, [stop]);

  /** Resolves true when the recording has finished, false if it was stopped or could not play. */
  const play = useCallback(async (): Promise<boolean> => {
    const me = ++run.current, live = () => me === run.current;
    const audio = el.current ??= new Audio();
    window.speechSynthesis?.cancel(); bySpeech.current = false;
    setState('loading'); setProgress(0);
    audio.onended = audio.onerror = audio.ontimeupdate = null;
    audio.src = SILENCE; audio.play().catch(() => {}); // iPhones only allow sound that starts inside the tap itself

    const one = (src: string, i: number, n: number) => new Promise<void>((resolve, reject) => {
      audio.ontimeupdate = () => { if (live() && audio.duration) setProgress((i + audio.currentTime / audio.duration) / n); };
      audio.onended = () => resolve(); audio.onerror = () => reject(new Error('audio'));
      audio.src = src; audio.play().then(() => { if (live()) setState('playing'); else audio.pause(); }, reject);
    });
    const all = async (list: string[]) => { for (let i = 0; i < list.length; i++) { if (!live()) return; await one(list[i], i, list.length); } };
    const parts = speechParts(script(task, q), task.id === 'summarize-group-discussion');
    const spoken = async () => {
      voice.current ??= await Promise.all(parts.map(async p => `data:audio/mp3;base64,${(await api<{ audio: string }>('/api/tts', p)).audio}`));
      await all(voice.current);
    };
    const browser = () => new Promise<void>((resolve, reject) => {
      if (!window.speechSynthesis) return reject(new Error('speech'));
      bySpeech.current = true; setState('playing');
      const u = new SpeechSynthesisUtterance(parts.map(p => p.text).join(' '));
      u.lang = 'en-US'; u.rate = 0.95; u.onend = () => resolve(); u.onerror = () => reject(new Error('speech'));
      u.onboundary = e => { if (live()) setProgress(e.charIndex / u.text.length); };
      window.speechSynthesis.speak(u);
    });
    try {
      for (const way of [...(q.audioUrl ? [() => all([q.audioUrl!])] : []), spoken, browser]) {
        try { await way(); break; } catch (e) {
          if (!live()) return false;
          if ((e as Error).name === 'NotAllowedError' || way === browser) throw e;
        }
      }
      if (!live()) return false;
      if (task.id === 'select-missing-word') await beep();
      if (!live()) return false;
      setState('idle'); setProgress(1); setPlayed(true);
      return true;
    } catch { if (live()) setState('failed'); return false; }
  }, [task, q]);

  const toggle = () => {
    const speech = bySpeech.current ? window.speechSynthesis : null;
    if (state === 'playing') { if (speech) speech.pause(); else el.current?.pause(); setState('paused'); }
    else if (state === 'paused') { if (speech) speech.resume(); else void el.current?.play(); setState('playing'); }
    else if (state !== 'loading') void play();
  };
  return { state, progress, played, play, stop, toggle };
}
export type Prompt = ReturnType<typeof usePrompt>;

function beep() {
  return new Promise<void>(resolve => {
    try {
      const ctx = new AudioContext(), o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; g.gain.value = 0.15; o.connect(g).connect(ctx.destination);
      o.onended = () => { void ctx.close(); resolve(); }; o.start(); o.stop(ctx.currentTime + 0.6);
      setTimeout(resolve, 900);
    } catch { resolve(); }
  });
}

export function AudioControl({ prompt, disabled }: { prompt: Prompt; disabled?: boolean }) {
  const { state, progress, played } = prompt;
  const text = { idle: played ? 'Play again' : 'Play the recording', loading: 'Getting the recording…', playing: 'Playing…', paused: 'Paused', failed: 'It did not play. Tap to try again.' }[state];
  return <div className="audio-demo">
    <button className="button" onClick={prompt.toggle} disabled={disabled || state === 'loading'} aria-label={state === 'playing' ? 'Pause the recording' : state === 'paused' ? 'Continue the recording' : 'Play the recording'}><Icon name={state === 'playing' ? 'pause' : 'play'} /></button>
    <div className="audio-track" aria-hidden="true"><i style={{ width: `${progress * 100}%` }} /></div><small role="status">{text}</small>
  </div>;
}
