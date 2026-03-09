import express from "express";
import {
  enrollCourse,
  myEnrollments,
} from "../controllers/enrollment.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/:courseId", auth, role("student"), enrollCourse);
router.get("/my", auth, role("student"), myEnrollments);

export default router;
