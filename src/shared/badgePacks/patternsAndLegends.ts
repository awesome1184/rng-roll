import { b, InternalBadgeDef } from './mathAndTheory';
import { isPrime } from '../numberAnalyzer';

const pad9 = (n: number): string => String(n).padStart(9, '0');
const pad9Digits = (n: number): number[] => {
  const s = pad9(n);
  const out = new Array<number>(9);
  for (let i = 0; i < 9; i++) out[i] = s.charCodeAt(i) - 48;
  return out;
};
const countsOf = (s: string): number[] => {
  const c = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < s.length; i++) c[s.charCodeAt(i) - 48]++;
  return c;
};
const isPal = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) if (s[i] !== s[j]) return false;
  return true;
};
const popcount = (n: number): number => {
  let x = n;
  let c = 0;
  while (x) { x &= x - 1; c++; }
  return c;
};
const isIntSq = (d: number): boolean => {
  if (d < 0) return false;
  const s = Math.floor(Math.sqrt(d));
  return s * s === d;
};
const gcd = (x: number, y: number): number => {
  while (y) { const t = x % y; x = y; y = t; }
  return x;
};

// 55+ One-of-a-Kind Iconic Legends
const ONE_OF_A_KIND_SPECS: Array<[number, string, string, string]> = [
  [0, 'Absolute Zero', 'Rolled 0 — the additive identity and origin of the number line.', 'Nothingness itself.'],
  [1, 'The Singularity', 'Rolled 1 — the multiplicative identity and loneliest unit.', 'The loneliest number.'],
  [2, 'Binary Genesis', 'Rolled 2 — the only even prime and root of binary.', 'An even prime.'],
  [3, 'The Trinity', 'Rolled 3 — first odd prime and triangle sides.', 'First odd prime.'],
  [5, 'Pentad Prime', 'Rolled 5 — Fermat prime, Fibonacci, and Catalan.', 'Fivefold prime.'],
  [7, 'Lucky Seven', 'Rolled 7 — classic symbol of fortune and Mersenne prime.', 'Wonders of the world.'],
  [11, 'Twin-One Repunit', 'Rolled 11 — smallest 2-digit palindromic prime.', 'Two ones side by side.'],
  [13, 'Triskaideka', 'Rolled 13 — baker’s dozen and superstition’s prime.', 'Feared on Fridays.'],
  [21, 'Blackjack!', 'Rolled 21 — winning casino hand and Fibonacci.', 'Ace plus face card.'],
  [23, 'The 23 Enigma', 'Rolled 23 — cult Discordian mystery and Jordan’s jersey.', 'Chromosomes and lore.'],
  [24, 'Full Day Hours', 'Rolled 24 — 4! and hours in a day.', 'Four factorial.'],
  [37, 'Hex Star Prime', 'Rolled 37 — centered hexagonal prime.', 'Factor of 111.'],
  [42, 'The Ultimate Answer', 'Rolled 42 — Answer to Life, the Universe, and Everything.', 'Deep Thought’s answer.'],
  [64, 'Chessboard Squares', 'Rolled 64 — 2⁶, 4³, and 8².', 'Squares on a chessboard.'],
  [69, 'Nice.', 'Rolled 69 — internet’s favorite rotational yin-yang.', 'Flip upside down. Nice.'],
  [73, 'Sheldon Prime', 'Rolled 73 — 21st prime, mirror of 37.', 'Revered in prime lore.'],
  [88, 'Piano Keys', 'Rolled 88 — keys on a grand piano and fortune pair.', 'Grand piano keys.'],
  [99, 'The Great One', 'Rolled 99 — Gretzky’s jersey and max 2-digit number.', 'One shy of a century.'],
  [100, 'Centurion', 'Rolled 100 — full century and boiling point (°C).', 'A full century.'],
  [108, 'Sacred Mala', 'Rolled 108 — prayer beads and sum of Lost numbers.', 'Mala beads count.'],
  [128, '7-Bit Ceiling', 'Rolled 128 — 2⁷ and ASCII character count.', 'Two to the seventh.'],
  [137, 'Fine Structure', 'Rolled 137 — inverse fine-structure constant α⁻¹.', 'Feynman’s physics constant.'],
  [153, 'Narcissistic Catch', 'Rolled 153 — 1³ + 5³ + 3³ and T₁₇.', 'Armstrong & triangular.'],
  [256, 'Byte Limit', 'Rolled 256 — 2⁸ distinct values in an 8-bit byte.', 'Eight bits of possibility.'],
  [314, 'Mini Pi', 'Rolled 314 — first three digits of π.', 'A slice of π.'],
  [365, 'Solar Orbit', 'Rolled 365 — days in a standard Earth year.', 'One trip around the sun.'],
  [404, 'Badge Not Found', 'Rolled 404 — HTTP status for a missing page.', 'Nothing found here.'],
  [420, 'High Noonish', 'Rolled 420 — counterculture clock icon.', 'Twenty past four.'],
  [495, '3-Digit Kaprekar', 'Rolled 495 — 3-digit Kaprekar black hole.', '954 − 459 = 495.'],
  [512, 'Half-Kilobit', 'Rolled 512 — 2⁹.', 'Two to the ninth.'],
  [666, 'Number of the Beast', 'Rolled 666 — apocalyptic repdigit and T₃₆.', 'Three sixes in a row.'],
  [777, 'Jackpot Triple', 'Rolled 777 — classic slot-machine jackpot.', 'Three lucky sevens.'],
  [808, 'Booming 808', 'Rolled 808 — Roland TR-808 drum machine.', 'Classic 80s beatbox.'],
  [888, 'Triple Prosperity', 'Rolled 888 — auspicious triad of fortune.', 'Three infinities upright.'],
  [911, 'Emergency Dispatch', 'Rolled 911 — emergency hotline and Porsche icon.', 'Dial in an emergency.'],
  [1000, 'Millennium Mark', 'Rolled 1,000 — 10³ and Roman numeral M.', 'A grand.'],
  [1024, 'True Kilobyte', 'Rolled 1,024 — 2¹⁰ kibibyte.', 'Ten doublings from one.'],
  [1089, 'Reversal Invariant', 'Rolled 1,089 — classic 3-digit reversal invariant.', '33² reversal trick.'],
  [1337, 'Leet Speak', 'Rolled 1,337 — hacker cipher for "elite".', '90s BBS elite code.'],
  [1492, 'Ocean Blue', 'Rolled 1,492 — historic Atlantic crossing year.', 'Sailed the ocean blue.'],
  [1729, "Ramanujan's Cab", 'Rolled 1,729 — Hardy-Ramanujan taxicab Ta(2).', '1³+12³ = 9³+10³.'],
  [1776, 'Independence', 'Rolled 1,776 — US Declaration of Independence year.', 'July 4th, Philadelphia.'],
  [1984, "Big Brother's Year", 'Rolled 1,984 — Orwell’s dystopian benchmark.', '2 + 2 = 5.'],
  [2001, 'Space Odyssey', 'Rolled 2,001 — Kubrick & Clarke monolith year.', '"I’m sorry, Dave."'],
  [2026, 'Present Horizon', 'Rolled 2,026 — the current year.', 'Look at the calendar.'],
  [2048, 'Tile Fusion', 'Rolled 2,048 — 2¹¹ sliding-tile victory.', 'Merge tiles to reach this.'],
  [2520, 'Universal Divisor', 'Rolled 2,520 — LCM of 1 through 10.', 'Divisible by 1..10.'],
  [3141, 'Four-Digit Pi', 'Rolled 3,141 — first four digits of π.', 'π × 1000.'],
  [6174, "Kaprekar's Constant", 'Rolled 6,174 — 4-digit Kaprekar fixed point.', '7641 − 1467 = 6174.'],
  [8128, 'Fourth Perfect', 'Rolled 8,128 — 4th perfect number.', 'Equal to its proper divisors.'],
  [9001, 'Over 9000!', 'Rolled 9,001 — shattered Vegeta’s scouter.', 'One past nine thousand.'],
  [12345, 'Luggage Combination', 'Rolled 12,345 — Spaceballs air-shield code.', 'Worst luggage combo.'],
  [42069, 'Peak Meme', 'Rolled 42,069 — unholy union of 420 and 69.', 'Two memes fused.'],
  [65535, 'Max 16-Bit', 'Rolled 65,535 — 2¹⁶ − 1 unsigned ceiling.', 'All 16 bits lit.'],
  [69420, 'Meme Reversed', 'Rolled 69,420 — inverted meme twin.', 'Nice first, blaze second.'],
  [80085, 'Calculator Classic', 'Rolled 80,085 — TI-83 pocket prank.', 'Upside-down calculator.'],
  [123456, 'Six-Step Staircase', 'Rolled 123,456 — classic ascending password.', 'Six steps from 1.'],
  [142857, 'Phoenix Cyclic', 'Rolled 142,857 — 1/7 repeating cyclic number.', 'Rotates when multiplied.'],
  [654321, 'Six-Step Countdown', 'Rolled 654,321 — clean 6-digit descent.', 'Counting down 6 to 1.'],
  [8675309, "Jenny's Number", 'Rolled 8,675,309 — Tommy Tutone’s 1981 hit.', 'Written on a wall.'],
  [123456789, 'Grand Ascent', 'Rolled 123,456,789 — 1 through 9 ascending.', 'All 9 non-zero digits in order.'],
  [161803398, 'Golden Ratio (φ)', 'Rolled 161,803,398 — first 9 digits of φ.', 'Nature’s spiral proportion.'],
  [271828182, "Euler's Number (e)", 'Rolled 271,828,182 — first 9 digits of e.', 'Natural log base.'],
  [299792458, 'Speed of Light', 'Rolled 299,792,458 — c in meters per second.', 'Cosmic speed limit.'],
  [314159265, "Archimedes' Pi (π)", 'Rolled 314,159,265 — first 9 digits of π.', 'Nine digits of π.'],
  [987654321, 'Grand Descent', 'Rolled 987,654,321 — 9 through 1 descending.', 'Full 9-digit countdown.'],
  [999999999, 'Edge of Infinity', 'Rolled 999,999,999 — maximum roll possible.', 'Nine nines.'],
];

const ONE_OF_A_KIND_BADGES: InternalBadgeDef[] = ONE_OF_A_KIND_SPECS.map(([val, name, desc, hint]) =>
  b(`legend-${val}`, name, 'special', 1, desc, hint, (n) => n === val, 'cultural')
);

// Substring cultural motifs (padded 9-digit)
const SUBSTRING_SPECS: Array<[string, string, number, string]> = [
  ['42', 'Towel Carrier', 77919950, '9-digit padded roll contains "42".'],
  ['69', 'Subtle Nice', 77919950, '9-digit padded roll contains "69".'],
  ['420', 'Cloudy Echo', 6990001, '9-digit padded roll contains "420".'],
  ['666', 'Mark Inside', 6394870, '9-digit padded roll contains "666".'],
  ['777', 'Triple Charm', 6394870, '9-digit padded roll contains "777".'],
  ['888', 'Fortune Streak', 6394870, '9-digit padded roll contains "888".'],
  ['999', 'Maximum Trio', 6394870, '9-digit padded roll contains "999".'],
  ['1337', 'Cyber Signature', 599970, '9-digit padded roll contains "1337".'],
  ['314', 'Slice of Pi', 6990001, '9-digit padded roll contains "314".'],
  ['271', "Euler's Trace", 6990001, '9-digit padded roll contains "271".'],
  ['161', 'Golden Fragment', 6940360, '9-digit padded roll contains "161".'],
  ['007', 'Double-O Agent', 6990001, '9-digit padded roll contains "007".'],
  ['404', 'Broken Link', 6940360, '9-digit padded roll contains "404".'],
  ['911', 'Sirens Blaring', 6990001, '9-digit padded roll contains "911".'],
  ['808', 'TR-808 Kick', 6940360, '9-digit padded roll contains "808".'],
  ['909', 'TR-909 Hi-Hat', 6940360, '9-digit padded roll contains "909".'],
  ['1999', "Party Like '99", 599970, '9-digit padded roll contains "1999".'],
  ['2026', 'Current Year Echo', 599970, '9-digit padded roll contains "2026".'],
  ['1729', 'Taxicab Sighting', 599970, '9-digit padded roll contains "1729".'],
  ['6174', "Kaprekar's Wake", 599970, '9-digit padded roll contains "6174".'],
  ['123', 'Easy as ABC', 6990001, '9-digit padded roll contains "123".'],
  ['321', 'Liftoff!', 6990001, '9-digit padded roll contains "321".'],
  ['256', '8-Bit Echo', 6990001, '9-digit padded roll contains "256".'],
  ['512', '9-Bit Echo', 6990001, '9-digit padded roll contains "512".'],
  ['1024', 'Kibibyte Code', 599970, '9-digit padded roll contains "1024".'],
  ['69420', 'Meme Payload', 50000, '9-digit padded roll contains "69420".'],
  ['42069', 'Reverse Payload', 50000, '9-digit padded roll contains "42069".'],
  ['80085', 'Pocket Prank', 50000, '9-digit padded roll contains "80085".'],
  ['1776', 'Liberty Stamp', 599970, '9-digit padded roll contains "1776".'],
  ['1984', 'Telescreen', 599970, '9-digit padded roll contains "1984".'],
  ['2001', 'Monolith Echo', 599970, '9-digit padded roll contains "2001".'],
  ['1492', 'Caravel Trace', 599970, '9-digit padded roll contains "1492".'],
  ['2520', 'LCM Trace', 599970, '9-digit padded roll contains "2520".'],
  ['137', 'Alpha Trace', 6990001, '9-digit padded roll contains "137".'],
  ['108', 'Mala Trace', 6990001, '9-digit padded roll contains "108".'],
  ['365', 'Orbit Trace', 6990001, '9-digit padded roll contains "365".'],
];

const SUBSTRING_BADGES: InternalBadgeDef[] = SUBSTRING_SPECS.map(([sub, name, cnt, desc]) =>
  b(`sub-${sub}`, name, 'special', cnt, desc, `Look for "${sub}" inside the 9-digit frame.`, (n) => pad9(n).includes(sub), 'cultural')
);

const HEX_WORDS = new Set([0xbad,0xbee,0x1337,0xaced,0xb00b,0xbabe,0xbeef,0xc0de,0xcafe,0xd00d,0xdead,0xdeaf,0xf00d,0xface,0xfeed,0xfaded,0xbada55,0xc0ffee,0xdecade,0xdeface,0xfacade]);

export const PATTERNS_AND_LEGENDS_BADGES: InternalBadgeDef[] = [
  ...ONE_OF_A_KIND_BADGES,
  ...SUBSTRING_BADGES,

  // === DATES & CLOCKS ===
  b('iso-date', 'ISO Timekeeper', 'special', 73049, 'Valid YYYYMMDD date (1900–2099).', 'An 8-digit calendar date.', (n) => {
    if (n < 19000101 || n > 20991231) return false;
    const y = Math.floor(n / 10000), m = Math.floor((n % 10000) / 100), d = n % 100;
    if (m < 1 || m > 12 || d < 1) return false;
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    return d <= [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
  }),
  b('us-date', 'American Almanac', 'special', 73049, 'Valid MMDDYYYY date (1900–2099).', 'Month, day, and year aligned.', (n) => {
    if (n < 1011900 || n > 12312099) return false;
    const m = Math.floor(n / 1000000), d = Math.floor((n % 1000000) / 10000), y = n % 10000;
    if (y < 1900 || y > 2099 || m < 1 || m > 12 || d < 1) return false;
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    return d <= [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
  }),
  b('clock-hhmmss', 'Chronometer', 'special', 86400, 'Valid 24-hour HHMMSS timestamp.', 'Hours, minutes, seconds.', (n) => n >= 0 && n <= 235959 && (Math.floor(n / 10000) <= 23) && (Math.floor((n % 10000) / 100) <= 59) && (n % 100 <= 59)),
  b('clock-hhmm', 'Military Watch', 'special', 1440, 'Valid 24-hour HHMM clock time.', 'Four digits on a digital clock.', (n) => n >= 0 && n <= 2359 && Math.floor(n / 100) <= 23 && n % 100 <= 59),

  // === MULTI-BASE & COMPUTER SCIENCE ===
  b('mb-evil', 'Binary Pacifist (Evil)', 'special', 500000000, 'Even number of 1 bits in binary.', 'Balanced active bits.', (n) => (popcount(n) & 1) === 0, 'binary'),
  b('mb-odious', 'Odd One Out (Odious)', 'special', 500000000, 'Odd number of 1 bits in binary.', 'One lone bit tips the binary scale.', (n) => (popcount(n) & 1) === 1, 'binary'),
  b('mb-pernicious', 'Prime Bit-Weight', 'special', 328123149, 'Binary popcount is prime.', 'Hamming weight cannot be factored.', (n) => isPrime(popcount(n)), 'binary'),
  b('mb-pop-1', 'Single Bit Spark', 'special', 30, 'Exact binary popcount of 1 (power of 2).', 'One switch flipped on.', (n) => n > 0 && (n & (n - 1)) === 0, 'binary'),
  b('mb-pop-2', 'Dual-Bit Beacon', 'special', 435, 'Exact binary popcount of 2.', 'Two lonely 1s in binary.', (n) => popcount(n) === 2, 'binary'),
  b('mb-pop-3', 'Tri-Bit Triad', 'special', 4060, 'Exact binary popcount of 3.', 'Three active flags.', (n) => popcount(n) === 3, 'binary'),
  b('mb-pop-4', 'Nibble of Ones', 'special', 27404, 'Exact binary popcount of 4.', 'Fills a single nibble.', (n) => popcount(n) === 4, 'binary'),
  b('mb-pop-8', 'Byte-Weight Champion', 'special', 5837932, 'Exact binary popcount of 8.', 'Eight 1 bits in binary.', (n) => popcount(n) === 8, 'binary'),
  b('mb-pop-16', 'Half-Word Heavy', 'special', 134932379, 'Exact binary popcount of 16.', 'Sixteen 1s in binary.', (n) => popcount(n) === 16, 'binary'),
  b('mb-pop-20p', 'Bit-Dense Titan', 'special', 40457817, 'Binary popcount ≥ 20.', '20+ active bits.', (n) => popcount(n) >= 20, 'binary'),
  b('mb-bitlen-8', 'Eight-Bit Classic', 'special', 128, 'Binary length = 8 bits.', 'MSB set in 8 bits.', (n) => n >= 128 && n < 256, 'binary'),
  b('mb-bitlen-16', 'Sixteen-Bit Era', 'special', 32768, 'Binary length = 16 bits.', 'Two full bytes, MSB set.', (n) => n >= 32768 && n < 65536, 'binary'),
  b('mb-bitlen-20', 'Megabyte Threshold', 'special', 524288, 'Binary length = 20 bits.', 'Just shy of 1 MiB.', (n) => n >= 524288 && n < 1048576, 'binary'),
  b('mb-bitlen-24', 'True-Color Address', 'special', 8388608, 'Binary length = 24 bits.', 'Three bytes wide like RGB.', (n) => n >= 8388608 && n < 16777216, 'binary'),
  b('mb-bitlen-29', 'Twenty-Nine-Bit Bound', 'special', 268435456, 'Binary length = 29 bits.', 'One bit shy of 30 bits.', (n) => n >= 268435456 && n < 536870912, 'binary'),
  b('mb-bitlen-30', 'Thirty-Bit Ceiling', 'special', 463129088, 'Binary length = 30 bits.', 'Widest possible binary roll.', (n) => n >= 536870912, 'binary'),
  b('mb-b3-pal', 'Ternary Mirror', 'special', 70488, 'Palindrome in base 3.', 'Symmetric in ternary.', (n) => isPal(n.toString(3)), 'binary'),
  b('mb-b3-rep', 'Ternary Monolith', 'special', 38, 'Repdigit in base 3.', 'One ternary digit repeated.', (n) => new Set(n.toString(3)).size === 1, 'binary'),
  b('mb-b3-bal', 'Balanced Trit', 'special', 112495841, 'Equal 1s and 2s in base 3.', 'Balanced positive/negative trits.', (n) => { let c1=0,c2=0; for (const ch of n.toString(3)) { if(ch==='1')c1++; else if(ch==='2')c2++; } return c1===c2; }, 'binary'),
  b('mb-b3-cantor', 'Cantor Dust', 'special', 524288, 'Base 3 uses only 0s and 1s.', 'No 2s in ternary.', (n) => !n.toString(3).includes('2'), 'binary'),
  b('mb-b4-pal', 'Quaternary Symmetry', 'special', 77418, 'Palindrome in base 4.', 'Paired bits mirror.', (n) => isPal(n.toString(4)), 'binary'),
  b('mb-b5-pal', 'Quinary Reflection', 'special', 79624, 'Palindrome in base 5.', 'Symmetric in base 5.', (n) => isPal(n.toString(5)), 'binary'),
  b('mb-b6-pal', 'Senary Mirror', 'special', 68089, 'Palindrome in base 6.', 'Symmetric in die base.', (n) => isPal(n.toString(6)), 'binary'),
  b('mb-b7-pal', 'Septenary Echo', 'special', 76305, 'Palindrome in base 7.', 'Symmetric in base 7.', (n) => isPal(n.toString(7)), 'binary'),
  b('mb-b8-pal', 'Octal Palindrome', 'special', 63284, 'Palindrome in base 8.', '3-bit groups mirror.', (n) => isPal(n.toString(8)), 'binary'),
  b('mb-b8-rep', 'Octal Uniform', 'special', 70, 'Repdigit in base 8.', 'Uniform octal digits.', (n) => new Set(n.toString(8)).size === 1, 'binary'),
  b('mb-b8-no0', 'Octal No-Zero', 'special', 303865128, 'No 0 in base 8.', 'Only 1..7 in octal.', (n) => !n.toString(8).includes('0'), 'binary'),
  b('mb-b12-pal', 'Duodecimal Mirror', 'special', 68960, 'Palindrome in base 12.', 'Symmetric by the dozen.', (n) => isPal(n.toString(12)), 'binary'),
  b('mb-b12-gross', 'Gross-Aligned', 'special', 6944444, 'Ends in 00 in base 12 (multiple of 144).', 'Dozen dozens divide it.', (n) => n >= 144 && n % 144 === 0, 'binary'),
  b('mb-b16-pal', 'Hexadecimal Mirror', 'special', 80794, 'Palindrome in hex.', 'Symmetric nibbles.', (_n, a) => isPal(a.hex), 'hex'),
  b('mb-b16-letters', 'Hexspeak Pure', 'special', 335922, 'Hex uses only A–F.', 'No digits 0–9 in hex.', (_n, a) => /^[A-F]+$/.test(a.hex), 'hex'),
  b('mb-b16-digits', 'BCD Impostor', 'special', 40000000, 'Hex uses only 0–9.', 'Looks decimal in hex.', (_n, a) => /^[0-9]+$/.test(a.hex), 'hex'),
  b('mb-b16-ff', 'Full-Byte Finale', 'special', 3906250, 'Hex ends in FF.', 'Lowest byte maxed at 255.', (n) => (n & 255) === 255, 'hex'),
  b('mb-b16-00', 'Null-Terminated Hex', 'special', 3906249, 'Hex ends in 00 (n ≥ 256).', 'Two trailing zeros in hex.', (n) => n >= 256 && (n & 255) === 0, 'hex'),
  b('mb-b16-nibble', 'Nibble Twin', 'special', 16384, 'Every byte has equal high/low nibbles.', 'Hex pairs are doubles.', (n) => (n & 0x0f0f0f0f) === ((n >>> 4) & 0x0f0f0f0f), 'hex'),
  b('mb-b16-rep', 'Hexadecimal Repdigit', 'special', 93, 'All hex digits identical (length ≥ 2).', 'Repeating hex digits.', (n, a) => n >= 0x11 && new Set(a.hex).size === 1, 'hex'),
  b('mb-b16-word', 'Hexspeak Word', 'special', 21, 'Iconic Hexspeak word (0xBEEF, 0xCAFE, 0xC0FFEE).', 'Spells a word in hex.', (n) => HEX_WORDS.has(n), 'hex'),
  b('mb-b36-pal', 'Alphanumeric Mirror', 'special', 68089, 'Palindrome in base 36.', 'Symmetric in base 36.', (n) => isPal(n.toString(36)), 'hex'),
  b('mb-b36-letters', 'Base-36 Pure Word', 'special', 87815070, 'Base 36 uses only letters A–Z.', 'Reads like a word in base 36.', (n) => /^[a-z]+$/.test(n.toString(36)), 'hex'),
  b('mb-pow2-m1', 'Mersenne Mask', 'special', 29, '2^k − 1 (solid wall of 1s in binary).', 'All binary bits are 1.', (n) => n > 0 && (n & (n + 1)) === 0, 'binary'),
  b('mb-pow2-p1', 'Fermat Neighbor', 'special', 30, '2^k + 1.', 'Power of 2 plus a single bit.', (n) => n > 1 && ((n - 1) & (n - 2)) === 0, 'binary'),
  b('mb-gray-fixed', 'Gray Fixed Point', 'special', 2, 'Fixed point of Gray code: n ^ (n >>> 1) === n.', 'Survives Gray encoding unchanged.', (n) => (n ^ (n >>> 1)) === n, 'binary'),
  b('mb-bin-pal', 'Bitwise Palindrome', 'special', 63284, 'Binary representation is a palindrome.', 'Reverse the bits for same value.', (_n, a) => isPal(a.binary), 'binary'),
  b('mb-align-256', 'Byte-Aligned', 'special', 3906250, 'Divisible by 256.', '8 trailing zero bits.', (n) => (n & 255) === 0, 'binary'),
  b('mb-align-4k', 'Page-Aligned (4K)', 'special', 244141, 'Divisible by 4,096.', '12 trailing zero bits.', (n) => (n & 4095) === 0, 'binary'),
  b('mb-align-64k', '64K Segment Aligned', 'special', 15259, 'Divisible by 65,536.', '16 trailing zero bits.', (n) => (n & 65535) === 0, 'binary'),
  b('mb-align-1m', 'Megabyte Aligned', 'special', 954, 'Divisible by 1,048,576.', '20 trailing zero bits.', (n) => (n & 1048575) === 0, 'binary'),
  b('mb-zebra-bits', 'Zebra Bits', 'special', 30, 'Alternating 1s and 0s in binary.', '101010... in base 2.', (n) => { if (n === 0) return false; const x = n ^ (n >>> 1); return (x & (x + 1)) === 0; }, 'binary'),
  b('mb-fibbinary', 'Fibbinary', 'special', 2178309, 'No two adjacent 1 bits in binary.', 'Sparse Zeckendorf bits.', (n) => (n & (n >>> 1)) === 0, 'binary'),
  b('mb-no-00-bin', 'No Double Zero', 'special', 3131741, 'Binary contains no "00".', 'Zeros never pair in binary.', (_n, a) => !a.binary.includes('00'), 'binary'),
  b('mb-bal-bits', '50/50 Bitstream', 'special', 96374691, 'Equal 0s and 1s in binary.', 'Half 1s, half 0s.', (_n, a) => { let z = 0; for (const c of a.binary) if (c === '0') z++; return z * 2 === a.binary.length; }, 'binary'),
  b('mb-twin-bytes', 'Twin Low Bytes', 'special', 3906250, 'Lowest two bytes are identical.', 'Last two hex byte pairs match.', (n) => (n & 0xff) === ((n >>> 8) & 0xff), 'hex'),
  b('mb-twin-words', '32-Bit Mirror Halves', 'special', 15259, 'Upper 16 bits equal lower 16 bits.', 'High and low half-words match.', (n) => ((n >>> 16) & 0xffff) === (n & 0xffff), 'hex'),
  b('mb-xor-words', 'XOR-Complement Halves', 'special', 15259, 'Upper and lower 16-bit halves XOR to 0xFFFF.', 'Bitwise complement halves.', (n) => (((n >>> 16) ^ (n & 0xffff)) & 0xffff) === 0xffff, 'hex'),
  b('mb-ascii-3', '3-Char ASCII String', 'special', 857375, '3 printable ASCII bytes packed.', '3 printable chars in 24 bits.', (n) => n >= 0x202020 && n <= 0x7e7e7e && [0, 8, 16].every((s) => { const v = (n >>> s) & 0xff; return v >= 0x20 && v <= 0x7e; }), 'hex'),
  b('mb-ascii-4', '4-Char ASCII Word', 'special', 24006500, '4 printable ASCII bytes packed.', '4 printable chars in 32 bits.', (n) => n >= 0x20202020 && [0, 8, 16, 24].every((s) => { const v = (n >>> s) & 0xff; return v >= 0x20 && v <= 0x7e; }), 'hex'),
  b('mb-bi-pal', 'Bilingual Palindrome', 'special', 31, 'Palindrome in both binary and decimal.', 'Symmetric to humans and machines.', (_n, a) => isPal(a.binary) && isPal(a.digits), 'binary'),
  b('mb-oct-hex-pal', 'Octal-Hex Twin', 'special', 151, 'Palindrome in both octal and hex.', 'Symmetric in 3-bit and 4-bit bases.', (n, a) => isPal(n.toString(8)) && isPal(a.hex), 'hex'),
  b('mb-pop-eq-dsum', 'Cross-Base Sum Match', 'special', 509802, 'Binary popcount equals decimal digit sum.', 'Base-2 weight matches base-10 sum.', (n, a) => popcount(n) === a.digitSum, 'binary'),
  b('mb-even-parity-bytes', 'Parity-Checked Quad', 'special', 62914560, 'All 4 bytes have even bit parity.', 'Passes hardware even-parity check.', (n) => [0, 8, 16, 24].every((s) => (popcount((n >>> s) & 0xff) & 1) === 0), 'binary'),
  b('mb-null-free-bytes', 'Null-Free 32-Bit Word', 'special', 971719830, 'None of the 4 bytes is 0x00.', 'C-string safe memory word.', (n) => (n & 0xff) !== 0 && ((n >>> 8) & 0xff) !== 0 && ((n >>> 16) & 0xff) !== 0 && ((n >>> 24) & 0xff) !== 0, 'hex'),
  b('mb-collatz-pow2', 'Collatz Express', 'special', 15, '3n + 1 is an exact power of 2.', 'Collapses straight to 1 in Collatz.', (n) => { if (n <= 0) return false; const v = 3n * BigInt(n) + 1n; return (v & (v - 1n)) === 0n; }, 'binary'),

  // === DIGIT GEOMETRY, POKER & SYMMETRY ===
  b('dg-two-pair', 'Twin Doublers', 'digits', 856938060, 'At least 2 distinct digits appear ≥ 2 times.', 'Two faces refuse to travel solo.', (n) => countsOf(pad9(n)).filter((x) => x >= 2).length >= 2),
  b('dg-3kind', 'Triplet Syndicate', 'digits', 483349600, 'At least one digit appears ≥ 3 times.', 'Three of a kind hiding in the crowd.', (n) => Math.max(...countsOf(pad9(n))) >= 3),
  b('dg-4kind', 'Quad Squad', 'digits', 83072800, 'At least one digit appears ≥ 4 times.', 'Four matching echoes.', (n) => Math.max(...countsOf(pad9(n))) >= 4),
  b('dg-5kind', 'Pentagram Hand', 'digits', 8909200, 'At least one digit appears ≥ 5 times.', 'Five-seat majority.', (n) => Math.max(...countsOf(pad9(n))) >= 5),
  b('dg-6kind', 'Hexa-Dominion', 'digits', 642340, 'At least one digit appears ≥ 6 times.', 'Six identical pillars.', (n) => Math.max(...countsOf(pad9(n))) >= 6),
  b('dg-7kind', 'Septet Sovereign', 'digits', 29980, 'At least one digit appears ≥ 7 times.', 'Seven out of nine match.', (n) => Math.max(...countsOf(pad9(n))) >= 7),
  b('dg-8kind', 'Octet & Outlier', 'digits', 820, 'At least one digit appears ≥ 8 times.', 'Eight clones and one stranger.', (n) => Math.max(...countsOf(pad9(n))) >= 8),
  b('dg-full-house', 'Full House', 'digits', 409234860, 'At least 3 of one digit and 2 of another.', 'A trio and a separate pair.', (n) => { const c = countsOf(pad9(n)).sort((x, y) => y - x); return c[0] >= 3 && c[1] >= 2; }),
  b('dg-double-trio', 'Twin Triplets', 'digits', 46170180, 'Two distinct digits appear ≥ 3 times each.', 'Two rival clans of three.', (n) => { const c = countsOf(pad9(n)).sort((x, y) => y - x); return c[0] >= 3 && c[1] >= 3; }),
  b('dg-all-pairs', "Noah's Ark + 1", 'digits', 28576800, 'Four distinct pairs and one singleton.', 'Four couples and a stowaway.', (n) => countsOf(pad9(n)).filter((x) => x === 2).length === 4),
  b('dg-no-singletons', 'Buddy System', 'digits', 7753510, 'Every appearing digit appears ≥ 2 times.', 'No digit stands alone.', (n) => countsOf(pad9(n)).every((x) => x === 0 || x >= 2)),
  b('dg-set-straight-4', 'Pocket Straight (4+)', 'digits', 425088720, 'Contains ≥ 4 consecutive digit ranks anywhere.', 'Four consecutive ranks in hand.', (n) => {
    const s = new Set(pad9Digits(n));
    for (let d = 0; d <= 6; d++) if (s.has(d) && s.has(d + 1) && s.has(d + 2) && s.has(d + 3)) return true;
    return false;
  }),
  b('dg-set-straight-5', 'Royal Hand (5+)', 'digits', 192946320, 'Contains ≥ 5 consecutive digit ranks anywhere.', 'Five consecutive ranks in hand.', (n) => {
    const s = new Set(pad9Digits(n));
    for (let d = 0; d <= 5; d++) if (s.has(d) && s.has(d + 1) && s.has(d + 2) && s.has(d + 3) && s.has(d + 4)) return true;
    return false;
  }),
  b('dg-contig-4', 'Four-Step Escalator', 'digits', 3898672, '4+ adjacent digits stepping +1.', 'Four neighbors climb the stairs.', (n) => {
    const a = pad9Digits(n);
    let run = 1;
    for (let i = 1; i < 9; i++) { run = a[i] === a[i - 1] + 1 ? run + 1 : 1; if (run >= 4) return true; }
    return false;
  }),
  b('dg-palindrome', 'Mirror Citadel', 'digits', 109989, 'Canonical palindrome (length ≥ 2).', 'Reads same forwards & backwards.', (_n, a) => a.digitCount >= 2 && isPal(a.digits), 'palindrome'),
  b('dg-near-pal', 'Cracked Mirror', 'digits', 3600000, '9-digit frame differs at only 1 mirror pair.', 'A single blemish spoils symmetry.', (n) => {
    const a = pad9Digits(n);
    let diff = 0;
    for (let i = 0; i < 4; i++) if (a[i] !== a[8 - i]) diff++;
    return diff === 1;
  }),
  b('dg-strobo', 'Upside-Down Oracle', 'digits', 1875, 'Strobogrammatic in 9-digit frame (0,1,6,8,9).', 'Flip screen 180° and nothing changes.', (n) => {
    const a = pad9Digits(n);
    const m: Record<number, number> = { 0: 0, 1: 1, 6: 9, 8: 8, 9: 6 };
    for (let i = 0; i < 5; i++) if (m[a[i]] !== a[8 - i]) return false;
    return true;
  }),
  b('dg-10comp-sym', 'Decade Equilibrium', 'digits', 6561, 'Symmetric pairs sum to 10 in 9-digit frame.', 'Opposite ends sum to 10.', (n) => {
    const a = pad9Digits(n);
    for (let i = 0; i < 5; i++) if (a[i] + a[8 - i] !== 10) return false;
    return true;
  }),
  b('dg-9comp-wings', 'Nine-Complement Wings', 'digits', 100000, 'Outer mirror pairs sum to 9.', 'Wings invert each other to 9.', (n) => {
    const a = pad9Digits(n);
    for (let i = 0; i < 4; i++) if (a[i] + a[8 - i] !== 9) return false;
    return true;
  }),
  b('dg-periodic-triad', 'Triad Carousel', 'digits', 1000, 'ABC-ABC-ABC repeating 3-digit motif.', 'Three beats looped thrice.', (n) => { const s = pad9(n); return s.slice(0, 3) === s.slice(3, 6) && s.slice(3, 6) === s.slice(6, 9); }),
  b('dg-clone-halves', 'Clone Halves', 'digits', 100000, 'First 4 digits equal last 4 digits.', 'Left and right quartets match.', (n) => { const s = pad9(n); return s.slice(0, 4) === s.slice(5, 9); }),
  b('dg-fulcrum', 'Fulcrum Scale', 'digits', 48160300, 'Sum of first 4 digits equals last 4.', 'Balanced on the center digit.', (n) => { const a = pad9Digits(n); return a[0]+a[1]+a[2]+a[3] === a[5]+a[6]+a[7]+a[8]; }),
  b('dg-flip-only', 'Gyroscope Glyphs', 'digits', 1953125, 'Uses only {0,1,6,8,9}.', 'Every digit survives a 180° spin.', (_n, a) => /^[01689]+$/.test(a.digits)),
  b('dg-beghilosz', 'Beghilosz', 'digits', 134217728, 'Calculator-word digits only (no 2 or 6).', 'Classic 7-segment spelling.', (_n, a) => !a.digits.includes('2') && !a.digits.includes('6')),
  b('dg-curved-only', "Calligrapher's Arc", 'digits', 40353607, 'Only curved digits (0,2,3,5,6,8,9).', 'No straight-line digits 1,4,7.', (_n, a) => /^[0235689]+$/.test(a.digits)),
  b('dg-straight-only', 'Ruler & Compass-Free', 'digits', 19683, 'Only straight-line digits (1,4,7).', 'Sharp angles only.', (_n, a) => /^[147]+$/.test(a.digits)),
  b('dg-closed-loop', 'Closed-Loop Vault', 'digits', 262144, 'Only enclosed-loop digits (0,6,8,9).', 'Every character traps empty space.', (_n, a) => /^[0689]+$/.test(a.digits)),
  b('dg-open-stroke', 'Open-Air Glyphs', 'digits', 1953125, 'Only open digits (1,2,3,5,7).', 'Zero enclosed loops.', (_n, a) => /^[12357]+$/.test(a.digits)),
  b('dg-all-even-d', 'Even Horizon', 'digits', 1953125, 'All canonical digits are even.', 'Every slot divisible by 2.', (_n, a) => /^[02468]+$/.test(a.digits)),
  b('dg-all-odd-d', 'Odd Regiment', 'digits', 1953125, 'All canonical digits are odd.', 'Not a single even digit.', (_n, a) => /^[13579]+$/.test(a.digits)),
  b('dg-all-prime-d', 'Prime Purity', 'digits', 262144, 'All canonical digits are prime (2,3,5,7).', 'Indivisible digits start to finish.', (_n, a) => /^[2357]+$/.test(a.digits)),
  b('dg-all-comp-d', 'Composite Alloy', 'digits', 262144, 'All canonical digits are composite (4,6,8,9).', 'Only factorable digits.', (_n, a) => /^[4689]+$/.test(a.digits)),
  b('dg-all-fib-d', 'Golden Sequence Digits', 'digits', 10077696, 'All digits in {0,1,2,3,5,8}.', 'Spiral digits only.', (_n, a) => /^[012358]+$/.test(a.digits)),
  b('dg-parity-zigzag', 'Checkerboard Parity', 'digits', 3906250, '9-digit frame strictly alternates even/odd.', 'Even, odd, even, odd.', (n) => { const a = pad9Digits(n); for (let i = 0; i < 8; i++) if (a[i] % 2 === a[i + 1] % 2) return false; return true; }),
  b('dg-sawtooth', 'Sawtooth Blade', 'digits', 27692234, '9-digit frame strictly zigzags up/down.', 'Jagged teeth at every step.', (n) => {
    const a = pad9Digits(n);
    let up = true, dn = true;
    for (let i = 0; i < 8; i++) {
      if (i % 2 === 0) { if (a[i] >= a[i + 1]) up = false; if (a[i] <= a[i + 1]) dn = false; }
      else { if (a[i] <= a[i + 1]) up = false; if (a[i] >= a[i + 1]) dn = false; }
    }
    return up || dn;
  }),
  b('dg-no-adj-rep', 'Restless Neighbors', 'digits', 430467210, 'No two adjacent digits equal in 9-digit frame.', 'Every neighbor differs.', (n) => { const a = pad9Digits(n); for (let i = 0; i < 8; i++) if (a[i] === a[i + 1]) return false; return true; }),
  b('dg-span-le-2', 'Narrow Band', 'digits', 153880, 'Digit span (max − min) ≤ 2.', 'Huddles inside a 3-digit window.', (n) => { const a = pad9Digits(n); return Math.max(...a) - Math.min(...a) <= 2; }),
  b('dg-span-9', 'Full Spectrum (Span 9)', 'digits', 359376750, 'Contains both 0 and 9 in 9-digit frame.', 'Touches both floor and ceiling.', (n) => { const a = pad9Digits(n); return Math.min(...a) === 0 && Math.max(...a) === 9; }),
  b('dg-repdigit', 'Repdigit', 'digits', 72, 'Canonical length ≥ 2 and all digits identical.', 'Every digit is the same.', (_n, a) => a.digitCount >= 2 && a.distinctDigits === 1, 'repdigit'),
  b('dg-pangram', 'Non-Zero Pangram', 'digits', 362880, '9-digit permutation of 1..9.', 'Uses all 9 non-zero digits once.', (_n, a) => a.digitCount === 9 && a.distinctDigits === 9 && !a.digits.includes('0')),
  b('dg-strict-asc', 'Strictly Ascending', 'digits', 466, 'Canonical digits strictly increase (L ≥ 3).', 'Every digit steps upward.', (_n, a) => { if (a.digitCount < 3) return false; for (let i = 1; i < a.digitCount; i++) if (a.digits[i] <= a.digits[i - 1]) return false; return true; }, 'ascending'),
  b('dg-strict-desc', 'Strictly Descending', 'digits', 967, 'Canonical digits strictly decrease (L ≥ 3).', 'Every digit steps downward.', (_n, a) => { if (a.digitCount < 3) return false; for (let i = 1; i < a.digitCount; i++) if (a.digits[i] >= a.digits[i - 1]) return false; return true; }, 'descending'),

  // === TRIPLET ARCHITECTURE & LENGTHS ===
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((len) =>
    b(`tb-len-${len}`, `${['Single','Two','Three','Four','Five','Six','Seven','Eight','Nine'][len - 1]}-Digit Frame`, 'digits', len === 1 ? 10 : 9 * Math.pow(10, len - 1), `Canonical length is exactly ${len} digit${len > 1 ? 's' : ''}.`, `Occupies ${len} decimal slot${len > 1 ? 's' : ''}.`, (_n, a) => a.digitCount === len)
  ),
  b('tb-l-eq-m', 'Twin Left-Mid', 'digits', 1000000, 'Left triplet equals middle triplet.', 'First two blocks are twins.', (n) => Math.floor(n / 1e6) === Math.floor(n / 1000) % 1000),
  b('tb-m-eq-r', 'Echo Tail', 'digits', 1000000, 'Middle triplet equals right triplet.', 'Middle block repeats at the end.', (n) => Math.floor(n / 1000) % 1000 === n % 1000),
  b('tb-l-eq-r', 'Bookend Twins', 'digits', 1000000, 'Left triplet equals right triplet.', 'Matching blocks frame the center.', (n) => Math.floor(n / 1e6) === n % 1000),
  b('tb-all-eq', 'Triplet Trinity', 'digits', 1000, 'All three triplets identical.', 'One 3-digit motif stamped thrice.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return L===M && M===R; }),
  b('tb-asc', 'Ascending Triplets', 'digits', 166167000, 'Triplets strictly increase (L < M < R).', 'Three blocks climbing upward.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return L < M && M < R; }),
  b('tb-desc', 'Descending Triplets', 'digits', 166167000, 'Triplets strictly decrease (L > M > R).', 'Three blocks stepping down.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return L > M && M > R; }),
  b('tb-peak', 'Summit Triplet', 'digits', 332833500, 'Middle triplet > both outer triplets.', 'Center block towers above flanks.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return M > L && M > R; }),
  b('tb-valley', 'Canyon Triplet', 'digits', 332833500, 'Middle triplet < both outer triplets.', 'Low trough between higher flanks.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return M < L && M < R; }),
  b('tb-fib', 'Fibonacci Triplet', 'digits', 500500, 'Left + Middle = Right triplet.', 'First two blocks sum to third.', (n) => Math.floor(n / 1e6) + (Math.floor(n / 1000) % 1000) === n % 1000),
  b('tb-keystone', 'Arch Keystone', 'digits', 500500, 'Left + Right = Middle triplet.', 'Outer blocks sum to center.', (n) => Math.floor(n / 1e6) + (n % 1000) === Math.floor(n / 1000) % 1000),
  b('tb-arith', 'Arithmetic Triplet', 'digits', 500000, 'Middle triplet is average of outer two.', 'Dead-even between wings.', (n) => Math.floor(n / 1e6) + (n % 1000) === 2 * (Math.floor(n / 1000) % 1000)),
  b('tb-pythag', 'Pythagorean Triplet', 'digits', 1756, 'L² + M² = R².', 'Right-triangle geometry in blocks.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return L>0 && M>0 && L*L+M*M===R*R; }),
  b('tb-all-prime', 'Triple Prime Pillar', 'digits', 4741632, 'All three triplets are prime.', 'Three indivisible pillars.', (n) => isPrime(Math.floor(n / 1e6)) && isPrime(Math.floor(n / 1000) % 1000) && isPrime(n % 1000)),
  b('tb-all-even', 'All-Even Triplets', 'digits', 125000000, 'All three triplets are even.', 'Every block divisible by 2.', (n) => Math.floor(n / 1e6) % 2 === 0 && (Math.floor(n / 1000) % 1000) % 2 === 0 && (n % 1000) % 2 === 0),
  b('tb-all-odd', 'All-Odd Triplets', 'digits', 125000000, 'All three triplets are odd.', 'No even block in the trio.', (n) => Math.floor(n / 1e6) % 2 === 1 && (Math.floor(n / 1000) % 1000) % 2 === 1 && (n % 1000) % 2 === 1),
  b('tb-alt-par', 'Alternating Parity Blocks', 'digits', 250000000, 'Triplets alternate even/odd.', 'Parity flips at every boundary.', (n) => { const L=Math.floor(n/1e6)%2, M=(Math.floor(n/1000)%1000)%2, R=(n%1000)%2; return L!==M && M!==R; }),
  b('tb-sum-prime', 'Prime Triplet Sum', 'digits', 136011532, 'L + M + R is prime.', 'Three blocks sum to a prime.', (n) => isPrime(Math.floor(n / 1e6) + (Math.floor(n / 1000) % 1000) + (n % 1000))),
  b('tb-sum-sq', 'Square Triplet Sum', 'digits', 13652416, 'L + M + R is a perfect square.', 'Three blocks sum to a square.', (n) => isIntSq(Math.floor(n / 1e6) + (Math.floor(n / 1000) % 1000) + (n % 1000))),
  b('tb-coprime', 'Coprime Pillars', 'digits', 286579633, 'All 3 triplets positive and pairwise coprime.', 'No two blocks share a factor.', (n) => { const L=Math.floor(n/1e6), M=Math.floor(n/1000)%1000, R=n%1000; return L>0 && M>0 && R>0 && gcd(L,M)===1 && gcd(M,R)===1 && gcd(L,R)===1; }),

  // === EVERYDAY DIGIT PRESENCE & FREQUENCY (SO MOST NUMBERS HIT ~10 BADGES) ===
  ...[
    ['0', 'Zero Touch', 564151951],
    ['1', 'Ace Presence', 612579511],
    ['2', 'Deuce Mark', 612579511],
    ['3', 'Triad Spark Digit', 612579511],
    ['4', 'Quad Trace', 612579511],
    ['5', 'Cinque Beat', 612579511],
    ['6', 'Hex Glimpse', 612579511],
    ['7', 'Lucky Seven Digit', 612579511],
    ['8', 'Octet Echo', 612579511],
    ['9', 'Nine Lives', 612579511],
  ].map(([d, name, cnt]) =>
    b(`has-${d}`, String(name), 'digits', Number(cnt), `Contains the digit ${d}.`, `Carries at least one ${d}.`, (_n, a) => a.digits.includes(String(d)))
  ),
  ...[
    ['0', 'Zero-Free Zone', 435848049],
    ['1', 'Ace-Free Zone', 387420489],
    ['5', 'Five-Free Zone', 387420489],
    ['9', 'Nine-Free Zone', 387420489],
  ].map(([d, name, cnt]) =>
    b(`no-${d}`, String(name), 'digits', Number(cnt), `Contains no ${d} digits.`, `Completely free of ${d}s.`, (_n, a) => !a.digits.includes(String(d)))
  ),
  b('unique-mode', 'Solo Champion', 'digits', 511235551, 'Strictly unique most-frequent digit.', 'One digit rules the chart alone.', (_n, a) => { const c = countsOf(a.digits); const mx = Math.max(...c); return c.filter((v) => v === mx).length === 1; }),
  b('bal-parity-d', 'Even-Odd Equilibrium', 'digits', 24894045, 'Equal count of even and odd digits.', 'Even and odd digits balance.', (_n, a) => { let e=0; for (const ch of a.digits) if ((ch.charCodeAt(0)-48)%2===0) e++; return e*2===a.digitCount; }),
  b('heavy-odd-d', 'Odd Majority', 'digits', 102440030, 'Over 66% of digits are odd.', 'More than two-thirds odd digits.', (_n, a) => { let o=0; for (const ch of a.digits) if ((ch.charCodeAt(0)-48)%2===1) o++; return o*3>a.digitCount*2; }),
  b('heavy-even-d', 'Even Majority', 'digits', 89609000, 'Over 66% of digits are even.', 'More than two-thirds even digits.', (_n, a) => { let e=0; for (const ch of a.digits) if ((ch.charCodeAt(0)-48)%2===0) e++; return e*3>a.digitCount*2; }),
  b('adj-equal-d', 'Double Take', 'digits', 564151950, 'At least one adjacent equal digit pair.', 'Two matching digits side by side.', (_n, a) => { for (let i=0;i<a.digitCount-1;i++) if(a.digits[i]===a.digits[i+1]) return true; return false; }),
  b('adj-consec-d', 'Step Neighbors', 'digits', 789335841, 'Adjacent pair differing by ±1.', 'Neighbors one step apart.', (_n, a) => { for (let i=0;i<a.digitCount-1;i++) if(Math.abs(a.digits.charCodeAt(i)-a.digits.charCodeAt(i+1))===1) return true; return false; }),
  b('adj-sum10-d', 'Ten-Bridge Pair', 'digits', 526195071, 'Adjacent pair summing to 10.', 'Side-by-side digits bridge to 10.', (_n, a) => { for (let i=0;i<a.digitCount-1;i++) if(a.digits.charCodeAt(i)+a.digits.charCodeAt(i+1)-96===10) return true; return false; }),
  b('first-eq-last-d', 'Matching Bookends', 'digits', 99999999, 'First and last digits match (L ≥ 2).', 'Opens and closes with same digit.', (_n, a) => a.digitCount >= 2 && a.digits[0] === a.digits[a.digitCount - 1]),
  b('has-triple-run-d', 'Triple Threat', 'digits', 62190729, 'Contains 3 identical digits in a row.', 'Three matching digits march together.', (_n, a) => { for (let i=0;i<a.digitCount-2;i++) if(a.digits[i]===a.digits[i+1]&&a.digits[i+1]===a.digits[i+2]) return true; return false; }),
  b('has-3step-d', 'Mini Straight', 'digits', 99737737, 'Contains 3 consecutive +1 or −1 digits.', 'Hides a 3-digit staircase.', (_n, a) => { for (let i=0;i<a.digitCount-2;i++) { const d1=a.digits.charCodeAt(i+1)-a.digits.charCodeAt(i), d2=a.digits.charCodeAt(i+2)-a.digits.charCodeAt(i+1); if((d1===1&&d2===1)||(d1===-1&&d2===-1)) return true; } return false; }),
  b('distinct-le-4', 'Minimalist Palette', 'digits', 47793808, 'Uses 4 or fewer distinct digits.', 'Tight minimalist digit palette.', (_n, a) => a.distinctDigits <= 4),
  b('distinct-ge-8', 'Rich Palette', 'digits', 63685440, 'Uses 8 or more distinct digits.', 'Nearly the whole decimal set.', (_n, a) => a.distinctDigits >= 8),
  b('distinct-eq-9', 'Nine-Digit Rainbow', 'digits', 3265920, 'All 9 digits are distinct.', 'Nine digits, zero repeats.', (_n, a) => a.digitCount === 9 && a.distinctDigits === 9),
  b('sum-halves-eq', 'Balanced Scales', 'digits', 48731001, 'Left and right half digit sums match (L ≥ 2).', 'Both halves weigh the same.', (_n, a) => {
    if (a.digitCount < 2) return false;
    const h = Math.floor(a.digitCount / 2);
    let l = 0, r = 0;
    for (let i = 0; i < h; i++) { l += a.digits.charCodeAt(i) - 48; r += a.digits.charCodeAt(a.digitCount - 1 - i) - 48; }
    return l === r;
  }),
];
