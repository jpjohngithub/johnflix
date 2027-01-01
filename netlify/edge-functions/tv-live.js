import '../../public/tv-catalog.js';

export default async (request, context) => {
  const id = new URL(request.url).pathname.split('/').pop().split('.')[0];
  const channel = globalThis.johnflixTV.find(entry => entry[2] === id);
  if (!channel) return context.next();
  // A channel can list an active broadcast even when /live has no player.
  const lookup = async page => {
    const response = await fetch('https://www.youtube.com/channel/' + id + '/' + page,
      {signal: AbortSignal.timeout(3000)});
    if (!response.ok) throw new Error('Channel unavailable');
    const html = await response.text();
    if (page === 'streams') {
      const live = html.match(/"badgeStyle":"THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE","animationActivationTargetId":"([\w-]{11})"/)?.[1];
      if (live && html.includes(id)) return live;
    } else {
      const video = html.match(/"videoId":"([\w-]{11})"/)?.[1];
      if (video && html.includes('"channelId":"'+id+'"') && html.includes('"playableInEmbed":true') && html.includes('"isLive":true')) return video;
    }
    throw new Error('No active broadcast');
  };
  try {
    const ytId = /^(CNN Brasil|Record News|Jovem Pan News)$/.test(channel[0]) ? await Promise.any([lookup('live'), lookup('streams')]) : await lookup('live');
    return Response.json({streams:[{name:channel[0],ytId}]}, {
      headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=60'}
    });
  } catch {
    return context.next();
  }
};
