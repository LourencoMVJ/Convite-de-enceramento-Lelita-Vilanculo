/** Dados do evento. Substituir antes de publicar. */
export const EVENT = {
  title: 'Festa de Graduação',
  honoree: 'Lelita Lourenço Macilau Vilanculo',
  /** ISO 8601 com fuso de Maputo (+02:00). */
  date: '2026-12-13T14:00:00+02:00',
  venue: 'Cidade da Matola',
  address: 'Matola, Moçambique',
  /** Ligação exacta do Google Maps (botão "Ver no mapa"). */
  mapUrl: 'https://maps.app.goo.gl/J3D2qwUfAHT7pUYx5?g_st=iw',
  maxCompanions: 2,
  /** Contactos mostrados no ecrã de sucesso. */
  contactName: 'Claudio Vilanculo',
  contacts: ['871961444', '868773850'],
  countryCode: '+258',
  timeZone: 'Africa/Maputo',
} as const;
