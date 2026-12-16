import { Router } from "express";
import { validateSignup } from "../validators/validateSignup";
import { getMe, login, signUp, verifyRefreshToken } from "../controllers/authController";
import { validateSignin } from "../validators/validateSignin";
import { verifyToken } from "../middleware/authMiddleware";

const router = Router();

router.post("/signup", validateSignup, signUp);
router.post("/signin", validateSignin, login);
router.get("/getme", verifyToken, getMe);
router.post("/refreshtoken", verifyRefreshToken);
export default router;