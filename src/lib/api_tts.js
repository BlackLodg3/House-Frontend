const BASE = '/api/tts';

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error((await res.text()) || `Errore ${res.status}`);
  }
}

export const speak = (text, voice) => post('/speak', { text, voice });
export const stop = () => post('/stop');