import * as Astronomy from 'astronomy-engine';

export const RASHIS = [
  { index: 0, en: 'Aries', hi: 'मेष (Mesha)', lord: 'Mars' },
  { index: 1, en: 'Taurus', hi: 'वृषभ (Vrishabha)', lord: 'Venus' },
  { index: 2, en: 'Gemini', hi: 'मिथुन (Mithuna)', lord: 'Mercury' },
  { index: 3, en: 'Cancer', hi: 'कर्क (Karka)', lord: 'Moon' },
  { index: 4, en: 'Leo', hi: 'सिंह (Simha)', lord: 'Sun' },
  { index: 5, en: 'Virgo', hi: 'कन्या (Kanya)', lord: 'Mercury' },
  { index: 6, en: 'Libra', hi: 'तुला (Tula)', lord: 'Venus' },
  { index: 7, en: 'Scorpio', hi: 'वृश्चिक (Vrishchika)', lord: 'Mars' },
  { index: 8, en: 'Sagittarius', hi: 'धनु (Dhanu)', lord: 'Jupiter' },
  { index: 9, en: 'Capricorn', hi: 'मकर (Makara)', lord: 'Saturn' },
  { index: 10, en: 'Aquarius', hi: 'कुंभ (Kumbha)', lord: 'Saturn' },
  { index: 11, en: 'Pisces', hi: 'मीन (Meena)', lord: 'Jupiter' },
] as const;

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
] as const;

const DASHA_SEQUENCE = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
] as const;

export const INDIAN_CITIES: Record<string, { lat: number; lon: number }> = {
  'new delhi': { lat: 28.6139, lon: 77.209 },
  delhi: { lat: 28.6139, lon: 77.209 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  pune: { lat: 18.5204, lon: 73.8567 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  lucknow: { lat: 26.8467, lon: 80.9462 },
  varanasi: { lat: 25.3176, lon: 82.9739 },
  patna: { lat: 25.5941, lon: 85.1376 },
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  bhopal: { lat: 23.2599, lon: 77.4126 },
  indore: { lat: 22.7196, lon: 75.8577 },
  chandigarh: { lat: 30.7333, lon: 76.7794 },
  surat: { lat: 21.1702, lon: 72.8311 },
  nagpur: { lat: 21.1458, lon: 79.0882 },
  guwahati: { lat: 26.1445, lon: 91.7362 },
  ranchi: { lat: 23.3441, lon: 85.3096 },
  kochi: { lat: 9.9312, lon: 76.2673 },
};

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/**
 * Approximate Lahiri (Chitra Paksha) Ayanamsa in degrees for a UTC Date.
 * Reference: 23.8530° at J2000.0 + ~50.29"/year precession.
 */
export function getLahiriAyanamsa(date: Date): number {
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  const yearsSinceJ2000 = (date.getTime() - j2000Ms) / (365.2425 * 86400 * 1000);
  return 23.853 + yearsSinceJ2000 * 0.013969;
}

function getSiderealLongitude(body: Astronomy.Body, date: Date, ayanamsa: number): number {
  const vec = Astronomy.GeoVector(body, date, true);
  const ecl = Astronomy.Ecliptic(vec);
  return norm360(ecl.elon - ayanamsa);
}

function getAscendantSidereal(date: Date, latDeg: number, lonDeg: number, ayanamsa: number): number {
  const gstHours = Astronomy.SiderealTime(date);
  const lstDeg = norm360(gstHours * 15 + lonDeg);
  const ramc = (lstDeg * Math.PI) / 180;
  const eps = (23.4392911 * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;

  const y = Math.cos(ramc);
  const x = -(Math.sin(eps) * Math.tan(lat) + Math.cos(eps) * Math.sin(ramc));
  const tropicalAsc = norm360((Math.atan2(y, x) * 180) / Math.PI);
  return norm360(tropicalAsc - ayanamsa);
}

function getRashiFromLon(lon: number) {
  const idx = Math.floor(norm360(lon) / 30);
  const degree = +(norm360(lon) % 30).toFixed(2);
  return { ...RASHIS[idx], degree };
}

function computeVimshottariDasha(moonSiderealLon: number, birthDate: Date) {
  const nakSpan = 360 / 27; // 13.3333°
  const nakIndex = Math.floor(norm360(moonSiderealLon) / nakSpan);
  const pada = Math.floor((norm360(moonSiderealLon) % nakSpan) / (nakSpan / 4)) + 1;
  const fractionRemaining = 1 - (norm360(moonSiderealLon) % nakSpan) / nakSpan;

  const startIdx = nakIndex % 9;
  const firstDasha = DASHA_SEQUENCE[startIdx];
  const firstRemainingYears = firstDasha.years * fractionRemaining;

  const ageYears = Math.max(0, (Date.now() - birthDate.getTime()) / (365.2425 * 86400 * 1000));
  let elapsed = firstRemainingYears;
  let currentIdx = startIdx;

  if (ageYears > firstRemainingYears) {
    let idx = (startIdx + 1) % 9;
    while (elapsed + DASHA_SEQUENCE[idx].years < ageYears) {
      elapsed += DASHA_SEQUENCE[idx].years;
      idx = (idx + 1) % 9;
    }
    currentIdx = idx;
  }

  return {
    nakshatra: NAKSHATRAS[nakIndex],
    pada,
    birthDashaLord: firstDasha.lord,
    currentMahadasha: DASHA_SEQUENCE[currentIdx].lord,
  };
}

export interface BirthChartInput {
  name: string;
  dob: string; // YYYY-MM-DD
  tob?: string; // HH:mm
  timeUnknown?: boolean;
  place?: string;
  lat?: number;
  lon?: number;
  tzOffsetHours?: number; // Default +5.5 (IST)
}

export function calculateVedicBirthChart(input: BirthChartInput) {
  const [y, m, d] = input.dob.split('-').map(Number);
  const timeUnknown = Boolean(input.timeUnknown || !input.tob);
  const [hh, mm] = (timeUnknown ? '12:00' : input.tob!).split(':').map(Number);
  const tz = input.tzOffsetHours ?? 5.5;

  const utcMs = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0) - tz * 3600 * 1000;
  const birthUtc = new Date(utcMs);

  const cityKey = (input.place || 'new delhi').trim().toLowerCase();
  let cityCoords = INDIAN_CITIES[cityKey];
  if (!cityCoords) {
    const matchedKey = Object.keys(INDIAN_CITIES).find((k) => cityKey.includes(k));
    cityCoords = matchedKey ? INDIAN_CITIES[matchedKey] : { lat: 28.6139, lon: 77.209 };
  }
  const lat = input.lat ?? cityCoords.lat;
  const lon = input.lon ?? cityCoords.lon;

  const ayanamsa = getLahiriAyanamsa(birthUtc);

  const bodies: Array<{ name: string; body: Astronomy.Body }> = [
    { name: 'Sun (Surya)', body: Astronomy.Body.Sun },
    { name: 'Moon (Chandra)', body: Astronomy.Body.Moon },
    { name: 'Mars (Mangal)', body: Astronomy.Body.Mars },
    { name: 'Mercury (Budha)', body: Astronomy.Body.Mercury },
    { name: 'Jupiter (Guru)', body: Astronomy.Body.Jupiter },
    { name: 'Venus (Shukra)', body: Astronomy.Body.Venus },
    { name: 'Saturn (Shani)', body: Astronomy.Body.Saturn },
  ];

  const planets = bodies.map((b) => {
    const sidLon = getSiderealLongitude(b.body, birthUtc, ayanamsa);
    const rashi = getRashiFromLon(sidLon);
    return {
      planet: b.name,
      longitude: +sidLon.toFixed(2),
      rashiEn: rashi.en,
      rashiHi: rashi.hi,
      degree: rashi.degree,
    };
  });

  // Mean Lunar Node (Rahu) & South Node (Ketu)
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  const julianCenturies = (birthUtc.getTime() - j2000Ms) / (36525 * 86400 * 1000);
  const meanRahuTropical = norm360(125.04452 - 1934.136261 * julianCenturies);
  const rahuSidLon = norm360(meanRahuTropical - ayanamsa);
  const ketuSidLon = norm360(rahuSidLon + 180);
  const rahuRashi = getRashiFromLon(rahuSidLon);
  const ketuRashi = getRashiFromLon(ketuSidLon);

  planets.push(
    {
      planet: 'Rahu (North Node)',
      longitude: +rahuSidLon.toFixed(2),
      rashiEn: rahuRashi.en,
      rashiHi: rahuRashi.hi,
      degree: rahuRashi.degree,
    },
    {
      planet: 'Ketu (South Node)',
      longitude: +ketuSidLon.toFixed(2),
      rashiEn: ketuRashi.en,
      rashiHi: ketuRashi.hi,
      degree: ketuRashi.degree,
    },
  );

  const moonLon = planets[1].longitude;
  const moonSign = getRashiFromLon(moonLon);
  const sunSign = getRashiFromLon(planets[0].longitude);
  const dasha = computeVimshottariDasha(moonLon, birthUtc);

  const ascendant = timeUnknown
    ? {
        available: false,
        note: 'Birth time unknown — using Chandra Lagna (Moon Sign) for predictions.',
        rashiEn: moonSign.en,
        rashiHi: moonSign.hi,
        degree: moonSign.degree,
      }
    : (() => {
        const ascLon = getAscendantSidereal(birthUtc, lat, lon, ayanamsa);
        const r = getRashiFromLon(ascLon);
        return {
          available: true,
          note: 'Calculated with Lahiri Ayanamsa',
          rashiEn: r.en,
          rashiHi: r.hi,
          degree: r.degree,
        };
      })();

  // Quick Dosha & Transit Indicators + DivyaGranth Pooja Remedy
  const lagnaIndex = RASHIS.findIndex((r) => r.en === ascendant.rashiEn);
  const marsIndex = RASHIS.findIndex((r) => r.en === planets[2].rashiEn);
  const marsHouse = ((marsIndex - lagnaIndex + 12) % 12) + 1;
  const mangalDosha = [1, 4, 7, 8, 12].includes(marsHouse);

  const now = new Date();
  const transitSaturnLon = getSiderealLongitude(Astronomy.Body.Saturn, now, getLahiriAyanamsa(now));
  const transitSaturnIndex = Math.floor(transitSaturnLon / 30);
  const saturnDistFromMoon = (transitSaturnIndex - moonSign.index + 12) % 12;
  const sadeSatiActive = saturnDistFromMoon === 11 || saturnDistFromMoon === 0 || saturnDistFromMoon === 1;

  const recommendedRemedies: string[] = [];
  if (mangalDosha) {
    recommendedRemedies.push('Mangal Dosha Check: Read श्री बजरंग बाण / श्री हनुमान चालीसा on Tuesdays.');
  }
  if (sadeSatiActive || dasha.currentMahadasha === 'Saturn') {
    recommendedRemedies.push('Shani / Sade Sati Guidance: Read श्री शनि देव स्तोत्र & रुद्राभिषेक विधि on Saturdays.');
  }
  if (dasha.currentMahadasha === 'Rahu' || dasha.currentMahadasha === 'Ketu') {
    recommendedRemedies.push('Rahu-Ketu Shanti: Read नवग्रह शांति एवं बीज मंत्र संग्रह & श्री दुर्गा सप्तशती.');
  }
  if (recommendedRemedies.length === 0) {
    recommendedRemedies.push(`Dasha Harmony (${dasha.currentMahadasha}): Daily गायत्री मंत्र & भगवद्गीता पाठ brings steady clarity.`);
  }

  return {
    name: input.name,
    dob: input.dob,
    tob: timeUnknown ? 'Unknown (Chandra Lagna fallback)' : input.tob,
    place: input.place || 'India',
    ayanamsa: +ayanamsa.toFixed(4),
    rashi: moonSign,
    sunSign,
    lagna: ascendant,
    nakshatra: dasha.nakshatra,
    pada: dasha.pada,
    currentMahadasha: dasha.currentMahadasha,
    doshas: {
      mangalDosha,
      sadeSatiActive,
      recommendedRemedies,
    },
    planets,
  };
}
