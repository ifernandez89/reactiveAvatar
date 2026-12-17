export interface ResolvedStationCandidate {
  name: string;
  url: string;
  codec: string;
  bitrate: number;
}

const RADIO_BROWSER_ENDPOINTS = [
  'https://de1.api.radio-browser.info/json/stations/byname/',
  'https://at1.api.radio-browser.info/json/stations/byname/',
];

interface RadioBrowserEntry {
  name?: string;
  url_resolved?: string;
  url?: string;
  codec?: string;
  bitrate?: number;
  lastcheckok?: number;
}

/**
 * Looks up a verified stream URL from the public Radio Browser directory
 * when a station from the WorldRadio catalog is not yet configured locally.
 * Never fabricates URLs and never routes audio through third-party proxies.
 */
export async function lookupStationInRadioBrowser(
  stationName: string
): Promise<ResolvedStationCandidate | null> {
  const encoded = encodeURIComponent(stationName.trim());

  for (const base of RADIO_BROWSER_ENDPOINTS) {
    try {
      const response = await fetch(`${base}${encoded}?limit=10&hidebroken=true`, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) continue;

      const entries = (await response.json()) as RadioBrowserEntry[];
      if (!Array.isArray(entries) || entries.length === 0) continue;

      const sorted = entries
        .filter((e) => Boolean(e.url_resolved || e.url))
        .sort((a, b) => {
          const aHttps = (a.url_resolved || a.url || '').startsWith('https://') ? 1 : 0;
          const bHttps = (b.url_resolved || b.url || '').startsWith('https://') ? 1 : 0;
          if (bHttps !== aHttps) return bHttps - aHttps;
          return (b.lastcheckok ?? 0) - (a.lastcheckok ?? 0);
        });

      const best = sorted[0];
      const url = best?.url_resolved || best?.url;
      if (url) {
        return {
          name: best.name || stationName,
          url,
          codec: best.codec || 'Desconocido',
          bitrate: best.bitrate || 0,
        };
      }
    } catch {
      // Try next mirror
    }
  }

  return null;
}
