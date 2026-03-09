import express from "express";
import {
  generateCertificate,
  getMyCertificates,
} from "../controllers/certificate.controller.js";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";

const router = express.Router();

router.post("/generate", auth, role("student"), generateCertificate);
router.get("/", auth, role("student"), getMyCertificates);

export default router;
