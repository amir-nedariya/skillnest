import express from "express";
import {
  createCourse,
  updateCourse,
  addLesson,
  myCourses,
} from "../controllers/instructor.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/course", auth, role("instructor"), createCourse);
router.put("/course/:id", auth, role("instructor"), updateCourse);
router.post("/lesson", auth, role("instructor"), addLesson);
router.get("/courses", auth, role("instructor"), myCourses);

export default router;
