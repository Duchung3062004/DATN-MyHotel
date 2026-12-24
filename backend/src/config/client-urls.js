// CLIENT_URL can hold one origin or a comma-separated allowlist. The first
// configured origin is the canonical destination for links without a caller.
export function clientOrigins() {
  const entries = (process.env.CLIENT_URL || process.env.FRONTEND_URL || '').split(',');
  const origins = new Set();
  for (const entry of entries) {
    const value = entry.trim();
    if (!/^https?:\/\/[^\s@*\\/?#]+\/?$/i.test(value) || !URL.canParse(value)) continue;
    origins.add(new URL(value).origin);
  }
  return [...origins];
}

export function clientAppUrl(preferred) {
  const origins = clientOrigins();
  if (preferred && origins.includes(preferred)) return preferred;
  if (origins.length) return origins[0];
  if (process.env.NODE_ENV === 'production') throw new Error('Missing valid CLIENT_URL');
  return 'http://localhost:5173';
}
