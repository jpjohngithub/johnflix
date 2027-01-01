const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Range, Content-Type, Accept'
};

const redirectCache = new Map();

export default async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const target = new URL(request.url).searchParams.get('url') || '';
  let current;
  try { current = new URL(target.replace(/\.m3u8(?=[?#]|$)/i, '.ts')); } catch { return new Response('bad url', { status: 400, headers: CORS }); }
  if (!/(^|\.)ntcstudios\.com\.br$/i.test(current.hostname)) return new Response('forbidden', { status: 403, headers: CORS });

  const key = current.toString();
  const cached = redirectCache.get(key);
  if (cached && cached.exp > Date.now()) current = new URL(cached.url);
  const origin = current.toString();
  const ctrl = new AbortController();
  request.signal?.addEventListener('abort', () => ctrl.abort());
  for (let hop = 0; hop < 6; hop++) {
    let res;
    try {
      res = await fetch(current.toString(), {
        redirect: 'manual',
        signal: ctrl.signal,
        headers: { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18', Accept: '*/*' }
      });
    } catch (err) {
      return new Response('upstream error', { status: 502, headers: CORS });
    }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      const next = new URL(res.headers.get('location'), current);
      // The streaming hosts use invalid TLS certificates but accept plain HTTP.
      if (next.protocol === 'https:' && !/(^|\.)ntcstudios\.com\.br$/i.test(next.hostname)) {
        next.protocol = 'http:';
        if (next.port === '443') next.port = '';
      }
      current = next;
      continue;
    }
    if (!res.ok || !res.body) { redirectCache.delete(key); return new Response('upstream ' + res.status, { status: 502, headers: CORS }); }
    if (current.toString() !== key) redirectCache.set(key, { url: current.toString(), exp: Date.now() + 40000 });
    return new Response(res.body, {
      status: 200,
      headers: { ...CORS, 'Content-Type': 'video/mp2t', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' }
    });
  }
  return new Response('too many redirects', { status: 502, headers: CORS });
};
