import { PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import { BadRequestError } from "./errors.js";

/**
 * Validates a Solana address (base58-encoded public key).
 * Returns the PublicKey instance if valid.
 * Throws BadRequestError if invalid.
 */
export function validateSolanaAddress(address: string, fieldName: string = "address"): PublicKey {
  if (!address || typeof address !== "string") {
    throw new BadRequestError(`${fieldName} is required and must be a string`);
  }

  let decoded: Uint8Array;
  try {
    decoded = bs58.decode(address);
  } catch {
    throw new BadRequestError(`Invalid base58 encoding for ${fieldName}`);
  }

  if (decoded.length !== 32) {
    throw new BadRequestError(`${fieldName} must decode to exactly 32 bytes, got ${decoded.length}`);
  }

  try {
    return new PublicKey(address);
  } catch {
    throw new BadRequestError(`Invalid Solana address for ${fieldName}`);
  }
}

/**
 * Validates that a string field is present and non-empty.
 */
export function validateRequiredString(value: unknown, fieldName: string): string {
  if (!value || typeof value !== "string" || value.trim().length === 0) {
    throw new BadRequestError(`${fieldName} is required and must be a non-empty string`);
  }
  return value.trim();
}

/**
 * Validates that seeds array is valid for PDA derivation.
 * Each seed must be a string that encodes to ≤ 32 bytes.
 */
export function validateSeeds(seeds: unknown): string[] {
  if (!Array.isArray(seeds) || seeds.length === 0) {
    throw new BadRequestError("seeds must be a non-empty array of strings");
  }

  for (let i = 0; i < seeds.length; i++) {
    const seed = seeds[i];
    if (typeof seed !== "string") {
      throw new BadRequestError(`seeds[${i}] must be a string`);
    }

    const seedBytes = new TextEncoder().encode(seed);
    if (seedBytes.length > 32) {
      throw new BadRequestError(
        `seeds[${i}] exceeds 32 bytes (got ${seedBytes.length} bytes)`
      );
    }
  }

  return seeds as string[];
}
