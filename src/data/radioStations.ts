import type { RadioStation } from '../types/radio';

/**
 * Emisoras de prueba de v1.
 * No se inventan ni deducen URLs de stream:
 * - Intense Radio usa el stream HTTPS MP3 oficial verificado.
 * - Radio Reggae Brasil queda preparada para reutilizar la URL exacta del catálogo de WorldRadio
 *   (o resolverla explícitamente mediante consulta al catálogo Radio Browser / configuración manual).
 */
export const RADIO_STATIONS: RadioStation[] = [
  {
    id: 'radio-reggae-brasil',
    name: 'Radio Reggae Brasil',
    formatLabel: 'AAC 128k',
    streamUrl: null,
    catalogSearchName: 'Radio Reggae Brasil',
    sourceNote:
      'URL pendiente de enlazar desde el catálogo de WorldRadio (puedes resolverla desde Radio Browser o pegar la URL exacta del catálogo).',
  },
  {
    id: 'intense-radio-dance',
    name: 'Intense Radio - We love Dance 256K',
    formatLabel: 'MP3 256k',
    streamUrl: 'https://intenseradio.live-streams.nl:18000/live',
    catalogSearchName: 'Intense Radio',
    sourceNote:
      'Stream HTTPS MP3 verificado. La disponibilidad del baile reactivo depende de las cabeceras CORS del servidor de emisión.',
  },
];
