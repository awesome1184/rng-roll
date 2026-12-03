import { randomInt, randomUUID } from 'node:crypto';

export const ROLL_MIN = 0;
export const ROLL_MAX = 999_999_999;
export const ROLL_UPPER_BOUND = 1_000_000_000; // Exclusive

/**
 * Generates an unbiased integer in [0, 999_999_999] inclusive using Node's CSPRNG.
 * crypto.randomInt uses rejection sampling over OpenSSL RAND_bytes, avoiding modulo bias.
 */
export function generateUnbiasedRoll(): number {
  return randomInt(ROLL_MIN, ROLL_UPPER_BOUND);
}

export function generateRollId(): string {
  return randomUUID();
}
