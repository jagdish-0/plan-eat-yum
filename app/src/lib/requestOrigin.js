export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const configuredOrigins = process.env.FRONTEND_ORIGIN
    ?.split(',')
    .map(value => value.trim())
    .filter(Boolean);
  const expectedOrigins = configuredOrigins?.length
    ? configuredOrigins
    : [`${new URL(request.url).protocol}//${request.headers.get('host')}`];
  return expectedOrigins.includes(origin);
}
