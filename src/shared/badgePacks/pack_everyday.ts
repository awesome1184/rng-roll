import { b, InternalBadgeDef } from './mathAndTheory';

const countsOf = (s: string): number[] => {
  const c = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < s.length; i++) c[s.charCodeAt(i) - 48]++;
  return c;
};

const ELEMENT_NAMES: Array<[string, string, number]> = [
  ['0', 'Ghost (Zero)', 381367045],
  ['1', 'Hydrogen (1)', 387420489],
  ['2', 'Helium (2)', 387420489],
  ['3', 'Lithium (3)', 387420489],
  ['4', 'Beryllium (4)', 387420489],
  ['5', 'Boron (5)', 387420489],
  ['6', 'Carbon (6)', 387420489],
  ['7', 'Nitrogen (7)', 387420489],
  ['8', 'Oxygen (8)', 387420489],
  ['9', 'Fluorine (9)', 387420489],
];

const LENGTH_BADGES: Array<[number, string, number]> = [
  [1, 'One Digit', 10],
  [2, 'Two Digits', 90],
  [3, 'Three Digits', 900],
  [4, 'Four Digits', 9000],
  [5, 'Five Digits', 90000],
  [6, 'Six Digits', 900000],
  [7, 'Seven Digits', 9000000],
  [8, 'Eight Digits', 90000000],
  [9, 'Nine Digits', 900000000],
];

const SUBSTRING_BADGES: Array<[string, string, number]> = [
  ['11', 'Double Ones', 71743159],
  ['13', 'Unlucky 13', 77919950],
  ['22', 'Double Twos', 71743159],
  ['24', 'Twenty-Four', 77919950],
  ['33', 'Double Threes', 71743159],
  ['44', 'Double Fours', 71743159],
  ['55', 'Double Fives', 71743159],
  ['88', 'Double Eights', 71743159],
  ['99', 'Double Nines', 71743159],
  ['100', 'Century Inside', 6990001],
  ['365', 'Full Year Inside', 6990001],
  ['500', 'Half Grand Inside', 6990001],
];

const SINGLE_PAIR_NAMES: Array<[number, string, number]> = [
  [0, 'Double Zeros', 6610689],
  [1, 'Snake Eyes', 7859139],
  [2, 'Double Deuces', 7859139],
  [3, 'Twin Threes', 7859139],
  [4, 'Twin Fours', 7859139],
  [5, 'High Five Pair', 7859139],
  [6, 'Boxcars', 7859139],
  [7, 'Lucky Pair', 7859139],
  [8, 'Snowman Pair', 7859139],
  [9, 'Cloud Nine Pair', 7859139],
];

export const PACK_EVERYDAY: InternalBadgeDef[] = [
  // Exact-length badges (9)
  ...LENGTH_BADGES.map(([len, name, cnt]) =>
    b(`ev-len-${len}`, name, 'digits', cnt, `Has exactly ${len} digit${len === 1 ? '' : 's'}.`, `Exactly ${len} digit${len === 1 ? '' : 's'} long.`, (_n, a) => a.digitCount === len, 'digitsum')
  ),

  // Exact single-digit element badges (10)
  ...ELEMENT_NAMES.map(([d, name, cnt]) =>
    b(`ev-one-${d}`, name, 'digits', cnt, `Contains exactly one "${d}".`, `Only a single "${d}" appears.`, (_n, a) => countsOf(a.digits)[Number(d)] === 1, 'digitsum')
  ),

  // Everyday substrings (12)
  ...SUBSTRING_BADGES.map(([sub, name, cnt]) =>
    b(`ev-sub-${sub}`, name, 'digits', cnt, `Contains "${sub}".`, `Hides "${sub}" inside.`, (_n, a) => a.digits.includes(sub), 'cultural')
  ),

  // Single-pair only badges (10)
  ...SINGLE_PAIR_NAMES.map(([d, name, cnt]) =>
    b(`ev-pair-only-${d}`, name, 'digits', cnt, `Contains a single pair of ${d}s and no other pairs.`, `Only digit ${d} repeats as a pair.`, (_n, a) => {
      const c = countsOf(a.digits);
      if (c[d] !== 2) return false;
      for (let i = 0; i < 10; i++) if (i !== d && c[i] >= 2) return false;
      return true;
    }, 'repdigit')
  ),

  // Intuitive everyday structure & endings (25)
  b('ev-semi-clean', 'Semi-Clean', 'digits', 100000000, 'Ends in a 5.', 'Last digit is 5.', (n) => n % 10 === 5, 'divisibility'),
  b('ev-clean-zero', 'Squeaky Clean', 'digits', 100000000, 'Ends in a 0.', 'Last digit is 0.', (n) => n % 10 === 0, 'divisibility'),
  b('ev-ends-00', 'Double Zero Finish', 'digits', 9999999, 'Ends in 00.', 'Divisible by 100.', (n) => n >= 100 && n % 100 === 0, 'divisibility'),
  b('ev-ends-99', 'Ninety-Nine Finish', 'digits', 10000000, 'Ends in 99.', 'Finishes on 99.', (n) => n % 100 === 99, 'digitsum'),
  b('ev-ends-7', 'Lucky Finish', 'digits', 100000000, 'Ends in a 7.', 'Last digit is 7.', (n) => n % 10 === 7, 'cultural'),
  b('ev-gap-one', 'Gap One', 'digits', 188888887, 'The first and last digits differ by exactly 1.', 'First and last digits are 1 apart.', (_n, a) => a.digitCount >= 2 && Math.abs(a.digits.charCodeAt(0) - a.digits.charCodeAt(a.digitCount - 1)) === 1, 'digitsum'),
  b('ev-gap-two', 'Gap Two', 'digits', 166666665, 'The first and last digits differ by exactly 2.', 'First and last digits are 2 apart.', (_n, a) => a.digitCount >= 2 && Math.abs(a.digits.charCodeAt(0) - a.digits.charCodeAt(a.digitCount - 1)) === 2, 'digitsum'),
  b('ev-liftoff', 'Liftoff', 'digits', 499999995, 'The first digit is larger than the last.', 'Starts higher than it ends.', (_n, a) => a.digitCount >= 2 && a.digits.charCodeAt(0) > a.digits.charCodeAt(a.digitCount - 1), 'descending'),
  b('ev-grounded', 'Grounded', 'digits', 399999996, 'The first digit is smaller than the last.', 'Starts lower than it ends.', (_n, a) => a.digitCount >= 2 && a.digits.charCodeAt(0) < a.digits.charCodeAt(a.digitCount - 1), 'ascending'),
  b('ev-neighbors', 'Neighbors', 'digits', 789335841, 'Contains two digits that are adjacent in value (like 3 and 4).', 'Two consecutive-value digits appear.', (_n, a) => {
    for (let i = 0; i < a.digitCount - 1; i++) {
      if (Math.abs(a.digits.charCodeAt(i) - a.digits.charCodeAt(i + 1)) === 1) return true;
    }
    return false;
  }, 'ascending'),
  b('ev-hopscotch', 'Hopscotch', 'digits', 515724390, 'A digit appears at every other position (2+ times).', 'Same digit skips one spot and lands again.', (_n, a) => {
    for (let i = 0; i < a.digitCount - 2; i++) {
      if (a.digits[i] === a.digits[i + 2]) return true;
    }
    return false;
  }, 'alternating'),
  b('ev-alternator', 'Alternator', 'digits', 4394475, 'Digits strictly alternate between even and odd.', 'Even-odd-even-odd pattern.', (_n, a) => {
    if (a.digitCount < 3) return false;
    for (let i = 1; i < a.digitCount; i++) {
      if (((a.digits.charCodeAt(i) - 48) % 2) === ((a.digits.charCodeAt(i - 1) - 48) % 2)) return false;
    }
    return true;
  }, 'alternating'),
  b('ev-hills', 'Hills', 'digits', 30431222, 'Digits strictly alternate between rising and falling.', 'Up-down-up-down zig-zag.', (_n, a) => {
    if (a.digitCount < 3) return false;
    let prev = a.digits.charCodeAt(1) - a.digits.charCodeAt(0);
    if (prev === 0) return false;
    for (let i = 2; i < a.digitCount; i++) {
      const cur = a.digits.charCodeAt(i) - a.digits.charCodeAt(i - 1);
      if (cur === 0 || (cur > 0) === (prev > 0)) return false;
      prev = cur;
    }
    return true;
  }, 'alternating'),
  b('ev-pair', 'Pair', 'digits', 994388229, 'Contains a pair of matching digits.', 'At least one digit appears twice.', (_n, a) => a.distinctDigits < a.digitCount, 'repdigit'),
  b('ev-div-12', 'Dozen Multiple', 'number-theory', 83333333, 'Divisible by 12.', 'Clean multiple of 12.', (n) => n > 0 && n % 12 === 0, 'divisibility'),
  b('ev-div-15', 'Quarter-Hour Multiple', 'number-theory', 66666666, 'Divisible by 15.', 'Clean multiple of 15.', (n) => n > 0 && n % 15 === 0, 'divisibility'),
  b('ev-div-20', 'Score Multiple', 'number-theory', 49999999, 'Divisible by 20.', 'Clean multiple of 20.', (n) => n > 0 && n % 20 === 0, 'divisibility'),
  b('ev-div-25', 'Quarter Multiple', 'number-theory', 39999999, 'Divisible by 25.', 'Clean multiple of 25.', (n) => n > 0 && n % 25 === 0, 'divisibility'),
  b('ev-div-50', 'Half-Century Multiple', 'number-theory', 19999999, 'Divisible by 50.', 'Clean multiple of 50.', (n) => n > 0 && n % 50 === 0, 'divisibility'),
  b('ev-div-100', 'Century Multiple', 'number-theory', 9999999, 'Divisible by 100.', 'Clean multiple of 100.', (n) => n > 0 && n % 100 === 0, 'divisibility'),
  b('ev-starts-1', 'Starts with 1', 'digits', 111111111, 'First digit is 1.', 'Opens with digit 1.', (_n, a) => a.digits[0] === '1', 'digitsum'),
  b('ev-starts-7', 'Lucky Opener', 'digits', 111111111, 'First digit is 7.', 'Opens with lucky 7.', (_n, a) => a.digits[0] === '7', 'cultural'),
  b('ev-starts-9', 'High Opener', 'digits', 111111111, 'First digit is 9.', 'Opens with 9.', (_n, a) => a.digits[0] === '9', 'digitsum'),
  b('ev-same-first-two', 'Twin Opener', 'digits', 99999999, 'First two digits are identical.', 'Starts with AA...', (_n, a) => a.digitCount >= 2 && a.digits[0] === a.digits[1], 'repdigit'),
  b('ev-same-last-two', 'Twin Closer', 'digits', 99999999, 'Last two digits are identical.', 'Ends with ...AA', (_n, a) => a.digitCount >= 2 && a.digits[a.digitCount - 1] === a.digits[a.digitCount - 2], 'repdigit'),
];
