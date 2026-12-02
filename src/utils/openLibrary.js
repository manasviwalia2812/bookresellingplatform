export const PLACEHOLDER_COVER_URL = 'https://placehold.co/80x120/eee/aaa?text=No+Cover';

/**
 * Normalize an ISBN string by removing hyphens and whitespace.
 */
export function normalizeIsbn(rawIsbn) {
  return String(rawIsbn || '').replace(/[-\s]/g, '').trim().toUpperCase();
}

/**
 * Resolve an OpenLibrary author name from an edition object, falling back to
 * its linked work record or `by_statement` when edition.authors is omitted.
 */
async function resolveAuthorName(edition) {
  let authorKey = edition?.authors?.[0]?.key;

  if (!authorKey && edition?.works?.[0]?.key) {
    try {
      const workRes = await fetch(`https://openlibrary.org${edition.works[0].key}.json`);
      if (workRes.ok) {
        const workData = await workRes.json();
        authorKey =
          workData?.authors?.[0]?.author?.key ||
          workData?.authors?.[0]?.key ||
          null;
      }
    } catch {
      // Fall back to by_statement or Unknown Author below
    }
  }

  if (authorKey) {
    try {
      const authorRes = await fetch(`https://openlibrary.org${authorKey}.json`);
      if (authorRes.ok) {
        const authorData = await authorRes.json();
        if (authorData?.name) {
          return authorData.name;
        }
      }
    } catch {
      // Fall back to by_statement or Unknown Author below
    }
  }

  return edition?.by_statement || 'Unknown Author';
}

/**
 * Pick the best cover image URL for an OpenLibrary edition.
 */
function resolveCoverUrl(edition, cleanIsbn) {
  const validCoverId = Array.isArray(edition?.covers)
    ? edition.covers.find((id) => typeof id === 'number' && id > 0)
    : null;

  if (validCoverId) {
    return `https://covers.openlibrary.org/b/id/${validCoverId}-M.jpg`;
  }
  if (cleanIsbn) {
    return `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(cleanIsbn)}-M.jpg?default=false`;
  }
  return PLACEHOLDER_COVER_URL;
}

/**
 * Fallback lookup via the Vite dev proxy (/api) if available in local dev.
 */
async function fetchViaDevProxy(cleanIsbn) {
  const url = `/api/api/books?bibkeys=ISBN:${encodeURIComponent(cleanIsbn)}&format=json&jscmd=details`;
  const response = await fetch(url);
  if (!response.ok) return null;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;

  const data = await response.json();
  const container = data[`ISBN:${cleanIsbn}`];
  const details = container?.details;
  if (!details) return null;

  const validCoverId = Array.isArray(details.covers)
    ? details.covers.find((id) => typeof id === 'number' && id > 0)
    : null;

  return {
    isbn: cleanIsbn,
    title: details.title || '',
    author: details.authors?.[0]?.name || details.by_statement || 'Unknown Author',
    coverUrl: validCoverId
      ? `https://covers.openlibrary.org/b/id/${validCoverId}-M.jpg`
      : PLACEHOLDER_COVER_URL,
    rating: Number(details.average_rating) || 0,
  };
}

/**
 * Fetch book metadata by ISBN directly from OpenLibrary's CORS-enabled JSON
 * endpoints (works in both dev and production), with a dev-proxy fallback.
 */
export async function fetchBookByIsbn(rawIsbn) {
  const cleanIsbn = normalizeIsbn(rawIsbn);
  if (!cleanIsbn || !/^(?:\d{9}[\dX]|\d{13})$/.test(cleanIsbn)) {
    throw new Error('INVALID_ISBN');
  }

  try {
    const editionRes = await fetch(
      `https://openlibrary.org/isbn/${encodeURIComponent(cleanIsbn)}.json`
    );

    if (editionRes.ok) {
      const edition = await editionRes.json();
      const author = await resolveAuthorName(edition);
      return {
        isbn: cleanIsbn,
        title: edition.title || '',
        author,
        coverUrl: resolveCoverUrl(edition, cleanIsbn),
        rating: 0,
      };
    }

    if (editionRes.status !== 404) {
      throw new Error(`OpenLibrary returned status ${editionRes.status}`);
    }
  } catch (err) {
    // Try dev proxy fallback before failing
    const proxyResult = await fetchViaDevProxy(cleanIsbn).catch(() => null);
    if (proxyResult) {
      return proxyResult;
    }
    throw err;
  }

  // Edition endpoint returned 404; try dev proxy fallback just in case
  const proxyResult = await fetchViaDevProxy(cleanIsbn).catch(() => null);
  return proxyResult;
}
