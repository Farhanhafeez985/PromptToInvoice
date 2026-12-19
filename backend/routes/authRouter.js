import express from "express";
import {
  register,
  login,
  me,
  updateProfile,
  changePassword,
  getGeminiKey,
  updateGeminiKey,
  deleteGeminiKey,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const authRouter = express.Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, me);
authRouter.put("/profile", requireAuth, updateProfile);
authRouter.put("/password", requireAuth, changePassword);
authRouter.get("/gemini-key", requireAuth, getGeminiKey);
authRouter.put("/gemini-key", requireAuth, updateGeminiKey);
authRouter.delete("/gemini-key", requireAuth, deleteGeminiKey);

export default authRouter;
