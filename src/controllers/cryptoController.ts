import type { Request, Response, NextFunction } from "express";
import { verifySignature, derivePda } from "../services/solanaService.js";
import type { VerifyOwnershipInput, DerivePdaInput } from "../types/contact.js";
import { validateRequiredString } from "../utils/validation.js";

export async function handleVerifyOwnership(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { address, message, signature } = req.body as VerifyOwnershipInput;

    validateRequiredString(address, "address");
    validateRequiredString(message, "message");
    validateRequiredString(signature, "signature");

    const valid = verifySignature(address, message, signature);
    res.json({ valid });
  } catch (err) {
    next(err);
  }
}

export async function handleDerivePda(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { programId, seeds } = req.body as DerivePdaInput;

    validateRequiredString(programId, "programId");

    if (!seeds || !Array.isArray(seeds)) {
      res.status(400).json({ error: "seeds must be a non-empty array of strings" });
      return;
    }

    const result = derivePda(programId, seeds);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
