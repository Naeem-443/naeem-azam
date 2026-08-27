import { AppDatabase } from '../types';

export const AI = {
  async image(prompt: string, w = 1280, h = 720): Promise<string> {
    const seed = Math.floor(Math.random() * 1000000);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => resolve(); // gracefully resolve even if image load event quirks
      img.src = url;
      setTimeout(() => resolve(), 22000);
    });
    return url;
  },

  async text(prompt: string, db: AppDatabase): Promise<string | null> {
    // 1. Check custom OpenAI key if enabled
    if (db.apikeys.openai.enabled && db.apikeys.openai.key) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + db.apikeys.openai.key,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 400,
          }),
        });
        const data = await res.json();
        if (data.choices && data.choices[0]?.message?.content) {
          return data.choices[0].message.content.trim();
        }
      } catch (e) {
        console.warn('OpenAI request failed, falling back to Pollinations:', e);
      }
    }

    // 2. Pollinations free AI text engine
    try {
      const ctl = new AbortController();
      const timeout = setTimeout(() => ctl.abort(), 16000);
      const res = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt), {
        signal: ctl.signal,
      });
      clearTimeout(timeout);
      const text = (await res.text()).trim();
      if (text && text.length > 5 && !text.startsWith('{')) {
        return text;
      }
    } catch (e) {
      console.warn('Pollinations text fallback:', e);
    }

    return null;
  },

  async tts(
    text: string,
    voiceName: string,
    db: AppDatabase
  ): Promise<{ type: 'audio' | 'browser'; url?: string; text: string }> {
    const el = db.apikeys.elevenlabs;
    if (el.enabled && el.key) {
      const voiceIds: Record<string, string> = {
        'Natural Male (Aarav)': 'TxGEqnHWrfWFTfGW9XjX',
        'Natural Female (Priya)': '21m00Tcm4TlvDq8ikWAM',
        'Deep Narrator (Marcus)': 'pNInz6obpgDQGcFmaJgB',
        'Warm Soft Voice (Elena)': 'EXAVITQu4vr4xnSDxMaL',
        'High-Energy Host (Zack)': 'TxGEqnHWrfWFTfGW9XjX',
        'Calm Meditation (Serena)': 'EXAVITQu4vr4xnSDxMaL',
      };
      try {
        const vId = voiceIds[voiceName] || '21m00Tcm4TlvDq8ikWAM';
        const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${vId}`, {
          method: 'POST',
          headers: {
            'xi-api-key': el.key,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_multilingual_v2',
          }),
        });
        if (res.ok) {
          const blob = await res.blob();
          return { type: 'audio', url: URL.createObjectURL(blob), text };
        }
      } catch (e) {
        console.warn('ElevenLabs API request failed, falling back to browser TTS:', e);
      }
    }

    return { type: 'browser', text };
  },
};

export const LANG_CODES: Record<string, string> = {
  Hindi: 'hi-IN',
  Urdu: 'ur-PK',
  Spanish: 'es-ES',
  French: 'fr-FR',
  Japanese: 'ja-JP',
  Korean: 'ko-KR',
  Arabic: 'ar-SA',
  Portuguese: 'pt-BR',
  Telugu: 'te-IN',
  Bengali: 'bn-IN',
  Punjabi: 'pa-IN',
  English: 'en-US',
  German: 'de-DE',
  Russian: 'ru-RU',
  Turkish: 'tr-TR',
};

export function speakWithBrowser(text: string, langName: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const code = LANG_CODES[langName] || 'en-US';
    utterance.lang = code;
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices() || [];
    const match = Array.isArray(voices)
      ? voices.find((v) => v && v.lang && v.lang.startsWith(code.slice(0, 2)))
      : null;
    if (match) utterance.voice = match;

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    console.error('Browser TTS failed:', e);
    return false;
  }
}
