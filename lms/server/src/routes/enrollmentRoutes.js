const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  enroll,
  myEnrollments,
  allEnrollments,
  studentProgressSummary,
} = require("../controllers/enrollmentController");

router.post("/", protect, authorize("student"), enroll);
router.get("/me", protect, authorize("student"), myEnrollments);
router.get("/", protect, authorize("admin"), allEnrollments);

router.get("/progress/me", protect, authorize("student"), studentProgressSummary);

module.exports = router;