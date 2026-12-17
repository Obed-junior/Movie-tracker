import { Router } from "express"
import { verifyToken } from "../middleware/authMiddleware";
import { validateTitle } from "../validators/validateTitleInput";
import { getTitles, titleCreating } from "../controllers/titleController";

const router = Router();

router.post("/", verifyToken, validateTitle, titleCreating);
router.get("/titles", getTitles);

export default router;