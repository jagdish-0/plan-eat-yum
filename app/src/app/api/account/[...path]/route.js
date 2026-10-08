import { NextResponse } from 'next/server';
import { isSameOrigin } from '@/lib/requestOrigin';
const BASE = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';
async function proxy(request, { params }) {
  const path = params.path.join('/');
  if (!/^(login|signup|logout|profile|me\/saved-recipes(?:\/[\w-]+)?|me\/workspace\/(pantry|expenses|plan|generated|shopping))$/.test(path)) return NextResponse.json({ message: 'Not found' }, { status: 404 });
  if (request.method !== 'GET' && !isSameOrigin(request)) return NextResponse.json({ message: 'Origin not allowed' }, { status: 403 });
  try {
    const response = await fetch(`${BASE}/users/${path}`, { method: request.method, headers: { 'Content-Type': 'application/json', cookie: request.headers.get('cookie') || '', ...(request.headers.get('origin') ? { origin: request.headers.get('origin') } : {}) }, ...(request.method !== 'GET' ? { body: await request.text() } : {}), cache: 'no-store', signal: AbortSignal.timeout(15000) });
    const result = new NextResponse(await response.text(), { status: response.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    const cookie = response.headers.get('set-cookie');
    if (cookie) result.headers.set('set-cookie', cookie);
    return result;
  } catch { return NextResponse.json({ message: 'Account service unavailable. Please check the backend and database.' }, { status: 503 }); }
}
export { proxy as GET, proxy as POST, proxy as PUT, proxy as DELETE };
