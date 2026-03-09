import express from "express";
import {
  createCourse,
  getCourses,
  getCourseById,
} from "../controllers/course.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/", auth, role("instructor"), createCourse);
router.get("/", getCourses);
router.get("/:id", getCourseById);

export default router;
