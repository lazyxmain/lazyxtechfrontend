// ElevenLabs voiceover for the Instagram reels. The key lives only in Render env (ELEVENLABS_API_KEY);
// GitHub Actions calls /api/automation/tts with an OIDC token and gets audio + per-character timings back.
const API = 'https://api.elevenlabs.io';
const key = () => process.env.ELEVENLABS_API_KEY || '';
export const elevenConfigured = () => !!key();

async function el(path: string, init: any = {}) {
  const r = await fetch(API + path, { ...init, headers: { 'xi-api-key': key(), 'Content-Type': 'application/json', ...(init.headers || {}) }, signal: AbortSignal.timeout(120000) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`ElevenLabs ${path.split('?')[0]}: ${r.status} ${JSON.stringify(j?.detail || j).slice(0, 300)}`);
  return j;
}

const cache: Record<string, string> = {};
const isIndian = (v: any) => /indian|hindi|hinglish/i.test(JSON.stringify(v?.labels || {}) + ' ' + (v?.name || '') + ' ' + (v?.description || '')) || (v?.verified_languages || []).some((l: any) => l?.language === 'hi' || /india/i.test(l?.accent || ''));

/** Picks a natural Indian voice: ELEVENLABS_VOICE_ID(_FEMALE) if set, else one already in the account, else the most used Hindi/Indian voice from the voice library (added to the account once). */
export async function pickVoice(gender: 'male' | 'female' = 'male') {
  const pinned = gender === 'female' ? process.env.ELEVENLABS_VOICE_ID_FEMALE : process.env.ELEVENLABS_VOICE_ID;
  if (pinned) return { voice_id: pinned, name: 'pinned' };
  if (cache[gender]) return { voice_id: cache[gender], name: 'cached' };
  const mine = await el('/v2/voices?page_size=100');
  const own = (mine.voices || []).find((v: any) => isIndian(v) && (!v.labels?.gender || v.labels.gender === gender));
  if (own) { cache[gender] = own.voice_id; return { voice_id: own.voice_id, name: own.name }; }
  for (const q of [`language=hi&accent=indian&gender=${gender}`, `language=hi&gender=${gender}`, `accent=indian&gender=${gender}`]) {
    const lib = await el(`/v1/shared-voices?page_size=20&sort=usage_character_count_1y&${q}`);
    const v = (lib.voices || []).find((x: any) => x.free_users_allowed !== false) || (lib.voices || [])[0];
    if (!v) continue;
    const added = await el(`/v1/voices/add/${v.public_owner_id}/${v.voice_id}`, { method: 'POST', body: JSON.stringify({ new_name: `LazyX ${gender} - ${v.name}`.slice(0, 60) }) });
    cache[gender] = added.voice_id || v.voice_id;
    return { voice_id: cache[gender], name: v.name };
  }
  throw new Error('no Indian voice found in the ElevenLabs library');
}

/** Text to speech with timings. Returns base64 mp3 + character alignment (seconds). */
export async function tts(body: any) {
  if (!key()) throw new Error('ELEVENLABS_API_KEY is not set in Render');
  const text = String(body?.text || '').slice(0, 2500);
  if (!text) throw new Error('text is empty');
  const v = body?.voice_id ? { voice_id: String(body.voice_id), name: 'given' } : await pickVoice(body?.gender === 'female' ? 'female' : 'male');
  const speed = Math.min(1.2, Math.max(0.7, Number(body?.speed) || 1.15));
  const j = await el(`/v1/text-to-speech/${v.voice_id}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST',
    body: JSON.stringify({ text, model_id: body?.model || 'eleven_multilingual_v2', language_code: body?.language, voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed } }),
  });
  return { voice: v, audio_base64: j.audio_base64, alignment: j.alignment || j.normalized_alignment };
}
