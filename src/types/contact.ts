export interface Contact {
  id: number;
  name: string;
  address: string;
  type: "wallet" | "pda";
  createdAt: string;
}

export interface CreateContactInput {
  name: string;
  address: string;
}

export interface UpdateContactInput {
  name: string;
}

export interface DeriveAtaInput {
  mintAddress: string;
}

export interface VerifyOwnershipInput {
  address: string;
  message: string;
  signature: string;
}

export interface DerivePdaInput {
  programId: string;
  seeds: string[];
}
