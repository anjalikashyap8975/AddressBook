import { Router } from "express";
import {
  handleCreateContact,
  handleGetContacts,
  handleGetContactById,
  handleUpdateContact,
  handleDeleteContact,
  handleDeriveAta,
} from "../controllers/contactsController.js";

const router = Router();

router.post("/", handleCreateContact);
router.get("/", handleGetContacts);
router.get("/:id", handleGetContactById);
router.put("/:id", handleUpdateContact);
router.delete("/:id", handleDeleteContact);
router.post("/:id/derive-ata", handleDeriveAta);

export default router;
