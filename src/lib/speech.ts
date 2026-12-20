export interface Part { text: string; voice: string }
const VOICES = ['en-US-Neural2-F', 'en-US-Neural2-D', 'en-US-Neural2-C'];
const MAX = 800; // smartlabs.lk /api/tts silently drops anything after this many characters

function pieces(text: string): string[] {
  const out: string[] = [];
  let now = '';
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (now && now.length + sentence.length + 1 > MAX) { out.push(now); now = ''; }
    now = now ? `${now} ${sentence}` : sentence;
    while (now.length > MAX) { const cut = now.lastIndexOf(' ', MAX); out.push(now.slice(0, cut > 0 ? cut : MAX)); now = now.slice(cut > 0 ? cut + 1 : MAX); }
  }
  return now ? [...out, now] : out;
}

/** Splits a script into speakable parts. A discussion gets one voice per speaker and the "Speaker A:" labels are not read out. */
export function speechParts(script: string, discussion = false): Part[] {
  if (!discussion) return pieces(script.trim()).map(text => ({ text, voice: VOICES[0] }));
  const speakers: string[] = [];
  return script.split(/\n+|(?=\bSpeaker \w+:)/).flatMap(line => {
    const m = /^([A-Z][\w .]{0,24}):\s*/.exec(line.trim());
    if (m && !speakers.includes(m[1])) speakers.push(m[1]);
    const voice = VOICES[Math.max(0, m ? speakers.indexOf(m[1]) : 0) % VOICES.length];
    return pieces(line.trim().slice(m?.[0].length ?? 0)).map(text => ({ text, voice }));
  });
}
