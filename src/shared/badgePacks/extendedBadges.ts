import { b, InternalBadgeDef } from './mathAndTheory';
import { isPrime } from '../numberAnalyzer';

const countsOf = (s: string): number[] => {
  const c = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < s.length; i++) c[s.charCodeAt(i) - 48]++;
  return c;
};

const isPal = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) {
    if (s[i] !== s[j]) return false;
  }
  return true;
};

const popcount = (n: number): number => {
  let x = n;
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
};

const digitalRoot = (n: number): number => (n === 0 ? 0 : 1 + ((n - 1) % 9));

const digitSumOf = (n: number): number => {
  let s = 0;
  let x = n;
  while (x > 0) {
    s += x % 10;
    x = Math.floor(x / 10);
  }
  return s;
};

const digitSqSum = (s: string): number => {
  let sum = 0;
  for (let i = 0; i < s.length; i++) {
    const d = s.charCodeAt(i) - 48;
    sum += d * d;
  }
  return sum;
};

const digitCubeSum = (s: string): number => {
  let sum = 0;
  for (let i = 0; i < s.length; i++) {
    const d = s.charCodeAt(i) - 48;
    sum += d * d * d;
  }
  return sum;
};

const luhnValid = (s: string): boolean => {
  let sum = 0;
  let alt = false;
  for (let i = s.length - 1; i >= 0; i--) {
    let d = s.charCodeAt(i) - 48;
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
};

const PRIME_DIGITS = new Set(['2', '3', '5', '7']);
const COMPOSITE_DIGITS = new Set(['4', '6', '8', '9']);
const SQUARE_DIGITS = new Set(['0', '1', '4', '9']);
const FIB_DIGITS = new Set(['0', '1', '2', '3', '5', '8']);
const SMALL_SQUARES = new Set([1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289, 324, 361, 400, 441, 484, 529, 576, 625, 676, 729]);

// 80 Additional One-of-a-Kind Iconic Legends (all distinct from patternsAndLegends.ts)
const EXTRA_LEGENDS: Array<[number, string, string, string]> = [
  [4, 'Tetrahedral Base', 'Rolled 4 — smallest composite and vertices of a tetrahedron.', 'First composite number.'],
  [6, 'First Perfect', 'Rolled 6 — smallest perfect number (1+2+3) and dice faces.', 'Six faces on a die.'],
  [8, 'Octet Cube', 'Rolled 8 — 2³ and vertices of a cube.', 'Bytes in a bit-octet.'],
  [9, 'Nine Lives', 'Rolled 9 — 3² and highest single decimal digit.', 'Single-digit ceiling.'],
  [10, 'Decimal Root', 'Rolled 10 — base of human arithmetic and T₄.', 'Ten fingers, base ten.'],
  [12, 'The Dozen', 'Rolled 12 — months in a year and sublime number.', 'One dozen.'],
  [14, 'Fortnight', 'Rolled 14 — days in two weeks and C₄ Catalan.', 'Two weeks of days.'],
  [15, 'Magic Square Sum', 'Rolled 15 — row/col/diag sum of the 3×3 Lo Shu square.', 'Lo Shu constant.'],
  [16, 'Hexadecimal Base', 'Rolled 16 — 2⁴ = 4² and base of hex.', 'Sweet sixteen, 2⁴.'],
  [17, 'Fermat Seventeen', 'Rolled 17 — Fermat prime F₂ and Gauss’s 17-gon.', 'Constructible heptadecagon.'],
  [18, 'Chai Life', 'Rolled 18 — gematria symbol for life (חַי).', 'Double nine.'],
  [19, 'Metonic Cycle', 'Rolled 19 — years in the lunar-solar Metonic cycle.', 'Centered triangular prime.'],
  [20, 'Icosahedron Faces', 'Rolled 20 — faces on a D20 die and critical hit.', 'Natural 20!'],
  [25, 'Quarter Century', 'Rolled 25 — 5² and quarters in a dollar.', 'Five squared.'],
  [26, 'Alphabet Count', 'Rolled 26 — letters in the English alphabet and 5²+1 = 3³−1.', 'Sandwiched between 25 and 27.'],
  [27, 'Cube of Three', 'Rolled 27 — 3³ and 27th prime-free cube.', 'Three cubed.'],
  [28, 'Second Perfect', 'Rolled 28 — 1+2+4+7+14 and days in February.', 'Lunar month & perfect.'],
  [29, 'Leap Day Prime', 'Rolled 29 — February’s leap-year day and Lucas prime.', 'Every four years.'],
  [30, 'Pearl Anniversary', 'Rolled 30 — days in a classic month and primorial 2·3·5.', 'Primorial of 5.'],
  [31, 'Mersenne Thirty-One', 'Rolled 31 — 2⁵−1 Mersenne prime and days in long months.', 'Two to the fifth minus one.'],
  [32, 'Freezing Point °F', 'Rolled 32 — 2⁵ and water’s freezing point in Fahrenheit.', 'Two to the fifth.'],
  [33, 'Master Number', 'Rolled 33 — 1! + 2! + 3! + 4!.', 'Sum of first 4 factorials.'],
  [36, 'Yard in Inches', 'Rolled 36 — 6² and T₈ triangular square.', 'Squared and triangular.'],
  [40, 'Quarantine Forties', 'Rolled 40 — −40°C = −40°F crossover magnitude.', 'Forty winks.'],
  [41, 'Euler Prime', 'Rolled 41 — generator of n²+n+41 prime streak.', 'Euler’s lucky prime.'],
  [47, 'Silver Ratio Prime', 'Rolled 47 — iconic Star Trek / Pomona 47 lore.', 'Everywhere in Star Trek.'],
  [50, 'Half Century', 'Rolled 50 — golden jubilee and 1²+7² = 5²+5².', 'Fifty-fifty split.'],
  [51, 'Area 51', 'Rolled 51 — Motzkin number and desert mystery.', 'Nevada’s famous sector.'],
  [52, 'Deck of Cards', 'Rolled 52 — cards in a standard deck and weeks in a year.', 'Weeks & playing cards.'],
  [53, 'Herbie Prime', 'Rolled 53 — Love Bug racing number and Sophie Germain prime.', 'Sixteenth prime.'],
  [54, 'Rubik Stickers', 'Rolled 54 — colored stickers on a 3×3 Rubik’s Cube.', 'Six faces times nine.'],
  [55, 'Speed Limit', 'Rolled 55 — Fibonacci F₁₀ and T₁₀ triangular.', 'Double nickels.'],
  [60, 'Sexagesimal Base', 'Rolled 60 — seconds/minutes and Babylonian base.', 'Seconds in a minute.'],
  [61, 'Keith Prime', 'Rolled 61 — 18th prime and smallest Keith prime.', 'Mersenne exponent? No, 18th prime.'],
  [66, 'Route 66', 'Rolled 66 — Mother Road highway and T₁₁.', 'Get your kicks.'],
  [72, 'Rule of 72', 'Rolled 72 — doubling-time finance heuristic.', 'Compound interest rule.'],
  [81, 'Ninth Square', 'Rolled 81 — 3⁴ = 9² and Sudoku cells.', 'Sudoku grid cells.'],
  [89, 'Fibonacci Prime 89', 'Rolled 89 — F₁₁ prime.', 'Eleventh Fibonacci.'],
  [96, 'Upside-Down Mirror', 'Rolled 96 — strobogrammatic twin of 69.', 'Flipped 69.'],
  [97, 'Largest 2-Digit Prime', 'Rolled 97 — highest two-digit prime.', 'Just under a hundred.'],
  [101, 'Introductory Course', 'Rolled 101 — smallest 3-digit palindromic prime.', 'Basics 101.'],
  [111, 'Nelson Repunit', 'Rolled 111 — cricket’s famous Nelson number (3×37).', 'Three ones.'],
  [121, 'Palindromic Square', 'Rolled 121 — 11².', 'Eleven squared.'],
  [144, 'Gross Dozen', 'Rolled 144 — 12² and F₁₂ Fibonacci square.', 'A gross!'],
  [169, 'Thirteen Squared', 'Rolled 169 — 13² and reverse of 961 = 31².', 'Unlucky squared.'],
  [180, 'Maximum Dart', 'Rolled 180 — highest 3-dart score and triangle degrees.', 'Triple twenty × 3.'],
  [216, 'Six Cubed', 'Rolled 216 — 6³ = 3³+4³+5³.', 'Cube of six.'],
  [222, 'Triple Deuce', 'Rolled 222 — 2 × 111.', 'Three twos.'],
  [243, 'Three to the Fifth', 'Rolled 243 — 3⁵.', 'Fifth power of three.'],
  [333, 'Triple Three', 'Rolled 333 — 3 × 111.', 'Half of 666.'],
  [343, 'Seven Cubed', 'Rolled 343 — 7³ and palindromic cube.', 'Three sevens multiplied.'],
  [360, 'Full Circle', 'Rolled 360 — degrees in a circle.', 'Complete rotation.'],
  [444, 'Triple Four', 'Rolled 444 — 4 × 111.', 'Three fours.'],
  [496, 'Third Perfect', 'Rolled 496 — third perfect number (T₃₁).', '2⁴ × (2⁵ − 1).'],
  [500, 'Indy 500', 'Rolled 500 — half a millennium and HTTP server error.', 'Five hundred.'],
  [555, 'Triple Five', 'Rolled 555 — iconic timer IC and Thai laugh.', 'Three fives.'],
  [625, 'Automorphic 625', 'Rolled 625 — 5⁴ and 25².', 'Five to the fourth.'],
  [720, 'Six Factorial', 'Rolled 720 — 6! and double circle.', '6! = 720.'],
  [729, 'Nine Cubed', 'Rolled 729 — 9³ = 27² = 3⁶.', 'Cube and square.'],
  [999, 'Three-Digit Ceiling', 'Rolled 999 — UK emergency code and max 3-digit integer.', 'One shy of a grand.'],
  [1001, 'Arabian Nights', 'Rolled 1,001 — Scheherazade’s 7×11×13.', '7 × 11 × 13.'],
  [1111, 'Quadruple Ones', 'Rolled 1,111 — 11 × 101 repunit.', 'Make a wish!'],
  [1234, 'Four-Step Count', 'Rolled 1,234 — classic ascending four-digit run.', 'One two three four.'],
  [1331, 'Eleven Cubed', 'Rolled 1,331 — 11³ palindromic cube.', 'Pascal’s 4th row.'],
  [1440, 'Minutes in a Day', 'Rolled 1,440 — 24 × 60 minutes per Earth day.', 'Minutes per day.'],
  [1618, 'Golden Quartet', 'Rolled 1,618 — first four digits of φ.', 'Golden ratio prefix.'],
  [1969, 'Apollo 11', 'Rolled 1,969 — year humanity walked on the Moon.', 'One small step.'],
  [1999, 'Y2K Eve', 'Rolled 1,999 — final year of the 20th century.', 'Party like it’s...'],
  [2000, 'Y2K', 'Rolled 2,000 — turn of the 21st century.', 'Millennium bug year.'],
  [2025, 'Square Year 2025', 'Rolled 2,025 — 45².', 'Forty-five squared.'],
  [31415, 'Five-Digit Pi', 'Rolled 31,415 — first five digits of π.', 'Five digits of π.'],
  [5040, 'Plato’s Ideal', 'Rolled 5,040 — 7! and Plato’s ideal city population.', 'Seven factorial.'],
  [61740, 'Ten Kaprekars', 'Rolled 61,740 — 10 × 6,174.', 'Kaprekar scaled by ten.'],
  [99999, 'Five-Digit Ceiling', 'Rolled 99,999 — max 5-digit integer.', 'Five nines.'],
  [100000, 'Lakh', 'Rolled 100,000 — 10⁵.', 'One hundred grand.'],
  [314159, 'Six-Digit Pi', 'Rolled 314,159 — first six digits of π.', 'Six digits of π.'],
  [525600, 'Minutes in a Year', 'Rolled 525,600 — minutes in a 365-day year.', 'Seasons of love.'],
  [999999, 'Six-Digit Ceiling', 'Rolled 999,999 — max 6-digit integer (7×142,857).', 'Six nines.'],
  [1000000, 'One Million', 'Rolled 1,000,000 — 10⁶.', 'A cool million.'],
  [33550336, 'Fifth Perfect', 'Rolled 33,550,336 — the fifth perfect number.', '2¹² × (2¹³ − 1).'],
];

const EXTRA_LEGEND_BADGES: InternalBadgeDef[] = EXTRA_LEGENDS.map(([target, name, desc, hint]) =>
  b(`legend-x-${target}`, name, 'special', 1, desc, hint, (n) => n === target, 'cultural')
);


const MORE_LEGENDS: Array<[number, string, string, string]> = [
  [77, 'Double Sevens', 'Rolled 77 — sunset strip and double luck.', 'Two sevens.'],
  [91, 'Thirteen Weeks', 'Rolled 91 — 7 × 13 and sum of 1²..6².', 'Square pyramidal P₆.'],
  [112, 'Emergency 112', 'Rolled 112 — European emergency number.', 'EU emergency code.'],
  [168, 'Hours in a Week', 'Rolled 168 — 7 × 24 hours in a week.', 'Hours per week.'],
  [192, 'Subnet Prefix 192', 'Rolled 192 — classic IPv4 local network octet.', '192.168...'],
  [225, 'Fifteen Squared', 'Rolled 225 — 15² and (1+2+3+4+5)².', 'Fifteen squared.'],
  [255, 'Max Byte Value', 'Rolled 255 — 2⁸ − 1 and 0xFF.', 'Eight 1-bits in binary.'],
  [300, 'Perfect Bowling', 'Rolled 300 — twelve strikes in a row.', 'Perfect bowling game.'],
  [366, 'Leap Year Days', 'Rolled 366 — days in a leap year.', 'February 29 included.'],
  [400, 'Four Hundred', 'Rolled 400 — 20² and HTTP Bad Request.', 'Twenty squared.'],
  [403, 'HTTP Forbidden', 'Rolled 403 — access denied status code.', 'Forbidden status.'],
  [418, 'I Am a Teapot', 'Rolled 418 — RFC 2324 April Fools HTTP status.', 'Short and stout.'],
  [480, 'SD Video Height', 'Rolled 480 — classic 480p scanlines.', 'Standard definition.'],
  [600, 'Six Hundred', 'Rolled 600 — 600-cell polytope.', 'Six centuries.'],
  [700, 'Seven Hundred', 'Rolled 700 — clean 7 × 100.', 'Seven centuries.'],
  [750, 'Three Quarters K', 'Rolled 750 — three quarters of a thousand.', 'Standard bottle mL.'],
  [800, 'Eight Hundred', 'Rolled 800 — toll-free prefix.', 'Eight centuries.'],
  [900, 'Nine Hundred', 'Rolled 900 — 30².', 'Thirty squared.'],
  [1080, 'Full HD 1080p', 'Rolled 1,080 — classic HD vertical resolution.', '1080p resolution.'],
  [1200, 'Twelve Hundred', 'Rolled 1,200 — 12 × 100.', 'Dozen hundreds.'],
  [1500, 'Metric Mile', 'Rolled 1,500 — Olympic 1,500m track event.', 'Olympic distance.'],
  [1970, 'Unix Epoch Year', 'Rolled 1,970 — Jan 1, 1970 timestamp origin.', 'Time zero in Unix.'],
  [1991, 'World Wide Web', 'Rolled 1,991 — year the Web went public.', 'First website year.'],
  [2020, 'Hindsight 2020', 'Rolled 2,020 — doubled twenty.', 'Twenty-twenty.'],
  [3000, 'Three Thousand', 'Rolled 3,000 — I love you 3000.', 'Three millennia.'],
  [4096, 'Four Kilobytes', 'Rolled 4,096 — 2¹² and 64².', '2¹² memory page.'],
  [5280, 'Feet in a Mile', 'Rolled 5,280 — feet in one statute mile.', 'One mile in feet.'],
  [65536, 'Sixteen-Bit Count', 'Rolled 65,536 — 2¹⁶ distinct 16-bit states.', 'Two to the sixteenth.'],
  [9999999, 'Seven Nines', 'Rolled 9,999,999 — seven nines.', 'Seven-digit ceiling.'],
  [100000000, 'One Hundred Million', 'Rolled 100,000,000 — 10⁸.', 'First 9-digit number.'],
];


const ULTRA_RARE_LEGENDS: Array<[number, string, string, string]> = [
  [34, 'Fibonacci Thirty-Four', 'Rolled 34 — F₉ Fibonacci number.', 'Ninth Fibonacci.'],
  [38, 'Roulette Pockets', 'Rolled 38 — American roulette wheel pockets.', 'Double-zero wheel.'],
  [44, 'Magnum Forty-Four', 'Rolled 44 — repdigit forty-four.', 'Two fours.'],
  [45, 'Half Right Angle', 'Rolled 45 — 45° angle and T₉.', 'Half of ninety.'],
  [48, 'Two Days Hours', 'Rolled 48 — hours in two days.', '48-hour marathon.'],
  [63, 'Mersenne Sixty-Three', 'Rolled 63 — 2⁶ − 1.', 'Six 1-bits in binary.'],
  [65, 'Retirement Sixty-Five', 'Rolled 65 — traditional milestone age.', 'Classic milestone.'],
  [75, 'Diamond Jubilee', 'Rolled 75 — three quarters of a century.', '75th anniversary.'],
  [80, 'Around the World', 'Rolled 80 — Jules Verne’s 80 days.', 'Around the world.'],
  [90, 'Right Angle', 'Rolled 90 — 90° perpendicular angle.', 'Quarter turn.'],
  [120, 'Five Factorial', 'Rolled 120 — 5! and T₁₅.', '5! = 120.'],
  [125, 'Five Cubed', 'Rolled 125 — 5³.', 'Cube of five.'],
  [127, 'Signed Byte Max', 'Rolled 127 — 2⁷ − 1 Mersenne prime.', 'Seven 1-bits in binary.'],
  [150, 'Sesquicentennial', 'Rolled 150 — one and a half centuries.', '150 years.'],
  [200, 'HTTP OK', 'Rolled 200 — web request succeeded.', 'Status 200 OK.'],
  [240, 'Highly Composite 240', 'Rolled 240 — 20 divisors.', 'Twenty divisors.'],
  [318, '24-Bit? No, 318', 'Rolled 318 — 6 × 53.', 'Three-eighteen.'],
  [330, 'Sum of Cubes? 330', 'Rolled 330 — C(11,4) tetrahedral.', 'Binomial C(11,4).'],
  [401, 'HTTP Unauthorized', 'Rolled 401 — authentication required.', 'Status 401.'],
  [502, 'Bad Gateway', 'Rolled 502 — upstream proxy error.', 'Status 502.'],
  [503, 'Service Unavailable', 'Rolled 503 — server overloaded.', 'Status 503.'],
  [511, 'Nine-Bit Mask', 'Rolled 511 — 2⁹ − 1.', 'Nine 1-bits in binary.'],
  [640, 'Enough For Anybody', 'Rolled 640 — classic 640K memory lore.', '640K lore.'],
  [747, 'Jumbo Jet', 'Rolled 747 — Queen of the Skies.', 'Boeing 747.'],
  [768, 'Three-Quarter K', 'Rolled 768 — 3 × 256.', 'XGA height.'],
  [864, 'Solar Seconds / 100', 'Rolled 864 — 86,400 / 100.', '2⁵ × 3³.'],
  [1023, 'Ten-Bit Mask', 'Rolled 1,023 — 2¹⁰ − 1.', 'Ten 1-bits in binary.'],
  [1600, 'Pennsylvania Ave', 'Rolled 1,600 — 40².', 'Forty squared.'],
  [2047, 'Eleven-Bit Mask', 'Rolled 2,047 — 2¹¹ − 1 (smallest composite Mersenne).', '23 × 89.'],
  [4095, 'Twelve-Bit Mask', 'Rolled 4,095 — 2¹² − 1 (0xFFF).', 'Twelve 1-bits.'],
];

export const EXTENDED_BADGES: InternalBadgeDef[] = [
  ...ULTRA_RARE_LEGENDS.map(([t, n, d, h]) => b(`legend-u-${t}`, n, 'special', 1, d, h, (x) => x === t, 'cultural')),
  ...MORE_LEGENDS.map(([t, n, d, h]) => b(`legend-m-${t}`, n, 'special', 1, d, h, (x) => x === t, 'cultural')),
  ...EXTRA_LEGEND_BADGES,

  // ===== PRIME & MODULAR RESONANCES (40) =====
  b('prime-twin-low', 'Twin Prime (Lower)', 'number-theory', 3424506, 'Both n and n+2 are prime.', 'Prime with a prime two steps ahead.', (n, a) => a.isPrime && n + 2 <= 999_999_999 && isPrime(n + 2), 'prime'),
  b('prime-twin-high', 'Twin Prime (Upper)', 'number-theory', 3424506, 'Both n and n−2 are prime.', 'Prime with a prime two steps behind.', (n, a) => a.isPrime && n >= 5 && isPrime(n - 2), 'prime'),
  b('prime-cousin', 'Cousin Prime', 'number-theory', 3420000, 'Both n and n+4 are prime.', 'Prime separated by four from another prime.', (n, a) => a.isPrime && n + 4 <= 999_999_999 && isPrime(n + 4), 'prime'),
  b('prime-sexy', 'Sexy Prime', 'number-theory', 6840000, 'Both n and n+6 are prime.', 'Prime six steps below its partner.', (n, a) => a.isPrime && n + 6 <= 999_999_999 && isPrime(n + 6), 'prime'),
  b('prime-sophie', 'Sophie Germain Prime', 'number-theory', 2380000, 'Both n and 2n+1 are prime.', 'Doubling plus one stays prime.', (n, a) => a.isPrime && isPrime(2 * n + 1), 'prime'),
  b('prime-safe', 'Safe Prime', 'number-theory', 1250000, 'Both n and (n−1)/2 are prime.', 'Halving minus one stays prime.', (n, a) => a.isPrime && n >= 5 && (n - 1) % 2 === 0 && isPrime((n - 1) / 2), 'prime'),
  b('prime-mod4-1', 'Pythagorean Prime', 'number-theory', 25420000, 'Prime congruent to 1 mod 4 (sum of two squares).', 'Prime expressible as a² + b².', (n, a) => a.isPrime && n % 4 === 1, 'prime'),
  b('prime-mod4-3', 'Gaussian Prime', 'number-theory', 25427000, 'Prime congruent to 3 mod 4.', 'Inert prime in Gaussian integers.', (n, a) => a.isPrime && n % 4 === 3, 'prime'),
  b('prime-mod10-1', 'Unit-One Prime', 'number-theory', 12710000, 'Prime ending in digit 1.', 'Prime whose final digit is 1.', (n, a) => a.isPrime && n % 10 === 1, 'prime'),
  b('prime-mod10-3', 'Unit-Three Prime', 'number-theory', 12710000, 'Prime ending in digit 3.', 'Prime whose final digit is 3.', (n, a) => a.isPrime && n % 10 === 3, 'prime'),
  b('prime-mod10-7', 'Unit-Seven Prime', 'number-theory', 12710000, 'Prime ending in digit 7.', 'Prime whose final digit is 7.', (n, a) => a.isPrime && n % 10 === 7, 'prime'),
  b('prime-mod10-9', 'Unit-Nine Prime', 'number-theory', 12710000, 'Prime ending in digit 9.', 'Prime whose final digit is 9.', (n, a) => a.isPrime && n % 10 === 9, 'prime'),
  b('prime-tail-3', 'Prime-Tailed Prime', 'number-theory', 12700000, 'n is prime and its last 3 digits form a prime.', 'Prime ending in a 3-digit prime.', (n, a) => a.isPrime && n >= 1000 && isPrime(n % 1000), 'prime'),
  b('prime-head-3', 'Prime-Headed Prime', 'number-theory', 9500000, 'n is prime and its first 3 digits form a prime.', 'Prime opening with a 3-digit prime.', (_n, a) => a.isPrime && a.digitCount >= 4 && isPrime(Number(a.digits.slice(0, 3))), 'prime'),
  b('prime-sum-prime', 'Additive Prime', 'number-theory', 13500000, 'Both n and its digit sum are prime.', 'Prime with a prime digit sum.', (_n, a) => a.isPrime && isPrime(a.digitSum), 'prime'),
  b('prime-emirp-like', 'Reversible Prime', 'number-theory', 2800000, 'n is prime and its digit reversal is also prime.', 'Prime forwards and backwards.', (_n, a) => a.isPrime && isPrime(Number(a.digits.split('').reverse().join(''))), 'prime'),
  b('prime-plus1-pow2', 'Near Power-of-Two Prime', 'number-theory', 18, 'Prime within ±1 of a power of 2.', 'Mersenne or Fermat neighbor prime.', (n, a) => a.isPrime && (((n + 1) & n) === 0 || ((n - 1) & (n - 2)) === 0), 'prime'),
  b('semiprime-square', 'Square of a Prime', 'number-theory', 3401, 'Equals p² for some prime p.', 'Exactly three divisors.', (_n, a) => a.divisorCount === 3, 'square'),
  b('cube-of-prime', 'Cube of a Prime', 'number-theory', 168, 'Equals p³ for some prime p.', 'Exactly four divisors, all powers of p.', (_n, a) => a.primeFactors.length === 1 && a.primeFactors[0].exponent === 3, 'cube'),
  b('fourth-of-prime', 'Fourth Power of Prime', 'number-theory', 40, 'Equals p⁴ for some prime p.', 'Five divisors from a single prime.', (_n, a) => a.primeFactors.length === 1 && a.primeFactors[0].exponent === 4, 'power'),
  b('div-count-2', 'Exact Two Divisors', 'number-theory', 50847534, 'Has exactly 2 positive divisors (prime).', 'Only 1 and itself.', (_n, a) => a.divisorCount === 2, 'prime'),
  b('div-count-4', 'Quartet of Divisors', 'number-theory', 110000000, 'Has exactly 4 positive divisors.', 'Product of two distinct primes or p³.', (_n, a) => a.divisorCount === 4, 'divisibility'),
  b('div-count-6', 'Sextet of Divisors', 'number-theory', 38000000, 'Has exactly 6 positive divisors.', 'Six factors exactly.', (_n, a) => a.divisorCount === 6, 'divisibility'),
  b('div-count-8', 'Octet of Divisors', 'number-theory', 95000000, 'Has exactly 8 positive divisors.', 'Eight factors exactly.', (_n, a) => a.divisorCount === 8, 'divisibility'),
  b('div-count-12', 'Dozen Divisors', 'number-theory', 55000000, 'Has exactly 12 positive divisors.', 'Twelve factors exactly.', (_n, a) => a.divisorCount === 12, 'divisibility'),
  b('div-count-ge-64', 'Factor Rich (64+)', 'number-theory', 12000000, 'Has 64 or more positive divisors.', 'Packed with factors (≥ 64).', (_n, a) => a.divisorCount >= 64, 'divisibility'),
  b('div-count-ge-128', 'Factor Titan (128+)', 'number-theory', 1600000, 'Has 128 or more positive divisors.', 'Over a hundred twenty-eight divisors.', (_n, a) => a.divisorCount >= 128, 'divisibility'),
  b('div-count-prime', 'Prime Divisor Count', 'number-theory', 75000000, 'The number of divisors d(n) is prime.', 'Count of factors is itself prime.', (_n, a) => isPrime(a.divisorCount), 'divisibility'),
  b('aliquot-abundant', 'Abundant Integer', 'number-theory', 247500000, 'Sum of proper divisors exceeds n.', 'Richer than the sum of its parts.', (n, a) => n > 0 && a.properDivisorSum > n, 'divisibility'),
  b('aliquot-prime-sum', 'Prime Aliquot Sum', 'number-theory', 68000000, 'Sum of proper divisors is prime.', 'Proper divisors add up to a prime.', (n, a) => n > 2 && isPrime(a.properDivisorSum), 'divisibility'),
  b('mod-99', 'Ninety-Nine Multiple', 'number-theory', 10101010, 'Divisible by 99 (9 × 11).', 'Clean multiple of 99.', (n) => n > 0 && n % 99 === 0, 'divisibility'),
  b('mod-101', 'One-Oh-One Multiple', 'number-theory', 9900990, 'Divisible by 101.', 'Clean multiple of 101.', (n) => n > 0 && n % 101 === 0, 'divisibility'),
  b('mod-111', 'Repunit-3 Multiple', 'number-theory', 9009009, 'Divisible by 111 (3 × 37).', 'Clean multiple of 111.', (n) => n > 0 && n % 111 === 0, 'divisibility'),
  b('mod-144', 'Gross Multiple', 'number-theory', 6944444, 'Divisible by 144 (12²).', 'Clean multiple of a gross.', (n) => n > 0 && n % 144 === 0, 'divisibility'),
  b('mod-360', 'Circle Multiple', 'number-theory', 2777777, 'Divisible by 360.', 'Full-circle multiple.', (n) => n > 0 && n % 360 === 0, 'divisibility'),
  b('mod-420', 'Primorial-7 Multiple', 'number-theory', 2380952, 'Divisible by 420 (2²·3·5·7).', 'Divisible by 1..7 LCM/2.', (n) => n > 0 && n % 420 === 0, 'divisibility'),
  b('mod-777', 'Lucky-777 Multiple', 'number-theory', 1287001, 'Divisible by 777.', 'Multiple of triple seven.', (n) => n > 0 && n % 777 === 0, 'divisibility'),
  b('mod-1001', 'Scheherazade Multiple', 'number-theory', 999000, 'Divisible by 1,001 (7 × 11 × 13).', 'Multiple of 7 × 11 × 13.', (n) => n > 0 && n % 1001 === 0, 'divisibility'),
  b('mod-1337', 'Leet Multiple', 'number-theory', 747943, 'Divisible by 1,337.', 'Multiple of 1337.', (n) => n > 0 && n % 1337 === 0, 'divisibility'),
  b('mod-2520', 'Ten-Factorial LCM', 'number-theory', 396825, 'Divisible by 2,520 (LCM of 1..10).', 'Divisible by every integer 1 to 10.', (n) => n > 0 && n % 2520 === 0, 'divisibility'),

  // ===== DIGIT GEOMETRY, FREQUENCY & POKER PATTERNS (55) =====
  b('no-zero-digit', 'Zero-Free', 'digits', 387420489, 'Contains no digit 0 anywhere.', 'Not a single zero.', (_n, a) => !a.digits.includes('0'), 'digitsum'),
  b('no-nine-digit', 'Nine-Free', 'digits', 387420489, 'Contains no digit 9 anywhere.', 'Not a single nine.', (_n, a) => !a.digits.includes('9'), 'digitsum'),
  b('all-odd-digits', 'Odd-Digit Purist', 'digits', 1953125, 'Every digit is odd (1, 3, 5, 7, 9).', 'Zero even digits.', (_n, a) => /^[13579]+$/.test(a.digits), 'digitsum'),
  b('all-even-digits', 'Even-Digit Purist', 'digits', 1953125, 'Every digit is even (0, 2, 4, 6, 8).', 'Zero odd digits.', (_n, a) => /^[02468]+$/.test(a.digits), 'digitsum'),
  b('all-prime-digits', 'Prime-Digit Purist', 'digits', 262144, 'Every digit is prime (2, 3, 5, 7).', 'Only {2,3,5,7} allowed.', (_n, a) => {
    for (let i = 0; i < a.digitCount; i++) if (!PRIME_DIGITS.has(a.digits[i])) return false;
    return true;
  }, 'prime'),
  b('all-comp-digits', 'Composite-Digit Purist', 'digits', 262144, 'Every digit is composite (4, 6, 8, 9).', 'Only {4,6,8,9} allowed.', (_n, a) => {
    for (let i = 0; i < a.digitCount; i++) if (!COMPOSITE_DIGITS.has(a.digits[i])) return false;
    return true;
  }, 'composite'),
  b('all-sq-digits', 'Square-Digit Purist', 'digits', 262144, 'Every digit is a square (0, 1, 4, 9).', 'Only {0,1,4,9} allowed.', (_n, a) => {
    for (let i = 0; i < a.digitCount; i++) if (!SQUARE_DIGITS.has(a.digits[i])) return false;
    return true;
  }, 'square'),
  b('all-fib-digits', 'Fibonacci-Digit Purist', 'digits', 10077696, 'Every digit is Fibonacci (0, 1, 2, 3, 5, 8).', 'Only {0,1,2,3,5,8} allowed.', (_n, a) => {
    for (let i = 0; i < a.digitCount; i++) if (!FIB_DIGITS.has(a.digits[i])) return false;
    return true;
  }, 'fibonacci'),
  b('has-four-same', 'Four of a Kind', 'digits', 8400000, 'At least one digit appears 4+ times.', 'Poker four-of-a-kind in digits.', (_n, a) => Math.max(...countsOf(a.digits)) >= 4, 'repdigit'),
  b('has-five-same', 'Five of a Kind', 'digits', 650000, 'At least one digit appears 5+ times.', 'Five matching digits anywhere.', (_n, a) => Math.max(...countsOf(a.digits)) >= 5, 'repdigit'),
  b('has-six-same', 'Six of a Kind', 'digits', 35000, 'At least one digit appears 6+ times.', 'Six matching digits anywhere.', (_n, a) => Math.max(...countsOf(a.digits)) >= 6, 'repdigit'),
  b('has-four-7s', 'Quad Sevens', 'digits', 750000, 'Contains at least four 7s.', 'Four lucky sevens.', (_n, a) => countsOf(a.digits)[7] >= 4, 'repdigit'),
  b('has-four-0s', 'Quad Zeros', 'digits', 750000, 'Contains at least four 0s.', 'Four zeros inside.', (_n, a) => countsOf(a.digits)[0] >= 4, 'repdigit'),
  b('has-four-9s', 'Quad Nines', 'digits', 750000, 'Contains at least four 9s.', 'Four nines inside.', (_n, a) => countsOf(a.digits)[9] >= 4, 'repdigit'),
  b('has-four-1s', 'Quad Ones', 'digits', 750000, 'Contains at least four 1s.', 'Four ones inside.', (_n, a) => countsOf(a.digits)[1] >= 4, 'repdigit'),
  b('two-pair-digits', 'Two Pair Hand', 'digits', 220000000, 'At least two distinct digits appear ≥ 2 times each.', 'Two distinct pairs in digits.', (_n, a) => countsOf(a.digits).filter((c) => c >= 2).length >= 2, 'digitsum'),
  b('three-pair-digits', 'Three Pair Hand', 'digits', 36000000, 'At least three distinct digits appear ≥ 2 times each.', 'Three distinct pairs in digits.', (_n, a) => countsOf(a.digits).filter((c) => c >= 2).length >= 3, 'digitsum'),
  b('full-house-3-2', 'Full House Digits', 'digits', 72000000, 'Contains a digit with count ≥ 3 and another with count ≥ 2.', 'Three-of-a-kind plus a pair.', (_n, a) => {
    const c = countsOf(a.digits).filter((x) => x >= 2).sort((x, y) => y - x);
    return c.length >= 2 && c[0] >= 3;
  }, 'digitsum'),
  b('asc-4-run', 'Four-Step Climb', 'digits', 1400000, 'Contains 4 consecutive +1 digits (e.g., 3456).', 'Four rising digits in a row.', (_n, a) => {
    for (let i = 0; i <= a.digitCount - 4; i++) {
      if (
        a.digits.charCodeAt(i + 1) - a.digits.charCodeAt(i) === 1 &&
        a.digits.charCodeAt(i + 2) - a.digits.charCodeAt(i + 1) === 1 &&
        a.digits.charCodeAt(i + 3) - a.digits.charCodeAt(i + 2) === 1
      ) return true;
    }
    return false;
  }, 'ascending'),
  b('desc-4-run', 'Four-Step Drop', 'digits', 1400000, 'Contains 4 consecutive −1 digits (e.g., 6543).', 'Four falling digits in a row.', (_n, a) => {
    for (let i = 0; i <= a.digitCount - 4; i++) {
      if (
        a.digits.charCodeAt(i + 1) - a.digits.charCodeAt(i) === -1 &&
        a.digits.charCodeAt(i + 2) - a.digits.charCodeAt(i + 1) === -1 &&
        a.digits.charCodeAt(i + 3) - a.digits.charCodeAt(i + 2) === -1
      ) return true;
    }
    return false;
  }, 'descending'),
  b('zigzag-all', 'Pure Sawtooth', 'digits', 48000000, 'Digits strictly alternate up and down across all digits (L ≥ 4).', 'Every step reverses direction.', (_n, a) => {
    if (a.digitCount < 4) return false;
    let prev = a.digits.charCodeAt(1) - a.digits.charCodeAt(0);
    if (prev === 0) return false;
    for (let i = 2; i < a.digitCount; i++) {
      const cur = a.digits.charCodeAt(i) - a.digits.charCodeAt(i - 1);
      if (cur === 0 || (cur > 0) === (prev > 0)) return false;
      prev = cur;
    }
    return true;
  }, 'alternating'),
  b('mirror-outer-2', 'Double Bookends', 'digits', 9900000, 'First 2 digits mirror the last 2 digits (L ≥ 4).', 'AB...BA edge symmetry.', (_n, a) => a.digitCount >= 4 && a.digits[0] === a.digits[a.digitCount - 1] && a.digits[1] === a.digits[a.digitCount - 2], 'palindrome'),
  b('mirror-outer-3', 'Triple Bookends', 'digits', 990000, 'First 3 digits mirror the last 3 digits (L ≥ 6).', 'ABC...CBA edge symmetry.', (_n, a) => a.digitCount >= 6 && a.digits[0] === a.digits[a.digitCount - 1] && a.digits[1] === a.digits[a.digitCount - 2] && a.digits[2] === a.digits[a.digitCount - 3], 'palindrome'),
  b('echo-pair-edges', 'Echoing Ends', 'digits', 9900000, 'First 2 digits equal last 2 digits in order (L ≥ 4).', 'AB...AB framing.', (_n, a) => a.digitCount >= 4 && a.digits.slice(0, 2) === a.digits.slice(-2), 'palindrome'),
  b('echo-trio-edges', 'Echoing Triplets', 'digits', 990000, 'First 3 digits equal last 3 digits in order (L ≥ 6).', 'ABC...ABC framing.', (_n, a) => a.digitCount >= 6 && a.digits.slice(0, 3) === a.digits.slice(-3), 'palindrome'),
  b('repeat-half-exact', 'Twin Halves', 'digits', 99990, 'Even-length number whose first half equals its second half.', 'XY = XX.', (_n, a) => {
    if (a.digitCount < 2 || a.digitCount % 2 !== 0) return false;
    const h = a.digitCount / 2;
    return a.digits.slice(0, h) === a.digits.slice(h);
  }, 'palindrome'),
  b('range-le-3', 'Tight Digit Span (≤ 3)', 'digits', 14000000, 'Max digit minus min digit is ≤ 3.', 'All digits sit within a 3-step band.', (_n, a) => {
    let mn = 9;
    let mx = 0;
    for (let i = 0; i < a.digitCount; i++) {
      const d = a.digits.charCodeAt(i) - 48;
      if (d < mn) mn = d;
      if (d > mx) mx = d;
    }
    return mx - mn <= 3;
  }, 'digitsum'),
  b('range-eq-9', 'Full 0-to-9 Span', 'digits', 387000000, 'Contains both digit 0 and digit 9.', 'Touches both extremes 0 and 9.', (_n, a) => a.digits.includes('0') && a.digits.includes('9'), 'digitsum'),
  b('ends-000', 'Triple Zero Tail', 'digits', 999999, 'Ends in 000 (divisible by 1,000).', 'Three trailing zeros.', (n) => n >= 1000 && n % 1000 === 0, 'divisibility'),
  b('ends-777', 'Triple Seven Tail', 'digits', 1000000, 'Ends in 777.', 'Lucky 777 finish.', (n) => n % 1000 === 777, 'cultural'),
  b('ends-666', 'Beast Tail', 'digits', 1000000, 'Ends in 666.', 'Ends in three sixes.', (n) => n % 1000 === 666, 'anomaly'),
  b('ends-420', '420 Tail', 'digits', 1000000, 'Ends in 420.', 'Ends in 420.', (n) => n % 1000 === 420, 'cultural'),
  b('ends-1337', 'Leet Tail', 'digits', 100000, 'Ends in 1337.', 'Ends in 1337.', (n) => n % 10000 === 1337, 'cultural'),
  b('ends-42', 'Answer Tail', 'digits', 10000000, 'Ends in 42.', 'Ends in the Ultimate Answer.', (n) => n % 100 === 42, 'cultural'),
  b('ends-69', 'Sixty-Nine Tail', 'digits', 10000000, 'Ends in 69.', 'Ends in 69.', (n) => n % 100 === 69, 'cultural'),
  b('starts-777', 'Triple Seven Opener', 'digits', 1111111, 'Starts with 777.', 'Opens with 777.', (_n, a) => a.digits.startsWith('777'), 'cultural'),
  b('starts-42', 'Answer Opener', 'digits', 11111111, 'Starts with 42.', 'Opens with 42.', (_n, a) => a.digits.startsWith('42'), 'cultural'),
  b('starts-314', 'Pi Opener', 'digits', 1111111, 'Starts with 314.', 'Opens like π.', (_n, a) => a.digits.startsWith('314'), 'constant'),
  b('starts-271', 'Euler Opener', 'digits', 1111111, 'Starts with 271.', 'Opens like e.', (_n, a) => a.digits.startsWith('271'), 'constant'),
  b('starts-161', 'Phi Opener', 'digits', 1111111, 'Starts with 161.', 'Opens like φ.', (_n, a) => a.digits.startsWith('161'), 'constant'),
  b('has-420-sub', 'Hidden 420', 'digits', 6900000, 'Decimal digits contain substring "420".', '420 hides inside.', (_n, a) => a.digits.includes('420'), 'cultural'),
  b('has-666-sub', 'Hidden 666', 'digits', 6900000, 'Decimal digits contain substring "666".', '666 hides inside.', (_n, a) => a.digits.includes('666'), 'anomaly'),
  b('has-777-sub', 'Hidden 777', 'digits', 6900000, 'Decimal digits contain substring "777".', '777 hides inside.', (_n, a) => a.digits.includes('777'), 'cultural'),
  b('has-1337-sub', 'Hidden 1337', 'digits', 600000, 'Decimal digits contain substring "1337".', '1337 hides inside.', (_n, a) => a.digits.includes('1337'), 'cultural'),
  b('has-404-sub', 'Hidden 404', 'digits', 6900000, 'Decimal digits contain substring "404".', '404 hides inside.', (_n, a) => a.digits.includes('404'), 'cultural'),
  b('has-911-sub', 'Hidden 911', 'digits', 6900000, 'Decimal digits contain substring "911".', '911 hides inside.', (_n, a) => a.digits.includes('911'), 'cultural'),
  b('has-007-sub', 'Secret Agent 007', 'digits', 6900000, 'Decimal digits contain substring "007".', 'License to roll.', (_n, a) => a.digits.includes('007'), 'cultural'),
  b('has-808-sub', 'Hidden 808', 'digits', 6900000, 'Decimal digits contain substring "808".', '808 bassline inside.', (_n, a) => a.digits.includes('808'), 'cultural'),
  b('distinct-eq-3', 'Tri-Digit Palette', 'digits', 4300000, 'Uses exactly 3 distinct digits.', 'Three unique symbols.', (_n, a) => a.distinctDigits === 3, 'digitsum'),
  b('distinct-eq-4', 'Quad-Digit Palette', 'digits', 43000000, 'Uses exactly 4 distinct digits.', 'Four unique symbols.', (_n, a) => a.distinctDigits === 4, 'digitsum'),
  b('distinct-eq-5', 'Pent-Digit Palette', 'digits', 180000000, 'Uses exactly 5 distinct digits.', 'Five unique symbols.', (_n, a) => a.distinctDigits === 5, 'digitsum'),
  b('distinct-eq-6', 'Hex-Digit Palette', 'digits', 330000000, 'Uses exactly 6 distinct digits.', 'Six unique symbols.', (_n, a) => a.distinctDigits === 6, 'digitsum'),
  b('distinct-eq-7', 'Sept-Digit Palette', 'digits', 260000000, 'Uses exactly 7 distinct digits.', 'Seven unique symbols.', (_n, a) => a.distinctDigits === 7, 'digitsum'),
  b('distinct-eq-8', 'Oct-Digit Palette', 'digits', 60400000, 'Uses exactly 8 distinct digits.', 'Eight unique symbols.', (_n, a) => a.distinctDigits === 8, 'digitsum'),
  b('len-le-6', 'Sub-Millionaire', 'digits', 1000000, 'Fewer than 7 digits (n < 1,000,000).', 'Compact six digits or less.', (n) => n < 1_000_000, 'anomaly'),

  // ===== CROSS-BASE, BITWISE & CHECKSUM PATTERNS (45) =====
  b('popcount-eq-1', 'Single-Bit Power', 'special', 30, 'Binary has exactly one 1-bit (power of 2).', 'One lonely bit.', (n) => n > 0 && popcount(n) === 1, 'binary'),
  b('popcount-eq-2', 'Dual-Bit Sum', 'special', 435, 'Binary has exactly two 1-bits (2ᵃ + 2ᵇ).', 'Two bits lit.', (n) => popcount(n) === 2, 'binary'),
  b('popcount-eq-3', 'Tri-Bit Sum', 'special', 4060, 'Binary has exactly three 1-bits.', 'Three bits lit.', (n) => popcount(n) === 3, 'binary'),
  b('popcount-eq-8', 'Byte-Weight Eight', 'special', 5850000, 'Binary has exactly 8 one-bits.', 'One byte of set bits.', (n) => popcount(n) === 8, 'binary'),
  b('popcount-eq-15', 'Mid-Popcount 15', 'special', 155000000, 'Binary has exactly 15 one-bits.', 'Fifteen active bits.', (n) => popcount(n) === 15, 'binary'),
  b('popcount-ge-24', 'Bitwise Overload (24+)', 'special', 480000, 'Binary has 24 or more 1-bits.', 'At least twenty-four bits lit.', (n) => popcount(n) >= 24, 'binary'),
  b('popcount-prime', 'Prime Bit-Weight', 'special', 390000000, 'Number of 1-bits in binary is prime.', 'Binary Hamming weight is prime.', (n) => isPrime(popcount(n)), 'binary'),
  b('bin-pal', 'Binary Palindrome', 'special', 10922, 'Base-2 representation is a palindrome.', 'Reads the same in reverse binary.', (_n, a) => isPal(a.binary), 'binary'),
  b('bin-no-adj-1s', 'Sparse Fibbinary', 'special', 2178309, 'Binary contains no adjacent 1-bits ("11").', 'No two 1-bits touch.', (_n, a) => !a.binary.includes('11'), 'binary'),
  b('bin-no-adj-0s', 'Dense Binary', 'special', 2178309, 'Binary contains no adjacent 0-bits ("00").', 'No two 0-bits touch.', (_n, a) => !a.binary.includes('00'), 'binary'),
  b('bin-ends-0000', '16-Byte Aligned', 'special', 62500000, 'Binary ends in 0000 (divisible by 16).', 'Four trailing binary zeros.', (n) => n > 0 && (n & 15) === 0, 'binary'),
  b('bin-ends-1111', 'Low-Nibble Full', 'special', 62500000, 'Binary ends in 1111 (n ≡ 15 mod 16).', 'Four trailing binary ones.', (n) => (n & 15) === 15, 'binary'),
  b('hex-pal', 'Hexadecimal Palindrome', 'special', 127744, 'Base-16 representation is a palindrome.', 'Reads the same in reverse hex.', (_n, a) => a.hex.length >= 2 && isPal(a.hex), 'hex'),
  b('hex-all-letters', 'Pure Alpha Hex', 'special', 326592, 'Hex representation uses only letters A–F.', 'No digits 0–9 in hex.', (_n, a) => /^[A-F]+$/.test(a.hex), 'hex'),
  b('hex-all-digits', 'Decimal-Looking Hex', 'special', 10000000, 'Hex representation uses only digits 0–9.', 'No letters A–F in hex.', (_n, a) => /^[0-9]+$/.test(a.hex), 'hex'),
  b('hex-has-cafe-dead', 'Hex Café / Beef / Dead', 'special', 480000, 'Hex string contains DEAD, BEEF, CAFE, or CODE.', 'Classic hex word inside.', (_n, a) => /(DEAD|BEEF|CAFE|C0DE|BABE|FEED|FACE)/.test(a.hex), 'hex'),
  b('hex-ends-ff', 'FF-Terminated Hex', 'special', 3906250, 'Hex ends in FF (n ≡ 255 mod 256).', 'Byte-max ending.', (n) => (n & 255) === 255, 'hex'),
  b('hex-ends-00', 'Byte-Aligned Hex', 'special', 3906250, 'Hex ends in 00 (divisible by 256).', 'Clean 256-byte boundary.', (n) => n > 0 && (n & 255) === 0, 'hex'),
  b('oct-pal', 'Octal Palindrome', 'special', 65536, 'Base-8 representation is a palindrome.', 'Reads the same in reverse octal.', (n) => n >= 8 && isPal(n.toString(8)), 'binary'),
  b('oct-repdigit', 'Octal Repdigit', 'special', 63, 'Base-8 representation (≥ 2 digits) uses one repeated digit.', 'Uniform digits in base 8.', (n) => {
    const o = n.toString(8);
    return o.length >= 2 && /^([0-7])\1+$/.test(o);
  }, 'binary'),
  b('b36-pal', 'Base-36 Palindrome', 'special', 129600, 'Base-36 representation (≥ 2 chars) is a palindrome.', 'Alphanumeric palindrome in base 36.', (n) => {
    const s = n.toString(36);
    return s.length >= 2 && isPal(s);
  }, 'hex'),
  b('luhn-checksum', 'Luhn Card Valid', 'special', 100000000, 'Passes the Luhn mod-10 credit-card checksum.', 'Valid Luhn check digit.', (_n, a) => luhnValid(a.digits), 'lock'),
  b('mod11-check', 'ISBN-11 Weighted Check', 'special', 90909090, 'Weighted digit sum Σ(i·dᵢ) ≡ 0 mod 11.', 'Passes weighted mod-11 check.', (_n, a) => {
    let s = 0;
    for (let i = 0; i < a.digitCount; i++) s += (i + 1) * (a.digits.charCodeAt(i) - 48);
    return s % 11 === 0;
  }, 'lock'),
  b('droot-1', 'Digital Root 1', 'digits', 111111111, 'Iterated digit sum reduces to 1.', 'Digital root = 1.', (n) => digitalRoot(n) === 1, 'digitsum'),
  b('droot-2', 'Digital Root 2', 'digits', 111111111, 'Iterated digit sum reduces to 2.', 'Digital root = 2.', (n) => digitalRoot(n) === 2, 'digitsum'),
  b('droot-3', 'Digital Root 3', 'digits', 111111111, 'Iterated digit sum reduces to 3.', 'Digital root = 3.', (n) => digitalRoot(n) === 3, 'digitsum'),
  b('droot-4', 'Digital Root 4', 'digits', 111111111, 'Iterated digit sum reduces to 4.', 'Digital root = 4.', (n) => digitalRoot(n) === 4, 'digitsum'),
  b('droot-5', 'Digital Root 5', 'digits', 111111111, 'Iterated digit sum reduces to 5.', 'Digital root = 5.', (n) => digitalRoot(n) === 5, 'digitsum'),
  b('droot-6', 'Digital Root 6', 'digits', 111111111, 'Iterated digit sum reduces to 6.', 'Digital root = 6.', (n) => digitalRoot(n) === 6, 'digitsum'),
  b('droot-7', 'Digital Root 7', 'digits', 111111111, 'Iterated digit sum reduces to 7.', 'Digital root = 7.', (n) => digitalRoot(n) === 7, 'digitsum'),
  b('droot-8', 'Digital Root 8', 'digits', 111111111, 'Iterated digit sum reduces to 8.', 'Digital root = 8.', (n) => digitalRoot(n) === 8, 'digitsum'),
  b('droot-9', 'Digital Root 9', 'digits', 111111111, 'Iterated digit sum reduces to 9 (divisible by 9).', 'Digital root = 9.', (n) => digitalRoot(n) === 9, 'digitsum'),
  b('niven-twice', 'Double Harshad', 'math', 28000000, 'n is Harshad and n / digitSum(n) is also Harshad.', 'Survives two Harshad divisions.', (n, a) => {
    if (n === 0 || n % a.digitSum !== 0) return false;
    const q = n / a.digitSum;
    const qs = digitSumOf(q);
    return qs > 0 && q % qs === 0;
  }, 'divisibility'),
  b('harshad-hex', 'Hex Harshad', 'math', 72000000, 'n is divisible by the sum of its hexadecimal digits.', 'Divisible by its base-16 digit sum.', (n, a) => {
    if (n === 0) return false;
    let hs = 0;
    for (let i = 0; i < a.hex.length; i++) hs += parseInt(a.hex[i], 16);
    return hs > 0 && n % hs === 0;
  }, 'hex'),
  b('harshad-bin', 'Binary Harshad', 'math', 180000000, 'n is divisible by its binary popcount.', 'Divisible by its number of 1-bits.', (n) => n > 0 && n % popcount(n) === 0, 'binary'),
  b('happy-prime', 'Happy Prime', 'math', 7100000, 'Both prime and a Happy number (iterated digit-square sum reaches 1).', 'Prime that reaches 1.', (_n, a) => {
    if (!a.isPrime) return false;
    let x = a.value;
    const seen = new Set<number>();
    while (x !== 1 && !seen.has(x)) {
      seen.add(x);
      let s = 0;
      while (x > 0) { const d = x % 10; s += d * d; x = Math.floor(x / 10); }
      x = s;
    }
    return x === 1;
  }, 'prime'),
  b('sq-sum-prime', 'Prime Digit-Squares', 'digits', 175000000, 'Sum of squared digits Σdᵢ² is prime.', 'Squared digits sum to a prime.', (_n, a) => isPrime(digitSqSum(a.digits)), 'prime'),
  b('sq-sum-square', 'Pythagorean Digit-Squares', 'digits', 42000000, 'Sum of squared digits Σdᵢ² is a perfect square.', 'Squared digits sum to a square.', (_n, a) => SMALL_SQUARES.has(digitSqSum(a.digits)), 'square'),
  b('cube-sum-prime', 'Prime Digit-Cubes', 'digits', 110000000, 'Sum of cubed digits Σdᵢ³ is prime.', 'Cubed digits sum to a prime.', (_n, a) => isPrime(digitCubeSum(a.digits)), 'cube'),
  b('dsum-eq-9', 'Digit Sum 9', 'digits', 75000, 'Digits sum to exactly 9.', 'Sums to 9.', (_n, a) => a.digitSum === 9, 'digitsum'),
  b('dsum-eq-18', 'Digit Sum 18', 'digits', 3200000, 'Digits sum to exactly 18.', 'Sums to 18.', (_n, a) => a.digitSum === 18, 'digitsum'),
  b('dsum-eq-21', 'Blackjack Digit Sum', 'digits', 7200000, 'Digits sum to exactly 21.', 'Digits hit 21.', (_n, a) => a.digitSum === 21, 'digitsum'),
  b('dsum-eq-27', 'Digit Sum 27', 'digits', 22000000, 'Digits sum to exactly 27 (3³).', 'Sums to 3³.', (_n, a) => a.digitSum === 27, 'digitsum'),
  b('dsum-eq-37', 'Prime-Sum 37', 'digits', 44000000, 'Digits sum to exactly 37.', 'Sums to 37.', (_n, a) => a.digitSum === 37, 'digitsum'),
  b('dsum-eq-42', 'Answer Digit Sum', 'digits', 45000000, 'Digits sum to exactly 42.', 'Digits add up to 42.', (_n, a) => a.digitSum === 42, 'cultural'),

  // ===== ARITHMETIC & STRUCTURAL SYNERGIES (45) =====
  b('dsum-eq-45', '45-Sum Harmony', 'digits', 42000000, 'Digits sum to 45 (T₉ = 0+1+...+9).', 'Digits sum to 45.', (_n, a) => a.digitSum === 45, 'digitsum'),
  b('dsum-eq-64', 'Octave-64 Digit Sum', 'digits', 1800000, 'Digits sum to 64 (2⁶ = 4³ = 8²).', 'Digits sum to 64.', (_n, a) => a.digitSum === 64, 'digitsum'),
  b('dsum-eq-69', 'Sixty-Nine Digit Sum', 'digits', 250000, 'Digits sum to 69.', 'Digits add up to 69.', (_n, a) => a.digitSum === 69, 'cultural'),
  b('dsum-eq-73', 'Sheldon Digit Sum', 'digits', 24000, 'Digits sum to 73.', 'Digits add up to 73.', (_n, a) => a.digitSum === 73, 'prime'),
  b('dsum-eq-77', 'Lucky-77 Digit Sum', 'digits', 750, 'Digits sum to 77.', 'Digits add up to 77.', (_n, a) => a.digitSum === 77, 'cultural'),
  b('alt-sum-zero', 'Alternating Sum Zero', 'digits', 90909090, 'Alternating digit sum d₀−d₁+d₂−... equals 0 (divisible by 11).', 'Even and odd positions balance.', (_n, a) => {
    let s = 0;
    for (let i = 0; i < a.digitCount; i++) s += (i % 2 === 0 ? 1 : -1) * (a.digits.charCodeAt(i) - 48);
    return s === 0;
  }, 'alternating'),
  b('alt-sum-div11', 'Eleven-Balance', 'digits', 90909090, 'Divisible by 11.', 'Clean multiple of 11.', (n) => n > 0 && n % 11 === 0, 'divisibility'),
  b('even-pos-eq-odd-pos', 'Positional Parity Sum', 'digits', 44000000, 'Sum of digits at even indices equals sum at odd indices.', 'Alternating index sums match.', (_n, a) => {
    if (a.digitCount < 2) return false;
    let e = 0;
    let o = 0;
    for (let i = 0; i < a.digitCount; i++) {
      const d = a.digits.charCodeAt(i) - 48;
      if (i % 2 === 0) e += d;
      else o += d;
    }
    return e === o;
  }, 'alternating'),
  b('first-eq-sum-rest', 'Head Equals Tail Sum', 'digits', 2200000, 'First digit equals the sum of all remaining digits (L ≥ 2).', 'Lead digit carries the rest.', (_n, a) => a.digitCount >= 2 && a.digits.charCodeAt(0) - 48 === a.digitSum - (a.digits.charCodeAt(0) - 48), 'digitsum'),
  b('last-eq-sum-rest', 'Tail Equals Head Sum', 'digits', 2200000, 'Last digit equals the sum of all preceding digits (L ≥ 2).', 'Final digit totals the rest.', (_n, a) => a.digitCount >= 2 && a.digits.charCodeAt(a.digitCount - 1) - 48 === a.digitSum - (a.digits.charCodeAt(a.digitCount - 1) - 48), 'digitsum'),
  b('mid-eq-ends-sum', 'Center Keystone', 'digits', 24000000, 'Odd-length number where center digit equals first + last digit.', 'Middle digit = first + last.', (_n, a) => a.digitCount >= 3 && a.digitCount % 2 === 1 && (a.digits.charCodeAt(Math.floor(a.digitCount / 2)) - 48) === (a.digits.charCodeAt(0) - 48) + (a.digits.charCodeAt(a.digitCount - 1) - 48), 'digitsum'),
  b('outer-prod-eq-mid', 'Bookend Product Center', 'digits', 18000000, 'Odd-length number where center digit equals first × last digit.', 'Middle digit = first × last.', (_n, a) => a.digitCount >= 3 && a.digitCount % 2 === 1 && (a.digits.charCodeAt(Math.floor(a.digitCount / 2)) - 48) === (a.digits.charCodeAt(0) - 48) * (a.digits.charCodeAt(a.digitCount - 1) - 48), 'digitsum'),
  b('mod-digit-sum-0', 'Harshad Divisor', 'math', 107000000, 'n > 0 is divisible by its own digit sum.', 'Divisible by its digit sum.', (n, a) => n > 0 && n % a.digitSum === 0, 'divisibility'),
  b('mod-distinct-0', 'Palette-Divisible', 'math', 240000000, 'n > 0 is divisible by its count of distinct digits.', 'Divisible by its unique digit count.', (n, a) => n > 0 && n % a.distinctDigits === 0, 'divisibility'),
  b('mod-len-0', 'Length-Divisible', 'math', 111111111, 'n > 0 is divisible by its decimal digit length.', 'Divisible by its digit count.', (n, a) => n > 0 && n % a.digitCount === 0, 'divisibility'),
  b('sum-eq-len', 'Sum Matches Length', 'digits', 120000, 'Digit sum equals its decimal digit count.', 'Sum of digits = number of digits.', (n, a) => n > 0 && a.digitSum === a.digitCount, 'digitsum'),
  b('sum-eq-2x-len', 'Double-Length Sum', 'digits', 2800000, 'Digit sum equals twice its decimal digit count.', 'Sum of digits = 2 × length.', (_n, a) => a.digitSum === 2 * a.digitCount, 'digitsum'),
  b('sum-eq-3x-len', 'Triple-Length Sum', 'digits', 15000000, 'Digit sum equals 3× its decimal digit count.', 'Average digit is exactly 3.', (_n, a) => a.digitSum === 3 * a.digitCount, 'digitsum'),
  b('sum-eq-5x-len', 'Midpoint-Five Average', 'digits', 45000000, 'Digit sum equals 5× its decimal digit count.', 'Average digit is exactly 5.', (_n, a) => a.digitSum === 5 * a.digitCount, 'digitsum'),
  b('sum-eq-7x-len', 'High-Seven Average', 'digits', 5000000, 'Digit sum equals 7× its decimal digit count.', 'Average digit is exactly 7.', (_n, a) => a.digitSum === 7 * a.digitCount, 'digitsum'),
  b('prime-plus-rev-prime', 'Symmetric Prime Sum', 'number-theory', 50000000, 'n + reverse(n) is a prime number.', 'Adding its mirror produces a prime.', (n, a) => {
    const rev = Number(a.digits.split('').reverse().join(''));
    return isPrime(n + rev);
  }, 'prime'),
  b('diff-rev-div99', 'Mirror-Diff 99', 'math', 100000000, '|n − reverse(n)| is a positive multiple of 99.', 'Difference from mirror is 99×k.', (n, a) => {
    const rev = Number(a.digits.split('').reverse().join(''));
    const diff = Math.abs(n - rev);
    return diff > 0 && diff % 99 === 0;
  }, 'divisibility'),
  b('sq-free-odd', 'Odd Squarefree', 'number-theory', 202642367, 'Odd integer not divisible by any square > 1.', 'Odd and square-free.', (n, a) => n % 2 === 1 && a.primeFactors.every((f) => f.exponent === 1), 'prime'),
  b('powerful-number', 'Powerful Integer', 'number-theory', 68000, 'Every prime factor appears with exponent ≥ 2.', 'No single-exponent prime factors.', (n, a) => n > 1 && a.primeFactors.every((f) => f.exponent >= 2), 'power'),
  b('achilles-number', 'Achilles Number', 'number-theory', 32000, 'Powerful integer that is not a perfect power.', 'Every prime exponent ≥ 2, GCD of exponents = 1.', (n, a) => {
    if (n <= 1 || a.primeFactors.length < 2) return false;
    if (!a.primeFactors.every((f) => f.exponent >= 2)) return false;
    const gcd = (x: number, y: number): number => { while (y) { const t = x % y; x = y; y = t; } return x; };
    let g = a.primeFactors[0].exponent;
    for (let i = 1; i < a.primeFactors.length; i++) g = gcd(g, a.primeFactors[i].exponent);
    return g === 1;
  }, 'power'),
  b('omega-eq-2', 'Exact 2 Prime Factors', 'number-theory', 220000000, 'Has exactly 2 distinct prime factors.', 'Built from two distinct primes.', (_n, a) => a.primeFactors.length === 2, 'prime'),
  b('omega-eq-3', 'Exact 3 Prime Factors', 'number-theory', 300000000, 'Has exactly 3 distinct prime factors.', 'Built from three distinct primes.', (_n, a) => a.primeFactors.length === 3, 'prime'),
  b('omega-eq-4', 'Exact 4 Prime Factors', 'number-theory', 200000000, 'Has exactly 4 distinct prime factors.', 'Built from four distinct primes.', (_n, a) => a.primeFactors.length === 4, 'prime'),
  b('omega-ge-5', '5+ Distinct Primes', 'number-theory', 55000000, 'Has 5 or more distinct prime factors.', 'Five or more distinct prime factors.', (_n, a) => a.primeFactors.length >= 5, 'prime'),
  b('omega-ge-7', '7+ Distinct Primes', 'number-theory', 380000, 'Has 7 or more distinct prime factors.', 'Seven or more distinct prime factors.', (_n, a) => a.primeFactors.length >= 7, 'prime'),
  b('max-prime-factor-le-7', '7-Smooth Integer', 'number-theory', 1100, 'All prime factors are ≤ 7.', 'Only primes 2, 3, 5, 7 divide it.', (n, a) => n > 1 && a.primeFactors.every((f) => f.prime <= 7), 'divisibility'),
  b('max-prime-factor-le-13', '13-Smooth Integer', 'number-theory', 5800, 'All prime factors are ≤ 13.', 'Only primes up to 13 divide it.', (n, a) => n > 1 && a.primeFactors.every((f) => f.prime <= 13), 'divisibility'),
  b('min-prime-factor-ge-101', 'Rough 101+', 'number-theory', 120000000, 'Smallest prime factor is ≥ 101.', 'No prime ≤ 97 divides it.', (n, a) => n > 1 && a.primeFactors[0].prime >= 101, 'prime'),
  b('min-prime-factor-ge-1009', 'Ultra-Rough 1009+', 'number-theory', 75000000, 'Smallest prime factor is ≥ 1,009.', 'No prime < 1,000 divides it.', (n, a) => n > 1 && a.primeFactors[0].prime >= 1009, 'prime'),
  b('max-prime-gt-sqrt', 'Top-Heavy Prime Factor', 'number-theory', 680000000, 'Largest prime factor exceeds √n (and n is composite).', 'Dominated by one large prime.', (n, a) => !a.isPrime && a.primeFactors.length > 0 && a.primeFactors[a.primeFactors.length - 1].prime > Math.sqrt(n), 'prime'),
  b('two-distinct-primes-semi', 'Squarefree Semiprime', 'number-theory', 150000000, 'Product of two distinct primes p × q.', 'Exactly p × q.', (_n, a) => a.primeFactors.length === 2 && a.primeFactors[0].exponent === 1 && a.primeFactors[1].exponent === 1, 'prime'),
  b('sphenic-number', 'Sphenic Number', 'number-theory', 140000000, 'Product of three distinct primes p × q × r.', 'Exactly p × q × r.', (_n, a) => a.primeFactors.length === 3 && a.primeFactors.every((f) => f.exponent === 1), 'prime'),
  b('div-365', 'Solar-Year Multiple', 'number-theory', 2739726, 'Divisible by 365.', 'Exact multiple of 365 days.', (n) => n > 0 && n % 365 === 0, 'divisibility'),
  b('div-86400', 'Day-Seconds Multiple', 'number-theory', 11574, 'Divisible by 86,400 (seconds in a day).', 'Exact multiple of 86,400.', (n) => n > 0 && n % 86400 === 0, 'divisibility'),
  b('adj-diff-const', 'Arithmetic Digit Progression', 'digits', 140, 'Adjacent digits have constant step Δ (L ≥ 3).', 'Digits form an arithmetic sequence.', (_n, a) => {
    if (a.digitCount < 3) return false;
    const step = a.digits.charCodeAt(1) - a.digits.charCodeAt(0);
    for (let i = 2; i < a.digitCount; i++) {
      if (a.digits.charCodeAt(i) - a.digits.charCodeAt(i - 1) !== step) return false;
    }
    return true;
  }, 'ascending'),
  b('no-adj-repeats', 'Stutter-Free Digits', 'digits', 387420489, 'No two adjacent digits are identical.', 'Zero consecutive twin digits.', (_n, a) => {
    for (let i = 1; i < a.digitCount; i++) if (a.digits[i] === a.digits[i - 1]) return false;
    return true;
  }, 'alternating'),
  b('adjacent-pairs-3', 'Triple Twin-Run', 'digits', 18000000, 'Contains at least 3 adjacent identical pairs (e.g., 112233).', 'Three or more twin digit pairs.', (_n, a) => {
    let pairs = 0;
    for (let i = 1; i < a.digitCount; i++) if (a.digits[i] === a.digits[i - 1]) pairs++;
    return pairs >= 3;
  }, 'repdigit'),
  b('first-gt-all-others', 'Kingpin Lead Digit', 'digits', 111111111, 'First digit is strictly greater than every other digit (L ≥ 2).', 'Opening digit rules all others.', (_n, a) => {
    if (a.digitCount < 2) return false;
    const f = a.digits.charCodeAt(0);
    for (let i = 1; i < a.digitCount; i++) if (a.digits.charCodeAt(i) >= f) return false;
    return true;
  }, 'descending'),
  b('last-gt-all-others', 'Anchor Final Digit', 'digits', 111111111, 'Last digit is strictly greater than every preceding digit (L ≥ 2).', 'Final digit rules all others.', (_n, a) => {
    if (a.digitCount < 2) return false;
    const l = a.digits.charCodeAt(a.digitCount - 1);
    for (let i = 0; i < a.digitCount - 1; i++) if (a.digits.charCodeAt(i) >= l) return false;
    return true;
  }, 'ascending'),
  b('palindrome-square-sum', 'Mirror-Sum Digits', 'digits', 45000000, 'First + last == second + second-to-last (L ≥ 4).', 'Opposite pairs sum equally.', (_n, a) => a.digitCount >= 4 && (a.digits.charCodeAt(0) + a.digits.charCodeAt(a.digitCount - 1)) === (a.digits.charCodeAt(1) + a.digits.charCodeAt(a.digitCount - 2)), 'palindrome'),

  b('div-999', 'Triple-Nine Multiple', 'number-theory', 1001001, 'Divisible by 999.', 'Clean multiple of 999.', (n) => n > 0 && n % 999 === 0, 'divisibility'),
  b('div-1234', '1234 Multiple', 'number-theory', 810372, 'Divisible by 1,234.', 'Multiple of 1234.', (n) => n > 0 && n % 1234 === 0, 'divisibility'),
  b('div-2026', '2026 Multiple', 'number-theory', 493583, 'Divisible by 2,026.', 'Multiple of 2026.', (n) => n > 0 && n % 2026 === 0, 'divisibility'),
  b('has-5-7s', 'Five Sevens', 'digits', 45000, 'Contains at least five 7s.', 'Five lucky sevens.', (_n, a) => countsOf(a.digits)[7] >= 5, 'repdigit'),
  b('has-5-0s', 'Five Zeros', 'digits', 45000, 'Contains at least five 0s.', 'Five zeros inside.', (_n, a) => countsOf(a.digits)[0] >= 5, 'repdigit'),
  b('has-5-9s', 'Five Nines', 'digits', 45000, 'Contains at least five 9s.', 'Five nines inside.', (_n, a) => countsOf(a.digits)[9] >= 5, 'repdigit'),
  b('starts-1337', 'Leet Opener', 'digits', 111111, 'Starts with 1337.', 'Opens with 1337.', (_n, a) => a.digits.startsWith('1337'), 'cultural'),
  b('starts-420', '420 Opener', 'digits', 1111111, 'Starts with 420.', 'Opens with 420.', (_n, a) => a.digits.startsWith('420'), 'cultural'),
  b('starts-666', 'Beast Opener', 'digits', 1111111, 'Starts with 666.', 'Opens with 666.', (_n, a) => a.digits.startsWith('666'), 'anomaly'),
  b('starts-911', 'Emergency Opener', 'digits', 1111111, 'Starts with 911.', 'Opens with 911.', (_n, a) => a.digits.startsWith('911'), 'cultural'),
  b('ends-2026', '2026 Tail', 'digits', 100000, 'Ends in 2026.', 'Finishes with 2026.', (n) => n % 10000 === 2026, 'cultural'),
  b('ends-1984', 'Orwell Tail', 'digits', 100000, 'Ends in 1984.', 'Finishes with 1984.', (n) => n % 10000 === 1984, 'cultural'),
  b('ends-9999', 'Quad-Nine Tail', 'digits', 100000, 'Ends in 9999.', 'Four trailing nines.', (n) => n % 10000 === 9999, 'repdigit'),
  b('ends-0000', 'Quad-Zero Tail', 'digits', 99999, 'Ends in 0000 (divisible by 10,000).', 'Four trailing zeros.', (n) => n >= 10000 && n % 10000 === 0, 'divisibility'),
  b('prime-ends-777', 'Lucky-777 Prime', 'number-theory', 50800, 'Prime ending in 777.', 'Prime finishing in 777.', (n, a) => a.isPrime && n % 1000 === 777, 'prime'),
  b('prime-ends-314', 'Pi-Tail? Prime 317', 'number-theory', 50800, 'Prime ending in 317.', 'Prime finishing in 317.', (n, a) => a.isPrime && n % 1000 === 317, 'prime'),
  b('prime-all-odd', 'Odd-Digit Prime', 'number-theory', 120000, 'Prime whose every digit is odd.', 'Prime using only {1,3,5,7,9}.', (_n, a) => a.isPrime && /^[13579]+$/.test(a.digits), 'prime'),
  b('prime-with-4-7s', 'Lucky-Quad Prime', 'number-theory', 38000, 'Prime containing at least four 7s.', 'Prime with four 7s.', (_n, a) => a.isPrime && countsOf(a.digits)[7] >= 4, 'prime'),
  b('sq-ends-25', 'Quarter-Tail Square', 'math', 6324, 'Perfect square ending in 25.', 'Square of a multiple of 5.', (n) => n >= 25 && n % 100 === 25 && Number.isInteger(Math.sqrt(n)), 'square'),
  b('sq-ends-76', 'Automorphic-76 Square', 'math', 1264, 'Perfect square ending in 76.', 'Square finishing in 76.', (n) => n >= 76 && n % 100 === 76 && Number.isInteger(Math.sqrt(n)), 'square'),
  b('hex-3-distinct', 'Tri-Symbol Hex', 'special', 180000, 'Hex representation uses ≤ 3 distinct characters.', 'Minimalist hex palette.', (_n, a) => new Set(a.hex).size <= 3, 'hex'),
  b('oct-ends-777', 'Octal Triple-Seven', 'special', 1953125, 'Octal representation ends in 777.', 'n ≡ 511 mod 512.', (n) => (n & 511) === 511, 'binary'),
  b('bin-ends-8-1s', 'Byte-Max Binary Tail', 'special', 3906250, 'Binary ends in eight 1-bits (11111111).', 'Low byte is 255.', (n) => (n & 255) === 255, 'binary'),
  b('bin-ends-10-0s', 'Kilobyte Aligned', 'special', 976562, 'Divisible by 1,024 (2¹⁰).', 'Ten trailing binary zeros.', (n) => n > 0 && (n & 1023) === 0, 'binary'),
  b('dsum-eq-3', 'Featherweight Sum 3', 'digits', 165, 'Digits sum to exactly 3.', 'Digits add up to 3.', (_n, a) => a.digitSum === 3, 'digitsum'),
  b('dsum-eq-5', 'Featherweight Sum 5', 'digits', 1287, 'Digits sum to exactly 5.', 'Digits add up to 5.', (_n, a) => a.digitSum === 5, 'digitsum'),
  b('dsum-eq-7', 'Lucky Sum 7', 'digits', 6435, 'Digits sum to exactly 7.', 'Digits add up to 7.', (_n, a) => a.digitSum === 7, 'digitsum'),
  b('dsum-eq-79', 'Near-Ceiling Sum 79', 'digits', 45, 'Digits sum to 79 (only 2 below max 81).', 'Almost all 9s.', (_n, a) => a.digitSum === 79, 'digitsum'),
  b('dsum-eq-80', 'One-Shy-of-Max Sum 80', 'digits', 9, 'Digits sum to 80 (eight 9s and one 8).', 'Eight 9s and an 8.', (_n, a) => a.digitSum === 80, 'digitsum'),
  b('dsum-eq-81', 'Maximal Nine-Digit Sum', 'digits', 1, 'Digits sum to 81 (999,999,999).', 'Nine nines.', (_n, a) => a.digitSum === 81, 'anomaly'),

  b('prime-ends-999', 'Triple-Nine? Impossible? No, 997 Prime', 'number-theory', 50800, 'Prime ending in 997.', 'Prime finishing in 997.', (n, a) => a.isPrime && n % 1000 === 997, 'prime'),
  b('prime-ends-007', 'Bond Prime', 'number-theory', 50800, 'Prime ending in 007.', 'Prime finishing in 007.', (n, a) => a.isPrime && n >= 1000 && n % 1000 === 7, 'prime'),
  b('prime-ends-421', '421 Prime', 'number-theory', 50800, 'Prime ending in 421.', 'Prime finishing in 421.', (n, a) => a.isPrime && n % 1000 === 421, 'prime'),
  b('has-6-7s', 'Six Sevens', 'digits', 2400, 'Contains at least six 7s.', 'Six lucky sevens.', (_n, a) => countsOf(a.digits)[7] >= 6, 'repdigit'),
  b('has-6-0s', 'Six Zeros', 'digits', 2400, 'Contains at least six 0s.', 'Six zeros inside.', (_n, a) => countsOf(a.digits)[0] >= 6, 'repdigit'),
  b('has-6-9s', 'Six Nines', 'digits', 2400, 'Contains at least six 9s.', 'Six nines inside.', (_n, a) => countsOf(a.digits)[9] >= 6, 'repdigit'),
  b('has-6-1s', 'Six Ones', 'digits', 2400, 'Contains at least six 1s.', 'Six ones inside.', (_n, a) => countsOf(a.digits)[1] >= 6, 'repdigit'),
  b('ends-13370', 'Leet-Zero Tail', 'digits', 10000, 'Ends in 13370.', 'Finishes with 13370.', (n) => n % 100000 === 13370, 'cultural'),
  b('ends-42069', 'Meme Combo Tail', 'digits', 10000, 'Ends in 42069.', 'Finishes with 42069.', (n) => n % 100000 === 42069, 'cultural'),
  b('ends-69420', 'Reverse Meme Tail', 'digits', 10000, 'Ends in 69420.', 'Finishes with 69420.', (n) => n % 100000 === 69420, 'cultural'),
  b('ends-00000', 'Five-Zero Tail', 'digits', 9999, 'Ends in 00000 (divisible by 100,000).', 'Five trailing zeros.', (n) => n >= 100000 && n % 100000 === 0, 'divisibility'),
  b('ends-99999', 'Five-Nine Tail', 'digits', 10000, 'Ends in 99999.', 'Five trailing nines.', (n) => n % 100000 === 99999, 'repdigit'),
  b('ends-7777', 'Quad-Seven Tail', 'digits', 100000, 'Ends in 7777.', 'Four trailing sevens.', (n) => n % 10000 === 7777, 'cultural'),
  b('starts-12345', 'Five-Step Opener', 'digits', 11111, 'Starts with 12345.', 'Opens with 12345.', (_n, a) => a.digits.startsWith('12345'), 'ascending'),
  b('starts-98765', 'Countdown Opener', 'digits', 11111, 'Starts with 98765.', 'Opens with 98765.', (_n, a) => a.digits.startsWith('98765'), 'descending'),
];
