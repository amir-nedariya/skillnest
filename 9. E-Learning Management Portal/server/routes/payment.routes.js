import express from "express";
import {
  createPayment,
  verifyPayment,
} from "../controllers/payment.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/create", auth, role("student"), createPayment);
router.post("/verify", auth, role("student"), verifyPayment);

export default router;
