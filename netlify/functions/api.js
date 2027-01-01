const https = require('https');
const http = require('http');

const ADDONS = [
  {
    id: 'orangebyte',
    name: 'Curated Trending',
    badge: 'TMDB TOP',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://trending.orangebyte.io/manifest.json',
    baseUrl: 'https://trending.orangebyte.io',
    logo: 'https://trending.orangebyte.io/apple-touch-icon.png',
    color: '#f97316'
  },
  {
    id: 'cinetorrent',
    name: 'CineTorrent BR',
    badge: 'TORRENT BR',
    type: 'p2p',
    category: 'movie_series',
    manifestUrl: 'https://150203dd784e-cinetorrent-addon.baby-beamup.club/manifest.json',
    baseUrl: 'https://150203dd784e-cinetorrent-addon.baby-beamup.club',
    logo: 'https://i.ibb.co/RDtR0q0/Logo.jpg',
    color: '#eab308'
  },
  {
    id: 'bestcine',
    name: 'BestCine',
    badge: '4K & FHD',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://bestcine.dpdns.org/manifest.json',
    baseUrl: 'https://bestcine.dpdns.org',
    logo: 'https://i.imgur.com/fX5vY2s.png',
    color: '#8b5cf6'
  },
  {
    id: 'fenixflix',
    name: 'FenixFlix',
    badge: 'ULTRA CLOUD',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://fenixflix.fenixhub.online/manifest.json',
    baseUrl: 'https://fenixflix.fenixhub.online',
    logo: 'https://fenixflix.fenixhub.online/logo.png',
    color: '#a855f7'
  },
  {
    id: 'froststream',
    name: 'FrostStream',
    badge: 'HDR 4K',
    type: 'hybrid',
    category: 'movie_series',
    manifestUrl: 'https://froststream.cloutteam.com/manifest.json',
    baseUrl: 'https://froststream.cloutteam.com',
    logo: 'https://froststream.cloutteam.com/public/logo.png',
    color: '#38bdf8'
  },
  {
    id: 'magneto',
    name: 'Magneto',
    badge: 'CLOUD + P2P',
    type: 'p2p',
    category: 'movie_series',
    manifestUrl: 'https://magneto-jnv5.onrender.com/v1/manifest.json',
    baseUrl: 'https://magneto-jnv5.onrender.com/v1',
    logo: 'https://images.metahub.space/logo/medium/tt0133093/img',
    color: '#ec4899'
  },
  {
    id: 'micoleao',
    name: 'Mico-Leão Dublado',
    badge: 'DUBLADO BR',
    type: 'p2p',
    category: 'movie_series',
    manifestUrl: 'https://27a5b2bfe3c0-stremio-brazilian-addon.baby-beamup.club/manifest.json',
    baseUrl: 'https://27a5b2bfe3c0-stremio-brazilian-addon.baby-beamup.club',
    logo: 'https://i.ibb.co/YyPbHVT/icon.png',
    color: '#eab308'
  },
  {
    id: 'brazuca',
    name: 'Brazuca',
    badge: 'BRASIL',
    type: 'p2p',
    category: 'movie_series',
    manifestUrl: 'https://torrentio.strem.fun/brazuca/manifest.json',
    baseUrl: 'https://torrentio.strem.fun/brazuca',
    logo: 'https://i.imgur.com/KVpfrAk.png',
    color: '#22c55e'
  },
  {
    id: 'guindex',
    name: 'GuIndex BR',
    badge: 'NACIONAL',
    type: 'p2p',
    category: 'movie_series',
    manifestUrl: 'https://guindex-stremio.vercel.app/manifest.json',
    baseUrl: 'https://guindex-stremio.vercel.app',
    logo: 'https://raw.githubusercontent.com/GuickerZ/guindex/main/public/logo.png',
    color: '#10b981'
  },
  {
    id: 'ehtudo',
    name: 'Eh! Tudo',
    badge: 'PT-BR',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://stremio-addon.ehtudo.app/manifest.json',
    baseUrl: 'https://stremio-addon.ehtudo.app',
    logo: 'https://stremio-addon.ehtudo.app/logo-small-256x256.png',
    color: '#f97316'
  },
  {
    id: 'framextv',
    name: 'FrameXTV (Inglês)',
    badge: 'INGLÊS',
    type: 'direct',
    category: 'movie_series',
    isEnglishOnly: true,
    manifestUrl: 'https://framextv.xyz/manifest.json',
    baseUrl: 'https://framextv.xyz',
    logo: 'https://framextv.xyz/favicon.ico',
    color: '#38bdf8'
  },
  {
    id: 'torrentio',
    name: 'Torrentio (Inglês)',
    badge: 'INGLÊS',
    type: 'p2p',
    category: 'movie_series',
    isEnglishOnly: true,
    manifestUrl: 'https://torrentio.strem.fun/manifest.json',
    baseUrl: 'https://torrentio.strem.fun',
    logo: 'https://torrentio.strem.fun/images/logo_v1.png',
    color: '#ef4444'
  },
  {
    id: 'torrentio_br',
    name: 'Torrentio (Dublado BR)',
    badge: 'DUBLADO BR',
    type: 'p2p',
    category: 'movie_series',
    manifestUrl: 'https://torrentio.strem.fun/providers=micoleaodublado,comando,bludv,lapumia,ondebaixa/manifest.json',
    baseUrl: 'https://torrentio.strem.fun/providers=micoleaodublado,comando,bludv,lapumia,ondebaixa',
    logo: 'https://torrentio.strem.fun/images/logo_v1.png',
    color: '#8b5cf6'
  },
  {
    id: 'flixstreams',
    name: 'Flix-Streams (Inglês)',
    badge: 'INGLÊS',
    type: 'direct',
    category: 'movie_series',
    isEnglishOnly: true,
    manifestUrl: 'https://flixnest.app/flix-streams/manifest.json',
    baseUrl: 'https://flixnest.app/flix-streams/e30=',
    logo: 'https://flixnest.app/flix-streams/static/icon.png',
    color: '#06b6d4'
  },
  {
    id: 'flixnest_free',
    name: 'Flix-Streams Free',
    badge: 'HD FREE',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://free.flixnest.app/manifest.json',
    baseUrl: 'https://free.flixnest.app',
    logo: 'https://free.flixnest.app/favicon.ico',
    color: '#06b6d4'
  },
  {
    id: 'magnetflix',
    name: 'Magnetflix BR',
    badge: 'DUBLADO 4K/HD',
    type: 'hybrid',
    category: 'movie_series',
    manifestUrl: 'https://magnetflix.flixbr.online/qualities%3D4k%2C1080p%2C720p%2Csd%7Caudio%3Ddublado%2Clegendado%7Ccatalogs%3Dpopulares_movie%2Cpopulares_series%2Crecentes_servidor_movie%2Crecentes_servidor_series%2Cemalta_movie%2Cemalta_series/manifest.json',
    baseUrl: 'https://magnetflix.flixbr.online/qualities%3D4k%2C1080p%2C720p%2Csd%7Caudio%3Ddublado%2Clegendado%7Ccatalogs%3Dpopulares_movie%2Cpopulares_series%2Crecentes_servidor_movie%2Crecentes_servidor_series%2Cemalta_movie%2Cemalta_series',
    logo: 'https://magnetflix.flixbr.online/static/logo.jpg',
    color: '#e11d48'
  },
  {
    id: 'magnetflix_oficial',
    name: 'Magnetflix Oficial',
    badge: 'NATIVO BR',
    type: 'hybrid',
    category: 'movie_series',
    manifestUrl: 'https://magnetflix.flixbr.online/manifest.json',
    baseUrl: 'https://magnetflix.flixbr.online',
    logo: 'https://magnetflix.flixbr.online/static/logo.jpg',
    color: '#be123c'
  },
  {
    id: 'plaviohd',
    name: 'PlavioHD 4K',
    badge: '4K HDR',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://hd.plavio.site/manifest.json',
    baseUrl: 'https://hd.plavio.site',
    logo: 'https://hd.plavio.site/logo.png',
    color: '#3b82f6'
  },
  {
    id: 'debridbr',
    name: 'DebridBR',
    badge: 'CLOUD BR',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://debridbr.vercel.app/manifest.json',
    baseUrl: 'https://debridbr.vercel.app',
    logo: 'https://img.icons8.com/?size=100&id=x22BXJ8IEoLJ&format=png&color=a855f7',
    color: '#a855f7'
  },
  {
    id: 'mycine',
    name: 'MyCine BR',
    badge: 'CINEMA BR',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://mycine.alwaysdata.net/manifest.json',
    baseUrl: 'https://mycine.alwaysdata.net',
    logo: 'https://images.metahub.space/logo/medium/tt0133093/img',
    color: '#f59e0b'
  },
  {
    id: 'pleiades',
    name: 'PleiadesStream',
    badge: 'ANIMES & FILMES',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://pleiadesstream.duckdns.org/addon/pleiades/manifest.json',
    baseUrl: 'https://pleiadesstream.duckdns.org/addon/pleiades',
    logo: 'https://pleiadesstream.duckdns.org/addon/pleiades/logo.png',
    color: '#8b5cf6'
  },
  {
    id: 'animesbr',
    name: 'Animes BR',
    badge: 'ANIMES PT-BR',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://animes-br-self.vercel.app/manifest.json',
    baseUrl: 'https://animes-br-self.vercel.app',
    logo: 'https://images.metahub.space/logo/medium/tt0409591/img',
    color: '#ec4899'
  },
  {
    id: 'animesdigital',
    name: 'Animes Digital',
    badge: 'ANIMES HD',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://animesdigital-vercel.vercel.app/manifest.json',
    baseUrl: 'https://animesdigital-vercel.vercel.app',
    logo: 'https://images.metahub.space/logo/medium/tt0988824/img',
    color: '#14b8a6'
  },
  {
    id: 'nightknight',
    name: 'NightKnight Cinema',
    badge: 'HUB GLOBAL',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://nightknight-cinema.onrender.com/manifest.json',
    baseUrl: 'https://nightknight-cinema.onrender.com',
    logo: 'https://nightknight-cinema.onrender.com/icon.png',
    color: '#6366f1'
  },
  {
    id: 'funqpef',
    name: 'FunStream Cloud',
    badge: 'DIRECT HD',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://fun.qpef.workers.dev/manifest.json',
    baseUrl: 'https://fun.qpef.workers.dev',
    logo: 'https://fun.qpef.workers.dev/favicon.ico',
    color: '#10b981'
  },
  {
    id: 'vidfast',
    name: 'VidFast',
    badge: 'MULTI EMBED',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://vidfast-stremio-addon.zmoualhi.workers.dev/manifest.json',
    baseUrl: 'https://vidfast-stremio-addon.zmoualhi.workers.dev',
    logo: 'https://vidfast-stremio-addon.zmoualhi.workers.dev/favicon.ico',
    color: '#eab308'
  },
  {
    id: 'animee',
    name: 'Animee',
    badge: 'ANIMES HD',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://animee.stravo.site/local/manifest.json',
    baseUrl: 'https://animee.stravo.site/local',
    logo: 'https://animee.stravo.site/favicon.ico',
    color: '#f43f5e'
  },
  {
    id: 'plexio',
    name: 'Plexio',
    badge: 'PLEX STREAM',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://plexio.elfhosted.com/manifest.json',
    baseUrl: 'https://plexio.elfhosted.com',
    logo: 'https://plexio.elfhosted.com/favicon.ico',
    color: '#eab308'
  },
  {
    id: 'tvdb_search',
    name: 'TVDB Search',
    badge: 'CATÁLOGO TVDB',
    type: 'direct',
    category: 'movie_series',
    manifestUrl: 'https://tvdb.nepiraw.com/manifest.json',
    baseUrl: 'https://tvdb.nepiraw.com',
    logo: 'https://tvdb.nepiraw.com/favicon.ico',
    color: '#3b82f6'
  }
];


function fetchJson(targetUrl, timeoutMs = 8000, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (redirectsLeft <= 0) return reject(new Error('Too many redirects'));
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (e) {
      return reject(e);
    }
    const lib = parsed.protocol === 'https:' ? https : http;
    const isBabyBeamup = targetUrl.includes('baby-beamup.club') || targetUrl.includes('strem.fun');
    const ua = isBabyBeamup
      ? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
      : 'Stremio/4.4.168 (Web; JohnFlix/3.0)';

    const req = lib.get(
      targetUrl,
      {
        headers: {
          'User-Agent': ua,
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7'
        },
        timeout: timeoutMs
      },
      (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
          const nextUrl = new URL(res.headers.location, targetUrl).toString();
          res.resume();
          return fetchJson(nextUrl, timeoutMs, redirectsLeft - 1).then(resolve).catch(reject);
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
          } catch (err) {
            reject(err);
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Timeout'));
    });
    req.on('error', reject);
  });
}

const ALLOWED_PROXY_HEADER_RE = /^(referer|origin|user-agent|accept|cookie|authorization|x-mb-token|x-requested-with)$/i;

function extractProxyHeaders(rawStream) {
  const sources = [rawStream?.headers, rawStream?.behaviorHints?.proxyHeaders?.request];
  const out = {};
  for (const src of sources) {
    if (!src || typeof src !== 'object') continue;
    for (const [k, v] of Object.entries(src)) {
      if (typeof v !== 'string') continue;
      const cleanKey = k.trim();
      if (!ALLOWED_PROXY_HEADER_RE.test(cleanKey)) continue;
      const cleanVal = v.replace(/[\r\n]+/g, ' ').trim();
      if (cleanVal && cleanVal.length <= 2048) out[cleanKey] = cleanVal;
    }
  }
  return Object.keys(out).length ? out : null;
}

function encodeProxyHeaders(hdrObj) {
  if (!hdrObj || !Object.keys(hdrObj).length) return '';
  try {
    return Buffer.from(JSON.stringify(hdrObj), 'utf8').toString('base64');
  } catch (e) {
    return '';
  }
}

function isBadVodSource(rawStream) {
  const u = rawStream.url || '';
  const t = `${rawStream.name || ''} ${rawStream.title || ''} ${rawStream.description || ''}`;
  const hasSource = Boolean(rawStream.url || rawStream.infoHash);
  if (!hasSource || /cloudflare-terms-of-service-abuse/i.test(u)) return true;
  if (/bigtits|porn|xxx|erotic|adult\b|sex\b|sample\.mp4|fake[_-]?stream/i.test(`${u} ${t}`)) return true;
  if (/\b(?:cinejoy|netmirror|multimovies|cinezo|4khdhub)\b|dbonline\.tech-cdn\.top/i.test(`${t} ${u}`)) return true;
  if (/\b(?:fcxmb\.com|flonub\.com)\b/i.test(u)) return true;
  if (/requer autentica[cç][aã]o|login necess[aá]rio|m[eé]todo n[aã]o autorizado|try the paid tier|go premium/i.test(t) && !rawStream.url) return true;
  const isPromo = /\[official trailer\]|play trailer|open in stremio|install stremio/i.test(t);
  return isPromo && !rawStream.url && !rawStream.infoHash;
}

function isBadSubServer(rawStream) {
  const u = rawStream.url || '';
  const t = `${rawStream.name || ''} ${rawStream.title || ''} ${rawStream.description || ''}`;
  const hasSource = Boolean(rawStream.url || rawStream.infoHash);
  if (!hasSource || /cloudflare-terms-of-service-abuse/i.test(u)) return true;
  if (/bigtits|porn|xxx|erotic|adult\b|sex\b|sample\.mp4|fake[_-]?stream/i.test(`${u} ${t}`)) return true;
  if (/\b(?:cinejoy|netmirror|multimovies|cinezo)\b|dbonline\.tech-cdn\.top/i.test(`${t} ${u}`)) return true;
  if (/\b(?:fcxmb\.com|flonub\.com)\b/i.test(u)) return true;
  if (/requer autentica[cç][aã]o|login necess[aá]rio|m[eé]todo n[aã]o autorizado|try the paid tier|go premium/i.test(t) && !rawStream.url) return true;
  const isPromo = /\[official trailer\]|play trailer|open in stremio|install stremio/i.test(t);
  return isPromo && !rawStream.url && !rawStream.infoHash;
}

function normalizeStream(rawStream, addon) {
  const titleText = `${rawStream.name || ''} ${rawStream.title || ''} ${rawStream.description || ''}`;
  const is4k = /2160p|4k|uhd/i.test(titleText);
  const is1080p = /1080p|full\s*hd|fhd/i.test(titleText);
  const is720p = /720p|hd/i.test(titleText);
  const quality = is4k ? '4K UHD' : is1080p ? '1080p Full HD' : is720p ? '720p HD' : 'HD';
  const isHevcOrMkv = /hevc|x265|h\.?265|\.mkv\b|10bit|hdr/i.test(titleText) || (rawStream.url && /\.mkv(\?|$)/i.test(rawStream.url));

  const forceEn = Boolean(addon.isEnglishOnly);
  const isDub = forceEn ? false : /dublado|🇧🇷|🇵🇹|portugu[eê]s|dual|pt-br|nacional|comando|bludv|mico/i.test(titleText);
  const isLeg = /legendado|🇺🇸|🇬🇧|leg\b|🧩/i.test(titleText);
  const audio = forceEn
    ? 'Inglês (Original)'
    : isDub && isLeg ? 'Dual Áudio 🇧🇷/🇺🇸' : isDub ? 'Dublado PT-BR 🇧🇷' : isLeg ? 'Legendado PT-BR 💬' : 'Dublado / Dual 🇧🇷';

  const seedMatch = titleText.match(/👤\s*(\d+)/);
  const seeds = seedMatch ? parseInt(seedMatch[1], 10) : null;

  const sizeMatch = titleText.match(/(?:💾|\bSize:?\s*|\bTamanho:?\s*|\b·\s*)?(\d+(?:\.\d+)?\s*(?:GB|MB|GiB|MiB))\b/i);
  const size = sizeMatch ? sizeMatch[1].trim() : null;

  const isDV = /\b(?:DV|Dolby\s*Vision)\b/i.test(titleText);
  const isHDR10Plus = /\bHDR10\+/i.test(titleText);
  const isHDR = isHDR10Plus ? 'HDR10+' : isDV ? 'Dolby Vision' : /\bHDR(?:10)?\b/i.test(titleText) ? 'HDR' : null;
  const isRemux = /\bREMUX\b/i.test(titleText);
  const isImax = /\bIMAX\b/i.test(titleText);
  const hdrTag = [isDV ? 'DV' : null, isHDR && isHDR !== 'Dolby Vision' ? isHDR : null, isRemux ? 'REMUX' : null, isImax ? 'IMAX' : null].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' · ') || null;

  const hasAtmos = /\bAtmos\b/i.test(titleText);
  const has71 = /\b7\.1\b/i.test(titleText);
  const has51 = /\b5\.1\b|DDP5\.1|AC3/i.test(titleText);
  const audioChannels = hasAtmos ? 'Atmos' : has71 ? '7.1' : has51 ? '5.1' : null;

  const hasAV1 = /\bAV1\b/i.test(titleText);
  const hasHEVC = /hevc|x265|h\.?265/i.test(titleText);
  const codec = hasAV1 ? 'AV1' : hasHEVC ? 'x265' : null;

  let releaseTitle = (rawStream.behaviorHints?.filename || (rawStream.title || '').split('\n')[0] || rawStream.name || '')
    .replace(/\bstremio\b/gi, '')
    .replace(/^[^\w\d\(\)\[\]]+/i, '')
    .trim();
  if (releaseTitle.length > 70) releaseTitle = releaseTitle.slice(0, 68) + '...';

  let streamUrl = rawStream.url || null;
  let proxyUrl = null;
  let playType = 'direct';
  let sourceKind = 'direct';
  let sourceUrl = null;
  const proxyHeaders = extractProxyHeaders(rawStream);
  const hdrEncoded = encodeProxyHeaders(proxyHeaders);
  const hdrSuffix = hdrEncoded ? `&hdr=${encodeURIComponent(hdrEncoded)}` : '';
  let requiresProxy = Boolean(proxyHeaders);

  if (streamUrl) {
    if (streamUrl.startsWith('http://fenixflix.fenixhub.online/')) {
      streamUrl = streamUrl.replace('http://', 'https://');
    }
    if (/\.mpd(?:$|[?#])/i.test(streamUrl)) return null;
    const isHls = Boolean(rawStream.isHls)
      || /\.m3u8(?:$|[?#])/i.test(streamUrl)
      || /[?&](?:format|type)=hls\b/i.test(streamUrl)
      || /\/hls(?:\/|\?|$)/i.test(streamUrl)
      || /hybrows\.workers\.dev|zunderflix\.lat|fenixtv\.fenixhub\.online\/(?:proxy|direct\.m3u8)/i.test(streamUrl);
    if (/^http:\/\//i.test(streamUrl) || /hd\.plavio\.site|free\.flixnest\.app|hakunaymatata\.com|mzfi\.me|animesfhd\.net|pixel-sus-4k-image\.com|stravo\.site/i.test(streamUrl)) {
      requiresProxy = true;
    }
    playType = isHls ? 'hls' : 'direct';
    sourceKind = isHls ? 'hls' : (/\.mkv(?:$|[?#])/i.test(streamUrl) ? 'mkv' : 'direct');
    proxyUrl = isHls
      ? `/api/hls-proxy?url=${encodeURIComponent(streamUrl)}${hdrSuffix}`
      : `/api/proxy-stream?url=${encodeURIComponent(streamUrl)}${hdrSuffix}`;
  } else if (rawStream.infoHash) {
    const hash = String(rawStream.infoHash).toLowerCase();
    playType = 'torrent';
    sourceKind = 'torrent';
    const trackers = (rawStream.sources || [])
      .filter((s) => typeof s === 'string' && s.startsWith('tracker:'))
      .map((s) => s.replace(/^tracker:/, ''));
    const trQuery = trackers.slice(0, 5).map((t) => `tr=${encodeURIComponent(t)}`).join('&');
    sourceUrl = `magnet:?xt=urn:btih:${hash}&dn=${encodeURIComponent(rawStream.title || addon.name)}${trQuery ? `&${trQuery}` : ''}`;
    proxyUrl = null;
  } else {
    return null;
  }

  let serverLabel = (rawStream.name || addon.name).replace(/\n/g, ' ');
  const subServerMatch = (rawStream.title || '').match(/(?:⚡|🦡|📍|🐉|🌊|⚙️|⚙|🌪️|🔋|⭐️)\s*([^\n\r]+)/);
  if (subServerMatch) {
    serverLabel = `${addon.name} • ${subServerMatch[1].trim()}`;
  }

  return {
    addonId: addon.id,
    addonName: addon.name,
    addonLogo: addon.logo,
    addonBadge: addon.badge,
    addonColor: addon.color,
    serverLabel,
    rawName: rawStream.name || addon.name,
    rawTitle: (rawStream.title || '').replace(/\n/g, ' • '),
    quality,
    isEnglishOnly: forceEn,
    is4k,
    isHevcOrMkv: Boolean(isHevcOrMkv),
    isDub,
    audio,
    seeds,
    playType,
    sourceKind,
    sourceUrl,
    directUrl: streamUrl,
    proxyUrl,
    requiresProxy,
    proxyHeaders,
    infoHash: rawStream.infoHash ? rawStream.infoHash.toLowerCase() : null,
    fileIdx: rawStream.fileIdx !== undefined ? rawStream.fileIdx : null,
    size,
    hdrTag,
    audioChannels,
    codec,
    releaseTitle
  };
}

// NTC's public .m3u8 can stay frozen on an old media sequence while the real
// live playlist keeps advancing on its streaming host. Requesting the .ts
// variant without following redirects reveals the current live playlist URL.
function ntcResolveLive(targetUrl) {
  return new Promise((resolve) => {
    let u;
    try { u = new URL(targetUrl.replace(/\.m3u8(?=[?#]|$)/i, '.ts')); } catch { return resolve(null); }
    const mod = u.protocol === 'http:' ? require('http') : require('https');
    const req = mod.request(u, {
      method: 'GET',
      rejectUnauthorized: false,
      headers: { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18', Accept: '*/*' }
    }, (res) => {
      res.resume();
      res.destroy();
      const loc = res.headers.location;
      if (res.statusCode >= 300 && res.statusCode < 400 && loc) {
        try {
          const next = new URL(loc, u);
          // This provider maps every synthetic segment to one continuous TS.
          // Use its HLS rendition so each sequence number fetches a distinct file.
          if (next.hostname === 'z1sv.site' && /\.ts$/i.test(next.pathname)) {
            next.pathname = next.pathname.replace(/\.ts$/i, '.m3u8');
          }
          if (/\.m3u8(?:[?#]|$)/i.test(next.pathname + next.search)) return resolve(next.toString());
        } catch {}
      }
      resolve(null);
    });
    req.setTimeout(6000, () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
    req.end();
  });
}

function ntcProxyFetch(targetUrl, depth = 0) {
  return new Promise((resolve, reject) => {
    if (depth > 5) return reject(new Error('Too many redirects'));
    const u = new URL(targetUrl);
    const mod = u.protocol === 'http:' ? require('http') : require('https');
    const req = mod.request(u, {
      method: 'GET',
      rejectUnauthorized: false,
      headers: { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18', Accept: '*/*' }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        const next = new URL(res.headers.location, targetUrl);
        return resolve(ntcProxyFetch(next.toString(), depth + 1));
      }
      const chunks = [];
      let size = 0, done = false;
      const declared = Number(res.headers['content-length']);
      const abort = () => {
        if (done) return;
        done = true;
        clearTimeout(cap);
        res.destroy();
        reject(new Error('Incomplete NTC response'));
      };
      const cap = setTimeout(abort, 14000);
      res.on('data', chunk => {
        size += chunk.length;
        if (size > 12 * 1024 * 1024) return abort();
        chunks.push(chunk);
      });
      res.on('aborted', abort);
      res.on('error', abort);
      res.on('end', () => {
        if (done) return;
        if (!res.complete || (Number.isFinite(declared) && size !== declared)) return abort();
        done = true;
        clearTimeout(cap);
        resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks), finalUrl: targetUrl });
      });
    });
    req.setTimeout(9000, () => { req.destroy(new Error('Timeout')); });
    req.on('error', reject);
    req.end();
  });
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Range, Content-Type, Accept',
    'Content-Type': 'application/json; charset=utf-8'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  const rawPath = event.path.replace(/^\/\.netlify\/functions\/api/, '/api');
  const q = event.queryStringParameters || {};

  try {
    if (rawPath === '/api/ntc-proxy') {
      const target = q.url;
      if (!target || !/^https?:\/\//i.test(target)) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid url' }) };
      }
      const resolveLive = /\.m3u8(?:[?#]|$)/i.test(target) && /(^|\.)ntcstudios\.com\.br$/i.test(new URL(target).hostname);
      const liveUrl = resolveLive ? await ntcResolveLive(target) : null;
      let res = liveUrl ? await ntcProxyFetch(liveUrl).catch(() => null) : null;
      // Some channels redirect the TS endpoint to another TS, while their original HLS playlist is live.
      if (!res || res.status !== 200 || !res.body.toString('utf8').includes('#EXTM3U')) {
        res = await ntcProxyFetch(target);
      }
      const ct = String(res.headers['content-type'] || '');
      const isM3u8 = /mpegurl/i.test(ct) || /\.m3u8(?:[?#]|$)/i.test(target);
      if (isM3u8) {
        if (res.status !== 200 || !/^#EXTM3U/m.test(res.body.toString('utf8'))) {
          return { statusCode: 502, headers: { ...headers, 'Cache-Control': 'no-store' }, body: 'Invalid playlist' };
        }
        const playlist = res;
        const baseUrl = res.finalUrl || liveUrl || target;
        const text = playlist.body.toString('utf8').split(/\r?\n/).map((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return line;
          const abs = new URL(trimmed, baseUrl).toString();
          return `/.netlify/functions/api/ntc-proxy?url=${encodeURIComponent(abs)}`;
        }).join('\n');
        return {
          statusCode: playlist.status,
          headers: { ...headers, 'Content-Type': 'application/vnd.apple.mpegurl; charset=utf-8', 'Cache-Control': 'no-store' },
          body: text
        };
      }
      return {
        statusCode: res.status,
        headers: { ...headers, 'Content-Type': ct || 'video/mp2t', 'Cache-Control': 'no-store' },
        body: res.body.toString('base64'),
        isBase64Encoded: true
      };
    }
    if (rawPath === '/api/addons') {
      if (q.ping === '1') {
        const statuses = await Promise.all(
          ADDONS.map(async (a) => {
            const t0 = Date.now();
            try {
              const m = await fetchJson(a.manifestUrl, 5000);
              return { ...a, online: true, version: m.version, description: m.description, pingMs: Date.now() - t0 };
            } catch (e) {
              return { ...a, online: false, pingMs: Date.now() - t0 };
            }
          })
        );
        return { statusCode: 200, headers, body: JSON.stringify({ addons: statuses }) };
      }
      return { statusCode: 200, headers, body: JSON.stringify({ addons: ADDONS }) };
    }

    if (rawPath === '/api/catalogs') {
      const sources = [
        { id: 'bestcine_trending', title: 'Em Alta Hoje', type: 'movie', url: 'https://bestcine.dpdns.org/catalog/movie/bestcine_trending.json' },
        { id: 'fenix_movies_pop', title: 'Filmes Populares', type: 'movie', url: 'https://fenixflix.fenixhub.online/catalog/movie/populares_fenix.json' },
        { id: 'bestcine_series', title: 'Séries em Destaque', type: 'series', url: 'https://bestcine.dpdns.org/catalog/series/bestcine_series.json' },
        { id: 'fenix_series_pop', title: 'Séries Mais Assistidas', type: 'series', url: 'https://fenixflix.fenixhub.online/catalog/series/populares_fenix.json' },
        { id: 'fenix_movies_rec', title: 'Adicionados Recentemente', type: 'movie', url: 'https://fenixflix.fenixhub.online/catalog/movie/recentes_servidor.json' },
        { id: 'cinemeta_top_movies', title: 'Sucessos de Bilheteria', type: 'movie', url: 'https://v3-cinemeta.strem.io/catalog/movie/top.json' },
        { id: 'cinemeta_top_series', title: 'Séries Aclamadas pela Crítica', type: 'series', url: 'https://v3-cinemeta.strem.io/catalog/series/top.json' }
      ];

      const rows = await Promise.all(
        sources.map(async (src) => {
          try {
            const data = await fetchJson(src.url, 7500);
            const metas = (data?.metas || []).slice(0, 24).map((m) => ({
              id: m.id || m.imdb_id,
              type: m.type || src.type,
              name: m.name,
              poster: m.poster || `https://images.metahub.space/poster/medium/${m.id}/img`,
              background: m.background || `https://images.metahub.space/background/medium/${m.id}/img`,
              description: m.description || '',
              year: m.releaseInfo || m.year || '',
              imdbRating: m.imdbRating || ''
            })).filter((m) => m.id && m.name);
            return { id: src.id, title: src.title, type: src.type, items: metas };
          } catch (e) {
            return { id: src.id, title: src.title, type: src.type, items: [] };
          }
        })
      );

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ rows: rows.filter((r) => r.items.length > 0), addons: ADDONS })
      };
    }

    if (rawPath === '/api/search') {
      const query = (q.q || '').trim();
      if (!query) return { statusCode: 200, headers, body: JSON.stringify({ query: '', results: [] }) };
      const cleanQ = encodeURIComponent(query);
      const endpoints = [
        { type: 'movie', url: `https://fenixflix.fenixhub.online/catalog/movie/busca_fenix/search=${cleanQ}.json` },
        { type: 'series', url: `https://fenixflix.fenixhub.online/catalog/series/busca_fenix/search=${cleanQ}.json` },
        { type: 'movie', url: `https://fenixflix.fenixhub.online/catalog/movie/populares_fenix/search=${cleanQ}.json` },
        { type: 'series', url: `https://fenixflix.fenixhub.online/catalog/series/populares_fenix/search=${cleanQ}.json` },
        { type: 'movie', url: `https://v3-cinemeta.strem.io/catalog/movie/top/search=${cleanQ}.json` },
        { type: 'series', url: `https://v3-cinemeta.strem.io/catalog/series/top/search=${cleanQ}.json` }
      ];

      const results = await Promise.all(
        endpoints.map(async (ep) => {
          try {
            const data = await fetchJson(ep.url, 6500);
            return (data?.metas || []).map((m) => ({
              id: m.id || m.imdb_id,
              type: m.type || ep.type,
              name: m.name,
              poster: m.poster || `https://images.metahub.space/poster/medium/${m.id}/img`,
              background: m.background || `https://images.metahub.space/background/medium/${m.id}/img`,
              year: m.releaseInfo || m.year || '',
              imdbRating: m.imdbRating || '',
              description: m.description || ''
            }));
          } catch (e) {
            return [];
          }
        })
      );

      const seen = new Map();
      const merged = [];
      for (const group of results) {
        for (const item of group) {
          if (!item.id || !item.name) continue;
          const k = `${item.type}:${item.id}`;
          const previous = seen.get(k);
          if (!previous) {
            seen.set(k, item);
            merged.push(item);
          } else {
            previous.altNames = [...new Set([...(previous.altNames || []), item.name])];
            previous.altPosters = [...new Set([...(previous.altPosters || []), item.poster].filter(Boolean))];
          }
        }
      }
      return { statusCode: 200, headers, body: JSON.stringify({ query, results: merged.slice(0, 40) }) };
    }

    const metaMatch = rawPath.match(/^\/api\/meta\/(movie|series)\/([^/]+)$/);
    if (metaMatch) {
      const [, type, id] = metaMatch;
      try {
        const data = await fetchJson(`https://v3-cinemeta.strem.io/meta/${type}/${encodeURIComponent(decodeURIComponent(id))}.json`, 7000);
        return { statusCode: 200, headers, body: JSON.stringify({ meta: data.meta || null }) };
      } catch (e) {
        return { statusCode: 200, headers, body: JSON.stringify({ meta: { id, type, name: id } }) };
      }
    }

    const streamMatch = rawPath.match(/^\/api\/streams\/(movie|series|tv)\/(.+)$/);
    // Movie and episode providers follow f4f03c0 independently of live TV.
    if (streamMatch && ['movie', 'series'].includes(streamMatch[1])) {
      const [, type, rawId] = streamMatch;
      const decodedId = decodeURIComponent(rawId);
      const encodedId = encodeURIComponent(decodedId);
      const isFast = q.fast === '1';
      const compact = q.compact === '1';
      const activeAddons = ADDONS;
      const timeoutLimit = isFast ? 2000 : 5500;

      // Fetch streams across all configured addons
      const rawAddonTasks = activeAddons.map(async (addon) => {
        let rawStreams = [];
        let sourceStatus = 'offline';
        let sourceError = null;
        const startedAt = Date.now();

        if (addon.id === 'tvdb_search') {
          return { addon, rawStreams: [], sourceStatus: 'unsupported', sourceError: 'Catálogo de busca', latencyMs: 0 };
        }
        if (addon.id === 'magneto') {
          try {
            const data = await fetchJson(`${addon.baseUrl}/stream/${type}/${encodedId}.json`, isFast ? 2000 : 2800).catch(() => null);
            if (Array.isArray(data?.streams) && data.streams.length > 0) rawStreams = data.streams.filter(s => !isBadVodSource(s));
          } catch (_) {}
          if (!rawStreams.length) {
            try {
              const tbData = await fetchJson(`https://torrentio.strem.fun/providers=micoleaodublado,comando,bludv,lapumia,ondebaixa/stream/${type}/${encodedId}.json`, isFast ? 2200 : 3800).catch(() => null);
              if (Array.isArray(tbData?.streams)) {
                rawStreams = tbData.streams.slice(0, 35).map(s => ({
                  ...s,
                  name: 'Magneto',
                  title: (s.title || '').replace(/^Torrentio/i, 'Magneto')
                }));
              }
            } catch (_) {}
          }
          sourceStatus = rawStreams.length ? 'available' : 'empty';
          return { addon, rawStreams, sourceStatus, sourceError: null, latencyMs: Date.now() - startedAt };
        }
        if (addon.id === 'micoleao') {
          try {
            const data = await fetchJson(`${addon.baseUrl}/stream/${type}/${encodedId}.json`, isFast ? 2000 : 2800).catch(() => null);
            if (Array.isArray(data?.streams) && data.streams.length > 0) rawStreams = data.streams.filter(s => !isBadVodSource(s));
          } catch (_) {}
          if (!rawStreams.length) {
            try {
              const tbData = await fetchJson(`https://torrentio.strem.fun/providers=micoleaodublado/stream/${type}/${encodedId}.json`, isFast ? 2200 : 3800).catch(() => null);
              if (Array.isArray(tbData?.streams)) {
                rawStreams = tbData.streams.slice(0, 35).map(s => ({
                  ...s,
                  name: 'Mico-Leão Dublado',
                  title: (s.title || '').replace(/^Torrentio/i, 'Mico-Leão')
                }));
              }
            } catch (_) {}
          }
          sourceStatus = rawStreams.length ? 'available' : 'empty';
          return { addon, rawStreams, sourceStatus, sourceError: null, latencyMs: Date.now() - startedAt };
        }

        try {
          const data = await fetchJson(`${addon.baseUrl}/stream/${type}/${encodedId}.json`, timeoutLimit);
          if (Array.isArray(data?.streams)) rawStreams = data.streams.filter(s => !isBadVodSource(s));
          sourceStatus = rawStreams.length ? 'available' : 'empty';
        } catch (e) {
          sourceError = String(e?.message || 'upstream error').slice(0, 120);
        }

        return { addon, rawStreams, sourceStatus, sourceError, latencyMs: Date.now() - startedAt };
      });

      let rawAddonResponses = [];
      if (isFast) {
        const fastCoreIds = new Set(['brazuca', 'torrentio', 'fenixflix', 'plaviohd', 'magneto', 'micoleao']);
        const coreTasks = activeAddons.map((addon, idx) => fastCoreIds.has(addon.id) ? rawAddonTasks[idx] : null).filter(Boolean);
        await Promise.race([
          Promise.all(coreTasks),
          new Promise((r) => setTimeout(r, 900))
        ]);
        rawAddonResponses = await Promise.all(
          rawAddonTasks.map((p, idx) => {
            const addon = activeAddons[idx];
            return Promise.race([
              p,
              new Promise((resolve) => setTimeout(() => resolve({ addon, rawStreams: [], sourceStatus: 'loading', sourceError: null, latencyMs: 900 }), 0))
            ]);
          })
        );
      } else {
        rawAddonResponses = await Promise.all(rawAddonTasks);
      }

      const sortStreamsUniversal = (a, b) => {
        const rank = (s) => {
          if (s.playType === 'direct' && !s.isHevcOrMkv && !/hd\.plavio\.site\/.*\/extract\//i.test(s.directUrl || '')) return 0;
          if (s.playType === 'hls') return 1;
          if (s.playType === 'direct') return 2;
          if (s.playType === 'torrent' && s.proxyUrl) return 3;
          return 4;
        };
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        const isDegraded = (s) => (s.isHindi || /free\.flixnest\.app\/api\/(?:4khdhub|hdhub4u)\//i.test(s.directUrl || '') || /\b(?:cinejoy|netmirror|multimovies|cinezo)\b|dbonline\.tech-cdn\.top/i.test(`${s.serverLabel || ''} ${s.directUrl || ''}`)) ? 1 : 0;
        const aDegraded = isDegraded(a);
        const bDegraded = isDegraded(b);
        if (aDegraded !== bDegraded) return aDegraded - bDegraded;
        if (a.isDub !== b.isDub) return a.isDub ? -1 : 1;
        if (a.is4k !== b.is4k) return a.is4k ? 1 : -1;
        return (b.seeds || 0) - (a.seeds || 0);
      };

      const addonResults = rawAddonResponses.map(({ addon, rawStreams, sourceStatus, sourceError, latencyMs }) => {
        const streams = rawStreams
          .filter((s) => !isBadVodSource(s))
          .map((s) => normalizeStream(s, addon))
          .filter((s) => s && (s.proxyUrl || s.directUrl || s.infoHash || s.sourceUrl));
        streams.sort(sortStreamsUniversal);

        return {
          addonId: addon.id,
          addonName: addon.name,
          badge: addon.badge,
          color: addon.color,
          isEnglishOnly: Boolean(addon.isEnglishOnly),
          status: streams.length ? 'available' : rawStreams.length ? 'filtered' : sourceStatus,
          sourceError,
          latencyMs,
          count: streams.length,
          streams
        };
      });

      const allStreams = addonResults.flatMap((r) => r.streams);
      allStreams.sort(sortStreamsUniversal);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          id: decodedId,
          type,
          hasPending: Boolean(isFast),
          totalStreams: allStreams.length,
          servers: compact ? addonResults.map(({streams, ...server}) => server) : addonResults,
          streams: allStreams
        })
      };
    }
    if (streamMatch) {
      const [, type, rawId] = streamMatch;
      const decodedId = decodeURIComponent(rawId);
      const encodedId = encodeURIComponent(decodedId);
      const isFast = q.fast === '1';
      const activeAddons = ADDONS;
      const timeoutLimit = isFast ? 2000 : 5500;

      // Fetch streams across all configured addons
      const rawAddonTasks = activeAddons.map(async (addon) => {
        let rawStreams = [];
        let sourceStatus = 'offline';
        let sourceError = null;
        const startedAt = Date.now();

        if (addon.id === 'tvdb_search' || addon.id === 'orangebyte') {
          return { addon, rawStreams: [], sourceStatus: 'unsupported', sourceError: 'Catálogo de busca', latencyMs: 0 };
        }
        try {
          const data = await fetchJson(`${addon.baseUrl}/stream/${type}/${encodedId}.json`, timeoutLimit);
          if (Array.isArray(data?.streams)) rawStreams = data.streams.filter(s => !isBadSubServer(s));
          sourceStatus = rawStreams.length ? 'available' : 'empty';
        } catch (e) {
          sourceError = String(e?.message || 'upstream error').slice(0, 120);
        }

        return { addon, rawStreams, sourceStatus, sourceError, latencyMs: Date.now() - startedAt };
      });

      let rawAddonResponses = [];
      if (isFast) {
        const fastCoreIds = new Set(['brazuca', 'torrentio', 'fenixflix', 'plaviohd', 'magneto', 'micoleao']);
        const coreTasks = activeAddons.map((addon, idx) => fastCoreIds.has(addon.id) ? rawAddonTasks[idx] : null).filter(Boolean);
        await Promise.race([
          Promise.all(coreTasks),
          new Promise((r) => setTimeout(r, 900))
        ]);
        rawAddonResponses = await Promise.all(
          rawAddonTasks.map((p, idx) => {
            const addon = activeAddons[idx];
            return Promise.race([
              p,
              new Promise((resolve) => setTimeout(() => resolve({ addon, rawStreams: [], sourceStatus: 'loading', sourceError: null, latencyMs: 900 }), 0))
            ]);
          })
        );
      } else {
        rawAddonResponses = await Promise.all(rawAddonTasks);
      }

      const sortStreamsUniversal = (a, b) => {
        const rank = (s) => {
          if (s.playType === 'direct' && !s.isHevcOrMkv && !/hd\.plavio\.site\/.*\/extract\//i.test(s.directUrl || '')) return 0;
          if (s.playType === 'hls') return 1;
          if (s.playType === 'direct') return 2;
          if (s.playType === 'torrent' && s.proxyUrl) return 3;
          return 4;
        };
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        const isDegraded = (s) => (s.isHindi || /free\.flixnest\.app\/api\/(?:4khdhub|hdhub4u)\//i.test(s.directUrl || '') || /\b(?:cinejoy|netmirror|multimovies|cinezo)\b|dbonline\.tech-cdn\.top/i.test(`${s.serverLabel || ''} ${s.directUrl || ''}`)) ? 1 : 0;
        const aDegraded = isDegraded(a);
        const bDegraded = isDegraded(b);
        if (aDegraded !== bDegraded) return aDegraded - bDegraded;
        if (a.isDub !== b.isDub) return a.isDub ? -1 : 1;
        if (a.is4k !== b.is4k) return a.is4k ? 1 : -1;
        return (b.seeds || 0) - (a.seeds || 0);
      };

      const addonResults = rawAddonResponses.map(({ addon, rawStreams, sourceStatus, sourceError, latencyMs }) => {
        const streams = rawStreams
          .filter((s) => !isBadSubServer(s))
          .map((s) => {
            const stream = normalizeStream(s, addon);
            if (stream && addon.id === 'plaviohd') Object.assign(stream, {lookupId:decodedId, lookupType:type});
            return stream;
          })
          .filter((s) => s && (s.proxyUrl || s.directUrl || s.infoHash || s.sourceUrl));
        streams.sort(sortStreamsUniversal);

        return {
          addonId: addon.id,
          addonName: addon.name,
          badge: addon.badge,
          color: addon.color,
          isEnglishOnly: Boolean(addon.isEnglishOnly),
          status: streams.length ? 'available' : rawStreams.length ? 'filtered' : sourceStatus,
          sourceError,
          latencyMs,
          count: streams.length,
          streams
        };
      });

      const allStreams = addonResults.flatMap((r) => r.streams);
      allStreams.sort(sortStreamsUniversal);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          id: decodedId,
          type,
          hasPending: Boolean(isFast),
          totalStreams: allStreams.length,
          servers: addonResults,
          streams: allStreams
        })
      };
    }

    return { statusCode: 404, headers, body: JSON.stringify({ error: 'Not found' }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
