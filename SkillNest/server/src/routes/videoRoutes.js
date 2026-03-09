const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getCourseVideos,
  createVideo,
  updateVideo,
  deleteVideo,
  updateVideoProgress,
  getCourseVideoProgress,
} = require("../controllers/videoController");

router.get("/course/:courseId", protect, getCourseVideoProgress); // student list with progress
router.get("/course/:courseId/raw", protect, authorize("admin", "teacher"), getCourseVideos);

router.post("/course/:courseId", protect, authorize("admin", "teacher"), createVideo);
router.put("/:videoId", protect, authorize("admin", "teacher"), updateVideo);
router.delete("/:videoId", protect, authorize("admin"), deleteVideo);

router.put("/:videoId/progress", protect, authorize("student"), updateVideoProgress);

module.exports = router;