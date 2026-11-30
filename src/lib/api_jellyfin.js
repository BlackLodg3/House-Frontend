const JELLYFIN_BASE = '/jellyfin';

// Set this in your Vite env (e.g. VITE_JELLYFIN_API_KEY) or pass a user access token
const JELLYFIN_API_KEY = import.meta.env.VITE_JELLYFIN_API_KEY || '';

function jellyfinHeaders(extra = {}) {
  const headers = { ...extra };
  if (JELLYFIN_API_KEY) {
    headers['X-Emby-Token'] = JELLYFIN_API_KEY;
  }
  return headers;
}

/**
 * Searches external metadata providers through Jellyfin for a movie that
 * has NOT been added to the library yet.
 */
export async function searchRemoteMoviePreview(name, year) {
  const cleanName = name.trim();
  const numericYear = Number(year);

  const response = await fetch(`${JELLYFIN_BASE}/Items/RemoteSearch/Movie`, {
    method: 'POST',
    headers: jellyfinHeaders({
      'Content-Type': 'application/json',
    }),
    body: JSON.stringify({
      SearchInfo: {
        Name: cleanName,
        ...(Number.isInteger(numericYear) && numericYear > 0
          ? { Year: numericYear }
          : {}),
      },
      IncludeDisabledProviders: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Jellyfin remote search failed (${response.status})`);
  }

  const results = await response.json();
  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  // Prefer an exact year match if available, otherwise take the top candidate
  const match =
    (Number.isInteger(numericYear)
      ? results.find((item) => item.ProductionYear === numericYear)
      : null) || results[0];

  const imageUrl = match.ImageUrl
    ? `${JELLYFIN_BASE}/Items/RemoteSearch/Image?imageUrl=${encodeURIComponent(
        match.ImageUrl
      )}${
        JELLYFIN_API_KEY
          ? `&api_key=${encodeURIComponent(JELLYFIN_API_KEY)}`
          : ''
      }`
    : '';

  return {
    title: match.Name || cleanName,
    year: match.ProductionYear ?? numericYear ?? null,
    overview: match.Overview || '',
    imageUrl,
    providerIds: match.ProviderIds || {},
  };
}