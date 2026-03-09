const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  updateMyProfile,
  changePassword,
} = require("../controllers/userController");

/* Admin user management */
router.get("/", protect, authorize("admin"), getUsers);
router.post("/", protect, authorize("admin"), createUser);
router.put("/:id", protect, authorize("admin"), updateUser);
router.delete("/:id", protect, authorize("admin"), deleteUser);

/* My profile */
router.put("/me/profile", protect, updateMyProfile);
router.put("/me/password", protect, changePassword);

module.exports = router;