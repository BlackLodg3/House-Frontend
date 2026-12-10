export const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 15000;

const ERROR_TRANSLATIONS = {
  'Flatmate not found': 'Coinquilino non trovato',
  'Incorrect password': 'Password errata',
  'Invalid request body': 'Richiesta non valida',
  'Invalid request payload': 'Richiesta non valida',
  'Missing movie_name or user_id': 'Manca il titolo del film o l\'utente',
  'Missing user_id or movie_id': 'Dati mancanti',
  'Missing or invalid movie_id or length': 'Durata o film non valido',
  'At least one present user ID required': 'Seleziona almeno un presente',
  'Missing movie_id or present_user_ids': 'Dati mancanti per assegnare il vincitore',
  'Movie not found': 'Film non trovato',
  'Failed to update movie length': 'Impossibile aggiornare la durata del film',
};

function translate(message) {
  return ERROR_TRANSLATIONS[message] || message || 'Errore imprevisto';
}

async function request(path, { method = 'GET', body, baseUrl = API_ORIGIN } = {}) {
  const isFormData = body instanceof FormData;
  const controller = new AbortController();
  const timeoutId = isFormData
    ? undefined
    : setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    let res;
    try {
      res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: isFormData ? undefined : { 'Content-Type': 'application/json' },
        body: body !== undefined ? (isFormData ? body : JSON.stringify(body)) : undefined,
        signal: controller.signal,
      });
    } catch (networkErr) {
      if (networkErr?.name === 'AbortError') {
        throw networkErr;
      }
      throw new Error('Impossibile contattare il server. È acceso e raggiungibile?');
    }

    if (!res.ok) {
      let message = `Errore ${res.status}`;
      try {
        const text = (await res.text()).trim();
        if (text) message = text;
      } catch (error) {
        if (error?.name === 'AbortError') throw error;
        /* ignore */
      }
      throw new Error(translate(message));
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return await res.json();
    }
    return null;
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Il server non ha risposto entro 15 secondi.');
    }
    throw error;
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }
}

export function createApiRequest(basePath) {
  const baseUrl = `${API_ORIGIN}${basePath}`;
  return (path, options = {}) => request(path, { ...options, baseUrl });
}
