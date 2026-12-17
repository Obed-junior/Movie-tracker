import { Router } from "express"
import { verifyToken } from "../middleware/authMiddleware";
import { validateTitle } from "../validators/validateTitleInput";
import { titleCreating } from "../controllers/titleController";

const router = Router();

router.post("/", verifyToken, validateTitle, titleCreating);

export default router;