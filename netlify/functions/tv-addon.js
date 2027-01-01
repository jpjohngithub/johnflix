const channels = require('../../public/tv-catalog.js');
const metas = channels.map(([name,genre,id])=>({type:'tv',id,name,genres:[genre]}));
const manifest = {
  id:'app.johnflix.tv.public',name:'JohnFlix TV Brasil',version:'1.0.0',
  description:'Transmissões públicas dos canais oficiais brasileiros.',
  types:['tv'],resources:['catalog','meta','stream'],idPrefixes:['UC'],
  catalogs:[{type:'tv',id:'brasil',name:'TV Brasil · JohnFlix'}]
};
exports.handler = async event => {
  const respond = (body,statusCode=200,seconds=60) => ({
    statusCode,body:JSON.stringify(body),
    headers:{'Content-Type':'application/json','Access-Control-Allow-Origin':'*',
      'Cache-Control':'public, max-age='+seconds}
  });
  const path = event.path.split('/tv-addon/').pop();
  if (path === 'manifest.json') return respond(manifest);
  if (path === 'catalog/tv/brasil.json') return respond({metas});
  const [,kind,id] = /^(meta|stream)\/tv\/(UC[\w-]{22})\.json$/.exec(path) || [];
  const meta = metas.find(m=>m.id===id);
  if (!meta) return respond({error:'Canal desconhecido'},404);
  if (kind === 'meta') return respond({meta});
  try {
    const response = await fetch('https://www.youtube.com/channel/'+id+'/live',{signal:AbortSignal.timeout(3800)});
    if (response.ok) {
      const html = await response.text();
      const ytId = html.match(/"videoId":"([\w-]{11})"/)?.[1];
      if (ytId && html.includes('"channelId":"'+id+'"') && html.includes('"playableInEmbed":true') && html.includes('"isLive":true')) {
        return respond({streams:[{name:meta.name,ytId}]});
      }
    }
  } catch { /* Offline channels have an empty stream list. */ }
  return respond({streams:[]},200,10);
};
