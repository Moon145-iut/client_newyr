// Saves and loads one gift in a private Vercel Blob store.
import { put, get } from '@vercel/blob';
import { randomBytes } from 'node:crypto';

const LIMITS = { to: 60, from: 60, head: 60, sub: 60, note: 200, sig1: 60, sig2: 60, sig3: 60, wish: 600 };
const fail = (status) => Response.json({ error: status }, { status });

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const photo = body?.photo || '';
  const okPhoto = typeof photo === 'string' && photo.length < 700000 && (!photo || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo));
  if (!body?.fields?.to || !body.fields.from || !okPhoto) return fail(400);
  const fields = Object.fromEntries(Object.entries(LIMITS).map(([k, max]) => [k, String(body.fields[k] ?? '').slice(0, max)]));
  const id = randomBytes(9).toString('base64url');
  await put(`gifts/${id}.json`, JSON.stringify({ fields, photo }), { access: 'private', contentType: 'application/json' });
  return Response.json({ id });
}

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^[\w-]{12}$/.test(id)) return fail(400);
  const file = await get(`gifts/${id}.json`, { access: 'private' });
  if (file?.statusCode !== 200) return fail(404);
  return new Response(file.stream, { headers: { 'content-type': 'application/json', 'cache-control': 'private, no-store' } });
}
