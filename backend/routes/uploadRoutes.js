import { Router } from "express";
import { getUploadSignature } from "../controllers/uploadController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/signature", protect, getUploadSignature);

export default router;
