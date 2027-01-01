import '../../public/tv-catalog.js';

export default async (request, context) => {
  const id = new URL(request.url).pathname.split('/').pop().split('.')[0];
  const channel = globalThis.johnflixTV.find(entry => entry[2] === id);
  if (!channel) return context.next();
  try {
    const response = await fetch('https://www.youtube.com/channel/'+id+'/live',{signal:AbortSignal.timeout(3800)});
    if (response.ok) {
      const html = await response.text();
      const ytId = html.match(/"videoId":"([\w-]{11})"/)?.[1];
      if (ytId && html.includes('"channelId":"'+id+'"') && html.includes('"playableInEmbed":true') && html.includes('"isLive":true')) {
        return Response.json({ streams: [{ name: channel[0], ytId }] }, {
          headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=60' }
        });
      }
    }
  } catch { /* Fall back to the regular addon endpoint. */ }
  return context.next();
};
