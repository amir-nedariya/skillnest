const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const { getSettings, updateSettings } = require("../controllers/settingsController");

router.get("/", protect, authorize("admin"), getSettings);
router.put("/", protect, authorize("admin"), updateSettings);

module.exports = router;