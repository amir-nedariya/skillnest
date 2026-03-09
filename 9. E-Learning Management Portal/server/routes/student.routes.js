import express from "express";
import {
  dashboard,
  myCourses,
  myCertificates,
} from "../controllers/student.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.get("/dashboard", auth, role("student"), dashboard);
router.get("/courses", auth, role("student"), myCourses);
router.get("/certificates", auth, role("student"), myCertificates);

export default router;
