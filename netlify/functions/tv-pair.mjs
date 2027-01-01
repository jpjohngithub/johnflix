import { getStore } from '@netlify/blobs';
import { createHash, randomUUID } from 'node:crypto';

// Only exchange catalogue references. The receiver resolves its own playable URLs.
export default async function pair(req) {
  const reply = (status, body) => new Response(JSON.stringify(body), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
  if (req.method !== 'POST' || req.headers.get('origin') !== new URL(req.url).origin) return reply(403, {ok:false});
  const data = await req.json().catch(() => null);
  if (!data || !/^[1-9]\d{5}$/.test(String(data.code))) return reply(400, {ok:false});
  const store = getStore({ name:'jf-tv-pair', consistency:'strong' });
  const key = String(data.code);
  const now = Date.now();
  const current = await store.getWithMetadata(key, {type:'json'});
  const session = current?.data;
  const active = session && session.until > now;
  const write = async value => (await store.setJSON(key, value, current ? {onlyIfMatch: current.etag} : {onlyIfNew:true})).modified;
  if (data.action === 'poll' && /^[a-f0-9]{32}$/.test(data.receiver || '')) {
    const owner = createHash('sha256').update(data.receiver).digest('hex');
    if (active && session.owner !== owner) return reply(409, {ok:false, collision:true});
    const command = active && session.command?.expires > now ? session.command : null;
    if (!active || session.until < now + 10000 || session.command) {
      if (!await write({owner, until:now+30000})) return reply(409, {ok:false});
    }
    return reply(200, {ok:true, command});
  }
  if (!active || data.action !== 'play') return reply(404, {ok:false});
  const item = data.item;
  if (!item || !/^tt\d{7,10}$/.test(item.id) || !['movie','series'].includes(item.type)) return reply(400, {ok:false});
  const number = n => Number.isSafeInteger(n) && n > 0 && n < 10000 ? n : 1;
  const command = {id:randomUUID(), expires:now+20000, item:{
    id:item.id, type:item.type, name:String(item.name || '').slice(0,160),
    year:Number(item.year) || undefined, season:number(item.season), episode:number(item.episode),
    savedTime:Math.max(0,Math.min(86400,Number(item.savedTime)||0))
  }};
  return await write({...session, command}) ? reply(200,{ok:true}) : reply(409,{ok:false});
}
