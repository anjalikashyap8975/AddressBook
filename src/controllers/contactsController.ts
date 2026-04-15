import type { Request, Response, NextFunction } from "express";
import {
  createContact,
  getContacts,
  getContactById,
  updateContact,
  deleteContact,
} from "../services/contactService.js";
import { deriveAta } from "../services/solanaService.js";
import type { CreateContactInput, UpdateContactInput, DeriveAtaInput } from "../types/contact.js";
import { validateRequiredString } from "../utils/validation.js";

export async function handleCreateContact(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const input = req.body as CreateContactInput;
    const contact = createContact(input);
    res.status(201).json(contact);
  } catch (err) {
    next(err);
  }
}

export async function handleGetContacts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const typeFilter = req.query.type as string | undefined;
    const contacts = getContacts(typeFilter);
    res.json(contacts);
  } catch (err) {
    next(err);
  }
}

export async function handleGetContactById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "id must be a number" });
      return;
    }
    const contact = getContactById(id);
    res.json(contact);
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateContact(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "id must be a number" });
      return;
    }
    const input = req.body as UpdateContactInput;
    const contact = updateContact(id, input);
    res.json(contact);
  } catch (err) {
    next(err);
  }
}

export async function handleDeleteContact(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "id must be a number" });
      return;
    }
    deleteContact(id);
    res.json({ message: "Contact deleted" });
  } catch (err) {
    next(err);
  }
}

export async function handleDeriveAta(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "id must be a number" });
      return;
    }

    const { mintAddress } = req.body as DeriveAtaInput;
    validateRequiredString(mintAddress, "mintAddress");

    const contact = getContactById(id);
    const result = deriveAta(contact.address, mintAddress);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
