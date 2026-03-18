export interface CoinConfig {
  id: string;
  symbol: string;
  label: string;
  accentHue: number;
  newsTag: string;
}

export const COINS: CoinConfig[] = [
  { id: 'sol', symbol: 'solusdt', label: 'sol', accentHue: 280, newsTag: 'solana' },
  { id: 'btc', symbol: 'btcusdt', label: 'btc', accentHue: 35, newsTag: 'bitcoin' },
  { id: 'eth', symbol: 'ethusdt', label: 'eth', accentHue: 210, newsTag: 'ethereum' },
];
