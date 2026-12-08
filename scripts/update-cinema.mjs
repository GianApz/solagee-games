import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const CINEPLANET_TARGETS = [
  { id: 'cp-alcazar', cinemaId: '0000000001', chain: 'Cineplanet', name: 'CP Alcázar', url: 'https://www.cineplanet.com.pe/cines/alcazar' },
  { id: 'cp-primavera', cinemaId: '0000000021', chain: 'Cineplanet', name: 'CP Primavera', url: 'https://www.cineplanet.com.pe/cines/primavera' },
  { id: 'cp-san-borja', cinemaId: '0000000027', chain: 'Cineplanet', name: 'CP San Borja (La Rambla)', url: 'https://www.cineplanet.com.pe/cines/san-borja' },
  { id: 'cp-risso', cinemaId: '0000000025', chain: 'Cineplanet', name: 'CP Risso', url: 'https://www.cineplanet.com.pe/cines/risso' },
  { id: 'cp-brasil', cinemaId: '0000000004', chain: 'Cineplanet', name: 'CP Brasil', url: 'https://www.cineplanet.com.pe/cines/brasil' },
];

const CINEMARK_ANGAMOS = {
  id: 'cm-angamos',
  theaterId: '600',
  chain: 'Cinemark',
  name: 'Cinemark Angamos',
  url: 'https://www.cinemark-peru.com/cartelera/cinemark-mallplaza-angamos',
};

function formatDuration(minutes) {
  const m = Number(minutes);
  if (!Number.isFinite(m) || m <= 0) return '';
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h === 0) return `${rem}min`;
  if (rem === 0) return `${h}h`;
  return `${h}h ${rem}min`;
}

function normalizeLanguage(rawLang = '') {
  const upper = String(rawLang).trim().toUpperCase();
  if (!upper) return 'POR CONFIRMAR';
  if (upper.includes('SUB')) return 'SUBTITULADA';
  if (upper.includes('DOB')) return 'DOBLADA';
  if (upper.includes('ESP')) return 'ESPAÑOL';
  return upper;
}

function getLimaTodayStr() {
  // Fecha actual en Lima (UTC-5)
  const now = new Date(Date.now() - 5 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

function buildCineplanetTheaters(cpMoviesData, cpSessionsData, minDate) {
  const sessionById = new Map();
  for (const s of cpSessionsData?.sessions || []) {
    if (s?.id) sessionById.set(s.id, s);
  }

  return CINEPLANET_TARGETS.map((target) => {
    const datesMap = new Map();

    for (const movie of cpMoviesData?.movies || []) {
      const cinemaEntry = (movie.cinemas || []).find((c) => c.cinemaId === target.cinemaId);
      if (!cinemaEntry) continue;

      const duration = formatDuration(movie.runTime);
      const genre = movie.genre || '';
      const rating = movie.ratingDescription || '';
      const poster = movie.posterUrl || movie.thumbnailUrl || '';

      for (const dateObj of cinemaEntry.dates || []) {
        const rawDate = String(dateObj.date || '').slice(0, 10);
        if (!rawDate || rawDate < minDate) continue;

        const groupMap = new Map();

        for (const sessId of dateObj.sessions || []) {
          const sess = sessionById.get(sessId);
          if (!sess || !sess.showtime) continue;

          const time = String(sess.showtime).slice(11, 16);
          const formats = Array.isArray(sess.formats) && sess.formats.length > 0
            ? sess.formats.join(', ')
            : '2D, REGULAR';
          const lang = normalizeLanguage(sess.languages?.[0] || '');
          const label = `${formats}, ${lang}`;

          if (!groupMap.has(label)) {
            groupMap.set(label, { label, language: lang, timesSet: new Set() });
          }
          groupMap.get(label).timesSet.add(time);
        }

        if (groupMap.size === 0) continue;

        const groups = Array.from(groupMap.values()).map((g) => ({
          label: g.label,
          language: g.language,
          times: Array.from(g.timesSet).sort(),
        }));

        if (!datesMap.has(rawDate)) datesMap.set(rawDate, []);
        datesMap.get(rawDate).push({
          title: movie.title,
          genre,
          duration,
          rating,
          poster,
          groups,
        });
      }
    }

    const sortedDates = {};
    for (const d of Array.from(datesMap.keys()).sort().slice(0, 7)) {
      sortedDates[d] = datesMap.get(d);
    }

    return {
      id: target.id,
      chain: target.chain,
      name: target.name,
      url: target.url,
      dates: sortedDates,
    };
  });
}

function buildCinemarkAngamos(cmMoviesData, cmShowtimesData, minDate) {
  const movieByCorpId = new Map();
  for (const m of cmMoviesData?.data || []) {
    if (m?.corporateId) movieByCorpId.set(String(m.corporateId), m);
  }

  const datesMap = new Map();

  for (const s of cmShowtimesData?.data || []) {
    const dateStr = s.sessionDisplayDate || String(s.sessionDateTime || '').slice(0, 10);
    if (!dateStr || dateStr < minDate) continue;

    const corpId = String(s.corporateId || '');
    const meta = movieByCorpId.get(corpId);
    const title = meta?.title || s.movieName || 'Sin título';
    const duration = formatDuration(meta?.runTime);
    const rating = meta?.rating || '';
    const poster = meta?.posterUrl || '';
    const genre = '';

    const time = String(s.sessionDateTime || '').slice(11, 16);
    if (!time) continue;

    const formatsList = (s.formats || []).map((f) => f.shortName || f.name).filter(Boolean);
    const formatStr = formatsList.length > 0 ? formatsList.join(', ') : s.sessionFormat || '2D';
    const lang = normalizeLanguage(s.language?.name || s.language?.shortName || '');
    const label = `${formatStr}, ${lang}`;

    if (!datesMap.has(dateStr)) datesMap.set(dateStr, new Map());
    const moviesForDate = datesMap.get(dateStr);

    if (!moviesForDate.has(corpId)) {
      moviesForDate.set(corpId, {
        title,
        genre,
        duration,
        rating,
        poster,
        groupMap: new Map(),
      });
    }

    const movieEntry = moviesForDate.get(corpId);
    if (!movieEntry.groupMap.has(label)) {
      movieEntry.groupMap.set(label, { label, language: lang, timesSet: new Set() });
    }
    movieEntry.groupMap.get(label).timesSet.add(time);
  }

  const sortedDates = {};
  for (const d of Array.from(datesMap.keys()).sort().slice(0, 7)) {
    sortedDates[d] = Array.from(datesMap.get(d).values()).map((m) => ({
      title: m.title,
      genre: m.genre,
      duration: m.duration,
      rating: m.rating,
      poster: m.poster,
      groups: Array.from(m.groupMap.values()).map((g) => ({
        label: g.label,
        language: g.language,
        times: Array.from(g.timesSet).sort(),
      })),
    }));
  }

  return {
    id: CINEMARK_ANGAMOS.id,
    chain: CINEMARK_ANGAMOS.chain,
    name: CINEMARK_ANGAMOS.name,
    url: CINEMARK_ANGAMOS.url,
    dates: sortedDates,
  };
}

async function main() {
  const launchOptions = process.env.CI
    ? { headless: true }
    : { channel: 'chrome', headless: true };

  const browser = await chromium.launch(launchOptions);
  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'es-PE',
  });

  const page = await context.newPage();

  let cpMoviesData = null;
  let cpSessionsData = null;
  let cmMoviesData = null;
  let cmShowtimesData = null;

  page.on('response', async (res) => {
    if (res.status() !== 200) return;
    const u = res.url();
    if (u.includes('moviescache')) cpMoviesData = await res.json().catch(() => null);
    if (u.includes('sessioncache')) cpSessionsData = await res.json().catch(() => null);
    if (u.includes('cinema/movies?theater=600')) cmMoviesData = await res.json().catch(() => null);
    if (u.includes('cinema/showtimes?theater=600')) cmShowtimesData = await res.json().catch(() => null);
  });

  console.log('Consultando Cineplanet...');
  await page.goto('https://www.cineplanet.com.pe/cartelera', { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(1500);

  console.log('Consultando Cinemark Angamos...');
  await page.goto(CINEMARK_ANGAMOS.url, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);

  await browser.close();

  const minDate = getLimaTodayStr();
  const theaters = [];

  if (cmMoviesData && cmShowtimesData) {
    theaters.push(buildCinemarkAngamos(cmMoviesData, cmShowtimesData, minDate));
  } else {
    console.warn('No se pudieron obtener datos de Cinemark Angamos.');
  }

  if (cpMoviesData && cpSessionsData) {
    theaters.push(...buildCineplanetTheaters(cpMoviesData, cpSessionsData, minDate));
  } else {
    console.warn('No se pudieron obtener datos de Cineplanet.');
  }

  if (theaters.length === 0) {
    throw new Error('No se obtuvieron datos de ningún cine.');
  }

  const output = {
    updatedAt: new Date().toISOString(),
    theaters,
  };

  const outPath = path.resolve(process.cwd(), 'public', 'cartelera.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(output, null, 2), 'utf8');

  console.log(`Guardado ${outPath} con ${theaters.length} sedes:`);
  for (const t of theaters) {
    const days = Object.keys(t.dates).length;
    console.log(` - ${t.name}: ${days} días`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
