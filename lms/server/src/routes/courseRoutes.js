const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

router.get("/", protect, getCourses);
router.get("/:id", protect, getCourseById);

router.post("/", protect, authorize("admin", "teacher"), createCourse);
router.put("/:id", protect, authorize("admin", "teacher"), updateCourse);
router.delete("/:id", protect, authorize("admin"), deleteCourse);

module.exports = router;