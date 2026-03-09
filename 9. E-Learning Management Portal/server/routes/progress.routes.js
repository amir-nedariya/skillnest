import express from "express";
import {
  saveProgress,
  getProgress,
} from "../controllers/progress.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/save", auth, role("student"), saveProgress);
router.get("/:courseId", auth, role("student"), getProgress);

export default router;
