const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const { getAnalytics } = require("../controllers/analyticsController");

router.get("/", protect, authorize("admin"), getAnalytics);

module.exports = router;