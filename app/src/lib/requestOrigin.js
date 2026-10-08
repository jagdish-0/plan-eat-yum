export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const expected = process.env.FRONTEND_ORIGIN || `${new URL(request.url).protocol}//${request.headers.get('host')}`;
  return origin === expected;
}
