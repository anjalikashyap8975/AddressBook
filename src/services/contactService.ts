import type { Contact, CreateContactInput, UpdateContactInput } from "../types/contact.js";
import { validateSolanaAddress, validateRequiredString } from "../utils/validation.js";
import { BadRequestError, NotFoundError, ConflictError } from "../utils/errors.js";
import { detectAddressType } from "./solanaService.js";

// In-memory storage
const contacts: Contact[] = [];
let nextId = 1;

/**
 * Creates a new contact after validating inputs and checking for duplicates.
 */
export function createContact(input: CreateContactInput): Contact {
  const name = validateRequiredString(input.name, "name");
  const addressStr = validateRequiredString(input.address, "address");

  const pubkey = validateSolanaAddress(addressStr, "address");
  const normalizedAddress = pubkey.toBase58();

  // Check for duplicate address
  const existing = contacts.find((c) => c.address === normalizedAddress);
  if (existing) {
    throw new ConflictError(`Contact with address ${normalizedAddress} already exists`);
  }

  const addressType = detectAddressType(pubkey);

  const contact: Contact = {
    id: nextId++,
    name,
    address: normalizedAddress,
    type: addressType,
    createdAt: new Date().toISOString(),
  };

  contacts.push(contact);
  return contact;
}

/**
 * Returns all contacts, optionally filtered by type and sorted by id ASC.
 */
export function getContacts(typeFilter?: string): Contact[] {
  let result = [...contacts];

  if (typeFilter) {
    if (typeFilter !== "wallet" && typeFilter !== "pda") {
      throw new BadRequestError('type must be "wallet" or "pda"');
    }
    result = result.filter((c) => c.type === typeFilter);
  }

  result.sort((a, b) => a.id - b.id);
  return result;
}

/**
 * Returns a single contact by ID, or throws NotFoundError.
 */
export function getContactById(id: number): Contact {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) {
    throw new NotFoundError("Contact not found");
  }
  return contact;
}

/**
 * Updates a contact's name by ID.
 */
export function updateContact(id: number, input: UpdateContactInput): Contact {
  const name = validateRequiredString(input.name, "name");

  const contact = contacts.find((c) => c.id === id);
  if (!contact) {
    throw new NotFoundError("Contact not found");
  }

  contact.name = name;
  return contact;
}

/**
 * Deletes a contact by ID.
 */
export function deleteContact(id: number): Contact {
  const index = contacts.findIndex((c) => c.id === id);
  if (index === -1) {
    throw new NotFoundError("Contact not found");
  }

  const [deleted] = contacts.splice(index, 1);
  return deleted as Contact;
}
