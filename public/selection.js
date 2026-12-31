// Curadoria local. Os IDs são os mesmos do catálogo e usam o fluxo normal de
// metadados e reprodução. Só o material da primeira dobra é servido com a página.
window.johnflixSelection = (() => {
  const titles = [
    {
      id: 'tt15239678', name: 'Duna: Parte Dois', type: 'movie', year: '2024',
      genres: ['Sci-Fi', 'Adventure', 'Drama'], runtime: '167 min', imdbRating: '8.4', ytId: 'U2Qp5pL3ovA',
      originalName: 'Dune: Part Two', poster: 'https://image.tmdb.org/t/p/w500/4wjhyGxI1DWjwTQvJsSWcjp0n6F.jpg',
      description: 'Ao lado de Chani e dos Fremen, Paul Atreides busca vingança contra os que destruíram sua família e tenta impedir um futuro que só ele pode prever.'
    },
    {
      id: 'tt1877830', name: 'Batman', originalName: 'The Batman', type: 'movie', year: '2022',
      genres: ['Action', 'Crime', 'Mystery'], runtime: '177 min', imdbRating: '7.8', ytId: 'vc7_mH2PWHs',
      description: 'Um assassino deixa charadas nas cenas de seus crimes. Para decifrá-las, Batman precisa seguir uma trilha de corrupção que chega à própria família.'
    },
    {
      id: 'tt4574334', name: 'Stranger Things', type: 'series', year: '2016',
      genres: ['Drama', 'Fantasy', 'Horror'], runtime: '65 min', imdbRating: '8.6', ytId: 'mnd7sFt5c3A',
      description: 'Um garoto desaparece em Hawkins. Enquanto os amigos o procuram, uma menina com poderes extraordinários surge na floresta.'
    },
    {
      id: 'tt0816692', name: 'Interestelar', originalName: 'Interstellar', type: 'movie', year: '2014',
      genres: ['Sci-Fi', 'Adventure'], runtime: '169 min', imdbRating: '8.7', ytId: 'LY19rHKAaAg',
      description: 'Com a Terra à beira do colapso, um piloto deixa os filhos para trás e cruza um buraco de minhoca à procura de um novo lar para a humanidade.'
    },
    {
      id: 'tt9362722', name: 'Homem-Aranha: Através do Aranhaverso', type: 'movie', year: '2023',
      originalName: 'Spider-Man: Across the Spider-Verse', genres: ['Animation', 'Action', 'Adventure'],
      runtime: '140 min', imdbRating: '8.5', ytId: 'yFrxzaBLDQM',
      description: 'Miles Morales atravessa o multiverso e conhece uma equipe de heróis disposta a sacrificar o que ele mais ama.'
    },
    {
      id: 'tt11198330', name: 'A Casa do Dragão', originalName: 'House of the Dragon', type: 'series',
      year: '2022', genres: ['Fantasy', 'Drama'], imdbRating: '8.0',
      description: 'Uma disputa pela sucessão do Trono de Ferro divide a família Targaryen e põe em risco os Sete Reinos.'
    },
    {
      id: 'tt0903747', name: 'Breaking Bad', type: 'series', year: '2008',
      genres: ['Crime', 'Drama', 'Thriller'], runtime: '49 min', imdbRating: '9.5', ytId: 'VFkjBy2b50Q',
      description: 'Após receber um diagnóstico de câncer, um professor de química se une a um ex-aluno para garantir o futuro financeiro da família.'
    },
    {
      id: 'tt6263850', name: 'Deadpool & Wolverine', type: 'movie', year: '2024',
      genres: ['Action', 'Adventure', 'Comedy'], runtime: '128 min', imdbRating: '7.5', ytId: 'Idh8n5XuYIA',
      description: 'Deadpool precisa de um parceiro para salvar seu universo. O problema é convencer uma versão nada amigável de Wolverine a ajudar.'
    },
    {
      id: 'tt11280740', name: 'Ruptura', originalName: 'Severance', type: 'series', year: '2022',
      genres: ['Mystery', 'Drama', 'Sci-Fi'], runtime: '49 min', imdbRating: '8.6', ytId: 'xEQP4VVuyrY',
      description: 'Na Lumon, um procedimento separa as memórias do trabalho das da vida pessoal. A chegada de uma nova colega faz Mark questionar o que acontece no escritório.'
    },
    {
      id: 'tt11126994', name: 'Arcane', type: 'series', year: '2021',
      genres: ['Animation', 'Action', 'Adventure'], runtime: '41 min', imdbRating: '9.0', ytId: 'W4gLFBNGgiY',
      description: 'Enquanto a tensão entre Piltover e Zaun ameaça se transformar em guerra, duas irmãs se veem em lados opostos de uma disputa pelo controle da magia.'
    },
    {
      id: 'tt15398776', name: 'Oppenheimer', type: 'movie', year: '2023',
      genres: ['Biography', 'Drama', 'History'], runtime: '181 min', imdbRating: '8.2', ytId: 'qiuSBWVdgLI',
      description: 'O físico J. Robert Oppenheimer lidera o Projeto Manhattan e enfrenta as consequências da criação da primeira bomba atômica.'
    },
    {
      id: 'tt9813792', name: 'Origem', originalName: 'From', type: 'series', year: '2022',
      genres: ['Drama', 'Fantasy', 'Horror'], runtime: '51 min', imdbRating: '7.7', ytId: 'pDHqAj4eJcM',
      description: 'Ninguém consegue sair de uma cidade cercada pela floresta. E, quando o sol se põe, os moradores precisam se esconder.'
    },
    {
      id: 'tt1856101', name: 'Blade Runner 2049', type: 'movie', year: '2017',
      genres: ['Sci-Fi', 'Drama', 'Mystery'], runtime: '164 min', imdbRating: '8.0', ytId: 'geFtxCSz8xI',
      description: 'Uma descoberta leva o agente K a procurar Rick Deckard, um antigo caçador de replicantes que desapareceu há trinta anos.'
    }
  ];
  const featured = ['tt15239678', 'tt11126994', 'tt1877830', 'tt0816692', 'tt11280740'];
  for (const item of titles) {
    item.poster ||= `/art/${item.id}-poster.webp`;
    item.background = featured.includes(item.id) ? `/art/${item.id}-1920.webp`
      : `https://images.metahub.space/background/large/${item.id}/img`;
  }
  return {
    hero: featured.map((id) => titles.find((item) => item.id === id)),
    row: { id: 'editorial', title: 'Seleção JohnFlix', items: titles.slice(1) }
  };
})();
