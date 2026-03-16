'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useSpring } from 'framer-motion';

interface StarPriceProps {
  price: number;
}

const STAR_SVG_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 .288l2.833 8.718h9.167l-7.417 5.389 2.833 8.718-7.416-5.388-7.417 5.388 2.833-8.718-7.416-5.389h9.167z'/%3E%3C/svg%3E")`;

type Direction = 'up' | 'down' | 'neutral';

const GLOW_COLORS: Record<Direction, [number, number, number]> = {
  up: [130, 255, 180],
  down: [255, 120, 120],
  neutral: [255, 255, 255],
};

// ~200 unique taglines — never repeat in a session
const TAGLINES = [
  'what if it all breaks out',
  'the charts are dreaming again',
  'somewhere a whale is sleeping',
  'nothing is real until the candle closes',
  'speed of light, speed of sol',
  'every dip is just the market breathing',
  'the order book remembers everything',
  'patience is a leveraged position',
  'you can\'t rug pull the sunrise',
  'satoshi never sold',
  'the mempool is a river',
  'we are all validators now',
  'a green candle in the distance',
  'the chain never sleeps',
  'number goes right',
  'wen moon is not a question',
  'the best trade is the one you didn\'t take',
  'liquidity flows where attention goes',
  'in the long run we are all hodlers',
  'this candle will close eventually',
  'the market has no feelings',
  'somewhere a bot is frontrunning this',
  'diamonds form under pressure',
  'the gas is always too high',
  'no one knows anything',
  'the trend bends at the weekend',
  'patience printed more than panic',
  'one more block',
  'the future is already priced in',
  'sell the news, dream the dream',
  'your portfolio is a mirror',
  'the only hedge is conviction',
  'alpha leaks from tired traders',
  'every ATH was once unthinkable',
  'the market whispers before it screams',
  'consensus is just a fancy word for agreement',
  'the longest wick tells the best story',
  'fortune favors the connected',
  'a node in every nation',
  'the whitepaper ages like wine',
  'we trade what we believe',
  'the chart is a diary we all write',
  'somewhere someone just market bought',
  'the bid wall is a suggestion',
  'you are early, or you are patient',
  'the airdrop of a lifetime is happening now',
  'proof of work is proof of faith',
  'every wallet has a story',
  'the blockchain never forgets',
  'we are the liquidity',
  'solana summers never end',
  'one validator, one vote',
  'the fastest chain carries the lightest dreams',
  'tps is a love language',
  'in the garden of forks, choose the longest',
  'the merge was just the beginning',
  'yield is a feeling',
  'the seed phrase is sacred',
  'somewhere a smart contract is executing perfectly',
  'the protocol doesn\'t care about your feelings',
  'we mint therefore we are',
  'time in market beats timing the market',
  'the next block is always uncertain',
  'gravity is for tradfi',
  'the devs are doing something',
  'decentralize everything, especially sleep',
  'the only tax is attention',
  'wagmi but also sometimes ngmi',
  'the exit liquidity is us',
  'number go up technology',
  'in validators we trust',
  'the candle is a heartbeat',
  'stack sats, stack sol, stack patience',
  'the darkest red comes before the greenest green',
  'when the chart flatlines, the builders build',
  'conviction is an asymmetric bet',
  'the paper hands folded long ago',
  'somewhere a liquidation just happened',
  'the funding rate tells the mood',
  'a thousand transactions bloom',
  'the cosmos expands in every direction',
  'the L2 sees further from here',
  'we are all speculating on the future',
  'the market maker sleeps with one eye open',
  'the oracle reports the truth, eventually',
  'block time is relative',
  'the only constant is volatility',
  'in the beginning was the genesis block',
  'the halving approaches like a tide',
  'every keypair is a tiny universe',
  'the fee market is a negotiation with time',
  'cold storage is warm patience',
  'the node operator hums through the night',
  'the network effect is silent until it isn\'t',
  'aping in is a form of optimism',
  'the treasury is a shared imagination',
  'on-chain is the new on-record',
  'the staking reward compounds quietly',
  'we are all anon until we aren\'t',
  'the testnet dreams of mainnet',
  'slippage is the cost of impatience',
  'the block explorer knows the truth',
  'somewhere a governance vote is deciding the future',
  'the DEX doesn\'t close for holidays',
  'every epoch tells a chapter',
  'the bonding curve is a slow dance',
  'fomo is just love at first chart',
  'the sequencer watches everything',
  'your seed phrase is a poem only you know',
  'the TVL rises like morning fog',
  'one more confirmation',
  'the bull draws the bear in hindsight',
  'smart money is just money that waits',
  'the airdrop falls on the patient',
  'somewhere a bridge is crossing silently',
  'the ceiling is made of glass we keep breaking',
  'what the market takes, the market gives back',
  'we build at the bottom, we dream at the top',
  'the orderflow is a confession',
  'every sell is someone else\'s entry',
  'the volatility is the feature',
  'decentralization is a direction, not a destination',
  'the hash rate hums a constant song',
  'your PnL is not your identity',
  'the whale surfaces when you least expect it',
  'the chart repeats but never rhymes',
  'somewhere the market cap just flipped',
  'the rally starts in silence',
  'trustless means trusting the math',
  'the margin call echoes in empty rooms',
  'we are the supply shock',
  'the protocol evolves while you sleep',
  'every green candle has a red shadow',
  'the perpetual contract is aptly named',
  'somewhere a bag is being held with grace',
  'the support level is a collective belief',
  'the resistance breaks when no one is watching',
  'all models are wrong, some are profitable',
  'the yield farm grows in moonlight',
  'composability is jazz for money',
  'the block reward is a thank you note',
  'somewhere a DAO is voting on beauty',
  'the network is the computer',
  'your keys, your coins, your calm',
  'the market structure shifts like sand',
  'in the mempool, everything is possible',
  'the swap happens in the space between thoughts',
  'every transaction is a tiny agreement',
  'the validator set is a choir',
  'liquidity mining is patient archaeology',
  'the price discovery never truly ends',
  'somewhere a limit order waits in faith',
  'the circulating supply is a shared breath',
  'the rollup carries more than data',
  'we are all nodes in the same network',
  'the DeFi primitive dreams of composition',
  'the merkle tree branches toward truth',
  'somewhere the nonce just incremented',
  'the state root contains everything we\'ve done',
  'the pending transaction meditates',
  'conviction scales better than leverage',
  'the block producer hums along',
  'we built the future with pull requests',
  'the liquidity pool reflects the sky',
  'somewhere an epoch just ended peacefully',
  'the signature proves you were here',
  'the fee burns like incense',
  'the account balance is a temporary number',
  'we stake what we believe in',
  'the gossip protocol carries rumors of value',
  'somewhere a proof is being verified',
  'the emission schedule is a promise kept',
  'the order book is a conversation',
  'time preference is the only real indicator',
  'the heartbeat of the network is 400 milliseconds',
  'every slot is a small miracle',
  'the rent is too damn high but the compute is cheap',
  'somewhere a program just deployed',
  'the cluster holds steady',
  'finality is peace of mind',
  'the vote account whispers consensus',
  'we dream in lamports',
  'the skip rate tells a story of patience',
  'somewhere a transaction just landed',
  'the leader schedule is written in advance',
  'jito bundles the future',
  'the priority fee is a prayer',
  'the tower clock ticks forward, always forward',
  'raydium pools shimmer in the dark',
  'the phantom connects to everything',
  'somewhere a jupiter swap found the best route',
  'the solana summer stretches on',
  'the validator restarts without complaint',
  'we are all in the same slot',
  'the accounts tree holds our stories',
];

// Shuffle and track index so we never repeat in a session
function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function StarPrice({ price }: StarPriceProps) {
  const springPrice = useSpring(0, { stiffness: 80, damping: 20 });
  const [displayPrice, setDisplayPrice] = useState('---');
  const [direction, setDirection] = useState<Direction>('neutral');
  const [taglineIndex, setTaglineIndex] = useState(0);

  const prevPriceRef = useRef(0);
  const directionRef = useRef<Direction>('neutral');
  const glowWrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const shuffledRef = useRef<string[]>(TAGLINES);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    shuffledRef.current = shuffleArray(TAGLINES);
    setMounted(true);
  }, []);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    if (price > 0) {
      if (prevPriceRef.current > 0) {
        if (price > prevPriceRef.current) setDirection('up');
        else if (price < prevPriceRef.current) setDirection('down');
      }
      prevPriceRef.current = price;
      springPrice.set(price);
    }
  }, [price, springPrice]);

  // Breathing glow on the WRAPPER div (not the transparent-text element)
  const glowLoop = useCallback((startTime: number) => {
    const el = glowWrapRef.current;
    if (!el) {
      rafRef.current = requestAnimationFrame(() => glowLoop(startTime));
      return;
    }

    const t = (performance.now() - startTime) / 1000;
    const breath = 0.3 + 0.2 * Math.sin(t * 2 * Math.PI / 8);
    const [r, g, b] = GLOW_COLORS[directionRef.current];

    el.style.filter =
      `drop-shadow(0 0 ${10 + breath * 20}px rgba(${r},${g},${b},${breath})) ` +
      `drop-shadow(0 0 ${40 + breath * 30}px rgba(${r},${g},${b},${breath * 0.2}))`;

    rafRef.current = requestAnimationFrame(() => glowLoop(startTime));
  }, []);

  useEffect(() => {
    const startTime = performance.now();
    rafRef.current = requestAnimationFrame(() => glowLoop(startTime));
    return () => cancelAnimationFrame(rafRef.current);
  }, [glowLoop]);

  useEffect(() => {
    const unsubscribe = springPrice.on('change', (v) => {
      setDisplayPrice(v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    });
    return unsubscribe;
  }, [springPrice]);

  // Tagline rotation every 25s, cycles through shuffled list
  useEffect(() => {
    const interval = setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % shuffledRef.current.length);
    }, 25000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Glow wrapper — filter: drop-shadow works on children with transparent text */}
      <div ref={glowWrapRef}>
        <div
          style={{
            fontFamily: "'Arial Black', Impact, sans-serif",
            fontSize: 'clamp(6rem, 12vw, 16rem)',
            fontWeight: 900,
            lineHeight: 0.9,
            letterSpacing: '-0.03em',
            backgroundImage: STAR_SVG_URL,
            backgroundSize: '14px 14px',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            animation: 'stellar-pattern-drift 20s linear infinite',
          }}
        >
          {displayPrice}
        </div>
      </div>

      {/* Tagline with crossfade */}
      <div
        style={{
          position: 'relative',
          height: '2em',
          marginTop: '1rem',
          minWidth: '20ch',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {mounted && (
          <AnimatePresence mode="wait">
            <motion.div
              key={taglineIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{
                fontSize: '20px',
                color: 'rgba(255, 255, 255, 0.6)',
                letterSpacing: '0.15em',
                wordSpacing: '0.3em',
                textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                fontFamily: "'DotGothic16', monospace",
                whiteSpace: 'nowrap',
              }}
            >
              {shuffledRef.current[taglineIndex]}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
