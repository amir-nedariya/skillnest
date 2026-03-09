import express from "express";
import {
  getAllUsers,
  changeUserRole,
  deleteUser,
  approveCourse,
  rejectCourse,
  getAdminCourses,
  getPendingCourses,
  getAdminDashboard,
} from "../controllers/admin.controller.js";

import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

/* DASHBOARD */
router.get("/dashboard", auth, role("admin"), getAdminDashboard);

/* USERS */
router.get("/users", auth, role("admin"), getAllUsers);
router.put("/users/:id/role", auth, role("admin"), changeUserRole);
router.delete("/users/:id", auth, role("admin"), deleteUser);

/* COURSES */
router.get("/courses", auth, role("admin"), getAdminCourses);
router.get("/courses/pending", auth, role("admin"), getPendingCourses);
router.put("/courses/:id/approve", auth, role("admin"), approveCourse);
router.put("/courses/:id/reject", auth, role("admin"), rejectCourse);

export default router;
