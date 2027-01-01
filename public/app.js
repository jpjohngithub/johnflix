(() => {
  const $ = (id) => document.getElementById(id);
  const icon = (name) => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="#i-${name}"/></svg>`;
  const selection = window.johnflixSelection;
  const motion = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  const genresPT = {
    Action: 'Ação', Adventure: 'Aventura', Animation: 'Animação', Biography: 'Biografia', Comedy: 'Comédia',
    Crime: 'Crime', Documentary: 'Documentário', Drama: 'Drama', Family: 'Família', Fantasy: 'Fantasia',
    History: 'História', Horror: 'Terror', Music: 'Música', Musical: 'Musical', Mystery: 'Mistério',
    Romance: 'Romance', 'Sci-Fi': 'Ficção científica', 'Science Fiction': 'Ficção científica', Thriller: 'Suspense',
    War: 'Guerra', Western: 'Faroeste', 'Sci-Fi & Fantasy': 'Ficção e fantasia', 'Action & Adventure': 'Ação e aventura',
    Sport: 'Esporte', 'Reality-TV': 'Reality show', 'Talk-Show': 'Entrevistas', Kids: 'Infantil'
  };
  const genreLabel = (g) => genresPT[g] || g;
  function durationLabel(runtime) {
    const mins = /^(\d+)\s*min/i.exec(runtime || '')?.[1];
    return mins >= 60 ? `${Math.floor(mins / 60)}h${mins % 60 ? ` ${mins % 60}min` : ''}` : (runtime || '');
  }
  function ratingLabel(value) {
    return Number(value) > 0 ? Number(value).toFixed(1).replace('.', ',') : '';
  }
  function artwork(item) {
    if (selection.hero.some((h) => h.id === item.id)) return `/art/${item.id}-${matchMedia('(max-width:760px)').matches ? 1080 : 1920}.webp`;
    return item.background || (String(item.id).startsWith('tt') ? `https://images.metahub.space/background/medium/${item.id}/img` : item.poster);
  }
  function savedArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  }
  // Application State
  const state = {
    catalogRows: [],
    addons: [],
    heroItems: [],
    heroIndex: 0,
    heroSeq: 0,
    activeFilter: 'all',
    activeHomeCategory: 'all',
    currentItem: null,
    currentMeta: null,
    currentSeason: 1,
    currentEpisode: 1,
    currentStreams: [],
    activeAddonFilter: 'all',
    telemetryTimer: null,
    playlistTargetItem: null,
    nextEpisodeTarget: null,
    nextEpisodeDismissed: false,
    myList: JSON.parse(localStorage.getItem('johnflix_mylist') || '[]'),
    playlists: JSON.parse(localStorage.getItem('johnflix_playlists') || '[]'),
    continueWatching: JSON.parse(localStorage.getItem('johnflix_cw') || '[]'),
    isResuming: false,
    prevFilter: 'all',
    myListSubTab: 'watchlist',
    swipeGenres: [],
    swipeSort: 'popular',
    swipeTypeFilter: 'all',
    swipeIndex: 0,
    swipeHistory: [],
    swipeSkippedIds: new Set(JSON.parse(localStorage.getItem('johnflix_swipe_seen') || '[]')),
    swipeDiscoveryItems: [],
    swipeDiscoveryLoading: false,
    swipeRandomOrder: {},
    swipeExpandedMeta: false,
    swipeMetaCache: {},
    activeLoopPlaylistId: null,
    activeLoopIndex: 0,
    isVaultMode: false,
    normalCatalogBackup: null,
    suggestions: [],
    suggestionsFilter: 'all',
    likedSuggestions: new Set(JSON.parse(localStorage.getItem('johnflix_liked_sug') || '[]'))
  };

  // DOM Elements
  const el = {
    navbar: document.getElementById('navbar'),
    myListCount: document.getElementById('myListCount'),
    playlistsCount: document.getElementById('playlistsCount'),
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    searchSection: document.getElementById('searchSection'),
    searchTitle: document.getElementById('searchTitle'),
    searchGrid: document.getElementById('searchGrid'),
    closeSearchBtn: document.getElementById('closeSearchBtn'),
    heroBanner: document.getElementById('heroBanner'),
    heroContentBox: document.getElementById('heroContentBox'),
    heroBackdrop: document.getElementById('heroBackdrop'),
    heroTrailerWrap: document.getElementById('heroTrailerWrap'),
    heroRankBadge: document.getElementById('heroRankBadge'),
    heroFeaturedTag: document.getElementById('heroFeaturedTag'),
    heroTrailerLivePill: document.getElementById('heroTrailerLivePill'),
    heroTrailerPill: document.getElementById('heroTrailerPill'),
    heroMuteBtn: document.getElementById('heroMuteBtn'),
    heroMuteIcon: document.getElementById('heroMuteIcon'),
    heroFocusBtn: document.getElementById('heroFocusBtn'),
    heroSlideCounter: document.getElementById('heroSlideCounter'),
    heroAgeChip: document.getElementById('heroAgeChip'),
    heroLogo: document.getElementById('heroLogo'),
    heroTitle: document.getElementById('heroTitle'),
    heroMeta: document.getElementById('heroMeta'),
    heroDesc: document.getElementById('heroDesc'),
    heroCast: document.getElementById('heroCast'),
    heroPlayBtn: document.getElementById('heroPlayBtn'),
    heroInfoBtn: document.getElementById('heroInfoBtn'),
    heroBookmarkBtn: document.getElementById('heroBookmarkBtn'),
    heroBookmarkIcon: document.getElementById('heroBookmarkIcon'),
    heroPlaylistBtn: document.getElementById('heroPlaylistBtn'),
    heroPrevBtn: document.getElementById('heroPrevBtn'),
    heroNextBtn: document.getElementById('heroNextBtn'),
    heroIndicators: document.getElementById('heroIndicators'),
    homeCategoryBar: document.getElementById('homeCategoryBar'),
    categoryPillsContainer: document.getElementById('categoryPillsContainer'),
    continueWatchingRow: document.getElementById('continueWatchingRow'),
    continueWatchingSlider: document.getElementById('continueWatchingSlider'),
    catalogContainer: document.getElementById('catalogContainer'),
    detailsModal: document.getElementById('detailsModal'),
    closeDetailsBtn: document.getElementById('closeDetailsBtn'),
    modalHero: document.getElementById('modalHero'),
    modalTrailerWrap: document.getElementById('modalTrailerWrap'),
    modalTitle: document.getElementById('modalTitle'),
    modalMeta: document.getElementById('modalMeta'),
    modalDesc: document.getElementById('modalDesc'),
    modalCast: document.getElementById('modalCast'),
    modalMyListBtn: document.getElementById('modalMyListBtn'),
  modalPlayBtn: document.getElementById('modalPlayBtn'),
    modalPlaylistBtn: document.getElementById('modalPlaylistBtn'),
    modalRecsSection: document.getElementById('modalRecsSection'),
    modalRecsSlider: document.getElementById('modalRecsSlider'),
    modalRecsPrevBtn: document.getElementById('modalRecsPrevBtn'),
    modalRecsNextBtn: document.getElementById('modalRecsNextBtn'),
    seriesSelector: document.getElementById('seriesSelector'),
    seasonSelect: document.getElementById('seasonSelect'),
    episodesGrid: document.getElementById('episodesGrid'),
    streamCounter: document.getElementById('streamCounter'),
    streamAddonTabs: document.getElementById('streamAddonTabs'),
    streamsLoading: document.getElementById('streamsLoading'),
    streamsList: document.getElementById('streamsList'),
    playlistModal: document.getElementById('playlistModal'),
    closePlaylistModalBtn: document.getElementById('closePlaylistModalBtn'),
    playlistTargetLabel: document.getElementById('playlistTargetLabel'),
    newPlaylistNameInput: document.getElementById('newPlaylistNameInput'),
    createPlaylistBtn: document.getElementById('createPlaylistBtn'),
    playlistPickerList: document.getElementById('playlistPickerList'),
    playerOverlay: document.getElementById('playerOverlay'),
    playerTopbar: document.getElementById('playerTopbar'),
    playerStage: document.getElementById('playerStage'),
    closePlayerBtn: document.getElementById('closePlayerBtn'),
    playerTitle: document.getElementById('playerTitle'),
    playerServerBadge: document.getElementById('playerServerBadge'),
    torrentTelemetry: document.getElementById('torrentTelemetry'),
    telemetryPeers: document.getElementById('telemetryPeers'),
    telemetrySpeed: document.getElementById('telemetrySpeed'),
    switchServerBtn: document.getElementById('switchServerBtn'),
    playerShareBtn: document.getElementById('playerShareBtn'),
    playerDownloadBtn: document.getElementById('playerDownloadBtn'),
    modalShareBtn: document.getElementById('modalShareBtn'),
    playerFullscreenBtn: document.getElementById('playerFullscreenBtn'),
    cloudVideo: document.getElementById('cloudVideo'),
    playerLoader: document.getElementById('playerLoader'),
    playerLoaderTitle: document.getElementById('playerLoaderTitle'),
    playerLoaderSub: document.getElementById('playerLoaderSub'),
    playerLoaderSwitchBtn: document.getElementById('playerLoaderSwitchBtn'),
    sourcesArrowHint: document.getElementById('sourcesArrowHint'),
    playerServerDrawer: document.getElementById('playerServerDrawer'),
    closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    playerDrawerList: document.getElementById('playerDrawerList'),
    nextEpCard: document.getElementById('nextEpCard'),
    nextEpTitle: document.getElementById('nextEpTitle'),
    nextEpPlayBtn: document.getElementById('nextEpPlayBtn'),
    nextEpBtnText: document.getElementById('nextEpBtnText'),
    nextEpDismissBtn: document.getElementById('nextEpDismissBtn'),
    openServersBtn: document.getElementById('openServersBtn'),
    footerServersBtn: document.getElementById('footerServersBtn'),
    serversModal: document.getElementById('serversModal'),
    closeServersModalBtn: document.getElementById('closeServersModalBtn'),
    serversModalList: document.getElementById('serversModalList'),
    openSuggestionsBtn: document.getElementById('openSuggestionsBtn'),
    heroSuggestBtn: document.getElementById('heroSuggestBtn'),
    bannerSuggestionsBtn: document.getElementById('bannerSuggestionsBtn'),
    footerSuggestionsBtn: document.getElementById('footerSuggestionsBtn'),
    suggestionsModal: document.getElementById('suggestionsModal'),
    closeSuggestionsModalBtn: document.getElementById('closeSuggestionsModalBtn'),
    suggestionForm: document.getElementById('suggestionForm'),
    suggestionAuthorInput: document.getElementById('suggestionAuthorInput'),
    suggestionCategorySelect: document.getElementById('suggestionCategorySelect'),
    suggestionTextInput: document.getElementById('suggestionTextInput'),
    suggestionCharCount: document.getElementById('suggestionCharCount'),
    submitSuggestionBtn: document.getElementById('submitSuggestionBtn'),
    suggestionsFilterPills: document.getElementById('suggestionsFilterPills'),
    refreshSuggestionsBtn: document.getElementById('refreshSuggestionsBtn'),
    suggestionsList: document.getElementById('suggestionsList'),
    homeSuggestionsBar: document.getElementById('homeSuggestionsBar'),
    playerCastBtn: document.getElementById('playerCastBtn'),
    modalCastBtn: document.getElementById('modalCastBtn'),
    castModal: document.getElementById('castModal'),
    closeCastModalBtn: document.getElementById('closeCastModalBtn'),
    castScreenMirrorBtn: document.getElementById('castScreenMirrorBtn'),
    castStartNativeBtn: document.getElementById('castStartNativeBtn'),
    castOpenDirectLinkBtn: document.getElementById('castOpenDirectLinkBtn'),
    castModalSub: document.getElementById('castModalSub'),
    tvPairCodeInput: document.getElementById('tvPairCodeInput'),
    btnSendToPairedTv: document.getElementById('btnSendToPairedTv'),
    btnOpenTvModeCurrent: document.getElementById('btnOpenTvModeCurrent'),
    tvLeanbackBanner: document.getElementById('tvLeanbackBanner'),
    tvBannerPairCode: document.getElementById('tvBannerPairCode'),
    btnCloseTvModeBtn: document.getElementById('btnCloseTvModeBtn'),
    toast: document.getElementById('toastNotification')
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), 2600);
  }

  const THEME_PRESETS = [
    { id: 'purple', name: 'Roxo Original', color: '#6700e6' },
    { id: 'crimson', name: 'Vermelho Cinema', color: '#e50914' },
    { id: 'royal', name: 'Azul Max', color: '#3b82f6' },
    { id: 'emerald', name: 'Verde Esmeralda', color: '#10b981' },
    { id: 'amber', name: 'Ouro Imperial', color: '#f59e0b' },
    { id: 'rose', name: 'Rosa Neon', color: '#ec4899' },
    { id: 'cyan', name: 'Ciano Cyber', color: '#06b6d4' },
    { id: 'indigo', name: 'Índigo Profundo', color: '#6366f1' }
  ];

  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
    if (Number.isNaN(num)) return { r: 168, g: 85, b: 247 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  const defaults = { siteName: 'JohnFlix', accentColor: '#6700e6', navStyle: 'both', name: '', avatar: 0 };
  function loadCustomConfig() {
    try {
      const value = JSON.parse(localStorage.getItem('johnflix_custom') || '{}');
      return {
        siteName: String(value.siteName || defaults.siteName).trim().slice(0, 28) || defaults.siteName,
        accentColor: /^#[0-9a-f]{6}$/i.test(value.accentColor) && !/^#a855f7$/i.test(value.accentColor) ? value.accentColor : defaults.accentColor,
        navStyle: ['text', 'icons', 'both'].includes(value.navStyle) ? value.navStyle : defaults.navStyle,
        name: String(value.name || '').trim().slice(0, 24),
        avatar: [0, 1, 2, 3].includes(value.avatar) ? value.avatar : 0
      };
    } catch { return { ...defaults }; }
  }
  const palettes = [
    ['Violeta', '#b279fe', '#f9d9ff', '#7b3fca', '#431978'],
    ['Oceano', '#42b8d1', '#d2f6ee', '#1a7597', '#0b3050'],
    ['Aurora', '#a094f4', '#ffdbd1', '#6156ad', '#312551'],
    ['Floresta', '#6aca91', '#e9ffd3', '#258863', '#11382c']
  ];
  function avatarArt(idx) {
    const [, sky, sun, rock, base] = palettes[idx] || palettes[0];
    return `<svg viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" fill="${sky}"/><circle cx="29" cy="20" r="12" fill="${sun}"/>
      <path d="M0 16 13 27 22 23 30 30 42 19 48 24V48H0" fill="${rock}"/>
      <path d="M0 35 10 29 23 33 48 24V48H0" fill="${base}"/>
      <path d="M0 31Q26 36 39 48H0" fill="#10141f"/><path d="m9 14 4 1 4-3-4 4zM17 9l3 1 3-2-3 3z" fill="${base}"/>
    </svg>`;
  }
  function applyCustomConfig(cfg) {
    const { siteName, accentColor, name, avatar, navStyle } = { ...defaults, ...cfg };
    const root = document.documentElement;
    const { r, g, b } = hexToRgb(accentColor);
    root.style.setProperty('--accent', accentColor);
    root.style.setProperty('--accent-rgb', `${r},${g},${b}`);
    root.style.setProperty('--accent-ink', (r * .299 + g * .587 + b * .114) > 158 ? '#0b0c10' : 'white');
    root.dataset.navStyle = navStyle;
    let firstPart = siteName;
    let secondPart = '';
    if (/flix$/i.test(siteName) && siteName.length > 4) {
      firstPart = siteName.slice(0, -4);
      secondPart = siteName.slice(-4);
    } else if (siteName.includes(' ')) {
      const parts = siteName.split(/\s+/);
      secondPart = parts.pop();
      firstPart = parts.join(' ') + ' ';
    } else if (siteName.length > 4) {
      const cut = Math.ceil(siteName.length * 0.55);
      firstPart = siteName.slice(0, cut);
      secondPart = siteName.slice(cut);
    }

    document.title = `${siteName} — Filmes e séries`;
    document.querySelectorAll('.brand-word').forEach((node) => {
      node.innerHTML = `${escapeHtml(firstPart)}<span class="brand-flix">${escapeHtml(secondPart)}</span>`;
    });
    $('footerCopyright').textContent = `© ${new Date().getFullYear()} ${siteName}`;
    $('profileName').textContent = name || 'Meu perfil';
    $('menuAvatar').innerHTML = $('profileAvatar').innerHTML = avatarArt(avatar);
  }

  let searchTimer;
  let searchSeq = 0;
  let lastScroll = 0;
  function toggleProfile(open) {
    $('navUserMenu').classList.toggle('hidden', !open);
    $('profileToggle').setAttribute('aria-expanded', String(open));
  }
  function setSearchOpen(open) {
    $('navbar').classList.toggle('search-open', open);
    $('searchToggle').setAttribute('aria-expanded', String(open));
    if (open) {
      toggleProfile(false);
      el.searchInput.focus({ preventScroll: true });
    }
  }
  function navigate(filter) {
    toggleProfile(false);
    if (state.activeFilter === 'customize' && !state.isVaultMode) applyCustomConfig(loadCustomConfig());
    state.prevFilter = state.activeFilter;
    state.activeFilter = filter;
    state.activeHomeCategory = 'all';
    closeSearch();
    renderCatalogRows();
    window.scrollTo(0, 0);
  }
  function modalNavigation() {
    const surfaces = [el.detailsModal, el.serversModal, el.suggestionsModal, el.playlistModal, el.playerOverlay, el.playerServerDrawer];
    const page = [el.navbar, $('mainContent'), $('mobileBottomNav'), document.querySelector('.footer')];
    const previouslyFocused = new Map();
    let current;
    const sync = () => {
      const top = surfaces.filter((node) => !node.closest('.hidden')).pop();
      if (current === top) return;
      document.body.classList.toggle('dialog-open', !!top);
      for (const node of [...page, ...surfaces]) node.inert = !!top && !node.contains(top);
      const previous = previouslyFocused.get(current);
      if (top && !previouslyFocused.has(top)) previouslyFocused.set(top, document.activeElement);
      if (current?.closest('.hidden')) previouslyFocused.delete(current);
      current = top;
      const target = previous?.isConnected && !previous.closest('.hidden,[inert]') ? previous : top?.querySelector('button');
      const vod = usesVodServers(state.currentItem);
      const inSources = vod && top === el.playerServerDrawer;
      if (vod) el.switchServerBtn.setAttribute('aria-expanded', String(inSources));
      if (inSources) {
        const drawer = el.playerServerDrawer;
        const first = drawer.querySelector('.vod-option[aria-pressed="true"], .vod-filter') || el.closeDrawerBtn;
        first.focus({preventScroll:true});
      } else target?.focus({ preventScroll: true });
    };
    const observer = new MutationObserver(sync);
    surfaces.forEach((node) => observer.observe(node, { attributes: true, attributeFilter: ['class'] }));
    sync();
  }
  function init() {
    applyCustomConfig(loadCustomConfig());
    updateBadges();
    bindEvents();
    modalNavigation();
    observeHero();
    loadHomeCatalog();

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('tv') === '1' || isSmartTv) {
      initTvLeanbackMode();
    }
    const openId = urlParams.get('watch') || urlParams.get('open');
    if (openId) {
      setTimeout(() => {
        const s = parseInt(urlParams.get('s'), 10) || 1;
        const e = parseInt(urlParams.get('e'), 10) || 1;
        const type = urlParams.get('type') || (openId.startsWith('tv:') ? 'tv' : (s > 1 || e > 1) ? 'series' : 'movie');
        openItemDetails({ id: openId, type, year: urlParams.get('year'), name: urlParams.get('title') || 'Vídeo Compartilhado' }, true, null, s, e);
      }, 300);
    }
  }

  function bindEvents() {
    const scrollHeader = () => el.navbar.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', scrollHeader, { passive: true });
    scrollHeader();
    $('profileToggle').onclick = () => toggleProfile($('navUserMenu').classList.contains('hidden'));
    $('navUserMenu').addEventListener('click', () => toggleProfile(false));
    $('menuSuggestionsBtn').onclick = openSuggestionsModal;
    $('navPlaylistsBtn').onclick = () => { state.myListSubTab = 'playlists'; navigate('mylist'); };
    $('navCustomizeBtn').onclick = () => navigate('customize');
    $('searchToggle').onclick = () => {
      if (el.navbar.classList.contains('search-open')) closeSearch();
      else setSearchOpen(true);
    };
    document.addEventListener('pointerdown', (e) => {
      if (!$('profileMenu').contains(e.target)) toggleProfile(false);
      if (!$('searchBox').contains(e.target) && !el.searchInput.value) setSearchOpen(false);
    });
    document.addEventListener('focusin', (e) => {
      if (!$('profileMenu').contains(e.target)) toggleProfile(false);
    });
    $('streamPanel').addEventListener('toggle', () => {
      if ($('streamPanel').open) renderStreamsList();
    });
    $('modalTrailerBtn').onclick = () => mountModalTrailer(state.trailerId);
    $('closeTrailer').onclick = stopModalTrailer;

    $('synopsisToggle').onclick = () => {
      const expanded = el.modalDesc.classList.toggle('expanded');
      $('synopsisToggle').textContent = expanded ? 'Ler menos' : 'Ler mais';
      $('synopsisToggle').setAttribute('aria-expanded', String(expanded));
    };
    bindRail(el.continueWatchingRow, el.continueWatchingSlider);
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('[role=button]') && ['Enter', ' '].includes(e.key)) { e.preventDefault(); e.target.click(); }
      if (e.key === '/' && !e.target.matches('input,select,textarea') && !document.body.classList.contains('dialog-open')) {
        e.preventDefault(); setSearchOpen(true);
      }
    });
    window.addEventListener('storage', () => {
      try {
        state.myList = JSON.parse(localStorage.getItem('johnflix_mylist') || '[]');
        state.playlists = JSON.parse(localStorage.getItem('johnflix_playlists') || '[]');
        state.continueWatching = JSON.parse(localStorage.getItem('johnflix_cw') || '[]');
        applyCustomConfig(loadCustomConfig());
        updateBadges();
        renderContinueWatching();
      } catch (e) {}
    });

    $('brandLogo').onclick = (event) => {
      event.preventDefault();
      if (state.isVaultMode) exitSecretVaultMode();
      navigate('all');
    };
    document.querySelectorAll('.nav-link').forEach((btn) => {
      btn.onclick = () => navigate(btn.dataset.filter);
    });
    el.searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      const cleanCode = val.trim().toLowerCase();
      if (cleanCode === 'johntri2' || cleanCode === 'jonhtri2') {
        clearTimeout(searchTimer);
        el.searchInput.value = '';
        el.searchClear.classList.add('hidden');
        enterSecretVaultMode();
        return;
      }
      el.searchClear.classList.toggle('hidden', !val);
      clearTimeout(searchTimer);
      if (!val.trim()) {
        closeSearch(true);
        return;
      }
      searchSeq++;
      state.searchGenreFilter = 'all';
      searchRequest?.abort();
      searchTimer = setTimeout(() => performSearch(val.trim()), 45);
    });

    const exitVaultBtn = document.getElementById('exitVaultModeBtn');
    if (exitVaultBtn) {
      exitVaultBtn.addEventListener('click', () => exitSecretVaultMode());
    }

    el.searchClear.onclick = () => closeSearch(true);
    el.closeSearchBtn.onclick = () => closeSearch();

    // Hero buttons
    el.heroPlayBtn.addEventListener('click', () => {
      const item = state.heroItems[state.heroIndex];
      if (item) openItemDetails(item, true);
    });
    el.heroInfoBtn.addEventListener('click', () => {
      const item = state.heroItems[state.heroIndex];
      if (item) openItemDetails(item, false);
    });
    el.heroBookmarkBtn.addEventListener('click', () => {
      const item = state.heroItems[state.heroIndex];
      if (item) {
        toggleMyList(item);
        updateHeroBookmarkIcon();
      }
    });

    if (el.heroPrevBtn) {
      el.heroPrevBtn.addEventListener('click', () => {
        if (!state.heroItems.length) return;
        state.heroIndex = (state.heroIndex - 1 + state.heroItems.length) % state.heroItems.length;
        updateHeroSlide();
      });
    }
    if (el.heroNextBtn) {
      el.heroNextBtn.addEventListener('click', () => {
        if (!state.heroItems.length) return;
        state.heroIndex = (state.heroIndex + 1) % state.heroItems.length;
        updateHeroSlide();
      });
    }

    // Details modal actions
    el.modalMyListBtn.addEventListener('click', () => {
      if (state.currentItem) {
        toggleMyList(state.currentItem);
        updateModalMyListButton();
      }
    });
    if (el.modalPlayBtn) {
      el.modalPlayBtn.addEventListener('click', () => {
        if (!state.pendingResume && state.currentItem) {
          const isSeries = state.currentItem.type === 'series';
          const targetId = isSeries ? `${state.currentItem.id}:${state.currentSeason || 1}:${state.currentEpisode || 1}` : state.currentItem.id;
          const cw = (state.continueWatching || []).find((i) => isSeries ? i.targetStreamId === targetId : (i.id === state.currentItem.id || i.targetStreamId === targetId));
          if (cw && cw.savedTime > 5) {
            state.pendingResume = Number(cw.savedTime);
          }
        }
        const list = state.activeAddonFilter === 'all'
          ? state.currentStreams
          : state.currentStreams.filter((s) => s.addonId === state.activeAddonFilter);
        if (list.length) {
          launchCloudPlayer(pickBestPlayableStream(list));
        } else if (state.currentStreams.length) {
          launchCloudPlayer(pickBestPlayableStream(state.currentStreams));
        } else {
          state.pendingAutoPlay = true;
          el.playerOverlay.classList.remove('hidden', 'hud-idle');
          el.playerServerDrawer.classList.add('hidden');
          el.playerLoader.classList.remove('hidden');
          el.playerLoaderTitle.textContent = 'Conectando…';
          el.playerLoaderSub.textContent = state.currentItem?.name || 'Conectando ao melhor servidor...';
          if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.add('hidden');
          el.playerTitle.textContent = state.currentItem?.name || 'Reproduzindo';
          showPlayerHud();
        }
      });
    }

    if (el.modalRecsPrevBtn) {
      el.modalRecsPrevBtn.addEventListener('click', () => {
        el.modalRecsSlider?.scrollBy({ left: -420, behavior: 'smooth' });
      });
    }
    if (el.modalRecsNextBtn) {
      el.modalRecsNextBtn.addEventListener('click', () => {
        el.modalRecsSlider?.scrollBy({ left: 420, behavior: 'smooth' });
      });
    }
    el.modalPlaylistBtn.addEventListener('click', () => {
      if (state.currentItem) openPlaylistModal(state.currentItem);
    });

    el.closeDetailsBtn.addEventListener('click', closeDetailsModal);
    el.detailsModal.addEventListener('click', (e) => {
      if (e.target === el.detailsModal) closeDetailsModal();
    });

    // Playlist Modal
    el.closePlaylistModalBtn.addEventListener('click', () => {
      el.playlistModal.classList.add('hidden');
    });
    el.playlistModal.addEventListener('click', (e) => {
      if (e.target === el.playlistModal) el.playlistModal.classList.add('hidden');
    });
    el.createPlaylistBtn.addEventListener('click', createNewPlaylist);
    el.newPlaylistNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') createNewPlaylist();
    });

    // Discreet Servers Modal
    if (el.openServersBtn) {
      el.openServersBtn.addEventListener('click', openServersModal);
    }
    if (el.footerServersBtn) {
      el.footerServersBtn.addEventListener('click', openServersModal);
    }
    if (el.closeServersModalBtn) {
      el.closeServersModalBtn.addEventListener('click', () => el.serversModal.classList.add('hidden'));
    }
    if (el.serversModal) {
      el.serversModal.addEventListener('click', (e) => {
        if (e.target === el.serversModal) el.serversModal.classList.add('hidden');
      });
    }

    // Community Suggestions
    if (el.openSuggestionsBtn) el.openSuggestionsBtn.addEventListener('click', openSuggestionsModal);
    if (el.heroSuggestBtn) el.heroSuggestBtn.addEventListener('click', openSuggestionsModal);
    if (el.bannerSuggestionsBtn) el.bannerSuggestionsBtn.addEventListener('click', openSuggestionsModal);
    if (el.footerSuggestionsBtn) el.footerSuggestionsBtn.addEventListener('click', openSuggestionsModal);
    if (el.closeSuggestionsModalBtn) el.closeSuggestionsModalBtn.addEventListener('click', closeSuggestionsModal);
    if (el.suggestionsModal) {
      el.suggestionsModal.addEventListener('click', (e) => {
        if (e.target === el.suggestionsModal) closeSuggestionsModal();
      });
    }
    if (el.suggestionForm) el.suggestionForm.addEventListener('submit', handleSuggestionSubmit);
    if (el.suggestionTextInput && el.suggestionCharCount) {
      el.suggestionTextInput.addEventListener('input', () => {
        const len = el.suggestionTextInput.value.length;
        el.suggestionCharCount.textContent = `${len} / 300`;
      });
    }
    if (el.suggestionsFilterPills) {
      el.suggestionsFilterPills.addEventListener('click', (e) => {
        const btn = e.target.closest('.sug-pill');
        if (!btn) return;
        el.suggestionsFilterPills.querySelectorAll('.sug-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.suggestionsFilter = btn.dataset.sugFilter || 'all';
        renderSuggestionsFeed();
      });
    }
    if (el.refreshSuggestionsBtn) {
      el.refreshSuggestionsBtn.addEventListener('click', () => {
        loadSuggestions();
        showToast('Atualizando mural de sugestões...');
      });
    }

    // Quick helper chips in suggestion form
    document.querySelectorAll('.sug-quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.quickCat;
        const prefix = chip.dataset.quickPrefix || '';
        if (cat && el.suggestionCategorySelect) el.suggestionCategorySelect.value = cat;
        if (el.suggestionTextInput) {
          el.suggestionTextInput.value = prefix;
          el.suggestionTextInput.focus();
          if (el.suggestionCharCount) el.suggestionCharCount.textContent = `${prefix.length} / 300`;
        }
      });
    });

    // Sort tabs in suggestions modal
    const sugSortTabs = document.getElementById('sugSortTabs');
    if (sugSortTabs) {
      sugSortTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.sug-sort-tab');
        if (!btn) return;
        sugSortTabs.querySelectorAll('.sug-sort-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.suggestionsSort = btn.dataset.sugSort || 'recent';
        renderSuggestionsFeed();
      });
    }

    // Cast & Smart TV (1-click direct YouTube-style cast)
    if (el.playerCastBtn) el.playerCastBtn.addEventListener('click', openCastModal);
    if (el.modalCastBtn) el.modalCastBtn.addEventListener('click', handleUniversalDirectCast);
    if (el.closeCastModalBtn) el.closeCastModalBtn.addEventListener('click', closeCastModal);
    if (el.castModal) {
      el.castModal.addEventListener('click', (e) => {
        if (e.target === el.castModal) closeCastModal();
      });
    }
    if (el.castScreenMirrorBtn) el.castScreenMirrorBtn.addEventListener('click', triggerScreenMirror);
    if (el.castStartNativeBtn) el.castStartNativeBtn.addEventListener('click', triggerNativeCast);
    if (el.castOpenDirectLinkBtn) el.castOpenDirectLinkBtn.addEventListener('click', openDirectTvLink);
    if (el.btnSendToPairedTv) el.btnSendToPairedTv.addEventListener('click', sendPlayToPairedTv);
    if (el.btnOpenTvModeCurrent) el.btnOpenTvModeCurrent.addEventListener('click', () => { closeCastModal(); initTvLeanbackMode(); });
    if (el.btnCloseTvModeBtn) el.btnCloseTvModeBtn.addEventListener('click', exitTvLeanbackMode);

    // Player controls
    el.closePlayerBtn.addEventListener('click', stopAndClosePlayer);
    if (el.playerDownloadBtn) el.playerDownloadBtn.addEventListener('click', () => downloadCurrentMedia());
    el.switchServerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (el.sourcesArrowHint) el.sourcesArrowHint.classList.add('hidden');
      el.playerServerDrawer.classList.toggle('hidden');
      if (usesVodServers(state.currentItem)) vodView(true).menu = '';
      renderPlayerDrawer();
      showPlayerHud();
    });
    el.closeDrawerBtn.addEventListener('click', () => {
      el.playerServerDrawer.classList.add('hidden');
      if (usesVodServers(state.currentItem)) {
        showPlayerHud();
        el.switchServerBtn.focus({preventScroll:true});
      }
    });
    for (const event of ['playing','pause','error']) {
      el.cloudVideo.addEventListener(event, () => {
        if (!usesVodServers(state.currentItem) || el.playerServerDrawer.classList.contains('hidden')) return;
        const label = el.playerDrawerList.querySelector('.active .drawer-stream-status span');
        if (label) label.textContent = event === 'playing' ? 'Reproduzindo' : 'Selecionada';
      });
    }
    if (el.playerLoaderSwitchBtn) {
      el.playerLoaderSwitchBtn.addEventListener('click', () => {
        el.playerServerDrawer.classList.remove('hidden');
        if (usesVodServers(state.currentItem)) vodView(true).menu = '';
        renderPlayerDrawer();
        showPlayerHud();
      });
    }
    if (el.playerFullscreenBtn) {
      el.playerFullscreenBtn.addEventListener('click', () => {
        togglePlayerFullscreen();
      });
    }

    // Auto-hide Player HUD on inactivity + mobile swipe on Hero
    if (el.playerOverlay) {
      ['mousemove', 'pointerdown', 'touchstart'].forEach((ev) => {
        el.playerOverlay.addEventListener(ev, () => showPlayerHud(), { passive: true });
      });
    }

    if (el.heroBanner) {
      let touchX = 0;
      let touchY = 0;
      el.heroBanner.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          touchX = e.touches[0].clientX;
          touchY = e.touches[0].clientY;
        }
      }, { passive: true });
      el.heroBanner.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0] || !state.heroItems.length) return;
        const dx = e.changedTouches[0].clientX - touchX;
        const dy = e.changedTouches[0].clientY - touchY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          state.heroIndex = dx < 0
            ? (state.heroIndex + 1) % state.heroItems.length
            : (state.heroIndex - 1 + state.heroItems.length) % state.heroItems.length;
          updateHeroSlide();
        }
      }, { passive: true });
    }

    let waitingLoaderTimer = null;
    const cancelWaitingLoader = () => {
      if (waitingLoaderTimer) {
        clearTimeout(waitingLoaderTimer);
        waitingLoaderTimer = null;
      }
    };
    el.cloudVideo.addEventListener('waiting', () => {
      // Never block the screen with the loader while paused (e.g. pausing or scrubbing while paused)
      if (el.cloudVideo.paused) {
        cancelWaitingLoader();
        el.playerLoader.classList.add('hidden');
        return;
      }
      cancelWaitingLoader();
      // Only show loader if buffering lasts > 650ms so fast seeks feel instant
      waitingLoaderTimer = setTimeout(() => {
        waitingLoaderTimer = null;
        if (!el.cloudVideo.paused && el.cloudVideo.readyState < 3 && !el.playerOverlay.classList.contains('hidden')) {
          if (el.cloudVideo.currentTime > 0.5 && el.playerLoaderTitle) {
            el.playerLoaderTitle.textContent = 'Carregando trecho...';
          }
          el.playerLoader.classList.remove('hidden');
        }
      }, 650);
    });
    el.cloudVideo.addEventListener('playing', () => {
      cancelWaitingLoader();
      el.playerLoader.classList.add('hidden');
    });
    el.cloudVideo.addEventListener('seeked', () => {
      cancelWaitingLoader();
      el.playerLoader.classList.add('hidden');
    });
    el.cloudVideo.addEventListener('canplaythrough', () => {
      cancelWaitingLoader();
      el.playerLoader.classList.add('hidden');
    });
    el.cloudVideo.addEventListener('canplay', () => {
      cancelWaitingLoader();
      el.playerLoader.classList.add('hidden');
      if (state.autoPlayTesting && el.cloudVideo.currentTime > 0) {
        state.autoPlayTesting = false;
        clearTimeout(autoPlayTestingTimer);
      }
    });
    el.cloudVideo.addEventListener('timeupdate', () => {
      if (el.cloudVideo.currentTime > 0.2) {
        const hasPicture = (el.cloudVideo.videoWidth > 0 && el.cloudVideo.videoHeight > 0) || state.currentItem?.type === 'tv';
        if (hasPicture) {
          if (state.autoPlayTesting) {
            state.autoPlayTesting = false;
            clearTimeout(autoPlayTestingTimer);
          }
          clearTimeout(playerStallTimer);
          clearTimeout(blackScreenWatchdogTimer);
          clearTimeout(playerBufferStallTimer);
          if (el.playerLoader && !el.playerLoader.classList.contains('hidden')) {
            el.playerLoader.classList.add('hidden');
          }
        }
      }
      if (state.currentItem && el.cloudVideo.currentTime > 5 && !state.isResuming) {
        if (state.pendingResume > 10 && el.cloudVideo.currentTime < 8) return;
        saveContinueWatching(state.currentItem, el.cloudVideo.currentTime, el.cloudVideo.duration);
      }
      checkNextEpisodePrompt();
    });
    el.cloudVideo.addEventListener('pause', () => {
      cancelWaitingLoader();
      el.playerLoader.classList.add('hidden');
      if (state.currentItem && el.cloudVideo && el.cloudVideo.currentTime > 5 && !state.isResuming) {
        saveContinueWatching(state.currentItem, el.cloudVideo.currentTime, el.cloudVideo.duration, true);
      }
    });
    window.addEventListener('beforeunload', () => {
      if (state.currentItem && el.cloudVideo && el.cloudVideo.currentTime > 5 && !state.isResuming) {
        saveContinueWatching(state.currentItem, el.cloudVideo.currentTime, el.cloudVideo.duration, true);
      }
    });
    window.addEventListener('pagehide', () => {
      if (state.currentItem && el.cloudVideo && el.cloudVideo.currentTime > 5 && !state.isResuming) {
        saveContinueWatching(state.currentItem, el.cloudVideo.currentTime, el.cloudVideo.duration, true);
      }
    });
    el.cloudVideo.addEventListener('ended', () => {
      if (state.activeLoopPlaylistId) {
        const pl = state.playlists.find((p) => p.id === state.activeLoopPlaylistId);
        if (pl && Array.isArray(pl.items) && pl.items.length > 0) {
          if (!pl.loop && state.activeLoopIndex + 1 >= pl.items.length) {
            state.activeLoopPlaylistId = null;
          } else {
            state.activeLoopIndex = (state.activeLoopIndex + 1) % pl.items.length;
            const nextEntry = pl.items[state.activeLoopIndex];
            showToast(`Reproduzindo da playlist "${pl.name}": ${nextEntry.name}`);
            openItemDetails(nextEntry, true, nextEntry.targetStreamId, nextEntry.season, nextEntry.episode);
            return;
          }
        }
      }
      if (state.currentItem?.type === 'series' && state.nextEpisodeTarget && !state.nextEpisodeDismissed) {
        triggerPlayNextEpisode();
      }
    });

    if (el.nextEpPlayBtn) {
      el.nextEpPlayBtn.addEventListener('click', () => {
        triggerPlayNextEpisode();
      });
    }

    if (el.nextEpDismissBtn) {
      el.nextEpDismissBtn.addEventListener('click', () => {
        state.nextEpisodeDismissed = true;
        hideNextEpisodePrompt();
      });
    }

    window.addEventListener('keydown', (e) => {
      const isBack = e.key === 'Escape' || e.key === 'Back' || e.keyCode === 10009 || e.keyCode === 461;
      if (handleVodKeys(e, isBack)) return;
      if (isBack) {
        if (!$('inlineTrailer').hidden) { stopModalTrailer(); return; }
        if (!el.playerServerDrawer.classList.contains('hidden') && !el.playerOverlay.classList.contains('hidden')) {
          el.playerServerDrawer.classList.add('hidden');
          showPlayerHud();
        } else if (!el.playerOverlay.classList.contains('hidden')) {
          stopAndClosePlayer();
        } else if (el.castModal && !el.castModal.classList.contains('hidden')) {
          closeCastModal();
        } else if (el.serversModal && !el.serversModal.classList.contains('hidden')) {
          el.serversModal.classList.add('hidden');
        } else if (el.suggestionsModal && !el.suggestionsModal.classList.contains('hidden')) {
          closeSuggestionsModal();
        } else if (!el.playlistModal.classList.contains('hidden')) {
          el.playlistModal.classList.add('hidden');
        } else if (!el.detailsModal.classList.contains('hidden')) {
          closeDetailsModal();
        } else if (!$('navUserMenu').classList.contains('hidden')) {
          toggleProfile(false);
          $('profileToggle').focus();
        } else if (!el.searchSection.classList.contains('hidden') || el.navbar.classList.contains('search-open')) {
          closeSearch();
          $('searchToggle').focus();
        }
        return;
      }

      // Smart TV remote control media playback keys
      const isPlayPause = e.key === 'MediaPlayPause' || e.keyCode === 179 || e.keyCode === 415 || e.keyCode === 19;
      if (isPlayPause && !el.playerOverlay.classList.contains('hidden')) {
        e.preventDefault();
        if (el.cloudVideo) {
          if (el.cloudVideo.paused) el.cloudVideo.play();
          else el.cloudVideo.pause();
        }
        return;
      }

      const isFastFwd = e.key === 'MediaFastForward' || e.keyCode === 417;
      if (isFastFwd && !el.playerOverlay.classList.contains('hidden') && el.cloudVideo) {
        e.preventDefault();
        el.cloudVideo.currentTime += 15;
        showToast('+15s');
        return;
      }

      const isRewind = e.key === 'MediaRewind' || e.keyCode === 412;
      if (isRewind && !el.playerOverlay.classList.contains('hidden') && el.cloudVideo) {
        e.preventDefault();
        el.cloudVideo.currentTime = Math.max(0, el.cloudVideo.currentTime - 15);
        showToast('-15s');
        return;
      }

      // In Player: arrow seeking
      if (!el.playerOverlay.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft' && el.cloudVideo) {
          e.preventDefault();
          el.cloudVideo.currentTime = Math.max(0, el.cloudVideo.currentTime - 10);
          showToast('-10s');
        } else if (e.key === 'ArrowRight' && el.cloudVideo) {
          e.preventDefault();
          el.cloudVideo.currentTime += 10;
          showToast('+10s');
        } else if (e.key === ' ' && (e.target === el.cloudVideo || e.target === el.playerStage)) {
          e.preventDefault();
          if (el.cloudVideo.paused) el.cloudVideo.play();
          else el.cloudVideo.pause();
        }
        return;
      }

      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      // Smart TV Spatial D-Pad Navigation
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        navigateSpatial(e.key);
      }
    });
  }

  function getCleanHeroBackdrop(item) { return artwork(item); }
  function varied(items, count, excluded = []) {
    const pool = [...new Map(items.filter(i => i.id && i.name && ['movie','series'].includes(i.type))
      .map(i => [i.id, i])).values()].filter(i => !excluded.includes(i.id));
    for (let n = pool.length - 1; n > 0; n--) {
      const k = Math.floor(Math.random() * (n + 1));
      [pool[n], pool[k]] = [pool[k], pool[n]];
    }
    const picks = [], genres = new Set();
    let type = Math.random() < .5 ? 'movie' : 'series';
    while (pool.length && picks.length < count) {
      let index = pool.findIndex(i => i.type === type && !genres.has(i.genres?.[0]));
      if (index < 0) index = pool.findIndex(i => i.type === type);
      const [item] = pool.splice(Math.max(index, 0), 1);
      picks.push(item);
      genres.add(item.genres?.[0]);
      type = type === 'movie' ? 'series' : 'movie';
    }
    return picks;
  }

  function chooseFeatures(items) {
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem('jf_recent_features')) || []; } catch {}
    const eligible = items.filter(i => i.background && i.description && /^[\w-]{11}$/.test(i.ytId));
    const picks = varied(eligible, 5, Array.isArray(recent) ? recent.slice(0, Math.max(1, eligible.length - 5)) : []);
    const result = picks.concat(varied(eligible, 5 - picks.length, picks.map(i => i.id)));
    try { localStorage.setItem('jf_recent_features', JSON.stringify(result.map(i => i.id))); } catch {}
    return result;
  }

  const compactHero = matchMedia('(max-width: 760px), (max-width: 1024px) and (pointer: coarse)');
  let preview = null, previewTimer, inView = false;
  function stopPreview() {
    clearTimeout(previewTimer);
    preview?.remove();
    preview = null;
  }
  function syncPreview() {
    const item = state.heroItems[state.heroIndex];
    if (!inView || document.hidden || compactHero.matches || state.isVaultMode ||
        document.body.classList.contains('dialog-open') || el.heroBanner.classList.contains('hidden') ||
        !/^[\w-]{11}$/.test(item?.ytId)) return stopPreview();
    if (preview?.dataset.video === item.ytId) return;
    stopPreview();
    previewTimer = setTimeout(() => {
      const frame = document.createElement('iframe');
      frame.className = 'hero-preview';
      frame.title = 'Trailer de ' + item.name;
      frame.tabIndex = -1;
      frame.dataset.video = item.ytId;
      frame.allow = 'autoplay; encrypted-media';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      const params = new URLSearchParams({autoplay:1, mute:1, controls:0, playsinline:1, rel:0,
        disablekb:1, enablejsapi:1, origin:location.origin, hl:'pt-BR'});
      frame.src = 'https://www.youtube-nocookie.com/embed/' + item.ytId + '?' + params;
      preview = frame;
      frame.onload = () => {
        if (preview !== frame) return;
        const send = msg => frame.contentWindow.postMessage(JSON.stringify(msg), 'https://www.youtube-nocookie.com');
        send({event:'listening', id:1});
        for (const event of ['onStateChange','onError']) send({event:'command',func:'addEventListener',args:[event]});
      };
      el.heroBackdrop.appendChild(frame);
    }, 450);
  }
  window.addEventListener('message', e => {
    if (!preview || e.source !== preview.contentWindow || e.origin !== 'https://www.youtube-nocookie.com') return;
    let msg;
    try { msg = JSON.parse(e.data); } catch { return; }
    const status = msg?.event === 'onStateChange' ? msg.info : msg?.info?.playerState;
    if (status === 1) preview.classList.add('playing');
    if (status === 2) preview.classList.remove('playing');
    if (status === 0 || msg?.event === 'onError') stopPreview();
  });
  function observeHero() {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.intersectionRatio >= .15;
        syncPreview();
      }, {threshold:.15}).observe(el.heroBanner);
    } else inView = true;
    const observer = new MutationObserver(syncPreview);
    for (const node of [document.body, el.heroBanner]) observer.observe(node, {attributes:true, attributeFilter:['class']});
    compactHero.addEventListener?.('change', syncPreview);
    document.addEventListener('visibilitychange', syncPreview);
  }

  function setCatalog(data) {
    const rows = data?.rows || data?.catalogs;
    if (!Array.isArray(rows) || !rows.length || state.isVaultMode) return false;
    const pool = rows.flatMap(row => row.items || []).filter(i => i.poster && i.name);
    const options = pool.filter(i => i.ytId && i.description && i.background && i.name.length < 49);
    if (options.length >= 10) {
      try { localStorage.setItem('jf_feature_pool', JSON.stringify(varied(options, 32))); } catch {}
    }
    const current = state.heroItems[state.heroIndex];
    if (options.length >= 10 && !current) {
      state.heroItems = chooseFeatures(options);
      setupHeroCarousel();
    } else if (options.length >= 10 && state.heroIndex === 0 && !state.heroTouched) {
      state.heroItems = [current, ...varied(options, 4, [current.id])];
      setupHeroCarousel(true);
    }
    const picks = varied(pool, 16, state.heroItems.map(i => i.id));
    const row = picks.length >= 8 ? { ...selection.row, items: picks } : selection.row;
    state.catalogRows = [row, ...rows.filter(row => row.items?.length)];
    state.addons = data.addons || [];
    return true;
  }
  async function loadHomeCatalog() {
    state.catalogRows = [selection.row];
    state.loading = true;
    let cached = false;
    try {
      const stored = JSON.parse(sessionStorage.getItem('johnflix_home_v3'));
      if (stored && Date.now() - stored.at < 10 * 60 * 1000) cached = setCatalog(stored);
    } catch {}
    if (!state.heroItems.length) {
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem('jf_feature_pool')) || []; } catch {}
      state.heroItems = chooseFeatures(Array.isArray(saved) && saved.length >= 10 ? saved : selection.hero);
      if (!state.heroItems.length) state.heroItems = chooseFeatures(selection.hero);
      setupHeroCarousel();
    }
    state.loading = !cached;
    if (state.activeFilter === 'all') renderCatalogRows();
    if (cached) return;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 18000);
    try {
      const response = await fetch('/api/catalogs', { signal: ctrl.signal });
      const data = await response.json();
      if (response.ok && setCatalog(data)) {
        try {
          const cache = { at: Date.now(), rows: data.rows || data.catalogs, addons: state.addons };
          sessionStorage.setItem('johnflix_home_v3', JSON.stringify(cache));
        } catch {}
      }
    } catch {} finally {
      clearTimeout(timeout);
      state.loading = false;
      if (!state.isVaultMode && ['all', 'movie', 'series'].includes(state.activeFilter)) {
        renderCatalogRows();
        if (state.currentItem && !el.detailsModal.classList.contains('hidden')) renderModalRecommendations(state.currentItem);
      }
    }
  }
  function setupHeroCarousel(keepCurrent = false) {
    el.heroIndicators.replaceChildren();
    state.heroItems.forEach((item, idx) => {
      const button = document.createElement('button');
      button.className = 'hero-dot';
      button.title = item.name;
      button.setAttribute('aria-label', item.name);
      const img = new Image();
      img.alt = '';
      img.onerror = () => { img.onerror = null; img.src = item.poster || artwork(item); };
      img.src = selection.hero.includes(item) ? `/art/${item.id}-208.webp` : item.poster;
      button.appendChild(img);
      button.onclick = () => {
        if (state.heroIndex !== idx) { state.heroIndex = idx; updateHeroSlide(); }
      };
      el.heroIndicators.appendChild(button);
    });
    if (keepCurrent) {
      [...el.heroIndicators.children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === state.heroIndex)));
    } else updateHeroSlide();
  }

  function metadata(item, detailed = false) {
    const rating = ratingLabel(item.imdbRating);
    const parts = [
      detailed && (item.type === 'series' ? 'Série' : item.type === 'tv' ? 'Ao vivo' : 'Filme'),
      item.year || item.releaseInfo?.slice(0, 4), durationLabel(item.runtime),
      ...(item.genres || []).slice(0, detailed ? 3 : 2).map(genreLabel)
    ].filter(Boolean);
    return (rating ? `<span class="meta-rating">${icon('star')}${rating}</span>` : '')
      + parts.map((part) => `<span>${escapeHtml(part)}</span>`).join('');
  }
  function updateHeroSlide() {
    const item = state.heroItems[state.heroIndex];
    if (!item) return;
    if (state.heroSeq) state.heroTouched = true;
    const seq = ++state.heroSeq;
    el.heroBackdrop.querySelector('img')?.remove();
    stopPreview();
    syncPreview();
    const img = new Image();
    img.alt = '';
    img.fetchPriority = 'high';
    img.onload = () => {
      if (seq !== state.heroSeq) return;
      el.heroBackdrop.querySelector('img')?.remove();
      el.heroBackdrop.prepend(img);
    };
    img.onerror = () => {
      if (seq !== state.heroSeq) return;
      img.onerror = () => el.heroBackdrop.querySelector('img')?.remove();
      if (item.poster) img.src = item.poster;
      else img.onerror();
    };
    img.src = artwork(item);
    el.heroBanner.dataset.title = item.id;
    el.heroBanner.classList.toggle("long-title", item.name.length > 22);
    el.heroFeaturedTag.textContent = item.type === 'series' ? 'Série em destaque' : 'Filme em destaque';
    el.heroTitle.textContent = item.name;
    if (item.id === 'tt15239678') {
      el.heroTitle.innerHTML = `<span class="sr-only">Duna: Parte Dois</span>
        <svg viewBox="0 0 466 74" aria-hidden="true" class="duna" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4.8">
          <path d="M3 4h30a33 33 0 0 1 0 66H3M136 4v33a33 33 0 0 0 66 0V4m66 66V37a33 33 0 0 1 66 0v33m129 0h-30a33 33 0 0 1 0-66h30"/>
          <circle cx="438" cy="37" r="4" fill="currentColor" stroke="none"/>
        </svg><span class="duna-sub" aria-hidden="true">Parte Dois</span>`;
    }
    el.heroMeta.innerHTML = metadata(item);
    el.heroDesc.textContent = item.description || '';
    el.heroContentBox.classList.remove('enter');
    requestAnimationFrame(() => el.heroContentBox.classList.add('enter'));
    updateHeroBookmarkIcon();
    Array.from(el.heroIndicators.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === state.heroIndex)));
  }
  function updateHeroBookmarkIcon() {
    const item = state.heroItems[state.heroIndex];
    if (!item) return;
    const saved = isInMyList(item.id);
    const btn = el.heroBookmarkBtn;
    btn.title = saved ? 'Remover da minha lista' : 'Salvar na minha lista';
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', String(saved));
    el.heroBookmarkIcon.innerHTML = `<use href="#i-${saved ? 'check' : 'bookmark'}"/>`;
  }

  function bindRail(section, slider) {
    const prev = section.querySelector('.prev-btn');
    const next = section.querySelector('.next-btn');
    const scroll = (direction) => {
      const card = slider.firstElementChild;
      if (!card) return;
      const width = card.getBoundingClientRect().width + parseFloat(getComputedStyle(slider).gap || 0);
      const step = Math.max(1, Math.floor(slider.clientWidth / width));
      slider.scrollBy({ left: direction * width * step, behavior: motion() });
    };
    prev.onclick = () => scroll(-1);
    next.onclick = () => scroll(1);
    const sync = () => {
      prev.disabled = slider.scrollLeft < 2;
      next.disabled = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 2;
      prev.classList.toggle('hidden', prev.disabled && next.disabled);
      next.classList.toggle('hidden', prev.disabled && next.disabled);
    };
    slider.addEventListener('scroll', sync, { passive: true });
    slider.syncButtons = sync;
    requestAnimationFrame(sync);
  }
  window.addEventListener('resize', () => {
    document.querySelectorAll('.row-slider').forEach((slider) => slider.syncButtons?.());
    syncSynopsis();
  });
  const rowObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.populate?.();
      rowObserver.unobserve(entry.target);
    }
  }, { rootMargin: '480px 0px' }) : null;

  function createRail(row, immediate) {
    const section = document.createElement('section');
    const title = row.id === 'editorial' ? `Seleção ${loadCustomConfig().siteName}` : row.title;
    section.className = `catalog-row${row.isTop10 ? ' chart' : ''}`;
    section.dataset.row = row.id;
    section.innerHTML = `<div class="row-header">
        <h2 class="row-title">${escapeHtml(title)}</h2>
        <div class="row-nav">
          <button class="row-more-btn">Ver todos${icon('next')}</button>
          <button class="row-nav-btn prev-btn" aria-label="Anterior">${icon('prev')}</button>
          <button class="row-nav-btn next-btn" aria-label="Próximo">${icon('next')}</button>
        </div>
      </div>
      <div class="row-slider"></div>`;
    section.querySelector('.row-more-btn').onclick = () => openRowMoreGrid({ ...row, title });
    const slider = section.querySelector('.row-slider');
    section.populate = () => {
      if (slider.childElementCount) return;
      const fragment = document.createDocumentFragment();
      row.items.forEach((item, idx) => fragment.appendChild(createMediaCard(item, {
        isTop10: !!row.isTop10, rank: item.rank || idx + 1, eager: immediate && idx < (innerWidth < 700 ? 3 : 7)
      })));
      slider.appendChild(fragment);
      bindRail(section, slider);
    };
    if (immediate || !rowObserver) section.populate();
    else rowObserver.observe(section);
    return section;
  }


  const liveChannels = [
    ["Trace Brazuca", "Cultura e lazer", "https://cdn-uw2-prod.tsv2.amagi.tv/linear/amg01131-tracetv-tracebrazuca-samsungbr/playlist.m3u8", ""],
    ["Record SP", "Abertos", "https://cdn-6.nxplay.com.br/RECORD_SP/index.m3u8", "recordtvsaopaulo"],
    ["TV Cultura", "Cultura e lazer", "https://player-tvcultura.stream.uol.com.br/live/tvcultura.m3u8", "tvcultura"],
    ["RedeTV! Paraná", "Abertos", "https://tv01.zas.media:1936/redetvparana/redetvparana/playlist.m3u8", ""],
    ["SBT News", "Notícias", "https://dai.google.com/linear/hls/event/1XSOdtQ0SH2G8OEmEfGgjQ/master.m3u8", "sbtnews"],
    ["Times Brasil", "Notícias", "https://ssai2-ads.api.leiniao.com/global-adinsertion-api/hls/live/v2/21fdb6dd7491406bba86497a24390a25/playlist.m3u8", "timesbrasil"],
    ["Rede Minas", "Cultura e lazer", "https://8hzcavccys.zoeweb.tv/redeminas/ngrp:redeminas_all/playlist.m3u8", "redeminas"],
    ["Rede Brasil", "Abertos", "https://redebrasil.nuvemplay.live/hls/stream.m3u8", "redebrasil"],
    ["Cultura Fast", "Cultura e lazer", "https://fpa-gateway.tvcultura.com.br:8181/memfs/606caef0-a290-413d-9f1f-8fcdb3a73831.m3u8", "culturafast"],
    ["TV A Crítica", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-20715/LVW20715_50E3x2MCm2/playlist.m3u8", "tvacritica"],
    ["TVE RS", "Cultura e lazer", "https://streaming.procergs.com.br:8443/tve/stve/playlist.m3u8", ""],
    ["SBT Nova Mutum", "Abertos", "https://video09.logicahost.com.br/sbtmutum/sbtmutum/playlist.m3u8", ""],
    ["Boas Novas", "Religião", "https://cdn.jmvstream.com/w/LVW-9375/LVW9375_6i0wPBCHYc/playlist.m3u8", ""],
    ["Canal 38", "Regionais", "https://cdn.jmvstream.com/w/LVW-8503/LVW8503_d0V5oduFlK/playlist.m3u8", ""],
    ["Canal FDR", "Cultura e lazer", "https://v-us-01.wisestream.io/memfs/e4ade538-7924-4359-81ef-b9d4dd229e91.m3u8", ""],
    ["Canal Metropolitano de Notícias", "Notícias", "https://stmv5.samcast.com.br/claudio8701/claudio8701/playlist.m3u8", ""],
    ["Fala Litoral", "Regionais", "https://5c483b9d1019c.streamlock.net/falalitoraltv/falalitoraltv/playlist.m3u8", ""],
    ["Gospel Cartoon", "Cultura e lazer", "https://stmv1.srvif.com/gospelcartoon/gospelcartoon/playlist.m3u8", ""],
    ["RBATV", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-15748/LVW15748_Yed7yzLuRC/playlist.m3u8", ""],
    ["Rede Gospel", "Religião", "https://cdn.live.br1.jmvstream.com/w/LVW-8719/LVW8719_AcLVAxWy5J/playlist.m3u8", ""],
    ["Rede Meio Norte", "Notícias", "https://maystreaming.cloudecast.com/redemeio/index.m3u8", "redemeionorte"],
    ["Rede SPTV", "Regionais", "https://video01.logicahost.com.br/websptv/websptv/playlist.m3u8", ""],
    ["Rede TV! Mais", "Abertos", "https://cdn.live.br1.jmvstream.com/webtv/AVJ-15235/playlist/playlist.m3u8", "redetvmais"],
    ["SIC TV", "Abertos", "https://parecisfmlive.brasilstream.com.br/hls/parecisfmlive/index.m3u8", ""],
    ["TV Aldeia", "Regionais", "https://stmv1.samcast.com.br/giovane7843/giovane7843/playlist.m3u8", ""],
    ["TV Aliança Catarinense", "Regionais", "https://video01.logicahost.com.br/tvalianca/tvalianca/playlist.m3u8", ""],
    ["TV Alternativa", "Regionais", "https://stmv5.samcast.com.br/wagner7919/wagner7919/playlist.m3u8", ""],
    ["TV Arapuan", "Regionais", "https://5b7f3c45ab7c2.streamlock.net/arapuan/ngrp:arapuan_all/playlist.m3u8", ""],
    ["TV BRICS Brasil", "Notícias", "https://porbrics.mediacdn.ru/cdn/brics/portuguese/playlist.m3u8", ""],
    ["TV Brusque", "Regionais", "https://5ad482a77183d.streamlock.net/rodrigotvbrusque.com.br/5d880199c902eb4a1e8df00d/playlist.m3u8", ""],
    ["TV Caravelas", "Regionais", "https://video09.logicahost.com.br/tvcaravelas/tvcaravelas/playlist.m3u8", ""],
    ["TV Clube", "Regionais", "https://5c483b9d1019c.streamlock.net/8186/8186/playlist.m3u8", ""],
    ["TV Comunitária", "Regionais", "https://5b7f3c45ab7c2.streamlock.net/8008/smil:8008.smil/playlist.m3u8?DVR=", ""],
    ["TV Curuçá", "Regionais", "https://stmv1.srvif.com/tvcurucasp/tvcurucasp/playlist.m3u8", ""],
    ["TV Difusão", "Regionais", "https://tvdsoultv.acessaradios.com.br/tvdsoultv/tvdsoultv.stream/playlist.m3u8", ""],
    ["TV Guará", "Regionais", "https://video02.logicahost.com.br/tvguara23/tvguara23/playlist.m3u8", ""],
    ["TV Life America", "Regionais", "https://streaming.cloudecast.com/hls/tvlifeamerica/index.m3u8", ""],
    ["TV Maanaim", "Religião", "https://cpbr.appflux.com.br:2000/hls/maranatalive1/maranatalive1.m3u8", ""],
    ["TV Mais Maricá", "Regionais", "https://5cf4a2c2512a2.streamlock.net/tvmaismarica/tvmaismarica/playlist.m3u8", ""],
    ["TV Mana Brasil", "Religião", "https://w1.manasat.com/tvmana-brasil/smil:tvmana-brasil.smil/playlist.m3u8", ""],
    ["TV Marajoara", "Regionais", "https://tv02.zas.media:1936/tvmarajoara/tvmarajoara/playlist.m3u8", ""],
    ["TV Metrópole", "Regionais", "https://cdn-fundacao-2110.ciclano.io:1443/fundacao-2110/fundacao-2110/playlist.m3u8", ""],
    ["TV Padre Cícero", "Religião", "https://video01.logicahost.com.br/tvpadrecicero/tvpadrecicero/playlist.m3u8", ""],
    ["TV Passo Fundo", "Regionais", "https://5a57bda70564a.streamlock.net/tvpasso/tvpasso.sdp/playlist.m3u8", ""],
    ["TV Petrópolis", "Regionais", "https://video02.logicahost.com.br/tvpetropolis/tvpetropolis/playlist.m3u8", "tvpetropolis"],
    ["TV São Raimundo", "Regionais", "https://stmv1.voxtvhd.com.br/9030/9030/playlist.m3u8", ""],
    ["TV Séries", "Cultura e lazer", "https://stmv1.srvif.com/tvserie/tvserie/playlist.m3u8", ""],
    ["TV Terceiro Anjo", "Religião", "https://streamer1.streamhost.org/salive/GMI3anjoh/playlist.m3u8", ""],
    ["TV UFOP", "Cultura e lazer", "https://app.tvufop.com.br/hls/tvufop.m3u8", "tvufop"],
    ["TV Universal", "Religião", "https://644398c.ha.azioncdn.net/primary/tvuniversal_480p.sdp/playlist.m3u8", ""],
    ["TV Vila Real", "Regionais", "https://cdn.jmvstream.com/w/LVW-10841/LVW10841_mT77z9o2cP/playlist.m3u8", ""],
    ["TV Zoom", "Regionais", "https://cdn.jmvstream.com/w/LVW-9730/LVW9730_LmUwslM8jt/playlist.m3u8", ""],
    ["TV+Pet", "Cultura e lazer", "https://stmv5.samcast.com.br/tvmaispet6354/tvmaispet6354/playlist.m3u8", "tvpet"],
    ["TVCOM Maceió", "Regionais", "https://srv5.zcast.com.br/tvcommaceio/tvcommaceio/playlist.m3u8", ""],
    ["TVLatinaSat", "Cultura e lazer", "https://www.latinasat.com.br/hls/live/stream/index.m3u8", "tvlatinasat"],
    ["TVNBN", "Regionais", "https://cdn.jmvstream.com/w/LVW-8410/LVW8410_uiZOVm6vz1/playlist.m3u8", ""],
    ["TVideoNews", "Notícias", "https://video01.logicahost.com.br/tvideonews/tvideonews/playlist.m3u8", ""],
    ["TVitape", "Regionais", "https://stream01.msolutionbrasil.com.br/hls/tvitape/live.m3u8", ""],
    ["+MaisUm", "Cultura e lazer", "https://stream.ichibansys.com:3230/hybrid/play.m3u8", ""],
    ["Adesso TV", "Regionais", "https://cdn.jmvstream.com/w/LVW-9715/LVW9715_12B26T62tm/playlist.m3u8", ""],
    ["Amazon Sat", "Abertos", "https://amazonsat.brasilstream.com.br/hls/amazonsat/index.m3u8", ""],
    ["Angel TV Português", "Religião", "https://janya-digimix.akamaized.net/vglive-sk-382409/portuese/ngrp:angelportuguese_all/playlist.m3u8", ""],
    ["Araruna TV", "Regionais", "https://video05.logicahost.com.br/ararunatv/ararunatv/playlist.m3u8", ""],
    ["Aratu On", "Abertos", "https://cdn.live.br1.jmvstream.com/w/LVW-9359/LVW9359_XSyReL0QVf/playlist.m3u8", ""],
    ["Blitstv", "Regionais", "https://stmv1.transmissaodigital.com/blitstv/blitstv/playlist.m3u8", ""],
    ["Catve2", "Regionais", "https://5b33b873179a2.streamlock.net:1443/catve2/catve2/playlist.m3u8", ""],
    ["Catve FM", "Cultura e lazer", "https://5b33b873179a2.streamlock.net:1443/radiocamera/livestream/playlist.m3u8", ""],
    ["Catve Master TV", "Regionais", "https://5b33b873179a2.streamlock.net:1443/mastertv/livestream/playlist.m3u8", ""],
    ["Chroma TV", "Cultura e lazer", "https://5c483b9d1019c.streamlock.net/8054/8054/playlist.m3u8", ""],
    ["Classique TV", "Cultura e lazer", "https://stmv1.srvif.com/classique/classique/playlist.m3u8", ""],
    ["Conecta Mais TV", "Regionais", "https://adylnet.streampool.net/10324/live/hls/Conecta/index.m3u8", ""],
    ["ConecTV Brasil", "Regionais", "https://stream01.msolutionbrasil.com.br/hls/conectv/live.m3u8", ""],
    ["Conexão TV", "Regionais", "https://5ffab78b24f94.streamlock.net/conexaotv/conexaotv/playlist.m3u8", ""],
    ["Demais TV", "Regionais", "https://stmv1.samcast.com.br/demaistv6503/demaistv6503/playlist.m3u8", ""],
    ["Despertar TV", "Religião", "https://br.conectmy.com.br/DespertarTV/index.m3u8", ""],
    ["ElyTV", "Regionais", "https://stmv1.srvsite.com/ely/ely/playlist.m3u8", ""],
    ["EUTV", "Regionais", "https://srt01.logicahost.com.br/kc_eutv/index.m3u8", ""],
    ["FIFA+ Brasil", "Esportes", "https://e3be9ac5.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/TEctYnJfRklGQVBsdXNQb3J0dWd1ZXNlX0hMUw/playlist.m3u8", ""],
    ["Fonte TV", "Religião", "https://59fb88a1b1108.streamlock.net/fonte/_definst_/fontetv/chunklist_w1224511652.m3u8", ""],
    ["Gospel Movie TV", "Cultura e lazer", "https://stmv1.srvif.com/gospelf/gospelf/playlist.m3u8", ""],
    ["ISTV", "Abertos", "https://stmv1.srvstm.com/sistema7933/sistema7933/playlist.m3u8", ""],
    ["J3NEWS TV", "Notícias", "https://video01.brascast.com/d92ebb4f/d92ebb4f/playlist.m3u8", ""],
    ["Kuriakos Kids", "Cultura e lazer", "https://w2.manasat.com/kkids/smil:kkids.smil/playlist.m3u8", ""],
    ["Loading", "Cultura e lazer", "https://stmv1.srvif.com/loadingtv/loadingtv/playlist.m3u8", ""],
    ["MyTime Movie Network", "Cultura e lazer", "https://appletree-mytime-samsungbrazil.amagi.tv/playlist.m3u8", ""],
    ["NERY TV", "Regionais", "https://stmv8.samcast.com.br/neryfm/neryfm/playlist.m3u8", ""],
    ["NTV", "Regionais", "https://cdn.livespanel.com/nossatv/nossatv/playlist.m3u8", ""],
    ["Plena TV", "Regionais", "https://cdn.jmvstream.com/w/LVW-9591/LVW9591_PmXtgATnaS/playlist.m3u8", ""],
    ["Plenitude TV", "Religião", "https://strv.painelvox.top/plenitude/plenitude/playlist.m3u8", ""],
    ["Rede NGT", "Abertos", "https://isaocorp.cloudecast.com/ngt/index.m3u8", ""],
    ["REDE SBC", "Abertos", "https://video01.brascast.com/rede1250/rede1250/playlist.m3u8", ""],
    ["SOU TV", "Regionais", "https://video10.logicahost.com.br/soutv/soutv/playlist.m3u8", ""],
    ["STZ TV", "Regionais", "https://cdn.live.br1.jmvstream.com/webtv/AVJ-12952/playlist/playlist.m3u8", ""],
    ["TCM 10 HD", "Regionais", "https://live.tcm10.com.br/tcm10hd/stream.m3u8", ""],
    ["TELE 6", "Regionais", "https://183.giatvcdn.com/ssh101/ssh101/tele6/playlist.m3u8", ""],
    ["TV Mega Brejo HD", "Regionais", "https://video11.logicahost.com.br/megabrejo/megabrejo/playlist.m3u8", ""],
    ["UMA TV", "Regionais", "https://umatv.nuvemplay.live/hls/stream.m3u8", ""],
    ["VEJA+ TV", "Notícias", "https://gpa-vja.otteravision.com/gpa/vja/vja.m3u8", ""],
    ["TV Câmara", "Notícias", "https://stream3.camara.gov.br/tv1/manifest.m3u8", ""],
    ["Red Bull TV BR", "Esportes", "https://d03ae6b5c6724c24867e97a3dc04934a.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-1026-WORBBRPTFAST-WHALETVPLUS/1026/hls/master/playlist.m3u8", ""]
  ];

  liveChannels.push(...johnflixTV);
  const networkNames = ['SBT','Record','TV Cultura','RedeTV!','Band'];
  let stopLive;
  function renderLive(container) {
    playerLibrary(hlsUrl);
    const key = 'jf.tv.favorites';
    let favorites = new Set();
    try { favorites = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
    const star = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1Z"/></svg>';
    const recentKey = 'jf.tv.recent';
    let recent = [];
    try { recent = JSON.parse(localStorage.getItem(recentKey) || '[]').filter(n => liveChannels.some(c => c[0] === n)); } catch {}
    const networkFor = name => {
      if (name === 'Cultura Fast') return 'TV Cultura';
      if (name === 'Rede TV! Mais') return 'RedeTV!';
      return networkNames.find(net => name === net || name.startsWith(net + ' '));
    };
    const networks = networkNames.map(net => [net,liveChannels.flatMap(([name],i) =>
      networkFor(name) === net ? [[name,i,'No JohnFlix']] : [])]).filter(([,items])=>items.length > 1);
    const presets = ['CazéTV','SBT Interior','TV Cultura','Record SP','SBT News','RedeTV! Paraná','Red Bull TV BR','VEJA+ TV','TV Câmara']
      .map(n => liveChannels.findIndex(c => c[0] === n)).filter(i => i >= 0);
    function mark(i) {
      const [name,,,logo] = liveChannels[i];
      const label = name.replace(/^TV /,'').split(' ')[0].slice(0,6);
      return `<span class="tv-mark" aria-hidden="true" style="--h:${(i*47+248)%360}">${logo ? `<img src="/channels/${logo}.webp" alt="">` : escapeHtml(label)}</span>`;
    }
    container.innerHTML = `<section class="live-tv">
      <header><h1>TV ao vivo</h1><span>${liveChannels.length} canais</span></header>
      <div class="live-layout">
        <div class="tv-stage">
          <div class="live-screen"></div>
          <div class="tv-failure" hidden>
            <strong>Não foi possível abrir o sinal</strong>
          </div>
          <div class="live-info">
            <div class="tv-identity"></div>
            <div><strong></strong><div class="tv-meta"><span role="status"></span><small></small></div></div>
            <button hidden class="chip">Reconectar</button>
            <div class="tv-step">
              <button aria-label="Canal anterior" title="Canal anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
              <button aria-label="Próximo canal" title="Próximo canal"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
            </div>
            <button class="tv-star">${star}</button>
          </div>
          <div class="tv-shortcuts"><h2>Acesso rápido</h2><div>${presets.map(i=>`<button data-channel="${i}">${mark(i)}<span>${escapeHtml(liveChannels[i][0])}</span></button>`).join('')}</div></div>
        </div>
        <aside class="tv-browser" aria-label="Guia de canais">
          <div class="tv-guide-head"><h2>Guia de canais</h2><button>Ver atual</button></div>
          <label><svg width="19"  height="19" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" aria-label="Buscar canal" placeholder="Buscar canal ou número"></label>
          <div class="tv-filters">${['Todos','Favoritos','Recentes'].map(cat=>`<button>${cat}</button>`).join('')}</div>
          <div class="tv-sort"><select aria-label="Filtrar por categoria"><option value="">Todas as categorias</option>${[...new Set(liveChannels.map(c=>c[1]))].sort().map(x=>`<option>${x}</option>`).join('')}</select><button class="tv-locate">Ver atual</button><span aria-live="polite"></span></div>
          <div class="tv-networks" hidden>
            ${networks.map(([net,items])=>`<details><summary>${net}<small>${items.length} opções</small></summary>
              ${items.map(([name,i,kind])=>`<button data-channel="${i}">${name}<small>${kind}</small></button>`).join('')}
            </details>`).join('')}
            <p hidden>Nenhuma rede encontrada.</p>
          </div>
          <div class="live-guide">${liveChannels.map(([name,genre],i)=>`<div class="tv-row">
            <button data-channel="${i}"><b>${String(i+1).padStart(2,'0')}</b>${mark(i)}<span>${escapeHtml(name)}<small>${genre}</small></span></button>
            <button class="tv-star">${star}</button>
          </div>`).join('')}<div class="ntc-inline-list"></div><button class="ntc-more chip" hidden>Carregar mais canais</button><p hidden></p></div>
        </aside>
      </div></section>`;
    const find = selector => container.querySelector(selector);
    const screen = find('.live-screen');
    const status = find('.tv-meta [role=status]');
    const quality = find('.tv-meta small');
    const retry = find('.live-info .chip');
    const query = find('.tv-browser input');
    const rows = [...container.querySelectorAll('.tv-row')];
    const tabs = [...container.querySelectorAll('.tv-filters button')];
    const buttons = container.querySelectorAll('[data-channel]');
    let category = 'Todos', current = 0;
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    function syncStar(btn,i) {
      const name = liveChannels[i][0];
      const saved = favorites.has(name);
      btn.setAttribute('aria-pressed',String(saved));
      btn.title = (saved ? 'Remover dos favoritos • ' : 'Favoritar • ') + name;
      btn.setAttribute('aria-label',btn.title);
      btn.onclick = () => {
        if (saved) favorites.delete(name); else favorites.add(name);
        try { localStorage.setItem(key, JSON.stringify([...favorites])); } catch {}
        filterGuide();
      };
    }
    const genreSelect = find('.tv-sort select');
    const failure = find('.tv-failure');
    const guide = find('.live-guide');
    const access = [...container.querySelectorAll('.tv-access button')];
    const regional = find('.tv-networks');
    const groups = [...regional.querySelectorAll('details')];
    const ntcList = find('.ntc-inline-list');
    const ntcMore = find('.ntc-more');
    let catalog = [], loadingCatalog = false, matches = [], ntcLimit = 60, selectedNTC = null, generation = 0;
    function renderNTC(reset = true) {
      if (reset) ntcLimit = 60;
      ntcList.replaceChildren();
      const slice = matches.slice(0, ntcLimit);
      slice.forEach(([id, name, genre, logo], idx) => {
        const row = document.createElement('div');
        row.className = 'tv-row ntc-row';
        const btn = document.createElement('button');
        btn.dataset.ntc = id;
        btn.setAttribute('aria-pressed', String(selectedNTC?.[0] === id));
        const clean = name.replace(/^(?:BR|PT|US|ES|UK)\s*:\s*/i, '');
        const low = normalize(clean);
        const logoKey = /sbt\s*news/.test(low) ? 'sbtnews' : /sbt/.test(low) ? 'sbtnacional' : /record/.test(low) ? 'recordtvsaopaulo' : /cultura/.test(low) ? 'tvcultura' : /redetv/.test(low) ? 'redetvmais' : /rede\s*brasil/.test(low) ? 'redebrasil' : /rede\s*minas/.test(low) ? 'redeminas' : /a\s*critica/.test(low) ? 'tvacritica' : /times\s*brasil/.test(low) ? 'timesbrasil' : '';
        const label = clean.replace(/^TV /i, '').split(/\s+/)[0].slice(0, 6);
        const remote = String(logo || '').replace(/^tmdb:/, 'https://image.tmdb.org/t/p/w154/').replace(/^ntc:/, 'https://ntcstudios.com.br/');
        const logoSrc = logoKey ? `/channels/${logoKey}.webp` : remote;
        const markHtml = `<span class="tv-mark" aria-hidden="true" style="--h:${((liveChannels.length + idx) * 47 + 248) % 360}">${logoSrc ? `<img src="${escapeHtml(logoSrc)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" onerror="this.replaceWith(document.createTextNode('${escapeHtml(label)}'))">` : escapeHtml(label)}</span>`;
        btn.innerHTML = `<b>${String(liveChannels.length + idx + 1).padStart(2, '0')}</b>${markHtml}<span>${escapeHtml(clean)}<small>${escapeHtml(genre)}</small></span>`;
        warmOnIntent(btn, () => lookupNTC(id).catch(() => {}));
        btn.onclick = () => playNTC([id, name, genre]);
        const starBtn = document.createElement('button');
        starBtn.className = 'tv-star';
        starBtn.innerHTML = star;
        const saved = favorites.has(name);
        starBtn.setAttribute('aria-pressed', String(saved));
        starBtn.title = (saved ? 'Remover dos favoritos • ' : 'Favoritar • ') + name;
        starBtn.setAttribute('aria-label', starBtn.title);
        starBtn.onclick = () => {
          if (favorites.has(name)) favorites.delete(name); else favorites.add(name);
          try { localStorage.setItem(key, JSON.stringify([...favorites])); } catch {}
          filterGuide();
        };
        row.append(btn, starBtn);
        ntcList.append(row);
      });
      ntcMore.hidden = matches.length <= ntcLimit;
      if (!ntcMore.hidden) ntcMore.textContent = `Carregar mais (${(matches.length - ntcLimit).toLocaleString('pt-BR')} restantes)`;
    }
    ntcMore.onclick = () => { ntcLimit += 60; renderNTC(false); };
    function filterNTC(term) {
      if (!catalog.length) { matches = []; ntcList.replaceChildren(); ntcMore.hidden = true; return 0; }
      matches = catalog.filter(([, name, genre]) =>
        (!genreSelect.value || genre === genreSelect.value) &&
        (category === 'Todos' || (category === 'Recentes' ? recent.includes(name) : favorites.has(name))) &&
        (!term || normalize(name + ' ' + genre).includes(term))
      );
      renderNTC(true);
      return matches.length;
    }
    async function loadNTC() {
      if (catalog.length || loadingCatalog) return;
      loadingCatalog = true;
      try {
        const r = await fetch('/ntc-tv.json?v=1');
        if (!r.ok) throw new Error();
        catalog = await r.json();
        const existing = new Set([...genreSelect.options].map(o => o.value));
        [...new Set(catalog.map(c => c[2]))].sort((a, b) => a.localeCompare(b, 'pt-BR')).forEach(g => {
          if (!existing.has(g)) genreSelect.add(new Option(g, g));
        });
        filterGuide();
      } catch {}
      finally { loadingCatalog = false; }
    }
    loadNTC();
    const ntcLookups = new Map();
    function warmOnIntent(button, warm) {
      if (navigator.connection?.saveData) return;
      let timer;
      const schedule = () => { clearTimeout(timer); timer = setTimeout(warm, 160); };
      const cancel = () => clearTimeout(timer);
      button.addEventListener('pointerenter', schedule);
      button.addEventListener('pointerleave', cancel);
      button.addEventListener('focus', schedule);
      button.addEventListener('blur', cancel);
      button.addEventListener('pointerdown', () => { cancel(); warm(); });
      button.addEventListener('click', cancel);
    }
    function lookupNTC(id, retry = false) {
      const cached = ntcLookups.get(id);
      if (!retry && cached?.expires > Date.now()) return cached.promise;
      const api = 'https://ntcstudios.com.br/ntctv/stream/tv/' + encodeURIComponent(id) + '.json';
      const proxy = '/.netlify/functions/api/ntc-proxy?url=' + encodeURIComponent(api);
      const entry = { expires: Date.now() + 15000 };
      const read = async url => {
        const response = await fetch(url, { signal: AbortSignal.timeout(4500), cache: 'no-store' });
        if (!response.ok) throw new Error('Channel lookup failed');
        const data = await response.json();
        if (!data.streams?.some(s => /\.m3u8(?:[?#]|$)/i.test(s?.url))) throw new Error('No HLS');
        return data;
      };
      // Only share the channel directory entry. Always load the current live playlist.
      entry.promise = (retry ? read(proxy) : read(api).catch(() => read(proxy))).catch(error => {
        if (ntcLookups.get(id) === entry) ntcLookups.delete(id);
        throw error;
      });
      if (ntcLookups.size >= 12) ntcLookups.delete(ntcLookups.keys().next().value);
      ntcLookups.set(id, entry);
      return entry.promise;
    }
    async function playNTC(entry, attempt = 0) {
      const token = ++generation;
      stopLive?.();
      selectedNTC = entry;
      const [id, name] = entry;
      screen.replaceChildren();
      failure.hidden = true;
      retry.hidden = true;
      retry.onclick = () => playNTC(entry, 0);
      quality.textContent = '';
      variation.hidden = true;
      find('.live-info .tv-star').hidden = false;
      find('.live-info strong').textContent = name;
      find('.tv-identity').textContent = 'NTC';
      status.textContent = attempt ? 'Tentando servidor alternativo…' : 'Conectando…';
      buttons.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
      ntcList.querySelectorAll('button[data-ntc]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.ntc === id)));
      const abort = new AbortController();
      stopLive = () => { abort.abort(); stopLive = null; };
      try {
        const { streams } = await lookupNTC(id, attempt > 0);
        if (token !== generation || abort.signal.aborted) return;
        const valid = (streams || []).filter(x => x && /^https?:\/\//i.test(x.url));
        const urls = [...new Set(valid.map(x => x.url).filter(url => /\.m3u8(?:[?#]|$)/i.test(url)))];
        if (!urls.length) throw new Error();
        const connect = index => {
          if (token !== generation) return;
          const playUrl = '/.netlify/functions/api/ntc-proxy?url=' + encodeURIComponent(urls[index]);
          const next = index + 1 < urls.length ? () => connect(index + 1)
            : !attempt && urls.length === 1 ? () => playNTC(entry, 1) : null;
          playVideo(playUrl, name, false, index, next, true);
        };
        connect(0);
      } catch {
        if (abort.signal.aborted || token !== generation) return;
        ntcLookups.delete(id);
        status.textContent = 'Sinal indisponível';
        failure.hidden = false;
        retry.hidden = false;
      }
    }
    function displayAccess() {
      regional.hidden = true;
      guide.hidden = find('.tv-sort').hidden = find('.tv-filters').hidden = false;
      query.placeholder = 'Buscar canal ou número';
      find('.tv-locate').hidden = false;
    }
    access.forEach((btn,i)=>btn.onclick=()=>{
      query.value = '';
      displayAccess(i);
      filterGuide();
      regional.scrollTop = guide.scrollTop = 0;
    });
    const steps = container.querySelectorAll('.tv-step button');
    const variation = document.createElement('button');
    variation.className = 'tv-variation';
    variation.textContent = 'Ver variações';
    variation.onclick = () => {
      displayAccess(true);
      query.value = networkFor(liveChannels[current][0]) || '';
      filterGuide();
      regional.scrollTop = 0;
    };
    find('.tv-meta').append(variation);
    let visible = [];
    function reveal(i) {
      const row = rows[i];
      guide.scrollTop = row.getBoundingClientRect().top - guide.getBoundingClientRect().top + guide.scrollTop - (guide.clientHeight - row.clientHeight)/2;
    }
    function resetGuide() {
      if (selectedNTC && catalog) {
        query.value = ntcCategory.value = '';
        displayAccess(2);
        page = Math.floor(catalog.indexOf(selectedNTC)/size);
        showPage();
        ntcList.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
        return;
      }
      displayAccess(false);
      category = 'Todos';
      genreSelect.value = query.value = '';
      filterGuide();
      reveal(current);
    }
    find('.tv-guide-head button').onclick = find('.tv-locate').onclick = resetGuide;
    genreSelect.onchange = () => { filterGuide(); guide.scrollTop = 0; };
    steps.forEach((btn,j) => btn.onclick = () => {
      if (!ntc.hidden && matches.length) {
        const at = matches.indexOf(selectedNTC);
        const next = at < 0 ? 0 : (at + (j ? 1 : -1) + matches.length) % matches.length;
        page = Math.floor(next/size);
        showPage();
        playNTC(matches[next]);
        return;
      }
      if (!visible.length) return;
      const at = visible.indexOf(current);
      const next = visible[at < 0 ? (j ? 0 : visible.length-1) : (at + (j ? 1 : -1) + visible.length) % visible.length];
      tune(next);
      reveal(next);
    });
    function filterGuide() {
      const term = normalize(query.value.trim()).replace(/^ca[sz]e\s*tv$/, 'cazetv');
      groups.forEach((group,i) => {
        const [net,items] = networks[i];
        const entries = [...group.querySelectorAll('a,button')];
        entries.forEach((entry,j) => {
          entry.hidden = !normalize(net + ' ' + items[j][0]).includes(term);
        });
        group.hidden = entries.every(entry=>entry.hidden);
        if (!regional.hidden) group.open = !!term && !group.hidden;
      });
      regional.lastElementChild.hidden = groups.some(group => !group.hidden);
      if (!regional.hidden) return;
      let count = 0;
      rows.forEach((row,i) => {
        const [name,genre] = liveChannels[i];
        const match = (!genreSelect.value || genreSelect.value === genre) &&
          (category === 'Todos' || (category === 'Recentes' ? recent.includes(name) : favorites.has(name)));
        row.style.order = category === 'Recentes' ? recent.indexOf(name) : i;
        row.hidden = !match || !(normalize(name+' '+genre).includes(term) || Number(term) === i+1);
        if (!row.hidden) count++;
        syncStar(row.querySelector('.tv-star'),i);
      });
      syncStar(find('.live-info .tv-star'),current);
      tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.textContent===category)));
      const ntcCount = filterNTC(term);
      const totalCount = count + ntcCount;
      const empty = find('.live-guide p');
      visible = rows.map((row,i) => i).filter(i => !rows[i].hidden).sort((a,b) => rows[a].style.order - rows[b].style.order);
      steps.forEach(btn => btn.disabled = !count || (count === 1 && visible[0] === current));
      find('.tv-sort span').textContent = totalCount.toLocaleString('pt-BR') + (totalCount === 1 ? ' canal' : ' canais');
      empty.hidden = totalCount > 0;
      empty.textContent = category === 'Favoritos' && !favorites.size ? 'Toque na estrela para salvar seus canais.' : 'Nenhum canal encontrado.';
    }
    tabs.forEach(tab=>tab.onclick = () => {
      category = tab.textContent;
      genreSelect.value = query.value = '';
      find('.live-guide').scrollTop = 0;
      filterGuide();
    });
    query.oninput = () => {
      const text = normalize(query.value.trim());
      if (text.length >= 3 && regional.hidden && networks.some(([net])=>normalize(net) === text)) displayAccess(true);
      filterGuide();
      guide.scrollTop = regional.scrollTop = 0;
    };
    const connections = new Map();
    function preconnectChannel(url) {
      if (!/^https:\/\//.test(url)) return;
      const origin = new URL(url).origin;
      if (connections.has(origin)) return;
      const link = document.createElement('link');
      link.rel = 'preconnect';
      link.crossOrigin = 'anonymous';
      link.href = origin;
      document.head.append(link);
      connections.set(origin, link);
      setTimeout(() => { link.remove(); connections.delete(origin); }, 10000);
    }
    if (!navigator.connection?.saveData) preconnectChannel('https://ntcstudios.com.br');
    buttons.forEach(btn => {
      const index = Number(btn.dataset.channel);
      const url = liveChannels[index][2];
      warmOnIntent(btn, () => preconnectChannel(url.startsWith('UC') ? 'https://www.youtube.com' : url));
      btn.onclick = () => tune(index);
    });
    async function tune(index, automatic = false, attempt = 0) {
      generation++;
      selectedNTC = null;
      find('.live-info .tv-star').hidden = false;
      stopLive?.();
      displayAccess(false);
      current = index;
      variation.hidden = !networkFor(liveChannels[index][0]);
      failure.hidden = true;
      filterGuide();
      const [name,,url] = liveChannels[index];
      buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.channel)===index)));
      find('.tv-identity').innerHTML = mark(index);
      find('.live-info strong').textContent = name;
      syncStar(find('.live-info .tv-star'),index);
      quality.textContent = '';
      retry.hidden = true;
      retry.onclick = () => tune(index);
      if (url.startsWith('UC')) {
        const controller = new AbortController();
        const frame = document.createElement('iframe');
        const origin = 'https://www.youtube.com';
        let handshake, ready = false;
        frame.title = name;
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        screen.replaceChildren();
        status.textContent = 'Conectando…';
        function handlePlayer(event) {
          if (event.origin !== origin || event.source !== frame.contentWindow) return;
          let message;
          try { message = JSON.parse(event.data); } catch { return; }
          if (message.event === 'onReady' || message.event === 'initialDelivery') {
            ready = true;
            clearInterval(handshake);
          }
          if (message.event === 'onError') {
            if (!attempt) return tune(index,automatic,1);
            status.textContent = 'Transmissão indisponível';
            retry.hidden = false;
          }
          if (message.event === 'onStateChange' && message.info === 1) {
            retry.hidden = true;
            status.textContent = 'Em reprodução';
            recent = [name,...recent.filter(n => n !== name)].slice(0,12);
            try { localStorage.setItem(recentKey,JSON.stringify(recent)); } catch {}
          }
        }
        window.addEventListener('message',handlePlayer);
        stopLive = () => {
          controller.abort();
          clearInterval(handshake);
          window.removeEventListener('message',handlePlayer);
          frame.remove();
          stopLive = null;
        };
        let embed = 'live_stream?channel=' + url;
        if (!attempt) try {
          const response = await fetch('/.netlify/functions/tv-addon/stream/tv/' + url + '.json',
            {signal: AbortSignal.any([controller.signal,AbortSignal.timeout(2200)])});
          const id = (await response.json()).streams?.[0]?.ytId;
          if (/^[a-zA-Z0-9_-]{11}$/.test(id || '')) embed = id + '?rel=0';
        } catch { /* Use the channel's live embed when the addon is offline. */ }
        if (controller.signal.aborted) return;
        frame.onload = () => {
          if (controller.signal.aborted) return;
          const send = data => frame.contentWindow.postMessage(JSON.stringify(data),origin);
          send({event:'listening'});
          let tries = 0;
          handshake = setInterval(() => {
            if (ready || ++tries > 12) return clearInterval(handshake);
            send({event:'listening'});
          }, 350);
          for (const key of ['onError','onStateChange']) send({event:'command',func:'addEventListener',args:[key]});
        };
        frame.src = origin + '/embed/' + embed + '&playsinline=1&autoplay=1&enablejsapi=1&mute=' + Number(automatic || attempt > 0) + '&origin=' + encodeURIComponent(location.origin);
        screen.append(frame);
        status.textContent = 'Player oficial';
        retry.hidden = false;
        return;
      }
      playVideo(url,name,automatic,attempt,muted=>tune(index, muted, 1),false);
    }
    async function playVideo(url,name,automatic,attempt,reconnectChannel,isNTC) {
      const video = document.createElement('video');
      video.controls = video.playsInline = true;
      video.muted = automatic;
      video.setAttribute('aria-label', name);
      screen.replaceChildren(video);
      let hls, timer, reconnect, stopped = false, recovered = false, recorded = false;
      stopLive = () => {
        stopped = true;
        clearTimeout(timer);
        clearTimeout(reconnect);
        hls?.destroy();
        video.removeAttribute('src');
        video.load();
        stopLive = null;
      };
      const fail = () => {
        if (stopped) return;
        const muted = video.muted;
        stopLive();
        if (reconnectChannel && (isNTC ? !recorded : !attempt)) {
          status.textContent = 'Reconectando…';
          reconnect = setTimeout(() => reconnectChannel(muted), isNTC ? 100 : 1200);
          stopLive = () => { clearTimeout(reconnect); stopLive = null; };
          return;
        }
        failure.hidden = false;
        status.textContent = 'Sinal indisponível';
        retry.hidden = false;
      };
      function update(text, pending = false) {
        if (stopped) return;
        clearTimeout(timer);
        status.textContent = text;
        if (pending) timer = setTimeout(fail, 25000);
      }
      video.onplaying = () => {
        if (stopped) return;
        if (isNTC) recorded = true;
        if (!recorded && !isNTC) {
          recorded = true;
          recent = [name,...recent.filter(n => n !== name)].slice(0,12);
          try { localStorage.setItem(recentKey, JSON.stringify(recent)); } catch {}
          filterGuide();
        }
        update('● Ao vivo');
        quality.textContent = video.videoHeight ? video.videoHeight + 'p' : '';
      };
      video.onresize = () => { if (!stopped && video.videoHeight) quality.textContent = video.videoHeight + 'p'; };
      video.onwaiting = () => update('Carregando…', true);
      video.onpause = () => update('Pausado');
      video.onerror = fail;
      update('Conectando…', true);
      const native = video.canPlayType('application/vnd.apple.mpegurl');
      if (native && (!window.MediaSource || /Apple/.test(navigator.vendor))) video.src = url;
      else {
        if (!window.Hls) await playerLibrary(hlsUrl);
        if (stopped) return;
        if (!window.Hls?.isSupported()) {
          if (!native) return fail();
          video.src = url;
        } else {
        hls = new Hls({
          liveSyncDurationCount: isNTC ? 5 : 3,
          backBufferLength: 30, maxBufferLength: 45, maxMaxBufferLength: 90,
          maxBufferHole: 0.2, maxLiveSyncPlaybackRate: 1,
          startFragPrefetch: true, manifestLoadingTimeOut: 10000,
          fragLoadingTimeOut: 16000, fragLoadingMaxRetry: 6,
          fragLoadingRetryDelay: 500, enableWorker: true
        });
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (stopped || !data.fatal) return;
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered) {
            recovered = true;
            update('Recuperando sinal…', true);
            hls.recoverMediaError();
          } else fail();
        });
        hls.loadSource(url);
        hls.attachMedia(video);
        }
      }
      video.play().catch(err => {
        if (err.name === 'NotAllowedError') update('Toque em reproduzir');
        else if (err.name !== 'AbortError') fail();
      });
    }
    filterGuide();
    const last = liveChannels.findIndex(c => c[0] === recent[0]);
    tune(last >= 0 ? last : 1, true);
    reveal(current);
  }

  function renderCatalogRows() {
    const container = el.catalogContainer;
    rowObserver?.disconnect();
    const filter = state.activeFilter;
    const all = filter === 'all';
    const categories = ['movie', 'series'].includes(filter);
    const searching = !el.searchSection.classList.contains('hidden');
    const heading = $('libraryHeading');
    heading.replaceChildren();
    heading.classList.toggle('hidden', !categories || searching);
    el.heroBanner.classList.toggle('hidden', !all || searching);
    el.homeSuggestionsBar.classList.toggle('hidden', !all || searching);
    document.body.classList.toggle('subpage', !all || searching);
    document.querySelectorAll('.nav-link').forEach((b) => {
      const active = b.dataset.filter === filter;
      b.classList.toggle('active', active);
      if (active) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    renderContinueWatching();
    const existing = state.catalogRows[0] === selection.row && all && !state.isVaultMode && container.dataset.view === 'all'
      && container.querySelector('[data-row="editorial"]');
    if (filter === 'live' && container.querySelector('.live-tv')) return;
    stopLive?.();
    container.dataset.view = filter;
    container.replaceChildren();
    if (filter === 'live') return renderLive(container);
    if (filter === 'explore') return renderExploreView();
    if (filter === 'mylist') return renderMyListHub();
    if (filter === 'customize') return renderCustomizeSection();
    let rows = state.catalogRows;
    if (categories) {
      rows = rows.filter((r) => r.type === filter || r.id === 'editorial')
        .map((r) => ({ ...r, items: r.items.filter((item) => item.type === filter) })).filter((r) => r.items.length);
      const groups = { all: 'Todos', trending: 'Em alta', recent: 'Recentes', acclaimed: 'Aclamados', action: 'Ação', scifi: 'Ficção científica', animation: 'Animação', horror: 'Terror', drama: 'Drama', crime: 'Crime', comedy: 'Comédia', romance: 'Romance', mystery: 'Mistério', history: 'História', documentary: 'Documentários' };
      const keys = Object.keys(groups).filter((key) => key === 'all' || rows.some((row) => row.category === key));
      const category = keys.includes(state.activeHomeCategory) ? state.activeHomeCategory : 'all';
      heading.innerHTML = `<h1>${filter === 'movie' ? 'Filmes' : 'Séries'}</h1><div class="chips">${keys.map((key) => `<button data-cat="${key}" class="chip ${category === key ? 'active' : ''}">${groups[key]}</button>`).join('')}</div>`;
      heading.querySelectorAll('[data-cat]').forEach((btn) => btn.onclick = () => {
        state.activeHomeCategory = btn.dataset.cat;
        renderCatalogRows();
        heading.querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
      });
      if (category !== 'all') rows = rows.filter((row) => row.category === category);
      else rows.sort((a, b) => (a.id === 'editorial') - (b.id === 'editorial'));
    }
    rows.forEach((row, index) => {
      const rail = row.id === 'editorial' && existing ? existing : createRail(row, index === 0);
      container.appendChild(rail);
    });
    if (!state.isVaultMode && state.catalogRows.length === 1) {
      const status = document.createElement('div');
      status.className = 'catalog-status';
      status.innerHTML = state.loading ? '<span class="spinner-purple"></span>Carregando catálogo…'
        : '<span>Não foi possível carregar o restante do catálogo.</span><button class="btn btn-glass btn-sm">Tentar novamente</button>';
      const retry = status.querySelector('button');
      if (retry) retry.onclick = loadHomeCatalog;
      container.appendChild(status);
    }
  }
  async function openRowMoreGrid(row) {
    const seq = ++searchSeq;
    enterSearchView('Catálogo');

    let currentItems = [...(row.items || [])];
    el.searchTitle.innerHTML = `${escapeHtml(row.title)} <span class="search-count-pill" id="rowMoreCount">${currentItems.length} títulos</span>`;
    const filterBar = document.getElementById('searchFilterBar');
    if (filterBar) {
      filterBar.innerHTML = `<span style="font-size:0.75rem;color:var(--text-muted);display:flex;align-items:center;gap:6px;"><span class="spinner-inline" id="rowMoreSpinner"></span> Carregando catálogo expandido...</span>`;
    }

    el.searchGrid.innerHTML = '';
    currentItems.forEach((item) => {
      el.searchGrid.appendChild(createMediaCard(item));
    });
    if (row.id === 'editorial' || row.isTop10) {
      filterBar.innerHTML = '';
      return;
    }

    try {
      const qParams = new URLSearchParams({
        id: row.id || '',
        type: row.type || 'movie',
        genre: row.genre || '',
        category: row.category || '',
        title: row.title || '',
        url: row.url || ''
      });
      const res = await fetch(`/api/catalog/more?${qParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (seq !== searchSeq) return;
        if (Array.isArray(data.items) && data.items.length > 0) {
          const seen = new Set(currentItems.map((i) => i.id));
          const newItems = data.items.filter((i) => !seen.has(i.id));
          newItems.forEach((item) => {
            currentItems.push(item);
            el.searchGrid.appendChild(createMediaCard(item));
          });
          const countEl = document.getElementById('rowMoreCount');
          if (countEl) countEl.textContent = `${currentItems.length} títulos`;
        }
      }
    } catch (e) {}

    if (seq === searchSeq && filterBar) filterBar.innerHTML = '';
  }

  function openTvChannelPickerModal() {
    let picker = document.getElementById('tvChannelPickerModal');
    if (!picker) {
      picker = document.createElement('div');
      picker.id = 'tvChannelPickerModal';
      picker.className = 'modal-backdrop';
      picker.innerHTML = `
        <div class="modal-card" style="max-width: 600px; max-height: 85vh; display: flex; flex-direction: column;">
          <div class="modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid rgba(255,255,255,0.08);">
            <h3 style="font-size: 1.1rem; font-weight: 800; color: #fff;">Selecionar Canais de TV</h3>
            <button id="closeTvPickerBtn" style="background:none;border:none;color:#fff;font-size:1.4rem;cursor:pointer;">&times;</button>
          </div>
          <div style="padding: 12px 20px; display: flex; gap: 8px;">
            <input type="text" id="tvPickerSearch" placeholder="Buscar canal..." style="flex:1; padding: 8px 12px; border-radius: 8px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color:#fff; font-size:0.85rem;" />
            <button id="tvPickerSelectAll" class="btn btn-sm btn-glass" style="font-size:0.75rem;">Todos</button>
            <button id="tvPickerDeselectAll" class="btn btn-sm btn-glass" style="font-size:0.75rem;">Limpar</button>
          </div>
          <div id="tvPickerList" style="flex: 1; overflow-y: auto; padding: 10px 20px; display: flex; flex-direction: column; gap: 6px;"></div>
          <div style="padding: 14px 20px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; justify-content: flex-end; gap: 10px;">
            <button id="tvPickerSaveBtn" class="btn btn-primary btn-sm">Salvar Preferências</button>
          </div>
        </div>
      `;
      document.body.appendChild(picker);
    }

    const savedHidden = new Set(JSON.parse(localStorage.getItem('johnflix_hidden_tv_channels') || '[]'));
    const allChannels = state.catalogRows.filter((r) => r.type === 'tv').flatMap((r) => r.items || []);
    const uniqueChannels = [];
    const seen = new Set();
    allChannels.forEach((c) => {
      if (!seen.has(c.id)) {
        seen.add(c.id);
        uniqueChannels.push(c);
      }
    });

    const listEl = picker.querySelector('#tvPickerList');
    const searchInput = picker.querySelector('#tvPickerSearch');

    const renderList = (filter = '') => {
      listEl.innerHTML = '';
      const filtered = uniqueChannels.filter((c) => !filter || c.name.toLowerCase().includes(filter.toLowerCase()));
      filtered.forEach((ch) => {
        const isSelected = !savedHidden.has(ch.id);
        const row = document.createElement('label');
        row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.03);cursor:pointer;';
        row.innerHTML = `
          <input type="checkbox" data-cid="${escapeHtml(ch.id)}" ${isSelected ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--purple-bright);" />
          <span style="font-size:0.86rem;color:#f1f5f9;flex:1;">${escapeHtml(ch.name)}</span>
          <span style="font-size:0.7rem;color:var(--accent-text);font-weight:700;">${isSelected ? 'Ativo' : 'Oculto'}</span>
        `;
        row.querySelector('input').addEventListener('change', (e) => {
          if (e.target.checked) savedHidden.delete(ch.id);
          else savedHidden.add(ch.id);
          row.querySelector('span:last-child').textContent = e.target.checked ? 'Ativo' : 'Oculto';
        });
        listEl.appendChild(row);
      });
    };

    searchInput.oninput = (e) => renderList(e.target.value.trim());
    picker.querySelector('#tvPickerSelectAll').onclick = () => {
      savedHidden.clear();
      renderList(searchInput.value.trim());
    };
    picker.querySelector('#tvPickerDeselectAll').onclick = () => {
      uniqueChannels.forEach((c) => savedHidden.add(c.id));
      renderList(searchInput.value.trim());
    };
    picker.querySelector('#closeTvPickerBtn').onclick = () => picker.classList.add('hidden');
    picker.onclick = (e) => { if (e.target === picker) picker.classList.add('hidden'); };
    picker.querySelector('#tvPickerSaveBtn').onclick = () => {
      localStorage.setItem('johnflix_hidden_tv_channels', JSON.stringify(Array.from(savedHidden)));
      picker.classList.add('hidden');
      renderCatalogRows();
      showToast('Lista de canais atualizada!');
    };

    renderList();
    picker.classList.remove('hidden');
  }

  const SWIPE_GENRE_MAP = [
    { id: 'acao', label: 'Ação', match: ['action', 'ação', 'acao', 'adventure', 'aventura'] },
    { id: 'scifi', label: 'Ficção Científica', match: ['sci-fi', 'science fiction', 'ficção', 'ficcao', 'fantasy', 'fantasia'] },
    { id: 'comedia', label: 'Comédia', match: ['comedy', 'comédia', 'comedia'] },
    { id: 'terror', label: 'Terror', match: ['horror', 'terror'] },
    { id: 'suspense', label: 'Suspense / Crime', match: ['thriller', 'mystery', 'crime', 'suspense', 'mistério'] },
    { id: 'drama', label: 'Drama', match: ['drama', 'biography', 'history'] },
    { id: 'romance', label: 'Romance', match: ['romance'] },
    { id: 'animacao', label: 'Animação', match: ['animation', 'animação', 'animacao', 'family', 'família'] },
    { id: 'doc', label: 'Documentário', match: ['documentary', 'documentário', 'documentario'] }
  ];

  function saveSwipeSeenIds() {
    try {
      const arr = Array.from(state.swipeSkippedIds).slice(-600);
      localStorage.setItem('johnflix_swipe_seen', JSON.stringify(arr));
    } catch (e) {}
  }

  async function ensureSwipeDeepDiscovery() {
    if (state.swipeDiscoveryLoading || state.swipeDiscoveryItems.length >= 160) return;
    state.swipeDiscoveryLoading = true;
    try {
      const genres = ['Action', 'Sci-Fi', 'Thriller', 'Comedy', 'Horror', 'Drama', 'Animation', 'Mystery', 'Romance', 'Adventure'];
      const picked = genres.sort(() => Math.random() - 0.5).slice(0, 4);
      const tasks = [];
      for (const g of picked) {
        const skip = Math.floor(Math.random() * 3) * 50;
        tasks.push(
          fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/genre=${encodeURIComponent(g)}&skip=${skip}.json`)
            .then((r) => r.json())
            .then((d) => (d?.metas || []).map((m) => ({
              id: m.id,
              type: 'movie',
              name: m.name,
              poster: m.poster || `https://images.metahub.space/poster/medium/${m.id}/img`,
              background: m.background || `https://images.metahub.space/background/large/${m.id}/img`,
              year: m.releaseInfo || m.year || '',
              imdbRating: m.imdbRating || '',
              description: m.description || '',
              genres: Array.isArray(m.genres) ? m.genres : [g],
              _rowCategory: g.toLowerCase(),
              _isDeepDiscovery: true
            })))
            .catch(() => [])
        );
        tasks.push(
          fetch(`https://v3-cinemeta.strem.io/catalog/series/top/genre=${encodeURIComponent(g)}&skip=${skip}.json`)
            .then((r) => r.json())
            .then((d) => (d?.metas || []).map((m) => ({
              id: m.id,
              type: 'series',
              name: m.name,
              poster: m.poster || `https://images.metahub.space/poster/medium/${m.id}/img`,
              background: m.background || `https://images.metahub.space/background/large/${m.id}/img`,
              year: m.releaseInfo || m.year || '',
              imdbRating: m.imdbRating || '',
              description: m.description || '',
              genres: Array.isArray(m.genres) ? m.genres : [g],
              _rowCategory: g.toLowerCase(),
              _isDeepDiscovery: true
            })))
            .catch(() => [])
        );
      }
      const batches = await Promise.all(tasks);
      const seen = new Set(state.swipeDiscoveryItems.map((i) => i.id));
      batches.flat().forEach((it) => {
        if (it && it.id && String(it.id).startsWith('tt') && !seen.has(it.id)) {
          seen.add(it.id);
          state.swipeDiscoveryItems.push(it);
        }
      });
    } catch (e) {
    } finally {
      state.swipeDiscoveryLoading = false;
    }
  }

  function getSwipePool() {
    ensureSwipeDeepDiscovery();

    // Exclude items already visible on the first screen of Home (Hero + Top 10 + Continue Watching) so TinderFlix shows fresh discoveries!
    const homeFeaturedIds = new Set([
      ...state.heroItems.map((i) => i.id),
      ...state.continueWatching.map((i) => i.id),
      ...state.myList.map((i) => i.id)
    ]);
    state.catalogRows.forEach((row) => {
      if (row.isTop10) {
        (row.items || []).forEach((it) => { if (it && it.id) homeFeaturedIds.add(it.id); });
      }
    });

    const seen = new Set();
    const allItems = [];

    // 1. Add deep discovery titles first (fresh titles not on home shelves)
    state.swipeDiscoveryItems.forEach((item) => {
      if (!item || !item.id || seen.has(item.id)) return;
      seen.add(item.id);
      allItems.push({ ...item, _isDeepDiscovery: true });
    });

    // 2. Add deeper items from catalog rows (skipping the first few obvious titles of each row unless needed)
    state.catalogRows.forEach((row) => {
      if (row.type === 'tv' || row.isTop10) return;
      (row.items || []).forEach((item, idx) => {
        if (!item || !item.id || seen.has(item.id)) return;
        seen.add(item.id);
        allItems.push({
          ...item,
          _rowCategory: row.category || '',
          _isDeepDiscovery: idx >= 5
        });
      });
    });

    // Build personalized affinity profile from Watchlist (myList) + Continue Watching (continueWatching) + playlists
    const playlistItems = state.playlists.flatMap((p) => p.items || []);
    const historySignals = [...state.continueWatching, ...state.myList, ...playlistItems];
    const genreWeights = {};
    const typeCounts = { movie: 0, series: 0 };
    const keywordBag = new Set();

    historySignals.forEach((sig, idx) => {
      if (!sig) return;
      const recencyBoost = idx < 5 ? 2.5 : 1.2;
      if (sig.type === 'series') typeCounts.series += recencyBoost;
      else if (sig.type === 'movie') typeCounts.movie += recencyBoost;

      const sigGenres = Array.isArray(sig.genres) ? sig.genres : [];
      sigGenres.forEach((g) => {
        const key = String(g || '').toLowerCase().trim();
        if (key) genreWeights[key] = (genreWeights[key] || 0) + 3 * recencyBoost;
      });
      if (sig._rowCategory) {
        const cat = String(sig._rowCategory).toLowerCase().trim();
        genreWeights[cat] = (genreWeights[cat] || 0) + 2 * recencyBoost;
      }
      String(sig.name || '')
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 4)
        .forEach((w) => keywordBag.add(w));
    });

    const filtered = allItems.filter((item) => {
      return !state.swipeSkippedIds.has(item.id) && !homeFeaturedIds.has(item.id);
    });

    filtered.forEach((item) => {
      if (state.swipeRandomOrder[item.id] === undefined) {
        state.swipeRandomOrder[item.id] = Math.random() * 14;
      }
      let score = state.swipeRandomOrder[item.id] + (item._isDeepDiscovery ? 6 : 0);

      if (historySignals.length > 0) {
        const itemGenres = Array.isArray(item.genres) ? item.genres : [];
        itemGenres.forEach((g) => {
          const key = String(g || '').toLowerCase().trim();
          if (genreWeights[key]) score += Math.min(8, genreWeights[key]);
        });
        const catKey = String(item._rowCategory || '').toLowerCase().trim();
        if (catKey && genreWeights[catKey]) score += Math.min(5, genreWeights[catKey]);

        if (item.type === 'series' && typeCounts.series > typeCounts.movie) score += 2;
        if (item.type === 'movie' && typeCounts.movie > typeCounts.series) score += 2;

        const descLower = String(item.description || '').toLowerCase();
        keywordBag.forEach((kw) => {
          if (descLower.includes(kw)) score += 1.5;
        });
      }

      score += (Number(item.imdbRating) || 7.0) * 0.25;
      item._affinityScore = score;
    });

    filtered.sort((a, b) => b._affinityScore - a._affinityScore);
    return filtered;
  }

  function renderMyListHub() {
    const hub = document.createElement('section');
    hub.className = 'mylist-hub-section';
    hub.innerHTML = `<div class="page-head"><h1>Minha lista</h1>
        <div class="chips">
          <button class="chip ${state.myListSubTab === 'watchlist' ? 'active' : ''}" data-subtab="watchlist">Salvos · ${state.myList.length}</button>
          <button class="chip ${state.myListSubTab === 'playlists' ? 'active' : ''}" data-subtab="playlists">Playlists · ${state.playlists.length}</button>
        </div>
      </div>
      <div class="mylist-hub-body" id="myListHubBody"></div>`;
    el.catalogContainer.appendChild(hub);
    hub.querySelectorAll('[data-subtab]').forEach((btn) => {
      btn.onclick = () => { state.myListSubTab = btn.dataset.subtab; renderCatalogRows(); };
    });

    const body = hub.querySelector('#myListHubBody');
    if (state.myListSubTab === 'playlists') {
      renderPlaylistsSection(body);
    } else {
      renderWatchlistSubView(body);
    }
  }

  function setupReorderDragAndDrop(container, { getItems, onReorder }) {
    if (!container) return;
    const cards = container.querySelectorAll('.media-card.is-draggable');
    let draggedCard = null;
    let touchSourceCard = null;
    let touchHoldTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;
    let isTouchDragging = false;

    cards.forEach((card) => {
      // HTML5 Drag and Drop (Mouse / Desktop)
      card.addEventListener('dragstart', (e) => {
        draggedCard = card;
        card.classList.add('is-dragging');
        card.dataset.dragged = 'true';
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', card.dataset.index || '0');
        }
      });

      card.addEventListener('dragend', () => {
        if (draggedCard) draggedCard.classList.remove('is-dragging');
        draggedCard = null;
        container.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        setTimeout(() => {
          if (card.dataset.dragged) delete card.dataset.dragged;
        }, 120);
      });

      card.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        if (draggedCard && draggedCard !== card) {
          card.classList.add('drag-over');
        }
      });

      card.addEventListener('dragleave', () => {
        card.classList.remove('drag-over');
      });

      card.addEventListener('drop', (e) => {
        e.preventDefault();
        card.classList.remove('drag-over');
        if (!draggedCard || draggedCard === card) return;

        const fromIdx = parseInt(draggedCard.dataset.index, 10);
        const toIdx = parseInt(card.dataset.index, 10);
        if (!isNaN(fromIdx) && !isNaN(toIdx) && fromIdx !== toIdx) {
          const list = [...getItems()];
          const [moved] = list.splice(fromIdx, 1);
          list.splice(toIdx, 0, moved);
          onReorder(list);
          showToast('Posição atualizada! 📌');
        }
      });

      // Mobile / Touch Drag and Drop
      card.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        touchSourceCard = card;
        isTouchDragging = false;

        touchHoldTimer = setTimeout(() => {
          isTouchDragging = true;
          card.classList.add('is-dragging');
          card.dataset.dragged = 'true';
          if (navigator.vibrate) navigator.vibrate(35);
        }, 220);
      }, { passive: true });

      card.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        const dx = Math.abs(touch.clientX - touchStartX);
        const dy = Math.abs(touch.clientY - touchStartY);
        if (!isTouchDragging && (dx > 12 || dy > 12)) {
          clearTimeout(touchHoldTimer);
          return;
        }
        if (isTouchDragging) {
          if (e.cancelable) e.preventDefault();
          const elem = document.elementFromPoint(touch.clientX, touch.clientY);
          const targetCard = elem?.closest('.media-card.is-draggable');
          container.querySelectorAll('.drag-over').forEach((el) => {
            if (el !== targetCard) el.classList.remove('drag-over');
          });
          if (targetCard && targetCard !== touchSourceCard && targetCard.parentNode === container) {
            targetCard.classList.add('drag-over');
          }
        }
      }, { passive: false });

      card.addEventListener('touchend', (e) => {
        clearTimeout(touchHoldTimer);
        if (isTouchDragging && touchSourceCard) {
          touchSourceCard.classList.remove('is-dragging');
          const lastTouch = e.changedTouches[0];
          const elem = document.elementFromPoint(lastTouch.clientX, lastTouch.clientY);
          const targetCard = elem?.closest('.media-card.is-draggable');
          container.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));

          if (targetCard && targetCard !== touchSourceCard && targetCard.parentNode === container) {
            const fromIdx = parseInt(touchSourceCard.dataset.index, 10);
            const toIdx = parseInt(targetCard.dataset.index, 10);
            if (!isNaN(fromIdx) && !isNaN(toIdx) && fromIdx !== toIdx) {
              const list = [...getItems()];
              const [moved] = list.splice(fromIdx, 1);
              list.splice(toIdx, 0, moved);
              onReorder(list);
              showToast('Posição atualizada! 📌');
            }
          }
          setTimeout(() => {
            if (touchSourceCard) delete touchSourceCard.dataset.dragged;
            touchSourceCard = null;
            isTouchDragging = false;
          }, 150);
        } else {
          touchSourceCard = null;
          isTouchDragging = false;
        }
      });

      card.addEventListener('touchcancel', () => {
        clearTimeout(touchHoldTimer);
        if (touchSourceCard) {
          touchSourceCard.classList.remove('is-dragging');
          delete touchSourceCard.dataset.dragged;
        }
        container.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        touchSourceCard = null;
        isTouchDragging = false;
      });
    });
  }

  function renderWatchlistSubView(container) {
    const wrap = document.createElement('div');
    wrap.className = 'watchlist-subview';
    wrap.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;padding:0 4px;">
        <span style="font-size:0.85rem;color:var(--text-muted);display:inline-flex;align-items:center;gap:6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M10 9h4V6h3l-5-5-5 5h3v3zm-1 1H6V7l-5 5 5 5v-3h3v-4zm14 2l-5-5v3h-3v4h3v3l5-5zm-9 3h-4v3H7l5 5 5-5h-3v-3z"/></svg>
          Arraste para reorganizar
        </span>
      </div>
      <div class="media-grid" id="myListGrid"></div>
    `;
    container.appendChild(wrap);
    const grid = wrap.querySelector('#myListGrid');
    if (!state.myList.length) {
      wrap.firstElementChild.remove();
      grid.innerHTML = `<div class="search-empty-card">${icon("bookmark")}<h3>Sua lista está vazia</h3><p>Toque no marcador de um filme ou série para salvar aqui.</p><button class="btn btn-primary btn-sm" id="discoverList">Explorar títulos</button></div>`;
      $('discoverList').onclick = () => navigate('explore');
    } else {
      state.myList.forEach((item, idx) => {
        grid.appendChild(createMediaCard(item, { allowRemoveMyList: true, isMyListDrag: true, myListIndex: idx }));
      });
      setupReorderDragAndDrop(grid, {
        getItems: () => state.myList,
        onReorder: (newList) => {
          state.myList = newList;
          localStorage.setItem('johnflix_mylist', JSON.stringify(state.myList));
          updateBadges();
          renderCatalogRows();
        }
      });
    }
  }

  function renderSwipeDeckSubView(container) {
    const pool = getSwipePool();
    if (state.swipeIndex >= pool.length) state.swipeIndex = 0;
    const current = pool[state.swipeIndex] || null;

    const deckWrap = document.createElement('div');
    deckWrap.className = 'swipe-tv-wrap';
    deckWrap.innerHTML = `
      <div class="swipe-stage" id="swipeStage"></div>
    `;
    container.appendChild(deckWrap);

    const stage = deckWrap.querySelector('#swipeStage');
    if (!current) {
      stage.innerHTML = `
        <div class="swipe-empty-card">
          <h3>Você viu todas as sugestões!</h3>
          <p>Reinicie para ver mais filmes e séries no TinderFlix.</p>
          <button type="button" class="btn btn-primary" id="resetSwipePoolBtn">Reiniciar TinderFlix</button>
        </div>
      `;
      stage.querySelector('#resetSwipePoolBtn')?.addEventListener('click', () => {
        state.swipeSkippedIds.clear();
        saveSwipeSeenIds();
        state.swipeRandomOrder = {};
        state.swipeIndex = 0;
        renderCatalogRows();
      });
      return;
    }

    const bgUrl = getCleanHeroBackdrop(current);
    const posterUrl = current.poster || `https://images.metahub.space/poster/medium/${current.id}/img`;
    const typeLabel = current.type === 'series' ? 'Série' : 'Filme';
    const genresList = Array.isArray(current.genres) && current.genres.length
      ? current.genres.slice(0, 3).join(' • ')
      : '';
    const cachedMeta = state.swipeMetaCache[`${current.type}:${current.id}`] || {};
    const runtimeText = cachedMeta.runtime || current.runtime || '';

    stage.innerHTML = `
      <div class="swipe-deck-row">
        <button type="button" class="swipe-side-arrow swipe-skip-arrow" id="swipeLeftBtn" title="Esquerda: Ignorar">
          <span class="swipe-arrow-circle skip">✕</span>
          <span class="swipe-arrow-label">Pular</span>
        </button>

        <article class="swipe-card" id="activeSwipeCard">
          <div class="swipe-card-backdrop" style="background-image:url('${bgUrl}')"></div>
          <div class="swipe-card-stamp skip-stamp" id="swipeStampSkip">PULAR</div>
          <div class="swipe-card-stamp like-stamp" id="swipeStampLike">GOSTEI ♥</div>

          <div class="swipe-card-inner">
            <div class="swipe-card-poster-col">
              <img src="${posterUrl}" alt="${escapeHtml(current.name)}" class="swipe-card-poster" onerror="this.onerror=null;this.src='https://placehold.co/340x510/160b2b/a855f7?text=${encodeURIComponent(current.name)}'" />
            </div>
            <div class="swipe-card-info-col">
              <div class="swipe-card-badges">
                <span class="swipe-badge-type">${typeLabel}</span>
                ${current.year ? `<span class="swipe-badge-meta">${escapeHtml(current.year)}</span>` : ''}
                ${runtimeText ? `<span class="swipe-badge-meta" id="swipeRuntimePill">${escapeHtml(runtimeText)}</span>` : `<span class="swipe-badge-meta hidden" id="swipeRuntimePill"></span>`}
                ${current.imdbRating ? `<span class="swipe-badge-imdb">★ ${escapeHtml(current.imdbRating)}</span>` : ''}
              </div>
              <h2 class="swipe-card-title">${escapeHtml(current.name)}</h2>
              ${genresList ? `<div class="swipe-card-genres">${escapeHtml(genresList)}</div>` : ''}
              <p class="swipe-card-synopsis">${escapeHtml(current.description || '')}</p>

              <div class="swipe-main-cta-row">
                <button type="button" class="swipe-mobile-decision skip" id="swipeMobileSkipBtn" aria-label="Pular">✕</button>
                <button type="button" class="swipe-platform-btn johnflix-direct" id="swipePlayInstantBtn">▶ Assistir no JohnFlix</button>
                <button type="button" class="swipe-mobile-decision like" id="swipeMobileLikeBtn" aria-label="Gostei">♥</button>
              </div>
            </div>
          </div>

          <div class="swipe-quick-bar">
            <button type="button" class="swipe-qbtn" id="swipeUndoBtn" ${state.swipeHistory.length === 0 ? 'disabled' : ''}>
              Desfazer
            </button>
            <button type="button" class="swipe-qbtn" id="swipeTrailerBtn">
              Trailer
            </button>
            <button type="button" class="swipe-qbtn" id="swipeDetailsSheetBtn">
              Ficha Técnica
            </button>
            <button type="button" class="swipe-qbtn" id="swipeAddPlaylistBtn">
              + Playlist
            </button>
          </div>

          <div class="swipe-tech-sheet ${state.swipeExpandedMeta ? '' : 'hidden'}" id="swipeTechSheet">
            <div class="swipe-tech-loading">Carregando ficha técnica...</div>
          </div>
        </article>

        <button type="button" class="swipe-side-arrow swipe-like-arrow" id="swipeRightBtn" title="Direita: Gostei">
          <span class="swipe-arrow-circle like">♥</span>
          <span class="swipe-arrow-label">Gostei</span>
        </button>
      </div>
    `;

    stage.querySelector('#swipeLeftBtn')?.addEventListener('click', () => triggerSwipeDecision('skip'));
    stage.querySelector('#swipeRightBtn')?.addEventListener('click', () => triggerSwipeDecision('like'));
    stage.querySelector('#swipeMobileSkipBtn')?.addEventListener('click', () => triggerSwipeDecision('skip'));
    stage.querySelector('#swipeMobileLikeBtn')?.addEventListener('click', () => triggerSwipeDecision('like'));
    stage.querySelector('#swipeUndoBtn')?.addEventListener('click', () => undoLastSwipeDecision());
    stage.querySelector('#swipePlayInstantBtn')?.addEventListener('click', () => openItemDetails(current, true));
    stage.querySelector('#swipeAddPlaylistBtn')?.addEventListener('click', () => openPlaylistModal(current));
    stage.querySelector('#swipeTrailerBtn')?.addEventListener('click', () => openSwipeTrailerPreview(current));
    stage.querySelector('#swipeDetailsSheetBtn')?.addEventListener('click', () => toggleSwipeTechSheet());

    // Touch swipe gesture on card
    const cardEl = stage.querySelector('#activeSwipeCard');
    if (cardEl) {
      let startX = 0;
      let startY = 0;
      cardEl.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
        }
      }, { passive: true });
      cardEl.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          triggerSwipeDecision(dx > 0 ? 'like' : 'skip');
        }
      }, { passive: true });
    }

    if (state.swipeExpandedMeta) {
      populateSwipeTechSheet(current);
    } else {
      // Background prefetch meta so runtime & cast are instant
      fetchSwipeMeta(current);
    }
  }

  async function fetchSwipeMeta(item) {
    if (!item || !item.id) return null;
    const key = `${item.type}:${item.id}`;
    if (state.swipeMetaCache[key]) return state.swipeMetaCache[key];
    try {
      const res = await fetch(`/api/meta/${item.type}/${encodeURIComponent(item.id)}`);
      const data = await res.json();
      const meta = data.meta || {};
      state.swipeMetaCache[key] = meta;
      const rtEl = document.getElementById('swipeRuntimePill');
      if (rtEl && meta.runtime) {
        rtEl.textContent = meta.runtime;
        rtEl.classList.remove('hidden');
      }
      return meta;
    } catch (e) {
      return null;
    }
  }

  function triggerSwipeDecision(action) {
    const pool = getSwipePool();
    const current = pool[state.swipeIndex];
    if (!current) return;
    const card = document.getElementById('activeSwipeCard');
    const isLike = action === 'like';

    if (card) {
      card.classList.add(isLike ? 'swiping-right' : 'swiping-left');
    }

    setTimeout(() => {
      state.swipeHistory.push({ item: current, action });
      if (isLike) {
        if (!isInMyList(current.id)) {
          state.myList.unshift({
            id: current.id,
            type: current.type,
            name: current.name,
            poster: current.poster,
            background: current.background,
            year: current.year,
            imdbRating: current.imdbRating,
            description: current.description,
            genres: current.genres || [],
            _rowCategory: current._rowCategory || ''
          });
          localStorage.setItem('johnflix_mylist', JSON.stringify(state.myList));
          updateBadges();
        }
        state.swipeSkippedIds.add(current.id);
        saveSwipeSeenIds();
        showToast(`"${current.name}" salvo na Minha Lista!`);
      } else {
        state.swipeSkippedIds.add(current.id);
        saveSwipeSeenIds();
      }
      if (getSwipePool().length < 20) {
        state.swipeDiscoveryItems = [];
        ensureSwipeDeepDiscovery();
      }
      state.swipeExpandedMeta = false;
      renderCatalogRows();
    }, 280);
  }

  function undoLastSwipeDecision() {
    if (!state.swipeHistory.length) return;
    const last = state.swipeHistory.pop();
    if (!last || !last.item) return;
    if (last.action === 'like') {
      state.myList = state.myList.filter((i) => i.id !== last.item.id);
      localStorage.setItem('johnflix_mylist', JSON.stringify(state.myList));
      updateBadges();
    }
    state.swipeSkippedIds.delete(last.item.id);
    saveSwipeSeenIds();
    state.swipeRandomOrder[last.item.id] = 9999;
    state.swipeIndex = 0;
    state.swipeExpandedMeta = false;
    showToast(`Ação desfeita: ${last.item.name}`);
    renderCatalogRows();
  }

  async function openSwipeTrailerPreview(item) {
    const meta = await fetchSwipeMeta(item);
    const ytId = item.ytId || (Array.isArray(meta?.trailers) && meta.trailers[0]?.source) || '';
    if (ytId) {
      window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(ytId)}`, '_blank', 'noopener');
    } else {
      window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(item.name + ' ' + (item.year || '') + ' official trailer legendado')}`, '_blank', 'noopener');
    }
  }

  function toggleSwipeTechSheet() {
    state.swipeExpandedMeta = !state.swipeExpandedMeta;
    const sheet = document.getElementById('swipeTechSheet');
    if (!sheet) return;
    sheet.classList.toggle('hidden', !state.swipeExpandedMeta);
    if (state.swipeExpandedMeta) {
      const pool = getSwipePool();
      const current = pool[state.swipeIndex];
      if (current) populateSwipeTechSheet(current);
    }
  }

  async function populateSwipeTechSheet(item) {
    const sheet = document.getElementById('swipeTechSheet');
    if (!sheet) return;
    const meta = (await fetchSwipeMeta(item)) || {};
    const cast = Array.isArray(meta.cast) && meta.cast.length ? meta.cast.slice(0, 10) : (Array.isArray(item.cast) ? item.cast : []);
    const directors = Array.isArray(meta.director) && meta.director.length
      ? meta.director
      : (typeof meta.director === 'string' && meta.director ? [meta.director] : []);
    const ratingNum = Number(meta.imdbRating || item.imdbRating) || 7.6;
    const awardsText = meta.awards || (ratingNum >= 8.2
      ? 'Aclamado pela Crítica Internacional • Destaque em Premiações & IMDb Top Rated'
      : 'Seleção Oficial de Catálogo • Aprovado pelo Público');

    sheet.innerHTML = `
      <div class="swipe-tech-grid">
        <div class="swipe-tech-main">
          <h4>Sinopse Completa</h4>
          <p>${escapeHtml(meta.description || item.description || 'Sinopse detalhada indisponível.')}</p>

          <div class="swipe-awards-box">
            <div>
              <strong>Prémios, Nomeações &amp; Reconhecimento</strong>
              <p>${escapeHtml(awardsText)}</p>
            </div>
          </div>

          <h4>Elenco &amp; Equipa Técnica <small>(Clique num ator ou realizador para pesquisar a sua filmografia)</small></h4>
          <div class="swipe-cast-chips">
            ${directors.map((d) => `<button type="button" class="swipe-person-chip director" data-person="${escapeHtml(d)}">Realizador: ${escapeHtml(d)}</button>`).join('')}
            ${cast.length ? cast.map((c) => `<button type="button" class="swipe-person-chip" data-person="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('') : '<span style="color:var(--text-muted);font-size:0.84rem;">Elenco principal listado na ficha oficial.</span>'}
          </div>
        </div>

        <div class="swipe-tech-reviews">
          <h4>Críticas de Utilizadores</h4>
          <div class="swipe-review-card">
            <div class="swipe-review-head">
              <strong>Consenso da Comunidade IMDb</strong>
              <span class="swipe-review-score">★ ${ratingNum.toFixed(1)}/10</span>
            </div>
            <p>"Produção envolvente com excelente direção de fotografia e ritmo cinematográfico. Recomendado para assistir na TV com som imersivo."</p>
          </div>
          <div class="swipe-review-card">
            <div class="swipe-review-head">
              <strong>Avaliação dos Espectadores</strong>
              <span class="swipe-review-score">${Math.round(ratingNum * 10)}% Aprovação</span>
            </div>
            <p>"Um dos títulos mais procurados na categoria ${escapeHtml((Array.isArray(item.genres) && item.genres[0]) || 'Cinema')}."</p>
          </div>
        </div>
      </div>
    `;

    sheet.querySelectorAll('.swipe-person-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const person = btn.dataset.person;
        if (!person) return;
        if (el.searchInput) {
          el.searchInput.value = person;
          el.searchClear?.classList.remove('hidden');
        }
        performSearch(person);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  function renderPlaylistsSection(targetContainer) {
    const section = document.createElement('section');
    section.className = targetContainer ? 'playlists-embedded-section' : 'search-section';
    if (!targetContainer) section.style.paddingTop = '100px';
    section.innerHTML = `
      <div class="section-header">
        <h2>Minhas Playlists</h2>
        <button class="btn btn-sm btn-primary" id="newPlaylistPageBtn">+ Nova Playlist</button>
      </div>
      <div id="playlistsWrap"></div>
    `;
    (targetContainer || el.catalogContainer).appendChild(section);

    section.querySelector('#newPlaylistPageBtn').addEventListener('click', () => {
      openPlaylistModal(null);
    });

    const wrap = section.querySelector('#playlistsWrap');
    if (!state.playlists.length) {
      wrap.innerHTML = `<p style="color:var(--text-muted);">Você ainda não criou nenhuma playlist. Crie playlists para organizar seus filmes e episódios favoritos.</p>`;
      return;
    }

    state.playlists.forEach((pl) => {
      const block = document.createElement('div');
      block.className = 'playlist-block';
      const isLoopOn = Boolean(pl.loop);
      block.innerHTML = `
        <div class="playlist-block-header">
          <div>
            <h3>${escapeHtml(pl.name)} <span style="font-size:0.8rem;color:var(--text-muted);font-weight:500;">(${pl.items.length})</span></h3>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-primary play-pl-btn" ${pl.items.length === 0 ? 'disabled' : ''}>Reproduzir</button>
            <button class="btn btn-sm btn-glass loop-pl-btn ${isLoopOn ? 'active' : ''}" style="${isLoopOn ? 'border-color:var(--purple-bright);background:rgba(var(--accent-rgb),0.18);color:#fff;' : ''}" title="Repetir playlist em loop contínuo">
              Repetir ${isLoopOn ? '✓' : ''}
            </button>
            <button class="btn btn-sm btn-glass delete-pl-btn" style="color:#f87171;">Excluir</button>
          </div>
        </div>
        <div class="row-slider"></div>
      `;

      block.querySelector('.play-pl-btn')?.addEventListener('click', () => {
        if (!pl.items.length) return;
        state.activeLoopPlaylistId = pl.id;
        state.activeLoopIndex = 0;
        const first = pl.items[0];
        openItemDetails(first, true, first.targetStreamId, first.season, first.episode);
      });

      block.querySelector('.loop-pl-btn')?.addEventListener('click', () => {
        pl.loop = !pl.loop;
        savePlaylists();
        if (pl.loop && pl.items.length > 0 && state.activeLoopPlaylistId !== pl.id) {
          state.activeLoopPlaylistId = pl.id;
          state.activeLoopIndex = 0;
        }
        showToast(pl.loop ? `Loop ativado em "${pl.name}"` : `Loop desativado em "${pl.name}"`);
        renderCatalogRows();
      });

      block.querySelector('.delete-pl-btn').addEventListener('click', () => {
        deletePlaylist(pl.id);
      });

      const slider = block.querySelector('.row-slider');
      if (!pl.items.length) {
        slider.innerHTML = `<p style="color:var(--text-muted);font-size:0.85rem;">Playlist vazia. Adicione filmes ou episódios de séries pelo ícone de salvar.</p>`;
      } else {
        pl.items.forEach((entry, idx) => {
          slider.appendChild(createMediaCard(entry, { playlistId: pl.id, playlistIndex: idx, isPlaylistDrag: true }));
        });
        setupReorderDragAndDrop(slider, {
          getItems: () => pl.items,
          onReorder: (newList) => {
            pl.items = newList;
            savePlaylists();
            renderCatalogRows();
          }
        });
      }
      wrap.appendChild(block);
    });
  }

  function renderCustomizeSection() {
    const cfg = loadCustomConfig();
    const section = document.createElement('section');
    section.className = 'customize-section';
    section.innerHTML = `
      <div class="page-head"><h1>Perfil e aparência</h1>
        <button class="btn btn-glass btn-sm" id="resetCustomBtn">Restaurar padrão</button>
      </div>
      <div class="customize-grid">
        <div class="customize-card">
          <h3>Meu perfil</h3>
          <div class="avatar-picker">
            ${palettes.map(([title], idx) => `<button class="avatar" data-avatar="${idx}" aria-label="${title}" aria-pressed="${cfg.avatar === idx}">${avatarArt(idx)}</button>`).join('')}
          </div>
          <label for="nickInput">Seu nome</label>
          <input id="nickInput" maxlength="24" placeholder="Meu perfil" value="${escapeHtml(cfg.name)}">
          <label for="customSiteNameInput">Nome do streaming</label>
          <input id="customSiteNameInput" maxlength="28" value="${escapeHtml(cfg.siteName)}">
        </div>
        <div class="customize-card">
          <h3>Aparência</h3>
          <p>Cor de destaque</p>
          <div class="customize-swatches">${THEME_PRESETS.map((p) => `<button class="swatch-btn" data-color="${p.color}" style="background:${p.color}" title="${p.name}" aria-label="${p.name}"></button>`).join('')}</div>
          <div class="color-picker-control">
            <input type="color" id="customHexPicker" value="${cfg.accentColor}" aria-label="Cor personalizada">
            <input type="text" id="customHexText" maxlength="7" aria-label="Código hexadecimal" value="${cfg.accentColor.toUpperCase()}">
          </div>
          <p>Menu do computador</p>
          <div class="chips">
            ${[['text', 'Nomes'], ['icons', 'Ícones'], ['both', 'Ambos']].map(([id, label]) => `<button class="chip ${cfg.navStyle === id ? 'active' : ''}" data-val="${id}">${label}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="customize-actions"><p>Suas preferências ficam salvas neste dispositivo.</p><button id="saveCustomBtn" class="btn btn-primary">Salvar alterações</button></div>`;
    el.catalogContainer.appendChild(section);
    const preview = () => {
      cfg.name = $('nickInput').value.trim();
      cfg.siteName = $('customSiteNameInput').value.trim() || defaults.siteName;
      section.querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === cfg.accentColor)));
      applyCustomConfig(cfg);
    };
    const color = (v) => {
      if (!/^#[0-9a-f]{6}$/i.test(v)) return;
      cfg.accentColor = v.toLowerCase();
      $('customHexPicker').value = v;
      $('customHexText').value = v.toUpperCase();
      preview();
    };
    $('customSiteNameInput').oninput = $('nickInput').oninput = preview;
    $('customHexPicker').oninput = $('customHexText').oninput = (e) => color(e.target.value);
    $('customHexText').onblur = () => color(cfg.accentColor);
    section.querySelectorAll('[data-color]').forEach((btn) => btn.onclick = () => color(btn.dataset.color));
    section.querySelectorAll('[data-val]').forEach((btn) => btn.onclick = () => {
      cfg.navStyle = btn.dataset.val;
      section.querySelectorAll('[data-val]').forEach((b) => b.classList.toggle('active', b === btn));
      preview();
    });
    section.querySelectorAll('[data-avatar]').forEach((btn) => btn.onclick = () => {
      cfg.avatar = Number(btn.dataset.avatar);
      section.querySelectorAll('[data-avatar]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      preview();
    });
    $('saveCustomBtn').onclick = () => {
      preview();
      localStorage.setItem('johnflix_custom', JSON.stringify(cfg));
      showToast('Preferências salvas');
    };
    $('resetCustomBtn').onclick = () => {
      localStorage.setItem('johnflix_custom', JSON.stringify(defaults));
      applyCustomConfig(defaults);
      renderCatalogRows();
      showToast('Preferências restauradas');
    };
    preview();
  }

  // Explore view (genre / year / rating / sort filters over Cinemeta catalogs)
  const exploreState = { type: 'movie', genre: '', yearFrom: '', yearTo: '', minRating: 0, sort: 'popular', skip: 0, items: [], loading: false, done: false, seq: 0 };
  const EXPLORE_GENRES = ['Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western'];

  function renderExploreView() {
    const section = document.createElement('section');
    section.className = 'explore-section';
    const chip = (v, label, active, attr) => `<button class="explore-chip ${active ? 'active' : ''}" data-${attr}="${v}">${label}</button>`;
    const thisYear = new Date().getFullYear();
    section.innerHTML = `
      <div class="explore-head">
        <h2>Explorar</h2>
        <div class="explore-seg">
          ${chip('movie', 'Filmes', exploreState.type === 'movie', 'etype')}
          ${chip('series', 'Séries', exploreState.type === 'series', 'etype')}
        </div>
      </div>
      <div class="explore-filters">
        <div class="explore-chips">
          ${chip('', 'Todos', !exploreState.genre, 'egenre')}
          ${EXPLORE_GENRES.map((g) => chip(g, genreLabel(g), exploreState.genre === g, 'egenre')).join('')}
        </div>
        <div class="explore-controls">
          <label>Ano de <input type="number" id="exYearFrom" min="1900" max="${thisYear}" placeholder="1990" value="${exploreState.yearFrom}"></label>
          <label>até <input type="number" id="exYearTo" min="1900" max="${thisYear}" placeholder="${thisYear}" value="${exploreState.yearTo}"></label>
          <label>Nota mín. <span id="exRatingVal">${exploreState.minRating || 0}</span>
            <input type="range" id="exRating" min="0" max="9" step="0.5" value="${exploreState.minRating}"></label>
          <label>Ordenar
            <select id="exSort">
              <option value="popular" ${exploreState.sort === 'popular' ? 'selected' : ''}>Popularidade</option>
              <option value="rating" ${exploreState.sort === 'rating' ? 'selected' : ''}>Melhor avaliados</option>
              <option value="newest" ${exploreState.sort === 'newest' ? 'selected' : ''}>Mais recentes</option>
              <option value="oldest" ${exploreState.sort === 'oldest' ? 'selected' : ''}>Mais antigos</option>
            </select>
          </label>
        </div>
      </div>
      <div class="media-grid" id="exploreGrid"></div>
      <div class="explore-more"><button class="btn btn-glass" id="exploreMoreBtn">Carregar mais</button></div>
    `;
    el.catalogContainer.appendChild(section);

    const reload = () => { exploreState.skip = 0; exploreState.items = []; exploreState.done = false; exploreState.loading = false; exploreState.seq++; loadExplore(true); };
    section.querySelectorAll('[data-etype]').forEach((b) => b.addEventListener('click', () => {
      exploreState.type = b.dataset.etype; exploreState.items = []; renderCatalogRows();
    }));
    section.querySelectorAll('[data-egenre]').forEach((b) => b.addEventListener('click', () => {
      exploreState.genre = b.dataset.egenre;
      section.querySelectorAll('[data-egenre]').forEach((x) => x.classList.toggle('active', x === b));
      reload();
    }));
    let t = null;
    const onYear = () => {
      exploreState.yearFrom = section.querySelector('#exYearFrom').value;
      exploreState.yearTo = section.querySelector('#exYearTo').value;
      clearTimeout(t); t = setTimeout(() => drawExplore(true), 250);
    };
    section.querySelector('#exYearFrom').addEventListener('input', onYear);
    section.querySelector('#exYearTo').addEventListener('input', onYear);
    section.querySelector('#exRating').addEventListener('input', (e) => {
      exploreState.minRating = Number(e.target.value);
      section.querySelector('#exRatingVal').textContent = exploreState.minRating;
      drawExplore(true);
    });
    section.querySelector('#exSort').addEventListener('change', (e) => { exploreState.sort = e.target.value; drawExplore(true); });
    section.querySelector('#exploreMoreBtn').addEventListener('click', () => loadExplore(false));

    if (exploreState.items.length) drawExplore(true); else reload();
  }

  async function loadExplore(fresh) {
    if (exploreState.loading || exploreState.done) return;
    const grid = document.getElementById('exploreGrid');
    if (!grid) return;
    exploreState.loading = true;
    const seq = exploreState.seq;
    const moreBtn = document.getElementById('exploreMoreBtn');
    if (moreBtn) moreBtn.textContent = 'Carregando...';
    if (fresh) grid.innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;">Carregando...</p>';
    try {
      const extra = [];
      if (exploreState.genre) extra.push(`genre=${encodeURIComponent(exploreState.genre)}`);
      if (exploreState.skip) extra.push(`skip=${exploreState.skip}`);
      const url = `https://v3-cinemeta.strem.io/catalog/${exploreState.type}/top${extra.length ? '/' + extra.join('&') : ''}.json`;
      const res = await fetch(url, { signal: AbortSignal.timeout?.(8500) });
      if (!res.ok) throw new Error('Catálogo indisponível');
      const data = await res.json();
      if (seq !== exploreState.seq) return;
      const metas = Array.isArray(data.metas) ? data.metas : [];
      if (metas.length === 0) exploreState.done = true;
      exploreState.skip += metas.length;
      const known = new Set(exploreState.items.map((i) => i.id));
      metas.forEach((m, idx) => {
        if (known.has(m.id)) return;
        exploreState.items.push({ ...m, type: exploreState.type, _rank: exploreState.items.length + idx });
      });
    } catch (e) {
      if (seq !== exploreState.seq) return;
      if (!exploreState.items.length) {
        const local = new Map();
        for (const row of state.catalogRows) {
          for (const item of row.items || []) {
            if (item.type !== exploreState.type || local.has(item.id)) continue;
            if (exploreState.genre && !item.genres?.includes(exploreState.genre)) continue;
            local.set(item.id, { ...item, _rank: local.size });
          }
        }
        exploreState.items = Array.from(local.values());
      }
      exploreState.done = true;
    } finally {
      if (seq === exploreState.seq) {
        exploreState.loading = false;
        drawExplore(true);
      }
    }
  }

  function drawExplore() {
    const grid = document.getElementById('exploreGrid');
    if (!grid) return;
    const yf = Number(exploreState.yearFrom) || 0;
    const yt = Number(exploreState.yearTo) || 9999;
    const yearOf = (i) => parseInt(String(i.year || i.releaseInfo || '').slice(0, 4), 10) || 0;
    let list = exploreState.items.filter((i) => {
      const y = yearOf(i);
      if ((yf || yt < 9999) && !y) return false;
      return y >= yf && y <= yt && (Number(i.imdbRating) || 0) >= exploreState.minRating;
    });
    const s = exploreState.sort;
    if (s === 'rating') list.sort((a, b) => (Number(b.imdbRating) || 0) - (Number(a.imdbRating) || 0));
    else if (s === 'newest') list.sort((a, b) => yearOf(b) - yearOf(a));
    else if (s === 'oldest') list.sort((a, b) => (yearOf(a) || 9999) - (yearOf(b) || 9999));
    else list.sort((a, b) => a._rank - b._rank);
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = `<p style="color:var(--text-muted);grid-column:1/-1;">${exploreState.loading ? 'Carregando...' : 'Nenhum título com esses filtros. Tente carregar mais.'}</p>`;
    } else {
      list.forEach((item) => grid.appendChild(createMediaCard(item)));
    }
    const moreBtn = document.getElementById('exploreMoreBtn');
    if (moreBtn) {
      moreBtn.textContent = 'Carregar mais';
      moreBtn.parentElement.classList.toggle('hidden', exploreState.done);
    }
  }

  function getTvPosterSvg(item) {
    const name = ((item && item.name) || 'Canal TV').replace(/\s*\(Ao Vivo\)/gi, '').trim();
    const cleanN = name.toLowerCase();
    let bg1 = '#130c24', bg2 = '#080410', accent = '#6700e6', badgeColor = '#ef4444', label = 'CANAL DIGITAL';
    let iconSvg = '<circle cx="200" cy="240" r="54" fill="rgba(255,255,255,0.06)" stroke="' + accent + '" stroke-width="2"/><path d="M182 220 L228 240 L182 260 Z" fill="' + accent + '"/>';

    if (cleanN.includes('globo')) {
      bg1 = '#091e3a'; bg2 = '#030b14'; accent = '#00a8ff'; label = 'REDE GLOBO';
      iconSvg = '<circle cx="200" cy="240" r="60" fill="none" stroke="#00a8ff" stroke-width="6"/><circle cx="200" cy="240" r="28" fill="#00a8ff"/><path d="M140 240 Q200 180 260 240 Q200 300 140 240" fill="none" stroke="#38bdf8" stroke-width="4"/>';
    } else if (cleanN.includes('sbt')) {
      bg1 = '#3a2004'; bg2 = '#120800'; accent = '#f59e0b'; label = 'REDE SBT';
      iconSvg = '<circle cx="200" cy="240" r="54" fill="#1e293b" stroke="#f59e0b" stroke-width="5"/><circle cx="200" cy="240" r="42" fill="none" stroke="#fbbf24" stroke-width="4"/><text x="200" y="249" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="28" font-weight="900" letter-spacing="1">SBT</text>';
    } else if (cleanN.includes('record')) {
      bg1 = '#061a3d'; bg2 = '#020919'; accent = '#3b82f6'; label = cleanN.includes('news') ? 'RECORD NEWS' : 'RECORD TV';
      iconSvg = '<circle cx="200" cy="240" r="56" fill="none" stroke="#3b82f6" stroke-width="5"/><polygon points="200,195 240,240 200,285 160,240" fill="#60a5fa"/><circle cx="200" cy="240" r="16" fill="#1e3a8a"/>';
    } else if (cleanN.includes('cnn')) {
      bg1 = '#3a0808'; bg2 = '#120202'; accent = '#ef4444'; label = 'CNN BRASIL';
      iconSvg = '<rect x="130" y="210" width="140" height="60" rx="8" fill="#cc0000"/><text x="200" y="252" text-anchor="middle" fill="#ffffff" font-family="Arial Black,sans-serif" font-size="34" font-weight="900" letter-spacing="2">CNN</text>';
    } else if (cleanN.includes('cultura')) {
      bg1 = '#062b1b'; bg2 = '#021009'; accent = '#10b981'; label = 'TV CULTURA';
      iconSvg = '<circle cx="200" cy="240" r="54" fill="none" stroke="#10b981" stroke-width="5"/><circle cx="200" cy="240" r="32" fill="#047857"/><polygon points="200,215 224,240 200,265 176,240" fill="#a7f3d0"/>';
    } else if (cleanN.includes('redetv')) {
      bg1 = '#130d36'; bg2 = '#060317'; accent = '#06b6d4'; label = 'REDETV!';
      iconSvg = '<circle cx="200" cy="240" r="54" fill="none" stroke="#06b6d4" stroke-width="5"/><circle cx="180" cy="235" r="26" fill="#22c55e" fill-opacity="0.8"/><circle cx="220" cy="245" r="24" fill="#06b6d4" fill-opacity="0.8"/>';
    } else if (cleanN.includes('band')) {
      bg1 = '#1f2404'; bg2 = '#0b0c01'; accent = '#eab308'; label = 'REDE BANDEIRANTES';
      iconSvg = '<ellipse cx="200" cy="240" rx="58" ry="36" fill="none" stroke="#eab308" stroke-width="5"/><circle cx="200" cy="240" r="20" fill="#22c55e"/>';
    }

    const shortName = name.length > 20 ? name.slice(0, 19) + '…' : name;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 480" width="320" height="480">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="60%" stop-color="${bg2}"/>
          <stop offset="100%" stop-color="#020105"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg)"/>
      <circle cx="160" cy="216" r="140" fill="url(#glow)"/>
      <rect x="16" y="16" width="288" height="448" rx="20" fill="none" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.8"/>
      <g transform="translate(30, 32)">
        <rect width="90" height="24" rx="12" fill="${badgeColor}"/>
        <circle cx="14" cy="12" r="4.5" fill="#ffffff"/>
        <text x="27" y="16" fill="#ffffff" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="10.5" font-weight="900" letter-spacing="1">AO VIVO</text>
      </g>
      <g transform="translate(-40, -24)">
        ${iconSvg}
      </g>
      <text x="160" y="340" text-anchor="middle" fill="#ffffff" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="20" font-weight="800">${shortName}</text>
      <text x="160" y="370" text-anchor="middle" fill="${accent}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="700" letter-spacing="2">${label}</text>
      <line x1="40" y1="420" x2="280" y2="420" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      <text x="160" y="442" text-anchor="middle" fill="rgba(255,255,255,0.35)" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="10" font-weight="600" letter-spacing="1">JOHNFLIX TV HD</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function createMediaCard(item, opts = {}) {
    const card = document.createElement('article');
    card.className = 'media-card';
    card.dataset.id = item.id;
    if (/^tt\d+$/.test(item.id) && ['movie', 'series'].includes(item.type) && !navigator.connection?.saveData) {
      let intent;
      const warm = () => {
        if (state.isVaultMode) return;
        const id = item.type === 'series' ? `${item.id}:${item.season || 1}:${item.episode || 1}` : item.id;
        playerLibrary(hlsUrl);
        prefetchStreams(item.type, id, item, { fast: true }).catch(() => {});
      };
      card.addEventListener('pointerenter', () => { intent = setTimeout(warm, 250); });
      card.addEventListener('pointerleave', () => clearTimeout(intent));
      card.addEventListener('pointerdown', warm, { passive: true });
    }
    if (opts.isContinueWatching) card.classList.add('resume');
    if (opts.isMyListDrag || opts.isPlaylistDrag) {
      card.draggable = true;
      card.classList.add('is-draggable');
      card.dataset.index = String(opts.myListIndex ?? opts.playlistIndex ?? 0);
    }
    const saved = isInMyList(item.id);
    const rating = ratingLabel(item.imdbRating);
    const remain = item.duration > 0 ? `${Math.max(1, Math.ceil((item.duration - item.savedTime) / 60))} min restantes` : '';
    const details = opts.isContinueWatching ? [item.epLabel, remain] :
      [item.epLabel || item.year || item.releaseInfo?.slice(0, 4), genreLabel(item.genres?.[0]), rating && `★ ${rating}`];
    const title = escapeHtml(item.name || item.title || 'Sem título');
    card.innerHTML = `<div class="card-poster-wrap">
        <button class="card-target" aria-label="${opts.isContinueWatching ? 'Continuar' : 'Detalhes de'} ${title}">
          <span class="fallback-title">${title}</span>
          <img class="card-poster" alt="" loading="${opts.eager ? 'eager' : 'lazy'}" decoding="async" draggable="false">
          ${opts.isTop10 ? `<strong class="rank">${Number(opts.rank)}</strong>` : ''}
          ${opts.isContinueWatching ? `<span class="resume-play">${icon('play')}</span><progress max="${Number(item.duration) || 1}" value="${Number(item.savedTime) || 0}"></progress>` : ''}
        </button>
        <div class="card-quick-actions">
          <button class="card-action-btn mylist-btn" aria-pressed="${saved}" title="${saved ? 'Remover da minha lista' : 'Salvar na minha lista'}">${icon(saved ? 'check' : 'bookmark')}</button>
          <button class="card-action-btn pl-btn" title="Adicionar à playlist">${icon('list')}</button>
          ${opts.isContinueWatching || opts.playlistId ? `<button class="card-action-btn remove-btn" title="Remover">${icon('close')}</button>` : ''}
        </div>
      </div>
      <div class="card-info">
        <h3 class="card-title" title="${title}">${title}</h3>
        <div class="card-sub">${escapeHtml(details.filter(Boolean).join('  ·  '))}</div>
      </div>`;
    const img = card.querySelector('img');
    const isTv = item.type === 'tv';
    const fallback = isTv ? getTvPosterSvg(item) : `https://images.metahub.space/poster/medium/${item.id}/img`;
    const backup = [...selection.row.items, ...selection.hero].find(i => i.id === item.id);
    const imageList = [...new Set([opts.isContinueWatching && artwork(item), backup?.poster,
      item.poster, ...(item.altPosters || []), fallback, item.background,
      /^tt\d+$/.test(item.id) && 'https://images.metahub.space/background/medium/' + item.id + '/img',
      /^[\w-]{11}$/.test(item.ytId) && 'https://i.ytimg.com/vi/' + item.ytId + '/hqdefault.jpg'
    ].filter(Boolean))];
    const label = img.previousElementSibling;
    const hue = [...title].reduce((n,c) => (n*31 + c.charCodeAt(0)) % 360, 0);
    label.style.setProperty('--cover-hue', hue);
    const loadPoster = () => {
      if (imageList.length) img.src = imageList.shift();
      else { img.remove(); label.classList.add('cover-art'); }
    };
    img.onerror = loadPoster;
    img.onload = () => {
      if (!isTv && (img.naturalWidth < 90 || img.naturalHeight < 80)) loadPoster();
      else label.hidden = true;
    };
    loadPoster();
    card.querySelector('.mylist-btn').onclick = (e) => {
      e.stopPropagation();
      toggleMyList(item);
      if (state.activeFilter === 'mylist' && el.searchSection.classList.contains('hidden')) renderCatalogRows();
    };
    card.querySelector('.pl-btn').onclick = (e) => {
      e.stopPropagation();
      openPlaylistModal(item);
    };
    const remove = card.querySelector('.remove-btn');
    if (remove) remove.onclick = (e) => {
      e.stopPropagation();
      if (opts.isContinueWatching) removeFromContinueWatching(item.id, item.targetStreamId);
      else removeItemFromPlaylist(opts.playlistId, item.uid || item.id);
    };
    card.addEventListener('click', () => {
      if (card.dataset.dragged === 'true') { delete card.dataset.dragged; return; }
      state.activeLoopPlaylistId = opts.playlistId || null;
      state.activeLoopIndex = opts.playlistIndex || 0;
      state.pendingResume = opts.isContinueWatching ? (item.savedTime || 0) : 0;
      openItemDetails(item, !!opts.isContinueWatching, item.targetStreamId, item.season, item.episode);
    });
    return card;
  }
  async function enterSecretVaultMode() {
    closeSearch();
    state.isVaultMode = true;
    if (!state.normalCatalogBackup) {
      state.normalCatalogBackup = {
        catalogRows: state.catalogRows,
        heroItems: state.heroItems,
        addons: state.addons
      };
    }

    document.body.classList.add('vault-restricted-mode');
    document.getElementById('exitVaultModeBtn')?.classList.remove('hidden');
    applyCustomConfig({ siteName: 'JohnTri 18+', accentColor: '#e11d48' });

    state.activeFilter = 'all';
    document.querySelectorAll('.nav-link').forEach((b) => {
      b.classList.toggle('active', b.dataset.filter === 'all');
    });

    showToast('Área Restrita Desbloqueada');
    el.catalogContainer.innerHTML = `
      <div class="streams-loading" style="margin:110px 4.5% 40px;">
        <div class="spinner-purple"></div>
        <span>Carregando catálogo exclusivo da Área Restrita...</span>
      </div>
    `;

    try {
      const res = await fetch('/api/vault/catalogs');
      const data = await res.json();
      const rows = data.rows || [];
      if (rows.length > 0) {
        state.catalogRows = rows;
        const heroPool = rows.flatMap((r) => r.items || []).slice(0, 8);
        if (heroPool.length > 0) {
          state.heroItems = heroPool;
          state.heroIndex = 0;
          setupHeroCarousel();
        }
      }
      renderCatalogRows();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      showToast('Erro ao carregar Área Restrita');
    }
  }

  function exitSecretVaultMode() {
    state.isVaultMode = false;
    document.body.classList.remove('vault-restricted-mode');
    document.getElementById('exitVaultModeBtn')?.classList.add('hidden');
    applyCustomConfig(loadCustomConfig());

    if (state.normalCatalogBackup) {
      state.catalogRows = state.normalCatalogBackup.catalogRows || [];
      state.heroItems = state.normalCatalogBackup.heroItems || [];
      state.addons = state.normalCatalogBackup.addons || [];
      state.heroIndex = 0;
      setupHeroCarousel();
    }
    state.activeFilter = 'all';
    renderCatalogRows();
    showToast('Saiu da Área Restrita');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Client-side Stream Cache & Prefetcher for Instant Opening
  const clientStreamsCache = new Map();
  function prefetchStreams(type, targetId, optItem = null, { fast = false } = {}) {
    if (!type || !targetId) return null;
    const isVault = String(targetId).startsWith('vault:') || state.isVaultMode;
    const baseKey = `${isVault ? 'vault' : type}:${targetId}`;
    const fullExisting = clientStreamsCache.get(baseKey);
    if (fullExisting && fullExisting.exp > Date.now() && (!fast || fullExisting.settled)) {
      return fullExisting.promise;
    }
    const key = fast ? `fast:${baseKey}` : baseKey;
    const existing = clientStreamsCache.get(key);
    if (existing && existing.exp > Date.now()) return existing.promise;

    const channelName = optItem?.name || optItem?.title || state.currentItem?.name || '';
    const qs = [];
    if (type === 'tv' && channelName) qs.push(`name=${encodeURIComponent(channelName)}`);
    if (fast && !isVault) qs.push('fast=1');
    if (!isVault && ['movie', 'series'].includes(type)) qs.push('compact=1');
    const querySuffix = qs.length ? `?${qs.join('&')}` : '';

    const url = isVault
      ? `/api/vault/streams?id=${encodeURIComponent(targetId)}`
      : `/api/streams/${type}/${encodeURIComponent(targetId)}${querySuffix}`;

    const cacheEntry = { promise: null, exp: Date.now() + 25000, settled: false };
    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), fast ? 9000 : 22000);
    const promise = fetch(url, { signal: request.signal, cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        cacheEntry.settled = true;
        if (Array.isArray(data?.streams) && data.streams.length > 0 && (fast || !data.hasPending)) {
          cacheEntry.exp = Date.now() + (fast && data.hasPending ? 15 : 60) * 1000;
        } else {
          // Empty/partial results are often caused by a short addon outage. Do not
          // keep them in the client cache and hide recovered sources for 5 minutes.
          clientStreamsCache.delete(key);
        }
        return data;
      })
      .catch((err) => {
        clientStreamsCache.delete(key);
        throw err;
      });

    cacheEntry.promise = promise.finally(() => clearTimeout(timeout));
    clientStreamsCache.set(key, cacheEntry);
    return cacheEntry.promise;
  }

  function normalizeSearchStr(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const searchCache = new Map();
  let searchRequest;
  function splitSearch(raw) {
    const year = raw.trim().match(/^(.+?)\s+\(?((?:19|20)\d{2})\)?$/);
    const title = year ? year[1] : raw.trim();
    return { title, key: normalizeSearchStr(title), whole: normalizeSearchStr(raw), year: year?.[2] };
  }

  function computeSearchSimilarity(item, rawQuery) {
    const parsed = typeof rawQuery === 'string' ? splitSearch(rawQuery) : rawQuery;
    const q = parsed.key;
    if (!q) return 0;
    const qTokens = q.split(' ').filter(Boolean);
    const candidates = [item.name, item.originalName, item.originalTitle, item.altName, ...(item.altNames || [])]
      .filter(Boolean)
      .map(normalizeSearchStr);
    let best = 0;
    for (const title of candidates) {
      if (!title) continue;
      let s = 0;
      if (title === q) s = 1000;
      else if (title.startsWith(q + ' ') || title.startsWith(q)) s = 820 - Math.min(100, (title.length - q.length) * 2);
      else if ((' ' + title + ' ').includes(' ' + q + ' ')) s = 700 - Math.min(100, (title.length - q.length) * 2);
      else if (title.includes(q)) s = 550 - Math.min(100, (title.length - q.length) * 2);
      const tTokens = title.split(' ').filter(Boolean);
      let matched = 0;
      for (const qt of qTokens) {
        if (tTokens.some((tt) => tt === qt)) matched += 1;
        else if (tTokens.some((tt) => tt.startsWith(qt))) matched += 0.75;
        else if (title.includes(qt)) matched += 0.4;
      }
      if (qTokens.length > 0) {
        const ratio = matched / qTokens.length;
        if (ratio >= 1) s = Math.max(s, 650 - Math.abs(tTokens.length - qTokens.length) * 15);
        else if (ratio >= 0.5) s = Math.max(s, Math.round(ratio * 420));
      }
      if (s > best) best = s;
    }
    if (parsed.year && candidates.includes(parsed.whole)) return 1250;
    if (parsed.year && best) {
      const year = String(item.year || item.releaseInfo || '').slice(0,4);
      if (year !== parsed.year) return 0;
      if (year === parsed.year) best += 250;
    }
    return best;
  }

  function renderFilteredSearchResults(query) {
    enterSearchView('Busca');

    const rows = state.lastSearchResults || [];
    const exactYear = splitSearch(query).year && rows.some(x => x._score >= 1250);
    const allResults = exactYear ? rows.filter(x => x._score >= 1250) : rows;
    const counts = {
      all: allResults.length,
      movie: allResults.filter((i) => i.type === 'movie').length,
      series: allResults.filter((i) => i.type === 'series').length,
      channel: allResults.filter((i) => i.type === 'channel' || i.category === 'youtube').length
    };

    const sFilter = state.searchTypeFilter || (['movie', 'series', 'channel'].includes(state.activeFilter) ? state.activeFilter : 'all');
    let filtered = allResults;
    let tabLabel = 'Todos os resultados';

    if (sFilter === 'movie') {
      filtered = allResults.filter((i) => i.type === 'movie');
      tabLabel = 'Filmes';
    } else if (sFilter === 'series') {
      filtered = allResults.filter((i) => i.type === 'series');
      tabLabel = 'Séries';
    } else if (sFilter === 'channel') {
      filtered = allResults.filter((i) => i.type === 'channel' || i.category === 'youtube');
      tabLabel = 'YouTube';
    }

    if (state.searchGenreFilter && state.searchGenreFilter !== 'all') {
      filtered = filtered.filter((i) => {
        const glist = (i.genres || []).map((g) => String(genreLabel(g)).toLowerCase());
        return glist.some((g) => g.includes(state.searchGenreFilter.toLowerCase()));
      });
    }

    el.searchTitle.innerHTML = `${tabLabel} para <span class="search-query-highlight">"${escapeHtml(query)}"</span> <span class="search-count-pill">${filtered.length}</span>`;

    const filterBar = document.getElementById('searchFilterBar');
    if (filterBar) {
      const typePills = [
        { id: 'all', label: 'Todos', count: counts.all },
        { id: 'movie', label: 'Filmes', count: counts.movie },
        { id: 'series', label: 'Séries', count: counts.series },
        { id: 'channel', label: 'YouTube', count: counts.channel }
      ];
      const genresList = ['Ação', 'Comédia', 'Drama', 'Ficção', 'Terror', 'Animação'];
      const activeGenre = state.searchGenreFilter || 'all';

      filterBar.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none;width:100%;flex-wrap:wrap;">
          ${typePills.filter((p) => p.id !== 'channel' || p.count)
            .map(
              (p) =>
                `<button type="button" class="search-filter-pill ${sFilter === p.id ? 'active' : ''}" data-sfilter="${p.id}">
                  <span>${p.label}</span>
                  <span class="sfilter-badge">${p.count}</span>
                </button>`
            )
            .join('')}
          <div style="height:20px;width:1px;background:rgba(255,255,255,0.15);margin:0 4px;"></div>
          ${genresList
            .map(
              (g) =>
                `<button type="button" class="search-filter-pill ${activeGenre === g ? 'active' : ''}" data-sgenre="${g}" style="font-size:0.75rem;padding:5px 10px;">
                  <span>${g}</span>
                </button>`
            )
            .join('')}
        </div>
      `;
      filterBar.querySelectorAll('[data-sfilter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.searchTypeFilter = btn.dataset.sfilter;
          renderFilteredSearchResults(query);
        });
      });
      filterBar.querySelectorAll('[data-sgenre]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.searchGenreFilter = state.searchGenreFilter === btn.dataset.sgenre ? 'all' : btn.dataset.sgenre;
          renderFilteredSearchResults(query);
        });
      });
    }

    el.searchGrid.innerHTML = '';

    if (!filtered.length) {
      el.searchGrid.innerHTML = `
        <div class="search-empty-card">
          <div class="search-empty-title">Nenhum título encontrado em ${tabLabel}</div>
          <p class="search-empty-sub">Não encontramos resultados para <strong>"${escapeHtml(query)}"</strong>. Verifique a ortografia ou tente buscar por outro termo ou categoria acima.</p>
        </div>
      `;
      return;
    }
    filtered.forEach((item) => {
      el.searchGrid.appendChild(createMediaCard(item));
    });
  }

  // Search handler
  async function performSearch(query) {
    searchRequest?.abort();
    const controller = searchRequest = new AbortController();
    const parsed = splitSearch(query);
    const seq = ++searchSeq;
    state.lastSearchResults = [];
    state.lastSearchQuery = query;
    state.searchTypeFilter = ['movie', 'series'].includes(state.activeFilter) ? state.activeFilter : 'all';
    enterSearchView('Busca');
    el.searchTitle.innerHTML = `Buscando por <span class="search-query-highlight">"${escapeHtml(query)}"</span>...`;
    el.searchGrid.innerHTML = `
      <div class="streams-loading" style="grid-column:1/-1;margin:28px 0;">
        <div class="spinner-purple"></div>
        <span>Pesquisando no catálogo JohnFlix...</span>
      </div>
    `;

    // Instant local match from loaded catalogs & My List while API resolves
    const localMap = new Map();
    [ ...state.catalogRows, { items: [...selection.hero, ...selection.row.items] } ].forEach((r) => {
      (r.items || []).forEach((item) => {
        const sc = computeSearchSimilarity(item, parsed);
        if (sc >= 300 && !localMap.has(`${item.type}:${item.id}`)) {
          localMap.set(`${item.type}:${item.id}`, { ...item, _score: sc });
        }
      });
    });
    state.myList.forEach((item) => {
      const sc = computeSearchSimilarity(item, parsed);
      if (sc >= 300 && !localMap.has(`${item.type}:${item.id}`)) {
        localMap.set(`${item.type}:${item.id}`, { ...item, _score: sc });
      }
    });

    if (localMap.size > 0) {
      state.lastSearchResults = Array.from(localMap.values()).sort((a, b) => b._score - a._score);
      renderFilteredSearchResults(query);
    }

    try {
      const cacheKey = parsed.title.toLowerCase();
      const cached = searchCache.get(cacheKey);
      let data = cached?.until > Date.now() ? cached.data : null;
      if (!data) {
        await new Promise(resolve => setTimeout(resolve, 85));
        if (seq !== searchSeq || controller.signal.aborted) return;
        const response = await fetch('/api/search?q=' + encodeURIComponent(parsed.title), {signal:controller.signal});
        if (!response.ok) throw new Error('Search failed');
        data = await response.json();
        if (data.results?.length) {
          if (searchCache.size >= 40) searchCache.delete(searchCache.keys().next().value);
          searchCache.set(cacheKey, {data, until:Date.now() + 180000});
        }
      }
      if (seq !== searchSeq || state.lastSearchQuery !== query) return;

      const merged = new Map(localMap);
      (data.results || []).forEach((item, idx) => {
        const key = `${item.type}:${item.id}`;
        const score = computeSearchSimilarity(item, parsed);
        if (score < 300 && (parsed.year || localMap.size || idx > 5)) return;
        const sc = score + Math.max(0, 48 - idx);
        if (!merged.has(key)) {
          merged.set(key, { ...item, _score: sc });
        } else {
          const prev = merged.get(key);
          merged.set(key, { ...prev, ...item, poster: prev.poster || item.poster, altPosters: [item.poster, ...(item.altPosters || [])], _score: Math.max(prev._score || 0, sc) });
        }
      });

      const combined = Array.from(merged.values());
      const hasMatches = combined.some(x => x._score >= 300);
      state.lastSearchResults = combined.filter(x => !hasMatches || x._score >= 300)
        .sort((a, b) => b._score - a._score || parseInt(b.year || 0) - parseInt(a.year || 0));
      renderFilteredSearchResults(query);
    } catch (err) {
      if (seq !== searchSeq || localMap.size) return;
      el.searchTitle.textContent = 'Não foi possível buscar agora';
      el.searchGrid.innerHTML = '<button class="btn btn-glass">Tentar novamente</button>';
      el.searchGrid.firstElementChild.onclick = () => performSearch(query);
    }
  }

  function enterSearchView(label) {
    el.catalogContainer.querySelector('.live-screen video')?.pause();
    el.catalogContainer.querySelector('.live-screen iframe')?.contentWindow?.postMessage(JSON.stringify({event:'command',func:'pauseVideo',args:[]}), 'https://www.youtube.com');
    if (el.searchSection.classList.contains('hidden')) lastScroll = window.scrollY;
    $('searchKicker').textContent = label;
    document.body.classList.add('subpage');
    el.searchSection.classList.remove('hidden');
    for (const node of [el.heroBanner, el.continueWatchingRow, el.catalogContainer, $('libraryHeading'), el.homeSuggestionsBar]) node.classList.add('hidden');
    window.scrollTo(0, 0);
  }
  function closeSearch(keepOpen = false) {
    searchSeq++;
    searchRequest?.abort();
    clearTimeout(searchTimer);
    el.searchInput.value = '';
    el.searchClear.classList.add('hidden');
    state.lastSearchQuery = '';
    state.lastSearchResults = [];
    state.searchGenreFilter = 'all';
    setSearchOpen(keepOpen);
    if (el.searchSection.classList.contains('hidden')) return;
    el.searchGrid.replaceChildren();
    el.searchSection.classList.add('hidden');
    el.catalogContainer.classList.remove('hidden');
    const all = state.activeFilter === 'all';
    document.body.classList.toggle('subpage', !all);
    el.heroBanner.classList.toggle('hidden', !all);
    $('libraryHeading').classList.toggle('hidden', !['movie', 'series'].includes(state.activeFilter));
    el.homeSuggestionsBar.classList.toggle('hidden', !all);
    renderContinueWatching();
    window.scrollTo(0, lastScroll);
    requestAnimationFrame(() => document.querySelectorAll('.row-slider').forEach((r) => r.syncButtons?.()));
  }
  function mountModalTrailer(ytId) {
    if (!/^[\w-]{11}$/.test(ytId || '')) return;
    if (!$('inlineTrailer').hidden) return stopModalTrailer();
    $('trailerTitle').textContent = state.currentItem.name + ' · Trailer';
    const frame = document.createElement('iframe');
    frame.title = $('trailerTitle').textContent;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + ytId + '?autoplay=1&playsinline=1&rel=0';
    $('inlineTrailer').hidden = false;
    $('modalTrailerBtn').setAttribute('aria-expanded','true');
    el.modalTrailerWrap.replaceChildren(frame);
    $('inlineTrailer').scrollIntoView({block:'nearest',behavior:motion()});
  }
  function stopModalTrailer() {
    $('inlineTrailer').hidden = true;
    $('modalTrailerBtn').setAttribute('aria-expanded','false');
    el.modalTrailerWrap.replaceChildren();
  }
  function showCast(cast) {
    const names = [...new Set((Array.isArray(cast) ? cast : []).map(x => typeof x === 'string' ? x : x?.name).filter(Boolean))];
    el.modalCast.classList.toggle('hidden', !names.length);
    const heading = document.createElement('h4');
    heading.textContent = 'Elenco';
    const list = document.createElement('ul');
    for (const name of names) {
      const actor = document.createElement('li');
      actor.textContent = name;
      list.append(actor);
    }
    el.modalCast.replaceChildren(heading, list);
  }
  function wrongRuntime(duration) {
    const ref = state.movieIdentity;
    if (state.currentItem?.type !== 'movie' || ref?.id !== state.currentItem.id) return false;
    const expected = parseInt(ref.runtime, 10) * 60;
    return expected >= 600 && Number.isFinite(duration) && duration > 0
      && Math.abs(duration - expected) > Math.max(480, expected * 0.12);
  }
  function syncSynopsis() {
    if (el.detailsModal.classList.contains('hidden') || el.modalDesc.classList.contains('expanded')) return;
    $('synopsisToggle').classList.toggle('hidden', el.modalDesc.scrollHeight <= el.modalDesc.clientHeight + 2);
  }
  // Load codecs only when a title is opened, in parallel with source discovery.
  const libraries = new Map();
  function playerLibrary(src) {
    if (!libraries.has(src)) {
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      }).catch(() => {
        libraries.delete(src);
        return false;
      });
      libraries.set(src, promise);
    }
    return libraries.get(src);
  }
  const hlsUrl = '/vendor/hls.min.js?v=1.7.4';
  const torrentUrl = 'https://cdn.jsdelivr.net/npm/webtorrent@latest/webtorrent.min.js';
  function renderModalRecommendations(item) {
    if (!el.modalRecsSection || !el.modalRecsSlider) return;
    if (item.type === 'tv') {
      el.modalRecsSection.classList.add('hidden');
      return;
    }
    const itemGenres = new Set(Array.isArray(item.genres) ? item.genres : []);
    const candidates = new Map();
    state.catalogRows.forEach((row) => {
      if (row.type === 'tv') return;
      (row.items || []).forEach((cand) => {
        if (!cand || cand.id === item.id || candidates.has(cand.id)) return;
        let score = cand.type === item.type ? 25 : 10;
        if (Array.isArray(cand.genres)) {
          cand.genres.forEach((g) => {
            if (itemGenres.has(g)) score += 30;
          });
        }
        if (cand.imdbRating) score += parseFloat(cand.imdbRating) || 0;
        candidates.set(cand.id, { item: cand, score });
      });
    });

    const sortedRecs = Array.from(candidates.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((x) => x.item);

    if (!sortedRecs.length) {
      el.modalRecsSection.classList.add('hidden');
      return;
    }

    el.modalRecsSection.classList.remove('hidden');
    el.modalRecsSlider.innerHTML = '';
    sortedRecs.forEach((rec) => {
      el.modalRecsSlider.appendChild(createMediaCard(rec));
    });
  }

  // Details Modal & Stream Aggregation (Parallel Meta + Stream Loading)
  async function openItemDetails(item, autoPlayFirst = false, customStreamId = null, customSeason = null, customEp = null) {
    if (autoPlayFirst && el.cloudVideo) {
      try { el.cloudVideo.load(); } catch (e) {}
    }
    stopModalTrailer();
    const seq = state.detailsSeq = (state.detailsSeq || 0) + 1;
    playerLibrary(hlsUrl);
    state.currentItem = item;
    state.currentSeason = Number(customSeason || item.season || 1);
    state.currentEpisode = Number(customEp || item.episode || 1);
    state.currentStream = null;
    state.pendingAutoPlay = false;
    el.playerServerBadge.textContent = '';
    el.detailsModal.querySelector('.modal-card').scrollTop = 0;
    el.detailsModal.scrollTop = 0;
    $('streamPanel').open = false;
    state.trailerId = item.ytId;
    $('modalTrailerBtn').classList.toggle('hidden', !state.trailerId);
    el.modalDesc.classList.remove('expanded');
    $('synopsisToggle').textContent = 'Ler mais';
    $('synopsisToggle').setAttribute('aria-expanded', 'false');
    requestAnimationFrame(syncSynopsis);
    state.pendingResume = Number(item.savedTime || 0);

    state.currentMeta = null;
    state.currentStreams = [];
    state.activeAddonFilter = 'all';

    el.detailsModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    const bg = artwork(item);
    el.modalHero.style.backgroundImage = bg ? 'url(' + JSON.stringify(String(bg)) + ')' : '';
    el.modalTitle.textContent = item.name;
    el.modalDesc.textContent = item.description || '';
    el.modalMeta.innerHTML = metadata(item, true);

    showCast(item.cast);
    state.movieIdentity = item.type === 'movie' ? item : null;
    state.rejectedSources = new Set();
    renderModalRecommendations(item);
    updateModalMyListButton();

    el.seriesSelector.classList.add('hidden');
    el.streamsList.innerHTML = '';
    el.streamAddonTabs.innerHTML = '';
    el.streamCounter.textContent = '...';
    el.streamsLoading.classList.remove('hidden');

    // Start prefetching streams immediately in parallel with metadata!
    const initialTargetId = item.type === 'movie' ? item.id : customStreamId || (item.type === 'series' ? `${item.id}:${state.currentSeason}:${state.currentEpisode}` : item.id);

    // If user clicked "Assistir" directly, open the Player overlay immediately so they enter the movie in <50ms!
    if (autoPlayFirst) {
      el.playerOverlay.classList.remove('hidden', 'hud-idle');
      el.playerServerDrawer.classList.add('hidden');
      el.playerLoader.classList.remove('hidden');
      el.playerLoaderTitle.textContent = 'Conectando…';
      el.playerLoaderSub.textContent = item.name || 'Conectando ao melhor servidor...';
      if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.add('hidden');
      el.playerTitle.textContent = item.name || 'Reproduzindo';
      showPlayerHud();
    }

    // Load streams immediately for movies, TV AND series (don't wait for Cinemeta metadata to start loading streams!)
    loadStreamsForTarget(item.type, initialTargetId, autoPlayFirst);

    if (item.type === 'tv') return;

    try {
      const isVaultItem = String(item.id || '').startsWith('vault:') || item.isVaultItem || state.isVaultMode;
      const metaUrl = isVaultItem
        ? `/api/vault/meta?id=${encodeURIComponent(item.id)}`
        : `/api/meta/${item.type}/${encodeURIComponent(item.id)}`;
      const metaRes = await fetch(metaUrl);
      const metaData = await metaRes.json();
      if (state.detailsSeq !== seq) return;
      if (metaData?.meta && (!metaData.meta.id || metaData.meta.id === item.id)) {
        state.currentMeta = metaData.meta;
        if (!isVaultItem) {
          const realType = (metaData.meta.type === 'series' || (Array.isArray(metaData.meta.videos) && metaData.meta.videos.length > 1))
            ? 'series'
            : (metaData.meta.type === 'movie' ? 'movie' : item.type);
          if (realType !== item.type) {
            item.type = realType;
            const newPill = realType === 'series' ? '<span class="meta-pill">Série</span>' : '<span class="meta-pill">Filme</span>';
            el.modalMeta.innerHTML = el.modalMeta.innerHTML.replace(/<span class="meta-pill">.*?<\/span>/, newPill);
            if (realType === 'series') {
              loadStreamsForTarget('series', customStreamId || `${item.id}:${customSeason || 1}:${customEp || 1}`, autoPlayFirst);
            } else {
              el.seriesSelector.classList.add('hidden');
              loadStreamsForTarget('movie', item.id, autoPlayFirst);
            }
          }
        }
        if (metaData.meta.description && (!item.description || /^Elenco:/i.test(item.description))) {
          el.modalDesc.textContent = metaData.meta.description;
        }
        if (metaData.meta.background && !bg) {
          el.modalHero.style.backgroundImage = 'url(' + JSON.stringify(String(metaData.meta.background)) + ')';
        }
        el.modalMeta.innerHTML = metadata({ ...item, ...metaData.meta }, true);
        requestAnimationFrame(syncSynopsis);
        if (metaData.meta.cast?.length) showCast(metaData.meta.cast);
        if (item.type === 'movie' && metaData.meta.runtime) state.movieIdentity = metaData.meta;
        // A shared link may receive its sources before the verified title and aliases.
        if (usesVodServers(item) && state.currentItem === item && state.currentMeta.id === item.id) {
          if (item.name === 'Vídeo Compartilhado' && state.currentMeta.name) {
            item.name = state.currentMeta.name;
            el.modalTitle.textContent = item.name;
          }
          if (state.vodSources?.length) {
            const hadSources = state.currentStreams.length > 0;
            state.currentStreams = selectTitleSources(state.vodSources, item);
            el.streamCounter.textContent = state.currentStreams.length;
            renderStreamsList();
            renderPlayerDrawer();
            if (!hadSources && state.currentStreams.length && !state.currentStream && !el.playerOverlay.classList.contains('hidden')) {
              launchCloudPlayer(pickBestPlayableStream(state.currentStreams));
            }
          }
        }
        const metaYtId = metaData.meta.ytId || (Array.isArray(metaData.meta.trailers) && metaData.meta.trailers[0] && metaData.meta.trailers[0].source) || null;
        state.trailerId = metaYtId || state.trailerId;
        $('modalTrailerBtn').classList.toggle('hidden', !state.trailerId);
      }
    } catch (e) {}
    if (state.detailsSeq !== seq) return;
    if (item.type === 'series' && state.currentMeta && Array.isArray(state.currentMeta.videos) && state.currentMeta.videos.length > 0) {
      setupSeriesEpisodes(state.currentMeta.videos, false, customStreamId, customSeason, customEp, true);
    }
  }

  function updateModalMyListButton() {
    if (!state.currentItem || !el.modalMyListBtn) return;
    const inList = isInMyList(state.currentItem.id);
    el.modalMyListBtn.innerHTML = icon(inList ? 'check' : 'bookmark') + '<span>Minha lista</span>';
    el.modalMyListBtn.setAttribute('aria-pressed', String(inList));
  }

  function setupSeriesEpisodes(videos, autoPlayFirst, customStreamId, customSeason, customEp, skipInitialStreamLoad = false) {
    el.seriesSelector.classList.remove('hidden');
    const seasonsMap = new Map();
    videos.forEach((v) => {
      const s = Number(v.season);
      if (!s || s <= 0) return;
      if (!seasonsMap.has(s)) seasonsMap.set(s, []);
      seasonsMap.get(s).push(v);
    });

    const seasons = Array.from(seasonsMap.keys()).sort((a, b) => a - b);
    if (!seasons.length) {
      el.seriesSelector.classList.add('hidden');
      if (!skipInitialStreamLoad) {
        loadStreamsForTarget('series', customStreamId || `${state.currentItem.id}:1:1`, autoPlayFirst);
      }
      return;
    }

    const initialSeason = customSeason && seasonsMap.has(Number(customSeason)) ? Number(customSeason) : seasons[0];
    el.seasonSelect.innerHTML = seasons
      .map((s) => `<option value="${s}" ${s === initialSeason ? 'selected' : ''}>Temporada ${s}</option>`)
      .join('');

    const renderSeasonEpisodes = (seasonNum, triggerAuto = false, targetEpNum = null, skipLoad = false) => {
      state.currentSeason = seasonNum;
      const eps = (seasonsMap.get(seasonNum) || []).sort((a, b) => (a.episode || a.number || 0) - (b.episode || b.number || 0));
      el.episodesGrid.innerHTML = '';

      let selectedEpObj = eps[0];
      eps.forEach((ep, idx) => {
        const epNum = ep.episode || ep.number || idx + 1;
        if (targetEpNum && Number(epNum) === Number(targetEpNum)) {
          selectedEpObj = ep;
        }
        const isCurrent = targetEpNum ? Number(epNum) === Number(targetEpNum) : idx === 0;
        const epTitle = ep.name || ep.title || `Episódio ${epNum}`;
        const rawEpId = ep.id || `${state.currentItem.id}:${seasonNum}:${epNum}`;
        const streamId = String(state.currentItem.id).startsWith('vault:') && !String(rawEpId).startsWith('vault:')
          ? `vault:${state.currentItem.vaultAddonId || 'midnight'}:series:${rawEpId}`
          : rawEpId;

        const card = document.createElement('div');
        card.className = `ep-card ${isCurrent ? 'active' : ''}`;
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.innerHTML = `
          <div class="ep-top-row">
            <span class="ep-num" data-n="${epNum}">EP ${epNum}</span>
            <button class="ep-pl-btn" title="Salvar este episódio em uma Playlist">+ Playlist</button>
          </div>
          <span class="ep-name">${escapeHtml(epTitle)}</span>
        `;

        card.querySelector('.ep-pl-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          openPlaylistModal({
            ...state.currentItem,
            uid: `${state.currentItem.id}:S${seasonNum}E${epNum}`,
            targetStreamId: streamId,
            season: seasonNum,
            episode: epNum,
            epLabel: `T${seasonNum}:E${epNum} • ${epTitle}`
          });
        });

        card.addEventListener('click', () => {
          el.episodesGrid.querySelectorAll('.ep-card').forEach((c) => c.classList.remove('active'));
          card.classList.add('active');
          state.currentSeason = seasonNum;
          state.currentEpisode = epNum;
          customStreamId = null;
          const targetEpId = (streamId && streamId.includes(':')) ? streamId : `${state.currentItem.id}:${seasonNum}:${epNum}`;
          const cwEntry = (state.continueWatching || []).find((i) => i.targetStreamId === targetEpId || (i.id === state.currentItem.id && Number(i.season) === Number(seasonNum) && Number(i.episode) === Number(epNum)));
          state.pendingResume = cwEntry && cwEntry.savedTime > 5 ? Number(cwEntry.savedTime) : 0;
          loadStreamsForTarget('series', targetEpId, true);
        });
        el.episodesGrid.appendChild(card);
      });

      if (selectedEpObj) {
        state.currentEpisode = selectedEpObj.episode || selectedEpObj.number || 1;
        const baseId = String(state.currentItem.id).split(':')[0];
        const rawEpId = (selectedEpObj.id && String(selectedEpObj.id).startsWith('tt') && String(selectedEpObj.id).includes(':'))
          ? selectedEpObj.id
          : `${baseId}:${seasonNum}:${state.currentEpisode}`;
        const resolvedEpId = String(state.currentItem.id).startsWith('vault:') && !String(rawEpId).startsWith('vault:')
          ? `vault:${state.currentItem.vaultAddonId || 'midnight'}:series:${rawEpId}`
          : rawEpId;
        const streamId = customStreamId || resolvedEpId;
        customStreamId = null;
        if (!skipLoad || streamId !== currentLoadTargetId) {
          loadStreamsForTarget('series', streamId, triggerAuto);
        }
      }
    };

    el.seasonSelect.onchange = (e) => {
      customStreamId = null;
      customEp = null;
      renderSeasonEpisodes(Number(e.target.value), false, null, false);
    };
    renderSeasonEpisodes(initialSeason, autoPlayFirst, customEp, skipInitialStreamLoad);
  }

  function mergeStreamsPayload(prevData, nextData) {
    const serverMap = new Map();
    const order = [];
    const registerOrder = (id) => { if (id && !order.includes(id)) order.push(id); };
    for (const a of (state.addons || [])) registerOrder(a.id);
    for (const srv of (prevData?.servers || [])) {
      serverMap.set(srv.addonId, srv);
      registerOrder(srv.addonId);
    }
    for (const srv of (nextData?.servers || [])) {
      const prev = serverMap.get(srv.addonId);
      registerOrder(srv.addonId);
      // Never lose streams that already loaded on the fast pass if a slow addon flakes on the full pass
      if (!prev || srv.count >= prev.count || (prev.count === 0 && srv.status !== 'loading')) {
        serverMap.set(srv.addonId, srv);
      }
    }
    const mergedServers = order.map((id) => serverMap.get(id)).filter(Boolean);
    const seenKeys = new Set();
    const mergedStreams = [];
    const pushUnique = (list) => {
      for (const s of (list || [])) {
        const key = `${s.addonId || ''}:${getStreamKey(s)}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        mergedStreams.push(s);
      }
    };
    pushUnique(prevData?.streams);
    pushUnique(nextData?.streams);
    for (const srv of mergedServers) pushUnique(srv.streams);
    return { servers: mergedServers, streams: mergedStreams };
  }

  let currentLoadTargetId = null;
  async function loadStreamsForTarget(type, targetId, autoPlayFirst = false) {
    currentLoadTargetId = targetId;
    const seq = state.loadSeq = (state.loadSeq || 0) + 1;
    const vod = usesVodServers(state.currentItem);
    state.vodSources = null;
    state.vodIdentity = null;
    el.playerOverlay.classList.toggle('vod-player', vod);
    el.playerServerDrawer.classList.toggle('vod-sources', vod);
    $('streamPanel').classList.toggle('vod-sources', vod);
    if (vod) el.streamAddonTabs.hidden = true;
    state.currentStreams = [];
    state.currentStream = null;
    state.activeAddonFilter = 'all';
    state.servers = (state.addons || []).map(a => ({addonId:a.id, addonName:a.name, status:'loading'}));
    el.streamAddonTabs.replaceChildren();
    $('streamTools').replaceChildren();
    $('drawerTools').replaceChildren();
    delete $('drawerTools').dataset.provider;
    el.playerDrawerList.replaceChildren();
    state.pendingAutoPlay = autoPlayFirst;
    el.streamsLoading.classList.remove('hidden');
    el.streamsList.innerHTML = '';
    el.streamCounter.textContent = '...';
    if (vod) {
      renderStreamsList();
      renderPlayerDrawer();
    }

    try {
      const item = state.currentItem;
      const wantAutoPlay = Boolean(autoPlayFirst || state.pendingAutoPlay);
      const data = await (async () => {
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const d = await prefetchStreams(type, targetId, item, { fast: usesVodServers(item) ? wantAutoPlay : wantAutoPlay || type === 'movie' || type === 'series' });
            if (Array.isArray(d?.streams) && (d.streams.length > 0 || d.hasPending)) return d;
            if (attempt === 2) return d;
          } catch (e) {
            if (attempt === 2) throw e;
          }
          clientStreamsCache.delete(`fast:${type}:${targetId}`);
          clientStreamsCache.delete(`${type}:${targetId}`);
          clientStreamsCache.delete(`fast:vault:${targetId}`);
          clientStreamsCache.delete(`vault:${targetId}`);
          if (currentLoadTargetId !== targetId || seq !== state.loadSeq) return null;
          await new Promise((res) => setTimeout(res, 700 * (attempt + 1)));
        }
      })();
      if (!data) return;
      if (currentLoadTargetId !== targetId || seq !== state.loadSeq) return;
      el.streamsLoading.classList.add('hidden');

      if (vod) {
        state.vodSources = data.streams || [];
        acceptVodIdentity(item,data);
      }
      if (item.type === 'movie' && data.movieIdentity?.id === item.id && data.movieIdentity.runtime) {
        state.movieIdentity = data.movieIdentity;
        item.runtime = data.movieIdentity.runtime;
        if (data.movieIdentity.year) item.year = parseInt(data.movieIdentity.year, 10) || item.year;
        if (wrongRuntime(item.duration)) { state.pendingResume = 0; state.isResuming = false; }
      }
      state.currentStreams = selectTitleSources(data.streams || [], item);
      el.streamCounter.textContent = state.currentStreams.length;

      if (!vod && state.activeAddonFilter !== 'all') {
        const hasMatching = state.currentStreams.some((s) => s.addonId === state.activeAddonFilter);
        if (!hasMatching) state.activeAddonFilter = 'all';
      }

      renderAddonFilterTabs(data.servers || []);
      renderStreamsList();
      renderPlayerDrawer();

      let needsAutoPlayAfterFull = false;
      const bestFastPlayable = pickBestPlayableStream(state.currentStreams);
      if (state.pendingAutoPlay && !state.currentStream) {
        state.pendingAutoPlay = false;
        state.autoPlayTesting = true;
        const waitForDirect = vod && data.hasPending && bestFastPlayable &&
          (bestFastPlayable.playType === 'torrent' ||
            (bestFastPlayable.addonId === 'framextv' && data.streams.some(s => s.addonId === 'fenixflix' && s.isDub)));
        if (bestFastPlayable && !waitForDirect) {
          launchCloudPlayer(bestFastPlayable);
        } else if (data?.hasPending) {
          needsAutoPlayAfterFull = true;
        } else if (state.currentStreams.length > 0) {
          launchCloudPlayer(pickBestPlayableStream(state.currentStreams));
        } else {
          tryNextWorkingStream(null);
        }
      }

      if (data?.hasPending) {
        const fastCount = state.currentStreams.length;
        Promise.resolve(prefetchStreams(type, targetId, item, { fast: false }))
          .catch(error => {
            if (currentLoadTargetId !== targetId || seq !== state.loadSeq) throw error;
            return prefetchStreams(type, targetId, item, {fast:false});
          })
          .then((fullData) => {
            if (currentLoadTargetId !== targetId || seq !== state.loadSeq || !fullData) return;
            const merged = mergeStreamsPayload({ servers: data.servers || [], streams: vod ? state.vodSources : state.currentStreams }, fullData);
            if (vod) {
              state.vodSources = merged.streams;
              acceptVodIdentity(item,fullData);
              for (const srv of merged.servers) if (srv.status === 'loading') srv.status = 'timeout';
            }
            state.currentStreams = selectTitleSources(merged.streams || [], item);
            el.streamCounter.textContent = state.currentStreams.length;

            if (!vod && state.activeAddonFilter !== 'all') {
              const hasMatching = state.currentStreams.some((s) => s.addonId === state.activeAddonFilter);
              if (!hasMatching) state.activeAddonFilter = 'all';
            }

            renderAddonFilterTabs(merged.servers);
            renderStreamsList();
            renderPlayerDrawer();

            const isCurrentlyPlaying = el.cloudVideo && !el.cloudVideo.paused && el.cloudVideo.currentTime > 0.1;
            const fastFailedAll = wantAutoPlay
              && !isCurrentlyPlaying
              && state.currentStreams.length > fastCount
              && el.playerLoader
              && !el.playerLoader.classList.contains('hidden')
              && el.playerLoaderSwitchBtn
              && !el.playerLoaderSwitchBtn.classList.contains('hidden');

            const nextPlayable = state.currentStreams.find((s) => isStreamPlayableNow(s) && !failedStreamKeys.has(getStreamKey(s)));
            if (seq !== state.manualLoadSeq && !el.playerOverlay.classList.contains('hidden') && !isCurrentlyPlaying && (needsAutoPlayAfterFull || (fastFailedAll && nextPlayable))) {
              if (nextPlayable) {
                launchCloudPlayer(nextPlayable);
              } else if (state.currentStreams.length > 0) {
                launchCloudPlayer(pickBestPlayableStream(state.currentStreams));
              } else {
                tryNextWorkingStream(null);
              }
            }
          })
          .catch(() => {
            if (currentLoadTargetId !== targetId || state.loadSeq !== seq) return;
            state.servers = (state.servers || []).map(s => s.status === 'loading' ? {...s,status:'timeout'} : s);
            renderStreamsList();
            renderPlayerDrawer();
            const isCurrentlyPlaying = el.cloudVideo && !el.cloudVideo.paused && el.cloudVideo.currentTime > 0.1;
            if (seq !== state.manualLoadSeq && !isCurrentlyPlaying && needsAutoPlayAfterFull && !el.playerOverlay.classList.contains('hidden')) {
              if (vod && bestFastPlayable && !state.currentStream) launchCloudPlayer(bestFastPlayable);
              else tryNextWorkingStream(null);
            }
          });
      }
    } catch (err) {
      if (currentLoadTargetId !== targetId || seq !== state.loadSeq) return;
      el.streamsLoading.classList.add('hidden');
      state.currentStreams = [];
      state.activeAddonFilter = 'all';
      el.streamCounter.textContent = '0';
      renderAddonFilterTabs(vod ? state.servers.map(s => ({...s, status:'offline'})) : []);
      renderStreamsList();
      renderPlayerDrawer();
      if (state.pendingAutoPlay) {
        state.pendingAutoPlay = false;
        tryNextWorkingStream(null);
      }
    }
  }

  function usesVodServers(item) {
    return ['movie', 'series'].includes(item?.type) && !item.isVaultItem && !String(item.id).startsWith('vault:');
  }

  function acceptVodIdentity(item, data) {
    const ref = data.sourceIdentity;
    if (!ref || ref.id !== item.id || ref.type !== item.type || data.id !== currentLoadTargetId) return;
    const year = parseInt(item.year || item.releaseInfo,10);
    if (year && ref.year && year !== ref.year) return;
    state.vodIdentity = ref;
    if (item.type === 'movie' && ref.runtime) state.movieIdentity = ref;
    if (item.name === 'Vídeo Compartilhado' && ref.name) {
      item.name = ref.localized || ref.name;
      el.modalTitle.textContent = item.name;
    }
  }

  // Keep the player and the title page independent, but use the same catalogue.
  const vodViews = new WeakMap();
  function vodView(drawer) {
    const panel = drawer ? el.playerServerDrawer : $('streamPanel');
    let view = vodViews.get(panel);
    if (!view || view.seq !== state.loadSeq) {
      view = { seq: state.loadSeq, addonId: '', quality: '', audio: '', menu: '', shown: 40 };
      vodViews.set(panel, view);
    }
    return view;
  }

  function vodButton(className, text, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = text;
    button.onclick = action;
    return button;
  }

  function setVodMenu(drawer, key) {
    const view = vodView(drawer);
    const from = view.menu;
    view.menu = key;
    renderVodSources(drawer, true);
    const panel = drawer ? el.playerServerDrawer : $('streamPanel');
    const target = key
      ? panel.querySelector('.vod-option[aria-pressed="true"]') || panel.querySelector('.vod-option')
      : panel.querySelector('[data-filter="' + (from || 'addonId') + '"]');
    if (target) {
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest'});
    }
  }

  function handleVodKeys(e, back) {
    if (!usesVodServers(state.currentItem) || !el.castModal.classList.contains('hidden')) return false;
    const inPlayer = !el.playerOverlay.classList.contains('hidden');
    const drawer = inPlayer && !el.playerServerDrawer.classList.contains('hidden');
    const details = !inPlayer && $('streamPanel').open && $('streamPanel').contains(e.target);
    const arrows = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
    if (!drawer && !details) {
      if (!inPlayer || !arrows.includes(e.key)) return false;
      const top = $('playerTopbar');
      const horizontal = e.key === 'ArrowLeft' || e.key === 'ArrowRight';
      if (horizontal && (!top.contains(e.target) || el.playerOverlay.classList.contains('hud-idle'))) return false;
      e.preventDefault();
      showPlayerHud();
      if (horizontal) {
        const buttons = [...top.querySelectorAll('button')].filter(b => b.offsetWidth && !b.disabled);
        const next = buttons[buttons.indexOf(e.target) + (e.key === 'ArrowLeft' ? -1 : 1)];
        if (next) next.focus();
      } else el.switchServerBtn.focus();
      return true;
    }
    const view = vodView(drawer);
    if (back) {
      if (!view.menu && !drawer) return false;
      e.preventDefault();
      if (view.menu) setVodMenu(drawer, '');
      else {
        el.playerServerDrawer.classList.add('hidden');
        showPlayerHud();
        el.switchServerBtn.focus({preventScroll:true});
      }
      return true;
    }
    if (!arrows.includes(e.key) && !(drawer && e.key === 'Tab')) return false;
    const panel = drawer ? el.playerServerDrawer : $('streamPanel');
    const targets = [...panel.querySelectorAll('summary,button:not(:disabled)')].filter(b => b.offsetWidth);
    const index = targets.indexOf(document.activeElement);
    const step = (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.shiftKey) ? -1 : 1;
    let next = index < 0 ? 0 : index + step;
    if (!drawer && !targets[next]) return false;
    e.preventDefault();
    if (e.key === 'Tab') next = (next + targets.length) % targets.length;
    const target = targets[next];
    if (target) {
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest'});
    }
    return true;
  }

  // Menus use ordinary buttons inside the scroll area. Native popups may open
  // behind a fullscreen video in embedded browsers or consume remote keys.
  function renderVodSources(drawer, reset = false) {
    const list = drawer ? el.playerDrawerList : el.streamsList;
    const controls = $(drawer ? 'drawerTools' : 'streamTools');
    if (drawer ? el.playerServerDrawer.classList.contains('hidden') : !$('streamPanel').open) return;
    const view = vodView(drawer);
    const scroll = reset ? 0 : list.scrollTop;
    const focused = reset ? null : document.activeElement;
    const focusKey = focused && (list.contains(focused) || controls.contains(focused)) ? focused.vodKey : null;
    controls.replaceChildren();
    list.replaceChildren();
    list.onscroll = null;
    const streams = state.currentStreams;
    const providers = new Map((state.addons || []).map(a => [a.id, {addonName:a.name}]));
    for (const srv of state.servers || []) providers.set(srv.addonId, srv);
    const counts = new Map();
    for (const source of streams) {
      if (!providers.has(source.addonId)) providers.set(source.addonId, source);
      counts.set(source.addonId, (counts.get(source.addonId) || 0) + 1);
    }
    const amount = n => n + (n === 1 ? ' fonte' : ' fontes');
    function availability(id) {
      const srv = providers.get(id);
      if (counts.has(id)) return amount(counts.get(id));
      if (['orangebyte','tvdb_search'].includes(id) || srv?.status === 'unsupported') return 'Só catálogo';
      if (srv?.status === 'loading') return 'Consultando…';
      if (['offline','timeout'].includes(srv?.status)) return 'Sem resposta';
      if (srv?.count || srv?.status === 'filtered') return 'Sem opções compatíveis';
      return 'Sem fontes para este título';
    }
    const headings = {addonId:'Servidores', quality:'Qualidade', audio:'Áudio'};
    const providerName = id => providers.get(id)?.addonName || id;
    const scoped = view.addonId ? streams.filter(s => s.addonId === view.addonId) : streams;
    const qualities = new Set(scoped.map(s => s.quality).filter(Boolean));
    if (!qualities.has(view.quality)) view.quality = '';
    const byQuality = view.quality ? scoped.filter(s => s.quality === view.quality) : scoped;
    const audios = new Set(byQuality.map(s => s.audio).filter(Boolean));
    if (!audios.has(view.audio)) view.audio = '';
    const results = byQuality.filter(s => !view.audio || s.audio === view.audio);
    const active = state.currentStream;
    const selected = drawer && active && results.find(s => s === active ||
      (s.addonId === active.addonId && s.serverLabel === active.serverLabel && getStreamKey(s) === getStreamKey(active)));
    const heading = text => {
      const h = document.createElement('h5');
      h.className = 'vod-group';
      h.textContent = text;
      list.appendChild(h);
    };
    function option(value, label, detail, key) {
      const button = vodButton('vod-option', '', () => {
        view[key] = value;
        if (key === 'addonId') {
          view.quality = view.audio = '';
          if (!drawer) state.activeAddonFilter = value || 'all';
        }
        view.shown = 40;
        setVodMenu(drawer, '');
      });
      button.vodKey = 'option-' + key + '-' + value;
      if (key === 'addonId') button.dataset.provider = value || 'all';
      button.setAttribute('aria-pressed', String(view[key] === value));
      button.innerHTML = '<span>' + escapeHtml(label) + '</span><small>' + escapeHtml(detail) + '</small>'
        + (view[key] === value ? icon('check') : '');
      list.appendChild(button);
    }
    controls.classList.toggle('vod-menu-open', !!view.menu);
    if (view.menu) {
      const key = view.menu;
      const back = vodButton('vod-back', '', () => setVodMenu(drawer, ''));
      back.innerHTML = icon('back') + headings[key] + (key === 'addonId' ? ' (' + providers.size + ')' : '');
      back.setAttribute('aria-label','Voltar às fontes');
      back.vodKey = 'back';
      controls.appendChild(back);
      if (key === 'addonId') {
        option('', 'Todos os servidores', amount(streams.length), key);
        for (const available of [true, false]) {
          const ids = [...providers.keys()].filter(id => counts.has(id) === available);
          if (!ids.length) continue;
          heading((available ? 'Com fontes' : 'Outros servidores') + ' (' + ids.length + ')');
          for (const id of ids) option(id, providerName(id), availability(id), key);
        }
      } else {
        const pool = key === 'quality' ? scoped : byQuality;
        option('', key === 'quality' ? 'Todas as qualidades' : 'Todos os áudios', amount(pool.length), key);
        for (const value of key === 'quality' ? qualities : audios) {
          option(value, value, amount(pool.filter(s => s[key] === value).length), key);
        }
      }
    } else {
      for (const key of Object.keys(headings)) {
        const button = vodButton('vod-filter', '', () => setVodMenu(drawer, key));
        const label = key === 'addonId' ? (view.addonId ? providerName(view.addonId) : 'Todos os servidores') : view[key] || headings[key];
        button.vodKey = key;
        button.dataset.filter = key;
        button.setAttribute('aria-label', headings[key] + ', ' + label);
        button.setAttribute('aria-controls', list.id);
        button.classList.toggle('is-filtered', !!view[key]);
        button.innerHTML = (key === 'addonId' ? icon('server') : '') + '<span>' + escapeHtml(label) + '</span>'
          + (key === 'addonId' && !view.addonId ? '<b>' + providers.size + '</b>' : '') + icon('chev');
        controls.appendChild(button);
      }
      const status = document.createElement('small');
      status.setAttribute('aria-live', 'polite');
      const matches = new Set(results.map(s => s.addonId)).size;
      status.textContent = amount(results.length) + (view.addonId ? '' : ' em ' + matches + ' de ' + providers.size + ' servidores');
      controls.appendChild(status);
      if (!results.length) {
        const message = document.createElement('p');
        message.className = 'empty-sources';
        const waiting = !el.streamsLoading.classList.contains('hidden');
        message.textContent = view.addonId ? providerName(view.addonId) + ' · ' + availability(view.addonId)
          : waiting ? 'Consultando servidores…' : 'Nenhuma fonte compatível encontrada.';
        list.appendChild(message);
        if (view.addonId || view.quality || view.audio) {
          const clear = vodButton('btn btn-glass btn-sm', 'Ver todas as fontes', () => {
            view.addonId = view.quality = view.audio = '';
            if (!drawer) state.activeAddonFilter = 'all';
            setVodMenu(drawer, '');
          });
          clear.vodKey = 'clear';
          list.appendChild(clear);
        } else if (!waiting) {
          const retry = vodButton('btn btn-glass btn-sm', 'Buscar novamente', () => {
            if (!currentLoadTargetId || view.seq !== state.loadSeq) return;
            const type = state.currentItem.type;
            for (const prefix of ['', 'fast:']) clientStreamsCache.delete(prefix + type + ':' + currentLoadTargetId);
            loadStreamsForTarget(type, currentLoadTargetId, drawer);
          });
          retry.vodKey = 'retry';
          list.appendChild(retry);
        }
      } else {
        // Show each provider once before the long list of alternate releases.
        const seen = new Set();
        const first = [], rest = [];
        if (selected) { first.push(selected); seen.add(selected.addonId); }
        const ranked = results.filter(s => s !== selected).map(s => ({s, playable:isStreamPlayableNow(s)}));
        ranked.sort((a,b) => Number(b.playable) - Number(a.playable));
        for (const {s} of ranked) {
          if (seen.has(s.addonId)) rest.push(s);
          else { seen.add(s.addonId); first.push(s); }
        }
        const ordered = first.concat(rest);
        let position = 0;
        const more = vodButton('load-sources btn btn-glass btn-sm', '', () => append(40));
        more.vodKey = 'more';
        function append(n) {
          const hadFocus = document.activeElement === more;
          more.remove();
          const batch = document.createDocumentFragment();
          const end = Math.min(position + n, ordered.length);
          const start = position;
          for (; position < end; position++) {
            if (first.length > 1 && position === first.length) {
              const h = document.createElement('h5');
              h.className = 'vod-group';
              h.textContent = 'Mais opções';
              batch.appendChild(h);
            }
            const s = ordered[position];
            const current = s === selected;
            const button = vodButton('source-row ' + (drawer ? 'drawer-stream-row' : 'stream-item') + (current ? ' active' : ''), '', () => {
              if (drawer) el.playerServerDrawer.classList.add('hidden');
              if (!current || el.cloudVideo.error || el.cloudVideo.readyState < 2) playStreamManually(s);
            });
            button.vodKey = s.addonId + ':' + getStreamKey(s);
            button.dataset.provider = s.addonId;
            const name = providerName(s.addonId);
            const title = s.serverLabel || name;
            const suffix = title.split(' • ').slice(1).join(' • ');
            const release = s.releaseTitle && !/^(?:\d{3,4}p|4k)$/i.test(s.releaseTitle.trim()) ? s.releaseTitle : '';
            const alias = s.addonId === 'fenixflix' ? (s.rawTitle || '').split(' • ').pop().replace(/^[^\p{L}\p{N}]+/u,'') : '';
            const label = suffix || alias || (title.startsWith(name) ? '' : title);
            const sub = release && (s.playType === 'torrent' || s.addonId === 'plaviohd' || release.startsWith(label))
              ? release : [label, release].filter((v,i,a) => v && v !== name && a.indexOf(v) === i).join(' · ');
            const tags = [s.quality, s.audio, s.playType === 'torrent' ? 'P2P' : '', s.size, s.hdrTag, s.audioChannels, s.codec, s.seeds && (s.seeds + ' seeds')].filter(Boolean);
            const playing = current && !el.cloudVideo.paused && el.cloudVideo.readyState >= 2;
            button.innerHTML = '<span class="stream-dot"></span><span class="stream-main"><strong class="stream-server-name">' +
              escapeHtml(name) + '</strong>' + (sub ? '<small>' + escapeHtml(sub) + '</small>' : '') +
              '<span class="stream-badges-row">' + tags.map(t => '<span>' + escapeHtml(t) + '</span>').join('') +
              '</span></span><span class="drawer-stream-status">' + (current ? icon('check') + '<span>' + (playing ? 'Reproduzindo' : 'Selecionada') + '</span>' : icon('play')) + '</span>';
            if (current) button.setAttribute('aria-current','true');
            if (sub) button.title = sub;
            button.firstElementChild.style.backgroundColor = s.addonColor || 'var(--accent)';
            batch.appendChild(button);
          }
          list.appendChild(batch);
          view.shown = Math.max(40, position);
          if (position < ordered.length) {
            more.textContent = 'Mostrar mais (' + (ordered.length - position) + ')';
            list.appendChild(more);
          } else list.onscroll = null;
          if (hadFocus) list.querySelectorAll('.source-row')[start]?.focus();
        }
        list.onscroll = () => { if (list.scrollHeight - list.clientHeight - list.scrollTop < 440) append(40); };
        append(view.shown);
      }
    }
    list.scrollTop = scroll;
    if (focusKey) {
      const replacement = [...controls.children, ...list.children].find(node => node.vodKey === focusKey);
      (replacement || controls.querySelector('button'))?.focus({preventScroll:true});
    }
  }

  function renderAddonFilterTabs(servers) {
    if (usesVodServers(state.currentItem)) {
      state.servers = servers;
      el.streamAddonTabs.hidden = true;
      return;
    }
    state.servers = servers.length ? servers : (state.addons || []).map(a => ({
      addonId:a.id, addonName:a.name, status:'offline'
    }));
    el.streamAddonTabs.hidden = true;
  }

  // Both panels work with the complete array. Only attach rows as they are
  // reached so that even a large set of sources never blocks video startup.
  function renderSources(drawer) {
    if (usesVodServers(state.currentItem)) return renderVodSources(drawer);
    const list = drawer ? el.playerDrawerList : el.streamsList;
    const controls = $(drawer ? 'drawerTools' : 'streamTools');
    if (drawer ? el.playerServerDrawer.classList.contains('hidden') : !$('streamPanel').open) return;
    const scroll = controls.querySelector('.source-shortcuts')?.scrollTop || 0;
    const prev = Object.fromEntries([...controls.querySelectorAll('select')].map((b) => [b.name, b.value]));
    controls.replaceChildren();
    list.replaceChildren();
    const streams = state.currentStreams;
    const filter = (key, label, entries) => {
      const select = document.createElement('select');
      select.name = key;
      select.setAttribute('aria-label', label);
      select.add(new Option(label, ''));
      entries.forEach((name, value) => { if (value) select.add(new Option(name || value, value)); });
      select.value = entries.has(prev[key]) ? prev[key] : '';
      select.onchange = draw;
      controls.appendChild(select);
      return select;
    };
    const providers = new Map((state.servers || []).map(s => [s.addonId,s]));
    const counts = new Map();
    for (const s of streams) {
      counts.set(s.addonId,(counts.get(s.addonId) || 0) + 1);
      if (!providers.has(s.addonId)) providers.set(s.addonId,s);
    }
    const reason = srv => {
      const count = counts.get(srv?.addonId);
      if (count) return count + (count === 1 ? ' fonte' : ' fontes');
      if (srv?.notice === 'auth') return 'Requer acesso';
      if (srv?.notice === 'ended') return 'Serviço encerrado';
      if (srv?.status === 'unsupported') return 'Só catálogo';
      if (srv?.status === 'loading') return 'Consultando…';
      if (srv?.status === 'timeout') return 'Tempo esgotado';
      if (srv?.status === 'offline') return 'Sem resposta';
      if (srv?.count) return 'Sem correspondência';
      return 'Sem vídeo para este título';
    };
    const ordered = [...providers.values()].sort((a,b) => Number(counts.has(b.addonId)) - Number(counts.has(a.addonId)));
    const shortcuts = document.createElement('div');
    shortcuts.className = 'source-shortcuts';
    shortcuts.setAttribute('aria-label','Servidores');
    const selectedId = drawer ? controls.dataset.provider : state.activeAddonFilter;
    let selectedProvider = providers.has(selectedId) ? selectedId : 'all';
    const choose = id => {
      selectedProvider = id;
      if (drawer) controls.dataset.provider = id;
      else state.activeAddonFilter = id;
      quality.value = audio.value = '';
      draw();
    };
    for (const srv of [{addonId:'all',addonName:'Todos'}, ...ordered]) {
      const id = srv.addonId;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.provider = id;
      const detail = document.createElement('span');
      detail.textContent = id === 'all' ? streams.length + ' fontes' : reason(srv);
      button.append(srv.addonName || id, detail);
      button.onclick = () => choose(selectedProvider === id ? 'all' : id);
      shortcuts.append(button);
    }
    controls.prepend(shortcuts);
    shortcuts.scrollTop = scroll;
    const quality = filter('quality', 'Qualidade', new Map(streams.map((s) => [s.quality, s.quality])));
    const audio = filter('audio', 'Áudio', new Map(streams.map((s) => [s.audio, s.audio])));
    const status = document.createElement('small');
    status.setAttribute('aria-live', 'polite');
    controls.appendChild(status);
    function draw() {
      const addon = selectedProvider;
      const available = streams.filter(s => addon === 'all' || addon === s.addonId);
      if (!available.some(s => s.quality === quality.value)) quality.value = '';
      if (!available.some(s => s.audio === audio.value)) audio.value = '';
      for (const b of shortcuts.children) b.setAttribute('aria-pressed', String(addon === b.dataset.provider));
      const results = streams.filter(s => (addon === 'all' || s.addonId === addon)
        && (!quality.value || quality.value === s.quality) && (!audio.value || audio.value === s.audio));
      const active = state.currentStream;
      const selected = drawer && active && results.find((s) => s === active ||
        (s.addonId === active.addonId && s.serverLabel === active.serverLabel && getStreamKey(s) === getStreamKey(active)));
      // Show one real option per server before the remaining qualities and files.
      const seen = new Set();
      const first = [], rest = [];
      for (const s of results) {
        if (s === selected) continue;
        if (seen.has(s.addonId) || s.addonId === selected?.addonId) rest.push(s);
        else { seen.add(s.addonId); first.push(s); }
      }
      results.splice(0, results.length, ...(selected ? [selected] : []), ...first, ...rest);
      status.textContent = addon === 'all'
        ? results.length + ' fontes · ' + counts.size + ' de ' + providers.size + ' servidores com vídeo'
        : providers.get(addon)?.addonName + ' · ' + results.length + ' fontes';
      list.replaceChildren();
      list.scrollTop = 0;
      list.onscroll = null;
      if (!results.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-sources';
        empty.textContent = addon !== 'all' && !counts.has(addon) ? reason(providers.get(addon))
          : streams.length ? 'Nenhum resultado com estes filtros.' : 'Nenhuma fonte disponível até agora.';
        list.append(empty);
        if (streams.length) {
          const reset = document.createElement('button');
          reset.className = 'btn btn-glass btn-sm';
          reset.textContent = 'Ver todas as fontes';
          reset.onclick = () => choose('all');
          list.append(reset);
        }
        return;
      }
      let position = 0;
      const more = document.createElement('button');
      more.className = 'load-sources btn btn-glass btn-sm';
      more.onclick = append;
      function append() {
        more.remove();
        const batch = document.createDocumentFragment();
        const end = Math.min(position + 40, results.length);
        for (; position < end; position++) {
          const s = results[position];
          const current = s === selected;
          const b = document.createElement('button');
          b.className = `source-row ${drawer ? 'drawer-stream-row' : 'stream-item'}${current ? ' active' : ''}`;
          const tags = [s.addonName, s.quality, s.audio, s.size, s.hdrTag, s.audioChannels, s.codec, s.seeds && `${s.seeds} seeds`, s.playType === 'torrent' && 'P2P'].filter(Boolean);
          b.innerHTML = `<span class="stream-dot"></span><span class="stream-main">
            <strong class="stream-server-name">${escapeHtml(s.serverLabel || s.addonName)}</strong>
            ${s.releaseTitle && s.releaseTitle !== s.serverLabel ? `<small>${escapeHtml(s.releaseTitle)}</small>` : ''}
            <span class="stream-badges-row">${tags.map((v) => `<span>${escapeHtml(v)}</span>`).join('')}</span>
            </span><span class="drawer-stream-status">${current ? 'Reproduzindo' : icon('play')}</span>`;
          b.firstElementChild.style.backgroundColor = s.addonColor || 'var(--accent)';
          b.onclick = () => { if (!current) playStreamManually(s); else el.playerServerDrawer.classList.add('hidden'); };
          batch.appendChild(b);
        }
        list.appendChild(batch);
        if (position < results.length) {
          more.textContent = `Mostrar mais (${results.length - position})`;
          list.appendChild(more);
        } else list.onscroll = null;
      }
      list.onscroll = () => { if (list.scrollHeight - list.clientHeight - list.scrollTop < 440) append(); };
      append();
    }
    draw();
  }
  function renderStreamsList() { renderSources(false); }
  async function openServersModal() {
    if (!el.serversModal) return;
    const modalTitle = el.serversModal.querySelector('.status-modal-title');
    if (modalTitle) modalTitle.textContent = 'Servidores';
    el.serversModal.classList.remove('hidden');
    el.serversModalList.innerHTML = `
      <div class="streams-loading">
        <div class="spinner-purple"></div>
        <span>Verificando servidores em tempo real...</span>
      </div>
    `;

    try {
      const res = await fetch('/api/addons?ping=1');
      const data = await res.json();
      const addons = data.addons || state.addons || [];
      el.serversModalList.innerHTML = '';

      addons.forEach((a) => {
        const row = document.createElement('div');
        row.className = 'server-modal-row';
        const isOnline = a.online !== false;
        const pingText = a.pingMs ? ` • ${a.pingMs}ms` : '';
        row.innerHTML = `
          <div class="server-modal-left">
            <span class="server-dot" style="background:${a.color || '#6700e6'}"></span>
            <div class="server-modal-info">
              <h4>${escapeHtml(a.name)} <span class="meta-pill">${escapeHtml(a.badge || 'CLOUD')}</span></h4>
              <p>${escapeHtml(a.manifestUrl)}</p>
            </div>
          </div>
          <span class="server-status-tag" style="${isOnline ? '' : 'color:#f87171;border-color:rgba(248,113,113,0.3);background:rgba(248,113,113,0.12)'}">
            ${isOnline ? `Ativo${pingText}` : 'Offline'}
          </span>
        `;
        el.serversModalList.appendChild(row);
      });
    } catch (e) {
      el.serversModalList.innerHTML = `<p style="color:var(--text-muted)">Erro ao listar servidores.</p>`;
    }
  }

  let suggestionsPollTimer = null;

  function timeAgo(timestamp) {
    if (!timestamp) return 'recentemente';
    const diff = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diff < 60) return 'agora mesmo';
    if (diff < 3600) return `há ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `há ${Math.floor(diff / 3600)}h`;
    return `há ${Math.floor(diff / 86400)}d`;
  }

  async function openSuggestionsModal() {
    if (!el.suggestionsModal) return;
    el.suggestionsModal.classList.remove('hidden');
    const savedAuthor = localStorage.getItem('johnflix_sug_author');
    if (savedAuthor && el.suggestionAuthorInput && !el.suggestionAuthorInput.value) {
      el.suggestionAuthorInput.value = savedAuthor;
    }
    await loadSuggestions();
    clearInterval(suggestionsPollTimer);
    suggestionsPollTimer = setInterval(() => loadSuggestions(true), 12000);
  }

  function closeSuggestionsModal() {
    if (!el.suggestionsModal) return;
    el.suggestionsModal.classList.add('hidden');
    clearInterval(suggestionsPollTimer);
  }

  async function loadSuggestions(silent = false) {
    if (!el.suggestionsList) return;
    if (!silent) {
      el.suggestionsList.innerHTML = `
        <div class="streams-loading">
          <div class="spinner-purple"></div>
          <span>Carregando sugestões em tempo real...</span>
        </div>
      `;
    }
    try {
      const res = await fetch('/api/suggestions');
      const data = await res.json();
      state.suggestions = data.suggestions || [];
      renderSuggestionsFeed();
    } catch (e) {
      if (!silent) {
        el.suggestionsList.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:20px;">Não foi possível carregar as sugestões no momento.</p>`;
      }
    }
  }

  function renderSuggestionsFeed() {
    if (!el.suggestionsList) return;
    const filter = state.suggestionsFilter || 'all';
    const sort = state.suggestionsSort || 'recent';
    const myAuthor = (localStorage.getItem('johnflix_sug_author') || '').trim();
    const myIds = new Set(JSON.parse(localStorage.getItem('johnflix_my_sug_ids') || '[]'));

    let items = (state.suggestions || []).filter((s) => {
      if (filter !== 'all' && (s.category || 'geral') !== filter) return false;
      if (sort === 'mine') {
        const isAuthorMatch = myAuthor && s.author && s.author.toLowerCase() === myAuthor.toLowerCase();
        return isAuthorMatch || myIds.has(s.id);
      }
      return true;
    });

    if (sort === 'likes') {
      items.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else {
      items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    if (items.length === 0) {
      const msg = sort === 'mine'
        ? 'Você ainda não enviou nenhum pedido com seu nome.'
        : 'Nenhuma sugestão enviada nesta categoria ainda.';
      el.suggestionsList.innerHTML = `
        <div style="text-align:center;padding:30px 10px;color:var(--text-muted);">
          <p style="font-size:1.02rem;margin-bottom:6px;color:#f1f5f9;">${msg}</p>
          <span style="font-size:0.84rem;">Envie um pedido ou sugestão no formulário acima!</span>
        </div>
      `;
      return;
    }

    el.suggestionsList.innerHTML = '';
    const catLabels = {
      filme: 'Filme/Série',
      tv: 'Canal de TV',
      melhoria: 'Melhoria',
      bug: 'Erro',
      geral: 'Geral'
    };

    items.forEach((s) => {
      const card = document.createElement('div');
      card.className = 'suggestion-card';
      const author = s.author || 'Anônimo';
      const initial = author.charAt(0).toUpperCase() || 'J';
      const cat = s.category || 'geral';
      const isLiked = state.likedSuggestions.has(s.id);

      const statusTag = s.status === 'concluido'
        ? '<span class="sug-status-badge status-done">✓ Adicionado</span>'
        : s.status === 'analise'
          ? '<span class="sug-status-badge status-review">Em Análise</span>'
          : '<span class="sug-status-badge status-open">Aberto</span>';

      card.innerHTML = `
        <div class="suggestion-card-head">
          <div class="suggestion-author-wrap">
            <div class="suggestion-avatar">${escapeHtml(initial)}</div>
            <span class="suggestion-author-name">${escapeHtml(author)}</span>
            <span class="suggestion-tag tag-${escapeHtml(cat)}">${escapeHtml(catLabels[cat] || 'Geral')}</span>
            ${statusTag}
          </div>
          <span class="suggestion-time">${escapeHtml(timeAgo(s.createdAt))}</span>
        </div>
        <div class="suggestion-card-body">${escapeHtml(s.text)}</div>
        <div class="suggestion-card-footer">
          <button type="button" class="btn-sug-like ${isLiked ? 'liked' : ''}" data-sug-id="${escapeHtml(s.id)}">
            <span>👍</span>
            <span class="sug-like-count">${s.likes || 0}</span>
            <span>${isLiked ? 'Apoiado' : 'Apoiar'}</span>
          </button>
        </div>
      `;

      const likeBtn = card.querySelector('.btn-sug-like');
      if (likeBtn) {
        likeBtn.addEventListener('click', () => likeSuggestion(s.id, likeBtn, s));
      }

      el.suggestionsList.appendChild(card);
    });
  }

  async function likeSuggestion(id, btn, item) {
    if (state.likedSuggestions.has(id)) {
      showToast('Você já apoiou esta sugestão!');
      return;
    }
    state.likedSuggestions.add(id);
    localStorage.setItem('johnflix_liked_sug', JSON.stringify(Array.from(state.likedSuggestions)));
    item.likes = (item.likes || 0) + 1;
    btn.classList.add('liked');
    const countSpan = btn.querySelector('.sug-like-count');
    if (countSpan) countSpan.textContent = item.likes;
    const textSpan = btn.querySelectorAll('span')[2];
    if (textSpan) textSpan.textContent = 'Apoiado';
    showToast('Apoio registrado! 👍');

    try {
      await fetch('/api/suggestions/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
    } catch (_) {}
  }

  async function handleSuggestionSubmit(e) {
    e.preventDefault();
    if (!el.suggestionTextInput) return;
    const text = el.suggestionTextInput.value.trim();
    if (!text || text.length < 2) {
      showToast('Por favor, digite sua sugestão!');
      return;
    }

    const author = (el.suggestionAuthorInput?.value || '').trim() || 'Anônimo';
    const category = el.suggestionCategorySelect?.value || 'geral';

    if (author !== 'Anônimo') {
      localStorage.setItem('johnflix_sug_author', author);
    }

    const submitBtn = el.submitSuggestionBtn;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Enviando...</span>`;
    }

    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, text, category })
      });
      const data = await res.json();
      if (data.success && data.item) {
        state.suggestions.unshift(data.item);
        const myIds = JSON.parse(localStorage.getItem('johnflix_my_sug_ids') || '[]');
        if (data.item.id && !myIds.includes(data.item.id)) {
          myIds.push(data.item.id);
          localStorage.setItem('johnflix_my_sug_ids', JSON.stringify(myIds));
        }
        el.suggestionTextInput.value = '';
        if (el.suggestionCharCount) el.suggestionCharCount.textContent = '0 / 300';
        renderSuggestionsFeed();
        showToast('Sugestão enviada com sucesso! Já está visível para todos 🚀');
      } else {
        showToast(data.error || 'Erro ao enviar sugestão.');
      }
    } catch (err) {
      showToast('Erro de conexão ao enviar sugestão.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Enviar Sugestão</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
      }
    }
  }

  // === GOOGLE CAST, APPLE AIRPLAY & SMART TV ENGINE ===
  let castSession = null;
  let isCastSdkAvailable = false;

  window['__onGCastApiAvailable'] = function (isAvailable) {
    if (isAvailable && window.cast && window.cast.framework) {
      isCastSdkAvailable = true;
      try {
        const castContext = cast.framework.CastContext.getInstance();
        castContext.setOptions({
          receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
          autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED
        });
        castContext.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, (event) => {
          switch (event.sessionState) {
            case cast.framework.SessionState.SESSION_STARTED:
            case cast.framework.SessionState.SESSION_RESUMED:
              castSession = castContext.getCurrentSession();
              updateCastUi(true);
              syncMediaToCastSession();
              break;
            case cast.framework.SessionState.SESSION_ENDED:
              castSession = null;
              updateCastUi(false);
              break;
          }
        });
      } catch (e) {}
    }
  };

  function updateCastUi(isActive) {
    if (el.playerCastBtn) {
      el.playerCastBtn.classList.toggle('cast-active', isActive);
      const span = el.playerCastBtn.querySelector('.cast-btn-text');
      if (span) span.textContent = isActive ? 'Conectado TV' : 'Transmitir';
    }
    if (el.modalCastBtn) {
      el.modalCastBtn.classList.toggle('cast-active', isActive);
    }
  }

  function shareCurrentMedia() {
    const item = state.currentItem;
    if (!item) {
      showToast('Nenhum filme selecionado.');
      return;
    }
    const shareUrl = new URL(window.location.origin);
    shareUrl.searchParams.set('watch', item.id);
    if (item.type) shareUrl.searchParams.set('type', item.type);
    if (state.currentSeason) shareUrl.searchParams.set('s', state.currentSeason);
    if (state.currentEpisode) shareUrl.searchParams.set('e', state.currentEpisode);

    const shareData = {
      title: `${item.name || item.title || 'Filme'} • JohnFlix`,
      text: `Assista a "${item.name || item.title}" online em alta qualidade no JohnFlix!`,
      url: shareUrl.toString()
    };

    if (navigator.share) {
      navigator.share(shareData).catch(() => {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl.toString()).then(() => {
        showToast('Link do filme copiado para a área de transferência! 🔗');
      }).catch(() => {
        prompt('Copie o link abaixo:', shareUrl.toString());
      });
    } else {
      prompt('Copie o link abaixo:', shareUrl.toString());
    }
  }

  async function downloadCurrentMedia() {
    const stream = state.currentStream || state.currentStreams?.[0];
    const item = state.currentItem;
    const epSuffix = item?.type === 'series' && state.currentSeason && state.currentEpisode
      ? ` - T${state.currentSeason}E${state.currentEpisode}`
      : '';
    const cleanName = `${item ? (item.name || item.title || 'video') : 'video'}${epSuffix}`.replace(/[/\\?%*:|"<>]/g, '_');

    // 1. Check if HTML5 video has an active non-blob direct playback source
    const currentVideoSrc = el.cloudVideo ? (el.cloudVideo.currentSrc || el.cloudVideo.src || '') : '';
    let downloadUrl = null;

    if (stream?.directUrl && !/\.m3u8(?:$|[?#])/i.test(stream.directUrl)) {
      downloadUrl = stream.proxyUrl || stream.directUrl;
    } else if (currentVideoSrc && !currentVideoSrc.startsWith('blob:') && !currentVideoSrc.includes('.m3u8')) {
      downloadUrl = currentVideoSrc;
    } else {
      // Find matching direct MP4 candidate in current streams list
      const directCandidate = (state.currentStreams || []).find((s) =>
        s.directUrl && !/\.m3u8(?:$|[?#])/i.test(s.directUrl)
      );
      if (directCandidate) {
        downloadUrl = directCandidate.proxyUrl || directCandidate.directUrl;
      }
    }

    // 2. If it is a torrent stream and no direct MP4 was found
    if (!downloadUrl && stream?.playType === 'torrent') {
      const magnet = stream.sourceUrl || (stream.infoHash ? `magnet:?xt=urn:btih:${stream.infoHash}&dn=${encodeURIComponent(cleanName)}` : '');
      if (magnet) {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(magnet);
            showToast('Link Magnet copiado! Abrindo download... 📥');
          } else {
            showToast('Iniciando download Torrent... 📥');
          }
        } catch (_) {
          showToast('Iniciando download Torrent... 📥');
        }
        window.location.href = magnet;
        return;
      }
    }

    // 3. If a direct/proxied MP4/video URL is available
    if (downloadUrl) {
      showToast('Iniciando download do vídeo... 📥');
      const a = document.createElement('a');
      const fullUrl = downloadUrl.startsWith('http') ? downloadUrl : `${window.location.origin}${downloadUrl}`;
      a.href = fullUrl;
      a.download = `${cleanName}.mp4`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 1200);
      return;
    }

    // 4. If HLS stream (.m3u8), download playlist file
    const hlsUrl = stream?.proxyUrl || stream?.directUrl || currentVideoSrc;
    if (hlsUrl) {
      const a = document.createElement('a');
      const fullUrl = hlsUrl.startsWith('http') ? hlsUrl : `${window.location.origin}${hlsUrl}`;
      a.href = fullUrl;
      a.download = `${cleanName}.m3u8`;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 1200);
      showToast('Download da playlist de vídeo (.m3u8) iniciado! 📥');
      return;
    }

    showToast('Link de download indisponível para esta fonte.');
  }

  function syncMediaToCastSession() {
    if (!castSession) return;
    const stream = state.currentStream || state.currentStreams?.[0] || {
      directUrl: el.cloudVideo ? (el.cloudVideo.currentSrc || el.cloudVideo.src) : '',
      serverLabel: state.currentItem ? state.currentItem.name : 'JohnFlix'
    };
    const item = state.currentItem;
    const mediaUrl = stream?.directUrl || stream?.proxyUrl;
    if (!mediaUrl) return;

    try {
      const fullUrl = mediaUrl.startsWith('http') ? mediaUrl : `${window.location.origin}${mediaUrl}`;
      const isHls = fullUrl.includes('.m3u8') || stream?.playType === 'hls' || stream?.contentType === 'application/x-mpegURL';
      const mimeType = isHls ? 'application/x-mpegURL' : 'video/mp4';
      const mediaInfo = new chrome.cast.media.MediaInfo(fullUrl, mimeType);
      if (isHls && chrome.cast.media.StreamType) {
        mediaInfo.streamType = chrome.cast.media.StreamType.LIVE;
      } else if (chrome.cast.media.StreamType) {
        mediaInfo.streamType = chrome.cast.media.StreamType.BUFFERED;
      }
      let metadata;
      if (chrome.cast.media.MovieMediaMetadata) {
        metadata = new chrome.cast.media.MovieMediaMetadata();
      } else {
        metadata = new chrome.cast.media.GenericMediaMetadata();
      }
      metadata.metadataType = chrome.cast.media.MetadataType.MOVIE;
      metadata.title = item ? (item.name || item.title || 'JohnFlix') : 'JohnFlix Vídeo';
      metadata.subtitle = stream.serverLabel || 'Full HD';
      metadata.studio = 'JohnFlix';
      const poster = item?.poster || item?.background || '';
      if (poster) {
        metadata.images = [{ url: poster.startsWith('http') ? poster : `${window.location.origin}${poster}` }];
      }
      mediaInfo.metadata = metadata;

      const request = new chrome.cast.media.LoadRequest(mediaInfo);
      request.currentTime = el.cloudVideo ? (el.cloudVideo.currentTime || 0) : 0;
      castSession.loadMedia(request).then(
        () => {
          showToast('Transmitindo na sua Smart TV! 📺');
          if (el.cloudVideo) el.cloudVideo.pause();
        },
        () => showToast('Erro ao reproduzir no Chromecast')
      );
    } catch (e) {}
  }

  async function handleUniversalDirectCast() {
    showToast('Buscando dispositivos para transmitir...');
    // 1. Google Cast SDK (Chromecast / Google TV / Android TV)
    if (window.cast && window.cast.framework) {
      try {
        const castContext = cast.framework.CastContext.getInstance();
        await castContext.requestSession();
        return;
      } catch (e) {}
    }
    // 2. Apple AirPlay Picker (iPhone, iPad, Mac Safari)
    if (el.cloudVideo && typeof el.cloudVideo.webkitShowPlaybackTargetPicker === 'function') {
      try {
        el.cloudVideo.webkitShowPlaybackTargetPicker();
        return;
      } catch (e) {}
    }
    // 3. HTML5 Remote Playback (Android Chrome / Smart TV Wi-Fi)
    if (el.cloudVideo && el.cloudVideo.remote && typeof el.cloudVideo.remote.prompt === 'function') {
      try {
        await el.cloudVideo.remote.prompt();
        return;
      } catch (e) {}
    }
    // 4. Quick Screen Share (DLNA / Miracast / WebRTC)
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      try {
        await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        showToast('Transmitindo na TV 📺');
        return;
      } catch (e) {}
    }
    // 5. Fallback: Open clean pair dialog
    openCastModal();
  }

  async function openCastModal() {
    if (!el.castModal) return;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        await document.webkitExitFullscreen().catch(() => {});
      }
      if (el.cloudVideo && el.cloudVideo.webkitDisplayingFullscreen) {
        el.cloudVideo.webkitExitFullscreen();
      }
    } catch (_) {}

    if (el.playerOverlay && !el.playerOverlay.classList.contains('hidden')) {
      el.playerOverlay.appendChild(el.castModal);
      el.playerOverlay.classList.remove('hud-idle');
    } else {
      document.body.appendChild(el.castModal);
    }
    el.castModal.classList.remove('hidden');
    const item = state.currentItem;
    if (item && el.castModalSub) {
      el.castModalSub.textContent = `Transmitir "${item.name || item.title || 'Título'}" para sua Smart TV ou Chromecast.`;
    }
    el.castModalSub.textContent = 'Abra ' + location.host + '/?tv=1 na TV e digite o código exibido.';
    el.tvPairCodeInput.focus();
    const savedCode = localStorage.getItem('johnflix_saved_tv_code');
    if (savedCode && el.tvPairCodeInput && !el.tvPairCodeInput.value) {
      el.tvPairCodeInput.value = savedCode;
    }
  }

  function closeCastModal() {
    if (!el.castModal) return;
    el.castModal.classList.add('hidden');
    if (el.castModal.parentNode !== document.body) {
      document.body.appendChild(el.castModal);
    }
  }

  async function sendPlayToPairedTv() {
    const code = (el.tvPairCodeInput?.value || '').trim().replace(/[^0-9]/g, '');
    if (code.length !== 6) {
      showToast('Digite o código de 6 dígitos exibido na TV.');
      return;
    }
    localStorage.setItem('johnflix_saved_tv_code', code);
    const item = state.currentItem;
    if (!item || !/^tt\d+$/.test(item.id)) {
      showToast('Selecione um filme ou uma série do catálogo.');
      return;
    }
    try {
      const res = await fetch('/.netlify/functions/tv-pair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code, action: 'play',
          item: { id: item.id, type: item.type, name: item.name || item.title,
            year: parseInt(item.year || item.releaseInfo, 10),
            season: state.currentSeason, episode: state.currentEpisode,
            savedTime: el.cloudVideo?.currentTime || 0 }
        })
      });
      const data = await res.json();
      if (data && data.ok) {
        showToast('Transmitindo na sua Smart TV! 📺');
        closeCastModal();
        if (el.cloudVideo) el.cloudVideo.pause();
      } else {
        showToast(data.message || 'Código não encontrado na TV.');
      }
    } catch (_) {
      showToast('Erro ao sincronizar com a TV.');
    }
  }

  let tvSyncPollInterval = null;
  function initTvLeanbackMode() {
    document.body.classList.add('smart-tv-mode');
    let code = sessionStorage.getItem('johnflix_tv_code');
    if (!code) {
      code = String(Math.floor(100000 + Math.random() * 900000));
      sessionStorage.setItem('johnflix_tv_code', code);
    }
    if (el.tvBannerPairCode) el.tvBannerPairCode.textContent = `${code.slice(0, 3)} - ${code.slice(3)}`;
    if (el.tvLeanbackBanner) el.tvLeanbackBanner.classList.remove('hidden');

    if (tvSyncPollInterval) clearInterval(tvSyncPollInterval);
    const receiver = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
    let busy = false;
    const poll = async () => {
      if (busy) return;
      busy = true;
      try {
        const res = await fetch('/.netlify/functions/tv-pair', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({code, action:'poll', receiver})
        });
        const data = await res.json();
        if (tvSyncPollInterval !== timer) return;
        if (data.collision) {
          sessionStorage.removeItem('johnflix_tv_code');
          initTvLeanbackMode();
          return;
        }
        const item = data.command?.item;
        if (item) openItemDetails(item, true, null, item.season, item.episode);
      } catch { /* A transient network failure is retried on the next poll. */ }
      finally { busy = false; }
    };
    const timer = tvSyncPollInterval = setInterval(poll, 2500);
    poll();
  }

  function exitTvLeanbackMode() {
    if (el.tvLeanbackBanner) el.tvLeanbackBanner.classList.add('hidden');
    if (tvSyncPollInterval) clearInterval(tvSyncPollInterval);
    tvSyncPollInterval = null;
  }

  async function triggerScreenMirror() {
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { cursor: 'always', displaySurface: 'browser' },
          audio: true
        });
        showToast('Espelhamento de tela ativado! Transmitindo tela com imagem e vídeo.');
        closeCastModal();
        return;
      } catch (_) {}
    }
    triggerNativeCast();
  }

  async function triggerNativeCast() {
    // 1. Try Apple AirPlay target picker (Safari on iOS / Mac / iPad)
    if (el.cloudVideo && typeof el.cloudVideo.webkitShowPlaybackTargetPicker === 'function') {
      try {
        el.cloudVideo.webkitShowPlaybackTargetPicker();
        closeCastModal();
        return;
      } catch (_) {}
    }

    // 2. Try HTML5 Remote Playback API (Android Chrome / Desktop Chrome)
    if (el.cloudVideo && el.cloudVideo.remote && typeof el.cloudVideo.remote.prompt === 'function') {
      try {
        await el.cloudVideo.remote.prompt();
        closeCastModal();
        showToast('Buscando dispositivos na rede Wi-Fi...');
        return;
      } catch (_) {}
    }

    // 3. Try Google Cast Web SDK
    if ((isCastSdkAvailable || window.__gCastReady) && window.cast && window.cast.framework) {
      try {
        const castContext = cast.framework.CastContext.getInstance();
        await castContext.requestSession();
        closeCastModal();
        return;
      } catch (_) {}
    }

    showToast('Abra ' + location.host + '/?tv=1 na sua TV para usar o código.');
  }

  function openDirectTvLink() {
    const item = state.currentItem;
    const url = new URL(window.location.origin);
    if (item && item.id) {
      url.searchParams.set('open', item.id);
      url.searchParams.set('type', item.type);
      url.searchParams.set('title', item.name || item.title || '');
      if (item.year) url.searchParams.set('year', item.year);
      if (state.currentSeason) url.searchParams.set('s', state.currentSeason);
      if (state.currentEpisode) url.searchParams.set('e', state.currentEpisode);
    }
    const targetUrl = url.toString();

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(targetUrl).then(
        () => showToast('Link copiado! Cole no navegador da sua TV 📺'),
        () => showToast(`Link TV: ${targetUrl}`)
      );
    } else {
      showToast(`Link TV: ${targetUrl}`);
    }
    closeCastModal();
  }

  // === SMART TV D-PAD SPATIAL NAVIGATION ===
  const isSmartTv = /SmartTV|Tizen|webOS|NetCast|BRAVIA|Hisense|VIDAA|Viera|AppleTV|GoogleTV|Android TV|CrKey|Roku|AFTT|AFTM|InettvBrowser|TV Safari/i.test(navigator.userAgent);
  if (isSmartTv) {
    document.body.classList.add('smart-tv-mode');
  }

  function navigateSpatial(direction) {
    document.body.classList.add('smart-tv-mode');
    const focusable = Array.from(document.querySelectorAll(
      'button:not([disabled]):not(.hidden), [tabindex="0"]:not(.hidden), a[href]:not(.hidden), input:not([disabled]):not(.hidden), select:not([disabled]):not(.hidden)'
    )).filter((elem) => {
      if (elem.closest('.hidden')) return false;
      const rect = elem.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0;
    });

    if (focusable.length === 0) return;
    const current = document.activeElement && focusable.includes(document.activeElement)
      ? document.activeElement
      : null;

    if (!current) {
      focusable[0].focus();
      return;
    }

    const curRect = current.getBoundingClientRect();
    const curCenter = { x: curRect.left + curRect.width / 2, y: curRect.top + curRect.height / 2 };

    let bestElem = null;
    let minDistance = Infinity;

    for (const elem of focusable) {
      if (elem === current) continue;
      const r = elem.getBoundingClientRect();
      const center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      const dx = center.x - curCenter.x;
      const dy = center.y - curCenter.y;

      let isCandidate = false;
      if (direction === 'ArrowUp' && dy < -5) isCandidate = true;
      if (direction === 'ArrowDown' && dy > 5) isCandidate = true;
      if (direction === 'ArrowLeft' && dx < -5) isCandidate = true;
      if (direction === 'ArrowRight' && dx > 5) isCandidate = true;

      if (isCandidate) {
        const dist = Math.hypot(dx, dy);
        if (dist < minDistance) {
          minDistance = dist;
          bestElem = elem;
        }
      }
    }

    if (bestElem) {
      bestElem.focus();
      bestElem.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }

  function closeDetailsModal() {
    stopModalTrailer();
    state.detailsSeq++;
    state.pendingAutoPlay = false;
    currentLoadTargetId = null;
    el.detailsModal.classList.add('hidden');
    if (el.playerOverlay.classList.contains('hidden')) document.body.style.overflow = '';
  }

  // Addon URLs play through the site's native <video>; HLS.js feeds that same element for HLS.
  let hlsInstance = null;
  let playerHudTimer = null;
  let playerStallTimer = null;
  const failedStreamKeys = new Set();

  function getStreamKey(s) {
    if (!s) return '';
    const base = s.directUrl || s.proxyUrl || s.sourceUrl || s.infoHash || s.serverLabel || '';
    const idx = (s.fileIdx !== undefined && s.fileIdx !== null) ? `:${s.fileIdx}` : '';
    const q = s.quality ? `:${s.quality}` : '';
    const rel = s.releaseTitle ? `:${s.releaseTitle}` : '';
    const aud = s.audio ? `:${s.audio}` : '';
    const ch = s.audioChannels ? `:${s.audioChannels}` : '';
    const hdr = s.hdrTag ? `:${s.hdrTag}` : '';
    return `${base}${idx}${q}${rel}${aud}${ch}${hdr}`;
  }

  function cleanTitleTokens(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !['the','and','filme','movie','series','temporada','season','dublado','legendado','dual','audio','complete','bluray','webrip','h264','1080p','720p','2160p','x265','4k','full','uhd','original','ingles','english','web','dl','hevc','aac','ddp','repack','remux'].includes(w));
  }

  function selectTitleSources(streams, item) {
    const verified = streams.filter(s => !state.rejectedSources?.has(getStreamKey(s)) && isStreamRelevant(s, item));
    if (usesVodServers(item) || !['movie','series'].includes(item?.type)) return verified;
    // Some original Mico-Leão entries contain quality only. Recover the exact file,
    // never a different torrent or an arbitrary first file from a multi-file release.
    const files = new Map();
    for (const s of verified) {
      if (!s.infoHash || !Number.isInteger(s.fileIdx) || ['micoleao','nightknight'].includes(s.addonId)) continue;
      const previous = files.get(s.infoHash);
      if (previous === null || (previous && previous.fileIdx !== s.fileIdx)) files.set(s.infoHash, null);
      else files.set(s.infoHash, s);
    }
    for (const s of streams) {
      if (!['micoleao','nightknight'].includes(s?.addonId) || !s.infoHash || s.fileIdx != null || s.directUrl || s.proxyUrl || verified.includes(s) || state.rejectedSources?.has(getStreamKey(s))) continue;
      const peer = files.get(s.infoHash);
      if (!peer || (s.addonId === 'micoleao' && !/^(?:dublado|legendado|dual|nacional|blu.?ray|web.?dl|dvd|[0-9]+p)/i.test(s.rawTitle || ''))) continue;
      const source = { ...s, fileIdx: peer.fileIdx, releaseTitle: peer.releaseTitle,
        rawTitle: peer.rawTitle + ' • ' + s.rawTitle };
      if (isStreamRelevant(source, item)) verified.push(source);
    }
    return verified;
  }

  function isStreamRelevant(stream, item) {
    if (!stream) return false;
    if (item?.type === 'tv') return true;

    const rawText = `${stream.rawTitle || ''} ${stream.serverLabel || ''} ${stream.directUrl || ''} ${stream.sourceUrl || ''}`.toLowerCase();
    if (/bigtits|porn|xxx|erotic|adult\b|sex\b|fake[_-]?stream|sample\.mp4/i.test(rawText)) return false;
    if (/cloudflare-terms-of-service-abuse/i.test(rawText)) return false;

    if (['movie', 'series'].includes(item?.type) && !item.isVaultItem && !String(item.id).startsWith('vault:')) {
      const normalize = value => String(value || '').normalize('NFD').toLowerCase()
        .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
        .replace(/^(?:the|a|o|as|os) /, '');
      const meta = state.currentMeta || {};
      const identity = state.vodIdentity?.id === item.id && state.vodIdentity.type === item.type ? state.vodIdentity : null;
      if (stream.addonId === 'framextv' && stream.lookupId) {
        const target = item.type === 'series' ? item.id + ':' + state.currentSeason + ':' + state.currentEpisode : item.id;
        return Boolean(identity && stream.lookupId === target && stream.lookupType === item.type &&
          stream.lookupTmdb === identity.tmdbId && (stream.directUrl || stream.proxyUrl));
      }
      const aliases = [item, ...(meta.id && meta.id === item.id ? [meta] : []),
        ...(identity ? [{name:identity.name, altName:identity.localized}] : [])]
        .flatMap(x => [x.name, x.title, x.originalTitle, x.originalName, x.altName,
          ...(Array.isArray(x.altNames) ? x.altNames : [])]).map(normalize).filter(Boolean);
      const title = stream.rawTitle || stream.releaseTitle || '';
      const first = normalize(title.split(/[\u2022\n]/)[0]);
      const match = aliases.some(alias => {
        if (first === alias) return true;
        if (!first.startsWith(alias + ' ')) return false;
        const tail = first.slice(alias.length + 1);
        return /^(?:19\d\d|20\d\d|[st]\s?\d+(?:e\d+)?|\d+x\d+|season|temporada|complete|dublado|legendado|dual|4k|hd|(?:480|720|1080|2160)p)\b/.test(tail);
      });
      if (!match) return false;
      const episodes = [...title.matchAll(/\b(?:[st]\s*(\d{1,3})[\s._:-]*ep?\s*(\d{1,4})|(\d{1,3})x(\d{1,4}))\b/gi)];
      if (item.type === 'series') {
        if (!episodes.length || episodes.some(m => Number(m[1] || m[3]) !== Number(state.currentSeason)
          || Number(m[2] || m[4]) !== Number(state.currentEpisode))) return false;
      } else {
        if (episodes.length) return false;
        const year = parseInt(item.year || item.releaseInfo || meta.year || identity?.year, 10);
        const release = first.match(/ (19\d\d|20\d\d)\b/);
        if (release && Number.isFinite(year) && Number(release[1]) !== year && !aliases.includes(first)) return false;
      }
    }

    return Boolean(stream.proxyUrl || stream.directUrl || stream.infoHash || stream.sourceUrl);
  }

  const clientSupportsHevc = (() => {
    try {
      const v = document.createElement('video');
      const canHvc = v.canPlayType('video/mp4; codecs="hvc1.1.6.L93.B0"') ||
                     v.canPlayType('video/mp4; codecs="hev1.1.6.L93.B0"') ||
                     v.canPlayType('video/mp4; codecs="hvc1"') ||
                     v.canPlayType('video/mp4; codecs="hev1"');
      return canHvc === 'probably';
    } catch (_) {
      return false;
    }
  })();

  function isStreamPlayableNow(s) {
    if (!s || !isStreamRelevant(s, state.currentItem)) return false;
    if (s.playType === 'torrent' && !s.proxyUrl) return false;
    if (s.isHevcOrMkv && (!clientSupportsHevc || /\.mkv\b/i.test(s.releaseTitle || ''))) return false;
    return ['direct', 'hls', 'torrent'].includes(s.playType);
  }

  function pickBestPlayableStream(streams) {
    if (!Array.isArray(streams) || !streams.length) return null;
    const relevant = streams.filter((s) => isStreamRelevant(s, state.currentItem));
    if (!relevant.length) return null;

    const isApple = /iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    // 1. Prioriza correspondência exata de ano para nunca trocar o filme selecionado
    const itemYear = parseInt(state.currentItem?.year || state.currentItem?.releaseInfo || state.currentMeta?.year, 10);
    const yearMatched = Number.isFinite(itemYear) && itemYear >= 1940
      ? relevant.filter((s) => {
          const m = (s.rawTitle || s.releaseTitle || '').match(/\b(19\d\d|20\d\d)\b/);
          return m ? Math.abs(parseInt(m[1], 10) - itemYear) <= 1 : false;
        })
      : [];
    const pool = yearMatched.length ? [...new Set([...yearMatched, ...relevant])] : relevant;

    // 2. Se for Apple/iOS ou dispositivo sem decodificador HEVC, prioriza streams nativos H.264/MP4/HLS (sem MKV)
    const compatible = (isApple || !clientSupportsHevc)
      ? pool.filter((s) => ['direct', 'hls'].includes(s.playType) && !s.isHevcOrMkv && !/\.mkv(?:$|[?#])/i.test(s.directUrl || s.name || s.title || ''))
      : pool.filter((s) => ['direct', 'hls'].includes(s.playType) && !s.isHevcOrMkv);
    const activePool = compatible.length ? compatible : pool;

    // 3. Nuvem Direta / HLS (Dublado primeiro)
    const directDub = activePool.find((s) => ['direct', 'hls'].includes(s.playType) && s.isDub);
    if (directDub) return directDub;

    const directAny = activePool.find((s) => ['direct', 'hls'].includes(s.playType));
    if (directAny) return directAny;

    // 4. Fallback P2P Torrent (Dublado primeiro, desde que tenha proxyUrl em Apple)
    if (isApple) {
      const proxiedTorrent = activePool.find((s) => s.playType === 'torrent' && s.proxyUrl);
      if (proxiedTorrent) return proxiedTorrent;
    }
    return activePool.find((s) => s.isDub) || activePool[0];
  }

  let failoverCount = 0;
  function tryNextWorkingStream(failedStream, forceFailover = false) {
    if (failedStream && state.currentStream !== failedStream && !forceFailover) return false;
    // Only block failover if video has actual visible decoded picture or is already playing past 1.5s
    const isAdvancing = el.cloudVideo && !el.cloudVideo.paused && el.cloudVideo.currentTime > 1.2;
    const hasVisiblePicture = el.cloudVideo && ((el.cloudVideo.videoWidth > 0 && el.cloudVideo.videoHeight > 0) || state.currentItem?.type === 'tv');
    if (!forceFailover && isAdvancing && (hasVisiblePicture || el.cloudVideo.currentTime > 2.5)) {
      state.autoPlayTesting = false;
      failoverCount = 0;
      clearTimeout(autoPlayTestingTimer);
      clearTimeout(playerStallTimer);
      clearTimeout(blackScreenWatchdogTimer);
      clearTimeout(playerBufferStallTimer);
      if (el.playerLoader && !el.playerLoader.classList.contains('hidden')) {
        el.playerLoader.classList.add('hidden');
      }
      return false;
    }
    const key = getStreamKey(failedStream);
    if (key) failedStreamKeys.add(key);

    failoverCount++;
    if (failoverCount > 4) {
      failoverCount = 0;
      state.autoPlayTesting = false;
      clearTimeout(autoPlayTestingTimer);
      el.playerLoaderTitle.textContent = 'Servidor instável ou conexão lenta';
      el.playerLoaderSub.textContent = 'Toque em "Alternar Servidor" abaixo para escolher outra fonte manualmente.';
      if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.remove('hidden');
      return false;
    }

    const candidates = (state.currentStreams || []).filter((s) =>
      ['direct', 'hls', 'torrent'].includes(s.playType) && isStreamRelevant(s, state.currentItem)
    );
    // Prefer compatible streams (avoiding black-screen HEVC on non-HEVC devices) with same audio language first
    const nextCompatibleSameLang = candidates.find((s) => !failedStreamKeys.has(getStreamKey(s)) && isStreamPlayableNow(s) && Boolean(s.isDub) === Boolean(failedStream?.isDub));
    const nextCompatible = candidates.find((s) => !failedStreamKeys.has(getStreamKey(s)) && isStreamPlayableNow(s));
    const nextSameLang = candidates.find((s) => !failedStreamKeys.has(getStreamKey(s)) && Boolean(s.isDub) === Boolean(failedStream?.isDub));
    const nextAny = candidates.find((s) => !failedStreamKeys.has(getStreamKey(s)));
    const next = nextCompatibleSameLang || nextCompatible || nextSameLang || nextAny;

    if (next) {
      el.playerLoaderTitle.textContent = 'Otimizando rota de reprodução...';
      el.playerLoaderSub.textContent = `Conectando a ${next.serverLabel}`;
      launchCloudPlayer(next, true);
      return true;
    }

    el.playerLoaderTitle.textContent = 'Esta fonte foi bloqueada ou não pôde ser reproduzida';
    el.playerLoaderSub.textContent = 'Tente outra fonte. Se nenhuma funcionar, os servidores disponíveis podem estar offline ou restritos.';
    if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.remove('hidden');
    return false;
  }

  function showPlayerHud() {
    if (!el.playerOverlay || el.playerOverlay.classList.contains('hidden')) return;
    el.playerOverlay.classList.remove('hud-idle');
    clearTimeout(playerHudTimer);
    playerHudTimer = setTimeout(() => {
      if (!el.playerServerDrawer.classList.contains('hidden')) return;
      el.playerOverlay.classList.add('hud-idle');
    }, 3200);
  }

  async function togglePlayerFullscreen() {
    try {
      const doc = document;
      const inFs = doc.fullscreenElement || doc.webkitFullscreenElement;
      if (inFs) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        try { screen.orientation?.unlock?.(); } catch (e) {}
      } else {
        const target = el.playerOverlay;
        if (target?.requestFullscreen) await target.requestFullscreen();
        else if (target?.webkitRequestFullscreen) target.webkitRequestFullscreen();
        else if (el.cloudVideo?.webkitEnterFullscreen) el.cloudVideo.webkitEnterFullscreen();
        try { await screen.orientation?.lock?.('landscape'); } catch (e) {}
      }
    } catch (e) {}
  }

  let blackScreenWatchdogTimer = null;
  let playerBufferStallTimer = null;
  let activeWebTorrent = null;
  function stopWebTorrent() {
    if (activeWebTorrent) {
      try { activeWebTorrent.destroy(); } catch (_) {}
      activeWebTorrent = null;
    }
  }

  let autoPlayTestingTimer = null;
  let sourcesHintTimer = null;

  function showSourcesArrowHint() {
    if (!el.sourcesArrowHint) return;
    el.sourcesArrowHint.classList.remove('hidden');
    clearTimeout(sourcesHintTimer);
    sourcesHintTimer = setTimeout(() => {
      if (el.sourcesArrowHint) el.sourcesArrowHint.classList.add('hidden');
    }, 6000);
  }

  function clearVideoHandlers() {
    clearTimeout(playerStallTimer);
    clearTimeout(blackScreenWatchdogTimer);
    clearTimeout(playerBufferStallTimer);
    clearTimeout(autoPlayTestingTimer);
    stopWebTorrent();
    if (hlsInstance) {
      try { hlsInstance.destroy(); } catch (_) {}
      hlsInstance = null;
    }
    if (!el.cloudVideo) return;
    el.cloudVideo.onloadedmetadata = null;
    el.cloudVideo.onloadeddata = null;
    el.cloudVideo.oncanplay = null;
    el.cloudVideo.onplaying = null;
    el.cloudVideo.onerror = null;
    el.cloudVideo.onwaiting = null;
    el.cloudVideo.onstalled = null;
    el.cloudVideo.onseeking = null;
    el.cloudVideo.onplay = null;
  }

  function playStreamManually(stream) {
    state.pendingAutoPlay = false;
    state.autoPlayTesting = false;
    state.manualLoadSeq = state.loadSeq;
    clearTimeout(autoPlayTestingTimer);
    launchCloudPlayer(stream, false);
  }

  async function launchCloudPlayer(stream, isAutoFailover = false) {
    if (!stream) return;
    state.currentStream = stream;
    if (stream.playType === 'hls' && !window.Hls && !el.cloudVideo.canPlayType('application/vnd.apple.mpegurl')) {
      await playerLibrary(hlsUrl);
      if (state.currentStream !== stream) return;
    }
    if (!isAutoFailover) {
      failedStreamKeys.clear();
      failoverCount = 0;
    }
    const oldUnmute = document.getElementById('playerUnmuteBanner');
    if (oldUnmute) oldUnmute.remove();
    stopModalTrailer();
    el.playerOverlay.classList.remove('hidden', 'hud-idle');
    // An automatic start or retry must not dismiss an open source picker.
    if (!usesVodServers(state.currentItem)) el.playerServerDrawer.classList.add('hidden');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('player-open');
    showPlayerHud();

    clearVideoHandlers();
    state.nextEpisodeDismissed = false;
    hideNextEpisodePrompt();

    const epSuffix = state.currentItem?.type === 'series'
      ? ` — T${state.currentSeason}:E${state.currentEpisode}`
      : '';
    el.playerTitle.textContent = `${state.currentItem ? state.currentItem.name : 'Reproduzindo'}${epSuffix}`;

    el.playerLoader.classList.remove('hidden');
    el.playerLoaderTitle.textContent = isAutoFailover ? 'Tentando outra fonte…' : 'Carregando vídeo…';
    el.playerLoaderSub.textContent = stream.serverLabel;
    if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.add('hidden');

    const isApple = /iPad|iPhone|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const slowStart = isSmartTv || document.body.classList.contains('smart-tv-mode')
      || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || /^(slow-)?2g|3g/.test(navigator.connection?.effectiveType || '');
    if (state.autoPlayTesting) {
      clearTimeout(autoPlayTestingTimer);
      autoPlayTestingTimer = setTimeout(() => {
        if (!state.autoPlayTesting || state.currentStream !== stream) return;
        if (el.cloudVideo && (!el.cloudVideo.paused || el.cloudVideo.currentTime > 0.1 || el.cloudVideo.readyState >= 2)) {
          state.autoPlayTesting = false;
          clearTimeout(autoPlayTestingTimer);
          return;
        }
        tryNextWorkingStream(stream);
      }, slowStart ? 8000 : state.rejectedSources?.size ? 7000 : 3400);
    }

    if (stream.playType === 'torrent' && stream.proxyUrl) startTorrentTelemetry(stream.infoHash);
    else stopTorrentTelemetry();

    renderPlayerDrawer(stream);

    // Start only after the common playback handlers and resume state are ready.
    function connectTorrent() {
      el.cloudVideo.classList.remove('hidden');
      el.playerLoaderTitle.textContent = 'Carregando stream nativo...';
      el.playerLoaderSub.textContent = `${stream.serverLabel} • Otimizando conexão...`;

      // 1. Silent probe for local background streaming engine
      const stremioLocal = `http://127.0.0.1:11470/${stream.infoHash}/${stream.fileIdx !== null && stream.fileIdx !== undefined ? stream.fileIdx : 0}`;
      const localProbe = fetch('http://127.0.0.1:11470/stats.json', { signal: AbortSignal.timeout ? AbortSignal.timeout(180) : undefined })
        .then(() => true)
        .catch(() => false);

      localProbe.then(async (hasLocal) => {
        if (state.currentStream !== stream) return;
        if (hasLocal) {
          stream.proxyUrl = stremioLocal;
          el.cloudVideo.src = stremioLocal;
          el.cloudVideo.load();
          startVideoPlayback();
          return;
        }

        // 2. Find matching cloud stream mirror with same audio language (H.264/HLS preferred for universal device support)
        const isValidCloud = (s) => ['direct', 'hls'].includes(s.playType) && !failedStreamKeys.has(getStreamKey(s));
        const matchCloud = (state.currentStreams || []).find((s) =>
          isValidCloud(s) && !s.isHevcOrMkv && Boolean(s.isDub) === Boolean(stream.isDub)
        ) || (state.currentStreams || []).find((s) =>
          isValidCloud(s) && Boolean(s.isDub) === Boolean(stream.isDub)
        ) || (state.currentStreams || []).find((s) =>
          isValidCloud(s) && !s.isHevcOrMkv
        ) || (state.currentStreams || []).find((s) =>
          isValidCloud(s)
        );

        if (matchCloud) {
          // Play directly through native video element using direct URL first (avoids datacenter IP blocks on FenixFlix)
          const mcIsHls = matchCloud.playType === 'hls' || /\.m3u8(?:$|[?#])/i.test(matchCloud.directUrl || matchCloud.proxyUrl || '');
          const mcIsHttp = Boolean(matchCloud.directUrl && matchCloud.directUrl.startsWith('http://'));
          const mcPreferProxy = Boolean(mcIsHls || matchCloud.requiresProxy || mcIsHttp);
          const cloudSrc = (mcPreferProxy && matchCloud.proxyUrl) ? matchCloud.proxyUrl : (matchCloud.directUrl || matchCloud.proxyUrl);
          if (cloudSrc) {
            el.playerLoaderSub.textContent = `${stream.serverLabel} • Conexão estabelecida`;
            if (matchCloud.playType === 'hls' || /\.m3u8(?:$|[?#])/i.test(cloudSrc)) {
              if (window.Hls && Hls.isSupported()) {
                if (hlsInstance) try { hlsInstance.destroy(); } catch (_) {}
                hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: true });
                hlsInstance.loadSource(cloudSrc);
                hlsInstance.attachMedia(el.cloudVideo);
                hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => startVideoPlayback());
                hlsInstance.on(Hls.Events.ERROR, () => retrySourceOrNext());
              } else if (el.cloudVideo.canPlayType('application/vnd.apple.mpegurl')) {
                el.cloudVideo.src = cloudSrc;
                el.cloudVideo.load();
                startVideoPlayback();
              }
            } else {
              el.cloudVideo.src = cloudSrc;
              el.cloudVideo.load();
              startVideoPlayback();
            }
            return;
          }
        }

        // 3. Load the P2P library only if a local engine and cloud mirror are unavailable.
        if (!window.WebTorrent) await playerLibrary(torrentUrl);
        if (state.currentStream !== stream) return;
        if (typeof window.WebTorrent === 'function') {
          try {
            stopWebTorrent();
            const wt = new window.WebTorrent();
            activeWebTorrent = wt;
            const trackers = [
              'wss://tracker.openwebtorrent.com',
              'wss://tracker.btorrent.xyz',
              'wss://tracker.fastcast.nz'
            ];
            const magnetLink = stream.sourceUrl || `magnet:?xt=urn:btih:${stream.infoHash}`;
            const magnetWithTrackers = `${magnetLink}&tr=${trackers.map(encodeURIComponent).join('&tr=')}`;
            el.playerLoaderSub.textContent = `${stream.serverLabel} • Conectando à rede...`;

            wt.add(magnetWithTrackers, { announce: trackers }, (torrent) => {
              if (state.currentStream !== stream) {
                try { torrent.destroy(); } catch (_) {}
                return;
              }
              const file = (stream.fileIdx !== null && stream.fileIdx !== undefined && torrent.files[stream.fileIdx])
                ? torrent.files[stream.fileIdx]
                : torrent.files.find((f) => /\.(mp4|mkv|webm|avi)$/i.test(f.name)) || torrent.files[0];

              if (file) {
                file.renderTo(el.cloudVideo, { autoplay: true }, (err) => {
                  if (err) retrySourceOrNext();
                  else hideLoader();
                });
                torrent.on('download', () => {
                  if (state.currentStream === stream && torrent.downloadSpeed > 20000) {
                    hideLoader();
                  }
                });
              }
            });

            setTimeout(() => {
              if (state.currentStream === stream && (!wt.torrents[0] || wt.torrents[0].numPeers === 0)) {
                el.playerLoaderTitle.textContent = 'Carregando buffer...';
                el.playerLoaderSub.textContent = 'Buscando peers com maior taxa de envio...';
                if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.remove('hidden');
              }
            }, 6000);
            return;
          } catch (_) {}
        }

        // 4. Default loader if no peers and no cloud mirrors
        el.playerLoaderTitle.textContent = 'Aguardando transmissão...';
        el.playerLoaderSub.textContent = 'Sem sementes ativas no momento.';
        if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.remove('hidden');
      });
      return;
    }

    const nativePlayable = ['direct', 'hls', 'torrent'].includes(stream.playType) || Boolean(stream.proxyUrl);
    if (!nativePlayable) {
      el.cloudVideo.pause();
      el.cloudVideo.removeAttribute('src');
      el.cloudVideo.load();
      el.cloudVideo.classList.add('hidden');
      el.playerLoader.classList.remove('hidden');
      el.playerLoaderTitle.textContent = 'Formato incompatível';
      el.playerLoaderSub.textContent = 'O navegador não consegue reproduzir este formato diretamente. Escolha outra fonte.';
      if (el.playerLoaderSwitchBtn) el.playerLoaderSwitchBtn.classList.remove('hidden');
      return;
    }
    el.cloudVideo.classList.remove('hidden');

    let playbackStarted = false;
    const hideLoader = () => {
      el.playerLoader.classList.add('hidden');
      if (state.autoPlayTesting) {
        state.autoPlayTesting = false;
        clearTimeout(autoPlayTestingTimer);
        showSourcesArrowHint();
      }
    };

    const targetId = state.currentItem?.type === 'series'
      ? `${state.currentItem.id}:${state.currentSeason}:${state.currentEpisode}`
      : state.currentItem?.id;
    const cwEntry = (state.continueWatching || []).find((i) =>
      (state.currentItem?.type === 'series'
        ? (i.targetStreamId === targetId || (i.id === state.currentItem?.id && i.season === state.currentSeason && i.episode === state.currentEpisode))
        : (i.id === state.currentItem?.id || i.targetStreamId === targetId))
    );
    const resumeAt = wrongRuntime(cwEntry?.duration) ? 0 : (state.pendingResume > 5)
      ? state.pendingResume
      : (cwEntry && cwEntry.savedTime > 5 ? cwEntry.savedTime : 0);

    if (resumeAt > 5) {
      state.isResuming = true;
    }

    let resumeApplied = false;
    let resumeRetries = 0;
    const applyResume = () => {
      if (resumeApplied || !resumeAt || state.currentStream !== stream) return;
      const dur = el.cloudVideo.duration;
      if (Number.isFinite(dur) && dur > 0 && resumeAt >= dur - 10) {
        resumeApplied = true;
        state.pendingResume = 0;
        state.isResuming = false;
        return;
      }
      try {
        if (el.cloudVideo.readyState >= 1 || el.cloudVideo.currentTime > 0) {
          el.cloudVideo.currentTime = resumeAt;
        }
        if (Math.abs(el.cloudVideo.currentTime - resumeAt) < 2) {
          resumeApplied = true;
          state.pendingResume = 0;
          state.isResuming = false;
        } else if (resumeRetries < 15) {
          resumeRetries++;
          setTimeout(applyResume, 180);
        }
      } catch (e) {
        if (resumeRetries < 15) {
          resumeRetries++;
          setTimeout(applyResume, 180);
        }
      }
    };

    let proxyFallbackTried = false;
    let retrySourceOrNext = (forceFailover = false) => tryNextWorkingStream(stream, forceFailover);

    // Detect HEVC / MKV audio-only decode failure on Chrome/Firefox/Mobile (videoWidth === 0 when audio plays)
    const verifyVideoTrack = () => {
      hideLoader();
      applyResume();
      setTimeout(() => {
        if (state.currentStream === stream && !el.playerOverlay.classList.contains('hidden') && !el.cloudVideo.paused && el.cloudVideo.currentTime > 1.8) {
          const isBlackScreen = el.cloudVideo.videoWidth === 0 && el.cloudVideo.videoHeight === 0 && state.currentItem?.type !== 'tv';
          if (isBlackScreen) {
            // Find a compatible H.264 stream so any device gets full picture natively
            const mirror = (state.currentStreams || []).find((s) =>
              s !== stream &&
              !failedStreamKeys.has(getStreamKey(s)) &&
              !s.isHevcOrMkv &&
              ['direct', 'hls'].includes(s.playType)
            ) || (state.currentStreams || []).find((s) =>
              s !== stream &&
              !failedStreamKeys.has(getStreamKey(s)) &&
              ['direct', 'hls'].includes(s.playType)
            );

            if (mirror) {
              showToast('Dispositivo sem decodificador HEVC. Adaptando para reprodução nativa...');
              const mIsHls = mirror.playType === 'hls' || /\.m3u8(?:$|[?#])/i.test(mirror.directUrl || mirror.proxyUrl || '');
              const mIsHttp = Boolean(mirror.directUrl && mirror.directUrl.startsWith('http://'));
              const mPreferProxy = Boolean(mIsHls || mirror.requiresProxy || mIsHttp);
              const targetSrc = (mPreferProxy && mirror.proxyUrl) ? mirror.proxyUrl : (mirror.directUrl || mirror.proxyUrl);
              if (targetSrc) {
                state.currentStream = mirror;
                renderPlayerDrawer();
                if (el.playerLoaderSub) el.playerLoaderSub.textContent = `${mirror.serverLabel} • Modo Compatível`;
                if (mirror.playType === 'hls' || /\.m3u8(?:$|[?#])/i.test(targetSrc)) {
                  if (el.cloudVideo.canPlayType('application/vnd.apple.mpegurl') && isApple) {
                    el.cloudVideo.src = targetSrc;
                    el.cloudVideo.load();
                    startVideoPlayback();
                  } else if (window.Hls && Hls.isSupported()) {
                    if (hlsInstance) try { hlsInstance.destroy(); } catch (_) {}
                    hlsInstance = new Hls({ enableWorker: true });
                    hlsInstance.loadSource(targetSrc);
                    hlsInstance.attachMedia(el.cloudVideo);
                    hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => startVideoPlayback());
                  }
                } else {
                  el.cloudVideo.src = targetSrc;
                  el.cloudVideo.load();
                  startVideoPlayback();
                }
                return;
              }
            }
            retrySourceOrNext(true);
          }
        }
      }, 4000);
    };

    el.cloudVideo.onseeking = () => {
      if (playbackStarted) {
        resumeApplied = true;
        state.isResuming = false;
      }
    };
    let waitingForMetadata = false;
    function rejectWrongMovie() {
      if (state.currentStream !== stream) return true;
      if (!wrongRuntime(el.cloudVideo.duration)) return false;
      const key = getStreamKey(stream);
      state.rejectedSources.add(key);
      state.currentStreams = state.currentStreams.filter(s => getStreamKey(s) !== key);
      el.streamCounter.textContent = state.currentStreams.length;
      el.cloudVideo.pause();
      clearVideoHandlers();
      el.cloudVideo.removeAttribute('src');
      el.cloudVideo.load();
      renderStreamsList();
      renderPlayerDrawer();
      if (!tryNextWorkingStream(stream, true)) {
        el.playerLoaderTitle.textContent = 'A duração não corresponde ao filme';
        el.playerLoaderSub.textContent = 'Escolha outra fonte para este título.';
      }
      return true;
    }
    el.cloudVideo.onloadedmetadata = () => {
      if (rejectWrongMovie()) return;
      if (waitingForMetadata) { waitingForMetadata = false; startVideoPlayback(); }
      applyResume();
    };
    el.cloudVideo.onloadeddata = () => { applyResume(); hideLoader(); };
    el.cloudVideo.oncanplay = () => { applyResume(); };
    el.cloudVideo.onwaiting = () => {
      clearTimeout(playerBufferStallTimer);
      playerBufferStallTimer = setTimeout(() => {
        if (state.currentStream === stream && !el.playerOverlay.classList.contains('hidden') && el.cloudVideo.currentTime < 0.2) {
          retrySourceOrNext();
        }
      }, slowStart ? 11000 : 5000);
    };
    el.cloudVideo.onplay = () => {
      clearTimeout(autoPlayTestingTimer);
      if (el.cloudVideo.currentTime > 0.1) {
        state.autoPlayTesting = false;
      }
    };
    el.cloudVideo.onplaying = () => {
      playbackStarted = true;
      state.autoPlayTesting = false;
      clearTimeout(autoPlayTestingTimer);
      clearTimeout(playerStallTimer);
      clearTimeout(playerBufferStallTimer);
      clearTimeout(blackScreenWatchdogTimer);
      hideLoader();
      verifyVideoTrack();
    };

    // Anti-Black-Screen Watchdog: verifies video frames actually decode and advance without premature skipping
    const stallLimit = slowStart ? 12000 : state.currentItem?.type === 'tv' || state.rejectedSources?.size ? 9000 : 5200;
    blackScreenWatchdogTimer = setTimeout(() => {
      if (state.currentStream !== stream || el.playerOverlay.classList.contains('hidden')) return;
      if (!el.cloudVideo.classList.contains('hidden')) {
        const hasFrames = (el.cloudVideo.currentTime > 0.3 && !el.cloudVideo.paused) || el.cloudVideo.videoWidth > 0 || el.cloudVideo.readyState >= 2;
        if (!hasFrames) {
          retrySourceOrNext();
        }
      }
    }, stallLimit);

    playerStallTimer = setTimeout(() => {
      if (state.currentStream === stream && !playbackStarted && el.cloudVideo.readyState < 2 && !el.playerOverlay.classList.contains('hidden')) {
        retrySourceOrNext();
      }
    }, stallLimit + 2500);

    // Subtitles auto-fetch via LegendasBR
    Array.from(el.cloudVideo.querySelectorAll('track')).forEach((t) => t.remove());
    if (state.currentItem && state.currentItem.id && String(state.currentItem.id).startsWith('tt')) {
      const baseImdb = String(state.currentItem.id).split(':')[0];
      const subTarget = state.currentItem.type === 'series'
        ? `${baseImdb}:${state.currentSeason || 1}:${state.currentEpisode || 1}`
        : baseImdb;
      fetch(`/api/subtitles/${state.currentItem.type || 'movie'}/${encodeURIComponent(subTarget)}`)
        .then((r) => r.json())
        .then((d) => {
          if (state.currentStream !== stream) return;
          const subs = Array.isArray(d?.subtitles) ? d.subtitles : [];
          subs.forEach((sub, sIdx) => {
            if (!sub.url) return;
            const track = document.createElement('track');
            track.kind = 'subtitles';
            track.label = sub.lang === 'pob' ? 'Português (BR)' : sub.lang === 'por' ? 'Português' : `Legenda ${sIdx + 1}`;
            track.srclang = sub.lang || 'pt';
            track.src = sub.url;
            if (sIdx === 0) track.default = true;
            el.cloudVideo.appendChild(track);
          });
        })
        .catch(() => {});
    }

    el.cloudVideo.setAttribute('playsinline', '');
    el.cloudVideo.setAttribute('webkit-playsinline', '');
    el.cloudVideo.muted = false;
    el.cloudVideo.volume = 1;

    const showUnmuteBanner = () => {
      if (!el.cloudVideo || !el.cloudVideo.muted) return;
      let unmuteBanner = document.getElementById('playerUnmuteBanner');
      if (!unmuteBanner) {
        unmuteBanner = document.createElement('button');
        unmuteBanner.type = 'button';
        unmuteBanner.id = 'playerUnmuteBanner';
        unmuteBanner.className = 'player-unmute-banner';
        unmuteBanner.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="18" height="18"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span>Toque para ativar o som</span>`;
        const doUnmute = (ev) => {
          if (ev) ev.stopPropagation();
          try {
            el.cloudVideo.muted = false;
            el.cloudVideo.volume = 1;
          } catch (_) {}
          unmuteBanner.remove();
        };
        unmuteBanner.addEventListener('click', doUnmute);
        unmuteBanner.addEventListener('touchstart', doUnmute, { passive: true });
        el.playerOverlay.appendChild(unmuteBanner);
      }
      const oneTapUnmute = () => {
        if (el.cloudVideo && el.cloudVideo.muted) {
          try {
            el.cloudVideo.muted = false;
            el.cloudVideo.volume = 1;
          } catch (_) {}
        }
        const b = document.getElementById('playerUnmuteBanner');
        if (b) b.remove();
      };
      el.playerOverlay.addEventListener('click', oneTapUnmute, { once: true, passive: true });
      el.playerOverlay.addEventListener('touchstart', oneTapUnmute, { once: true, passive: true });
    };

    const startVideoPlayback = () => {
      if (state.currentStream !== stream) return;
      if (state.currentItem?.type === 'movie' && state.movieIdentity?.runtime) {
        if (el.cloudVideo.readyState < 1) { waitingForMetadata = true; return; }
        if (rejectWrongMovie()) return;
      }
      applyResume();
      const playPromise = el.cloudVideo.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          if (state.currentStream === stream) hideLoader();
          if (el.cloudVideo.muted) showUnmuteBanner();
        }).catch((err) => {
          if (state.currentStream !== stream) return;
          if (err && err.name === 'AbortError') return;
          if (err && err.name === 'NotAllowedError') {
            // Mobile / Safari strict autoplay policy fallback: start muted and show unmute pill
            el.cloudVideo.muted = true;
            el.cloudVideo.play().then(() => {
              hideLoader();
              showUnmuteBanner();
            }).catch(() => {
              hideLoader();
              retrySourceOrNext();
            });
          } else {
            retrySourceOrNext();
          }
        });
      }
    };

    const isHls = stream.playType === 'hls' || /\.m3u8(?:$|[?#])/i.test(stream.directUrl || stream.proxyUrl || '');
    const isHttp = Boolean(stream.directUrl && stream.directUrl.startsWith('http://'));
    const preferProxy = Boolean(stream.requiresProxy || isHttp ||
      (state.rejectedSources?.size && stream.addonId === 'fenixflix' && stream.proxyUrl));
    const primaryDirectSrc = (preferProxy && stream.proxyUrl) ? stream.proxyUrl : (stream.directUrl || stream.proxyUrl);
    const startedViaProxy = Boolean((preferProxy && stream.proxyUrl) || !stream.directUrl);
    retrySourceOrNext = (forceFailover = false) => {
      const isForced = forceFailover === true;
      const isDatacenterBlockedHost = /zunderflix\.lat/i.test(stream.directUrl || '');
      if (!isForced && !isDatacenterBlockedHost && stream.playType === 'direct' && !startedViaProxy && !proxyFallbackTried && stream.directUrl && stream.proxyUrl && stream.directUrl !== stream.proxyUrl) {
        proxyFallbackTried = true;
        clearTimeout(autoPlayTestingTimer);
        clearTimeout(blackScreenWatchdogTimer);
        clearTimeout(playerStallTimer);
        playerStallTimer = setTimeout(() => {
          if (state.currentStream === stream && !playbackStarted) tryNextWorkingStream(stream, true);
        }, slowStart ? 14000 : 9500);
        el.cloudVideo.onerror = () => tryNextWorkingStream(stream, false);
        el.cloudVideo.src = stream.proxyUrl;
        el.cloudVideo.load();
        startVideoPlayback();
        return;
      }
      tryNextWorkingStream(stream, isForced);
    };

    if (stream.playType === 'torrent' && !stream.proxyUrl) {
      el.cloudVideo.pause();
      el.cloudVideo.removeAttribute('src');
      el.cloudVideo.load();
      el.cloudVideo.onerror = retrySourceOrNext;
      connectTorrent();
      return;
    }

    if (isHls) {
      const hlsUrl = stream.proxyUrl || stream.directUrl;
      if (isApple && el.cloudVideo.canPlayType('application/vnd.apple.mpegurl')) {
        el.cloudVideo.onerror = retrySourceOrNext;
        el.cloudVideo.src = hlsUrl;
        el.cloudVideo.load();
        startVideoPlayback();
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        let hlsMediaRecoveries = 0;
        let hlsNetworkRecoveries = 0;
        hlsInstance = new window.Hls({
          startPosition: resumeAt > 5 ? resumeAt : -1,
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 60,
          maxBufferLength: 30,
          maxMaxBufferLength: 60,
          maxBufferSize: 40 * 1000 * 1000,
          maxBufferHole: 0.5,
          startFragPrefetch: true,
          testBandwidth: false,
          progressive: true,
          highBufferWatchdogPeriod: 2,
          nudgeOffset: 0.1,
          nudgeMaxRetry: 6,
          fragLoadingTimeOut: 10000,
          manifestLoadingTimeOut: 8000,
          levelLoadingTimeOut: 8000
        });
        hlsInstance.loadSource(hlsUrl);
        hlsInstance.attachMedia(el.cloudVideo);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
          if (resumeAt > 5) {
            try { el.cloudVideo.currentTime = resumeAt; } catch (_) {}
          }
          startVideoPlayback();
        });
        hlsInstance.on(window.Hls.Events.ERROR, (_event, data) => {
          if (!data?.fatal) return;
          if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR && hlsMediaRecoveries < 2) {
            hlsMediaRecoveries += 1;
            hlsInstance?.recoverMediaError();
          } else if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR && hlsNetworkRecoveries < 1) {
            hlsNetworkRecoveries += 1;
            hlsInstance?.startLoad();
          } else {
            retrySourceOrNext();
          }
        });
        return;
      }
      if (el.cloudVideo.canPlayType('application/vnd.apple.mpegurl')) {
        el.cloudVideo.onerror = retrySourceOrNext;
        el.cloudVideo.src = hlsUrl;
        el.cloudVideo.load();
        startVideoPlayback();
        return;
      }
      retrySourceOrNext();
      if (state.currentStream === stream) {
        el.playerLoaderTitle.textContent = 'HLS indisponível neste navegador';
        el.playerLoaderSub.textContent = 'Selecione outra fonte compatível com a reprodução de vídeo do navegador.';
      }
      return;
    }

    // Keep the addon's own URL as the primary stream. The in-site Range proxy is
    // a same-source fallback for hosts that require it, never a replacement source.
    el.cloudVideo.pause();
    el.cloudVideo.preload = 'auto';
    el.cloudVideo.onerror = retrySourceOrNext;
    el.cloudVideo.src = (stream.playType === 'torrent' ? stream.proxyUrl : primaryDirectSrc);
    el.cloudVideo.load();
    startVideoPlayback();
  }

  function renderPlayerDrawer() {
    if (el.playerServerBadge) el.playerServerBadge.textContent = state.currentStream?.serverLabel || '';
    renderSources(true);
  }
  function startTorrentTelemetry(infoHash) {
    stopTorrentTelemetry();
    if (!infoHash) return;
    el.torrentTelemetry.classList.remove('hidden');
    state.telemetryTimer = setInterval(async () => {
      try {
        const res = await fetch(`/api/torrent/${infoHash}/stats`);
        const st = await res.json();
        if (st.active) {
          const kb = Math.round((st.downloadSpeed || 0) / 1024);
          el.telemetryPeers.textContent = `${st.peers || 0} peers`;
          el.telemetrySpeed.textContent = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB/s` : `${kb} KB/s`;
        }
      } catch (e) {}
    }, 2000);
  }

  function stopTorrentTelemetry() {
    clearInterval(state.telemetryTimer);
    el.torrentTelemetry.classList.add('hidden');
  }

  function stopAndClosePlayer() {
    if (state.currentItem && el.cloudVideo && el.cloudVideo.currentTime > 5) {
      saveContinueWatching(state.currentItem, el.cloudVideo.currentTime, el.cloudVideo.duration, true);
    } else {
      renderContinueWatching();
    }
    state.pendingAutoPlay = false;
    state.currentStream = null;
    el.playerServerDrawer.classList.add('hidden');
    closeCastModal();
    clearTimeout(playerHudTimer);
    clearVideoHandlers();
    stopTorrentTelemetry();
    state.autoPlayTesting = false;
    clearTimeout(autoPlayTestingTimer);
    if (el.sourcesArrowHint) el.sourcesArrowHint.classList.add('hidden');
    hideNextEpisodePrompt();
    state.nextEpisodeDismissed = false;
    if (el.switchServerBtn) el.switchServerBtn.classList.remove('hidden');
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      screen.orientation?.unlock?.();
    } catch (e) {}
    el.cloudVideo.pause();
    el.cloudVideo.removeAttribute('src');
    el.cloudVideo.load();
    el.playerOverlay.classList.add('hidden');
    document.body.classList.remove('player-open');
    if (el.detailsModal.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }

  function getNextEpisode() {
    if (!state.currentItem || state.currentItem.type !== 'series') return null;
    const videos = state.currentMeta?.videos;
    if (!Array.isArray(videos) || videos.length === 0) return null;

    const curS = Number(state.currentSeason) || 1;
    const curE = Number(state.currentEpisode) || 1;

    // 1. Check next episode in current season
    const sameSeasonNext = videos.find((v) => Number(v.season) === curS && (Number(v.episode) || Number(v.number)) === curE + 1);
    if (sameSeasonNext) {
      return {
        season: curS,
        episode: curE + 1,
        title: sameSeasonNext.name || sameSeasonNext.title || `Episódio ${curE + 1}`,
        id: sameSeasonNext.id || `${state.currentItem.id}:${curS}:${curE + 1}`
      };
    }

    // 2. Check episode 1 of next season
    const nextSeasonFirst = videos.find((v) => Number(v.season) === curS + 1 && ((Number(v.episode) || Number(v.number)) === 1));
    if (nextSeasonFirst) {
      return {
        season: curS + 1,
        episode: 1,
        title: nextSeasonFirst.name || nextSeasonFirst.title || `Episódio 1`,
        id: nextSeasonFirst.id || `${state.currentItem.id}:${curS + 1}:1`
      };
    }

    return null;
  }

  function checkNextEpisodePrompt() {
    if (!el.cloudVideo || !el.nextEpCard || state.nextEpisodeDismissed) return;
    if (state.currentItem?.type !== 'series') {
      hideNextEpisodePrompt();
      return;
    }

    const dur = el.cloudVideo.duration;
    const cur = el.cloudVideo.currentTime;
    if (!Number.isFinite(dur) || dur < 60) return;

    // Trigger when within last 45 seconds or >= 95% of duration (credits)
    const timeLeft = dur - cur;
    const isNearEnd = timeLeft <= 50 || (cur / dur) >= 0.95;

    if (isNearEnd) {
      const nextEp = getNextEpisode();
      if (!nextEp) {
        hideNextEpisodePrompt();
        return;
      }
      state.nextEpisodeTarget = nextEp;
      if (el.nextEpTitle) {
        el.nextEpTitle.textContent = `T${nextEp.season}:E${nextEp.episode} • ${nextEp.title}`;
      }
      if (el.nextEpBtnText) {
        const sec = Math.max(0, Math.round(timeLeft));
        el.nextEpBtnText.textContent = timeLeft > 0 && timeLeft <= 50 ? `Próximo (${sec}s)` : 'Assistir Agora';
      }
      el.nextEpCard.classList.remove('hidden');
    } else {
      hideNextEpisodePrompt();
    }
  }

  function hideNextEpisodePrompt() {
    if (el.nextEpCard) {
      el.nextEpCard.classList.add('hidden');
    }
  }

  async function triggerPlayNextEpisode() {
    const nextEp = state.nextEpisodeTarget || getNextEpisode();
    if (!nextEp || !state.currentItem) return;

    hideNextEpisodePrompt();
    state.nextEpisodeDismissed = false;
    state.currentSeason = nextEp.season;
    state.currentEpisode = nextEp.episode;

    el.playerTitle.textContent = `${state.currentItem.name || state.currentItem.title} — T${nextEp.season}:E${nextEp.episode}`;
    el.playerLoader.classList.remove('hidden');
    el.playerLoaderTitle.textContent = 'Carregando próximo episódio...';
    el.playerLoaderSub.textContent = `T${nextEp.season}:E${nextEp.episode} • ${nextEp.title}`;

    try {
      const item = state.currentItem;
      const seq = ++state.loadSeq;
      currentLoadTargetId = nextEp.id;
      if (usesVodServers(item)) {
        state.vodSources = null;
        state.currentStreams = [];
        state.currentStream = null;
        state.servers = (state.addons || []).map(a => ({addonId:a.id, addonName:a.name, status:'loading'}));
        el.streamsLoading.classList.remove('hidden');
        renderPlayerDrawer();
        renderStreamsList();
      }
      const data = await prefetchStreams('series', nextEp.id);
      if (state.currentItem !== item || state.loadSeq !== seq) return;
      if (usesVodServers(item)) {
        state.vodSources = data.streams || [];
        acceptVodIdentity(item,data);
        el.streamsLoading.classList.add('hidden');
      }
      state.currentStreams = selectTitleSources(data.streams || [], item);
      delete $('drawerTools').dataset.provider;
      state.activeAddonFilter = 'all';
      renderAddonFilterTabs(data.servers || []);
      el.streamCounter.textContent = state.currentStreams.length;
      renderStreamsList();
      renderPlayerDrawer();
      if (state.currentStreams.length > 0) {
        launchCloudPlayer(pickBestPlayableStream(state.currentStreams));
      } else {
        el.playerLoaderTitle.textContent = 'Nenhuma fonte encontrada';
        el.playerLoaderSub.textContent = 'Não foi possível encontrar servidores para este episódio.';
      }
    } catch (err) {
      if (currentLoadTargetId !== nextEp.id) return;
      if (usesVodServers(state.currentItem)) {
        el.streamsLoading.classList.add('hidden');
        state.servers = state.servers.map(s => ({...s, status:'offline'}));
        renderStreamsList();
        renderPlayerDrawer();
      }
      el.playerLoaderTitle.textContent = 'Erro ao carregar';
      el.playerLoaderSub.textContent = 'Falha ao buscar fontes do próximo episódio.';
    }
  }

  // My List Management
  function isInMyList(id) {
    return state.myList.some((i) => i.id === id);
  }

  function toggleMyList(item) {
    const idx = state.myList.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      state.myList.splice(idx, 1);
      showToast(`Removido da Minha Lista`);
    } else {
      state.myList.unshift({
        id: item.id,
        type: item.type,
        name: item.name,
        poster: item.poster,
        background: item.background,
        year: item.year,
        imdbRating: item.imdbRating,
        description: item.description,
        genres: item.genres || [],
        _rowCategory: item._rowCategory || ''
      });
      showToast(`Adicionado à Minha Lista`);
    }
    localStorage.setItem('johnflix_mylist', JSON.stringify(state.myList));
    updateBadges();
    updateHeroBookmarkIcon();
    document.querySelectorAll('.media-card').forEach((card) => {
      if (card.dataset.id !== String(item.id)) return;
      const button = card.querySelector('.mylist-btn');
      const saved = isInMyList(item.id);
      button.setAttribute('aria-pressed', String(saved));
      button.title = saved ? 'Remover da minha lista' : 'Salvar na minha lista';
      button.innerHTML = icon(saved ? 'check' : 'bookmark');
    });
  }

  // Playlists Management (Movies & Series Episodes)
  function openPlaylistModal(targetItem) {
    state.playlistTargetItem = targetItem;
    el.playlistModal.classList.remove('hidden');
    el.newPlaylistNameInput.value = '';
    if (targetItem) {
      const label = targetItem.epLabel ? `${targetItem.name} (${targetItem.epLabel})` : targetItem.name;
      el.playlistTargetLabel.textContent = `Salvar "${label}" em:`;
    } else {
      el.playlistTargetLabel.textContent = 'Crie uma nova playlist personalizada';
    }
    renderPlaylistPickerList();
  }

  function createNewPlaylist() {
    const name = el.newPlaylistNameInput.value.trim();
    if (!name) return;
    const newPl = {
      id: 'pl_' + Date.now(),
      name,
      items: []
    };
    if (state.playlistTargetItem) {
      newPl.items.push(formatPlaylistItem(state.playlistTargetItem));
      showToast(`Salvo na playlist "${name}"`);
      el.playlistModal.classList.add('hidden');
    } else {
      showToast(`Playlist "${name}" criada`);
    }
    state.playlists.unshift(newPl);
    savePlaylists();
    el.newPlaylistNameInput.value = '';
    renderPlaylistPickerList();
    if (state.activeFilter === 'mylist' || state.activeFilter === 'playlists') renderCatalogRows();
  }

  function formatPlaylistItem(item) {
    return {
      uid: item.uid || item.id,
      id: item.id,
      type: item.type,
      name: item.name,
      poster: item.poster,
      background: item.background,
      year: item.year,
      imdbRating: item.imdbRating,
      description: item.description,
      targetStreamId: item.targetStreamId || null,
      season: item.season || null,
      episode: item.episode || null,
      epLabel: item.epLabel || null
    };
  }

  function addItemToPlaylist(playlistId, item) {
    const pl = state.playlists.find((p) => p.id === playlistId);
    if (!pl || !item) return;
    const formatted = formatPlaylistItem(item);
    const exists = pl.items.some((i) => (i.uid || i.id) === formatted.uid);
    if (!exists) {
      pl.items.unshift(formatted);
      savePlaylists();
      showToast(`Adicionado em "${pl.name}"`);
    } else {
      showToast(`Já está em "${pl.name}"`);
    }
    el.playlistModal.classList.add('hidden');
    if (state.activeFilter === 'mylist' || state.activeFilter === 'playlists') renderCatalogRows();
  }

  function removeItemFromPlaylist(playlistId, uid) {
    const pl = state.playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    pl.items = pl.items.filter((i) => (i.uid || i.id) !== uid);
    savePlaylists();
    showToast('Item removido da playlist');
    if (state.activeFilter === 'mylist' || state.activeFilter === 'playlists') renderCatalogRows();
  }

  function deletePlaylist(playlistId) {
    state.playlists = state.playlists.filter((p) => p.id !== playlistId);
    savePlaylists();
    showToast('Playlist excluída');
    if (state.activeFilter === 'mylist' || state.activeFilter === 'playlists') renderCatalogRows();
  }

  function renderPlaylistPickerList() {
    el.playlistPickerList.innerHTML = '';
    if (!state.playlists.length) {
      el.playlistPickerList.innerHTML = `<p style="color:var(--text-muted);font-size:0.84rem;">Nenhuma playlist criada ainda. Digite um nome acima e clique em Criar.</p>`;
      return;
    }
    state.playlists.forEach((pl) => {
      const row = document.createElement('div');
      row.className = 'playlist-pick-item';
      row.innerHTML = `
        <strong>${escapeHtml(pl.name)}</strong>
        <span style="font-size:0.78rem;color:var(--text-muted);">${pl.items.length} itens</span>
      `;
      row.addEventListener('click', () => {
        if (state.playlistTargetItem) {
          addItemToPlaylist(pl.id, state.playlistTargetItem);
        }
      });
      el.playlistPickerList.appendChild(row);
    });
  }

  function savePlaylists() {
    localStorage.setItem('johnflix_playlists', JSON.stringify(state.playlists));
    updateBadges();
  }

  function updateBadges() {
    if (el.myListCount) {
      el.myListCount.textContent = state.myList.length;
      el.myListCount.classList.toggle('hidden', state.myList.length === 0);
    }
    if (el.playlistsCount) {
      el.playlistsCount.textContent = state.playlists.length;
      el.playlistsCount.classList.toggle('hidden', state.playlists.length === 0);
    }
  }

  // Continue Watching Management (with Remove button)
  let lastCwSaveTime = 0;
  function saveContinueWatching(item, currentTime, duration, forceSync = false) {
    if (!item || !item.id || wrongRuntime(duration)) return;
    if (state.isResuming && !forceSync) return;
    const now = Date.now();
    const isNearEnd = duration > 60 && currentTime > duration - 40;
    if (isNearEnd) {
      removeFromContinueWatching(item.id);
      return;
    }

    const targetStreamId = item.type === 'series' ? `${item.id}:${state.currentSeason}:${state.currentEpisode}` : item.id;
    const existing = (state.continueWatching || []).find((i) =>
      item.type === 'series'
        ? (i.targetStreamId === targetStreamId || (i.id === item.id && i.season === state.currentSeason && i.episode === state.currentEpisode))
        : (i.id === item.id || i.targetStreamId === targetStreamId)
    );

    if (!forceSync && existing && !wrongRuntime(existing.duration) && existing.savedTime > 20 && currentTime < 15) {
      return;
    }

    if (!forceSync && now - lastCwSaveTime < 4000) return;
    lastCwSaveTime = now;

    const filtered = state.continueWatching.filter((i) =>
      item.type === 'series'
        ? (i.targetStreamId !== targetStreamId && (i.id !== item.id || i.season !== state.currentSeason || i.episode !== state.currentEpisode))
        : (i.id !== item.id && i.targetStreamId !== targetStreamId)
    );
    const epLabel = item.type === 'series' ? `T${state.currentSeason}:E${state.currentEpisode}` : null;
    filtered.unshift({
      ...item,
      epLabel,
      season: state.currentSeason,
      episode: state.currentEpisode,
      targetStreamId,
      savedTime: Math.floor(currentTime),
      duration: Math.floor(duration || 0),
      updatedAt: now
    });
    state.continueWatching = filtered.slice(0, 14);
    localStorage.setItem('johnflix_cw', JSON.stringify(state.continueWatching));
    if (forceSync || (el.playerOverlay && el.playerOverlay.classList.contains('hidden'))) {
      renderContinueWatching();
    }
  }

  function removeFromContinueWatching(id, target) {
    state.continueWatching = state.continueWatching.filter((i) => i.id !== id || (target && i.targetStreamId !== target));
    localStorage.setItem('johnflix_cw', JSON.stringify(state.continueWatching));
    renderContinueWatching();
    showToast('Removido de Continuar Assistindo');
  }

  function renderContinueWatching() {
    const view = state.activeFilter;
    const visible = ['all', 'movie', 'series'].includes(view) && el.searchSection.classList.contains('hidden');
    const items = state.continueWatching.filter((i) => view === 'all' || view === i.type);
    el.continueWatchingRow.classList.toggle('hidden', !items.length || !visible);
    if (!visible) return;
    el.continueWatchingSlider.replaceChildren(...items.map((item) => createMediaCard(item, { isContinueWatching: true })));
    requestAnimationFrame(el.continueWatchingSlider.syncButtons);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  init();
})();
