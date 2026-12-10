import express from "express";
import { login, logout, signup, onBoard, me } from "../controllers/authController.js";
import { protectedRoute } from "../middleware/authMiddleware.js";
import { validate, schemas } from "../middleware/validate.js";
import { loginLimiter, signupLimiter } from "../middleware/rateLimit.js";
import { asyncHandler } from "../lib/httpError.js";

const router = express.Router();

router.post("/login", loginLimiter, validate(schemas.login), asyncHandler(login));
router.post("/signup", signupLimiter, validate(schemas.signup), asyncHandler(signup));
router.post("/logout", asyncHandler(logout));

router.post("/onBoarding", protectedRoute, validate(schemas.onboarding), asyncHandler(onBoard));

// Is the user logged in?
router.get("/me", protectedRoute, me);

export default router;
