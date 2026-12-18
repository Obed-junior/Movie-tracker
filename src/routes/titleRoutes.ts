import { Router } from "express"
import { verifyToken } from "../middleware/authMiddleware";
import { validateTitle } from "../validators/validateTitleInput";
import { getTitles, titleById, titleCreating, titleUpdating } from "../controllers/titleController";

const router = Router();

router.post("/create/title", verifyToken, validateTitle, titleCreating);
router.get("/titles", getTitles);
router.get("/title/:id", titleById);
router.put("/edit/title/:id", verifyToken, validateTitle, titleUpdating);

export default router;