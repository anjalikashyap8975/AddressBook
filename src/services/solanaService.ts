import { PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";
import bs58 from "bs58";
import { BadRequestError } from "../utils/errors.js";
import { validateSolanaAddress, validateSeeds } from "../utils/validation.js";

const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
const ASSOCIATED_TOKEN_PROGRAM_ID = new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");

/**
 * Determines whether a Solana address is a wallet (on-curve) or a PDA (off-curve).
 */
export function detectAddressType(pubkey: PublicKey): "wallet" | "pda" {
  try {
    const isOnCurve = PublicKey.isOnCurve(pubkey.toBytes());
    return isOnCurve ? "wallet" : "pda";
  } catch {
    return "pda";
  }
}

/**
 * Derives the Associated Token Account (ATA) address for a given owner and mint.
 */
export function deriveAta(
  ownerAddress: string,
  mintAddress: string
): { ata: string; owner: string; mint: string } {
  const ownerPubkey = validateSolanaAddress(ownerAddress, "owner address");
  const mintPubkey = validateSolanaAddress(mintAddress, "mint address");

  const [ataPubkey] = PublicKey.findProgramAddressSync(
    [
      ownerPubkey.toBuffer(),
      TOKEN_PROGRAM_ID.toBuffer(),
      mintPubkey.toBuffer(),
    ],
    ASSOCIATED_TOKEN_PROGRAM_ID
  );

  return {
    ata: ataPubkey.toBase58(),
    owner: ownerPubkey.toBase58(),
    mint: mintPubkey.toBase58(),
  };
}

/**
 * Verifies a signature against a message and public key using tweetnacl.
 */
export function verifySignature(
  address: string,
  message: string,
  signature: string
): boolean {
  const pubkey = validateSolanaAddress(address, "address");

  const messageBytes = new TextEncoder().encode(message);

  let signatureBytes: Uint8Array;
  try {
    signatureBytes = bs58.decode(signature);
  } catch {
    throw new BadRequestError("Invalid base58 encoding for signature");
  }

  if (signatureBytes.length !== 64) {
    throw new BadRequestError(
      `Signature must be 64 bytes, got ${signatureBytes.length}`
    );
  }

  const publicKeyBytes = pubkey.toBytes();

  return nacl.sign.detached.verify(messageBytes, signatureBytes, publicKeyBytes);
}

/**
 * Derives a Program Derived Address (PDA) from a program ID and seeds.
 */
export function derivePda(
  programIdStr: string,
  seeds: string[]
): { pda: string; bump: number } {
  const programId = validateSolanaAddress(programIdStr, "programId");
  const validatedSeeds = validateSeeds(seeds);

  const seedBuffers = validatedSeeds.map(
    (seed) => Buffer.from(new TextEncoder().encode(seed))
  );

  const [pdaPubkey, bump] = PublicKey.findProgramAddressSync(
    seedBuffers,
    programId
  );

  return {
    pda: pdaPubkey.toBase58(),
    bump,
  };
}
