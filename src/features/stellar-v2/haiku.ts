// Market-aware haiku generator
// Template-based: each template is [line1, line2, line3] where each line
// is an array of [syllableCount, wordBankKey] slots

interface MarketState {
  changePercent: number;
  volatility: number;
  direction: 'up' | 'down' | 'neutral';
}

type Mood = 'bullish' | 'bearish' | 'calm' | 'volatile';

function getMood(state: MarketState): Mood {
  if (state.volatility > 0.6) return 'volatile';
  if (state.changePercent > 2) return 'bullish';
  if (state.changePercent < -2) return 'bearish';
  return 'calm';
}

// Word banks organized by syllable count and mood
// Each entry is [phrase, syllableCount]
const LINES_5: Record<Mood, string[]> = {
  bullish: [
    'green light ascending',
    'the candle rises',
    'breaking through the clouds',
    'momentum builds here',
    'the bulls are running',
    'ascending higher',
    'the price takes a breath',
    'sunlight on the chart',
    'a surge in silence',
    'hope crystallizes',
    'the bid wall holds strong',
    'new highs are calling',
    'the trend continues',
    'upward and onward',
    'resistance broken',
  ],
  bearish: [
    'red candles falling',
    'the dip deepens now',
    'patience in the dark',
    'the bears are patient',
    'descending slowly',
    'support line bending',
    'waiting for the floor',
    'autumn leaves descend',
    'the sell-off whispers',
    'gravity returns',
    'cold winds are blowing',
    'the wick extends down',
    'silence after fall',
    'the chart bleeds softly',
    'winter approaches',
  ],
  calm: [
    'the market rests now',
    'still water reflects',
    'a quiet morning',
    'between the candles',
    'the price just floats here',
    'no wind is blowing',
    'consolidating',
    'the sideways drift holds',
    'peaceful accumul',
    'zen of the flatline',
    'nothing to report',
    'the calm before dawn',
    'gentle is the chart',
    'equilibrium',
    'the balance holds true',
  ],
  volatile: [
    'the storm is raging',
    'chaos finds order',
    'wild oscillations',
    'the wick tells the tale',
    'thunder in the chart',
    'volatile waters',
    'trembling price action',
    'whiplash and wonder',
    'the swings keep swinging',
    'turbulent currents',
    'friction in the feed',
    'sparks in the order',
    'the spread widens fast',
    'jolting price signal',
    'rapid fluctuations',
  ],
};

const LINES_7: Record<Mood, string[]> = {
  bullish: [
    'each tick a step toward the sun',
    'the orderbook fills with light',
    'momentum carries us forward',
    'green pixels paint the future',
    'the resistance melts like snow',
    'another all time high waits',
    'the volume confirms the move',
    'conviction rewarded now',
    'the breakout was beautiful',
    'accumulation pays off',
    'the trend is your only friend',
    'steady hands reap the harvest',
    'price discovery continues',
    'the chart remembers nothing',
    'optimism in each block',
  ],
  bearish: [
    'the support was never real',
    'liquidation cascade falls',
    'the bottom is never in',
    'red numbers scroll like rivers',
    'the whale sold without warning',
    'capitulation whispers',
    'the funding rate turns against',
    'patience is all we have left',
    'the floor keeps getting lower',
    'we hold through the longest night',
    'the market tests conviction',
    'paper hands dissolve like mist',
    'accumulate the despair',
    'the drawdown teaches patience',
    'darkness before the next dawn',
  ],
  calm: [
    'the price floats like morning fog',
    'neither here nor there it drifts',
    'the spread is thin and fragile',
    'waiting for the catalyst',
    'the chain hums quietly on',
    'no news is sometimes good news',
    'the sideways walk continues',
    'validators nod in peace',
    'the market takes a deep breath',
    'between the waves lies stillness',
    'the order book stands patient',
    'nothing moves but everything',
    'the candle barely flickers',
    'time passes the price does not',
    'serenity in numbers',
  ],
  volatile: [
    'the chart swings like a pendulum',
    'both sides liquidated now',
    'nobody knows which way next',
    'the volatility sings',
    'every second rewrites the chart',
    'the spread dances with chaos',
    'leverage amplifies all',
    'the market shakes the weak out',
    'stop losses paint the candle',
    'price ricochets between walls',
    'the bots battle in the dark',
    'uncertainty is the truth',
    'every tick a small earthquake',
    'the market finds its own way',
    'direction has been revoked',
  ],
};

// Shuffle helper
function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Pre-shuffle all banks to avoid repeats within a session
let shuffledLines5: Record<Mood, string[]> | null = null;
let shuffledLines7: Record<Mood, string[]> | null = null;
const indices5: Record<Mood, number> = { bullish: 0, bearish: 0, calm: 0, volatile: 0 };
const indices7: Record<Mood, number> = { bullish: 0, bearish: 0, calm: 0, volatile: 0 };

function getShuffled5(): Record<Mood, string[]> {
  if (!shuffledLines5) {
    shuffledLines5 = {
      bullish: shuffleArray(LINES_5.bullish),
      bearish: shuffleArray(LINES_5.bearish),
      calm: shuffleArray(LINES_5.calm),
      volatile: shuffleArray(LINES_5.volatile),
    };
  }
  return shuffledLines5;
}

function getShuffled7(): Record<Mood, string[]> {
  if (!shuffledLines7) {
    shuffledLines7 = {
      bullish: shuffleArray(LINES_7.bullish),
      bearish: shuffleArray(LINES_7.bearish),
      calm: shuffleArray(LINES_7.calm),
      volatile: shuffleArray(LINES_7.volatile),
    };
  }
  return shuffledLines7;
}

function pickLine5(mood: Mood): string {
  const bank = getShuffled5()[mood];
  const line = bank[indices5[mood] % bank.length];
  indices5[mood]++;
  return line;
}

function pickLine7(mood: Mood): string {
  const bank = getShuffled7()[mood];
  const line = bank[indices7[mood] % bank.length];
  indices7[mood]++;
  return line;
}

export function generateHaiku(state: MarketState): [string, string, string] {
  const mood = getMood(state);
  return [
    pickLine5(mood),
    pickLine7(mood),
    pickLine5(mood),
  ];
}
