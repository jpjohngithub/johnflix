import api from './api.js';
import { Readable } from 'node:stream';

// A streamed binary response avoids the buffered function's base64 size limit.
export default async function segment(request) {
  const raw = new URL(request.url).searchParams.get('url');
  let url;
  try { url = new URL(raw); } catch { return new Response(null, { status: 400 }); }
  if (url.protocol !== 'https:' || url.username || url.password ||
      !['209.131.122.117', '208.115.193.199'].includes(url.host) ||
      !/^\/[a-z0-9]{3}\/[^/]+$/i.test(url.pathname)) {
    return new Response(null, { status: 403 });
  }
  try {
    // Start at the redirect limit to keep this endpoint on the allowed hosts.
    const result = await api.ntcProxyFetch(url.href, 5);
    if (result.status !== 200 || result.body[0] !== 0x47) return new Response(null, { status: 502 });
    const data = result.body;
    async function* chunks() {
      for (let i = 0; i < data.length; i += 65536) yield data.subarray(i, i + 65536);
    }
    return new Response(Readable.toWeb(Readable.from(chunks())), {
      headers: { 'Content-Type': 'video/mp2t', 'Cache-Control': 'no-store' }
    });
  } catch { return new Response(null, { status: 502 }); }
}
