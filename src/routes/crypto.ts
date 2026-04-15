import { Router } from "express";
import {
  handleVerifyOwnership,
  handleDerivePda,
} from "../controllers/cryptoController.js";

const router = Router();

router.post("/verify-ownership", handleVerifyOwnership);
router.post("/derive-pda", handleDerivePda);

export default router;
