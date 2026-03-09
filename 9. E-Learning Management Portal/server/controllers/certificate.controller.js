import Certificate from "../models/Certificate.js";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import generateCertificatePDF from "../utils/generateCertificate.js";

export const generateCertificate = async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({ message: "Course ID required" });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId,
    });

    if (!enrollment || enrollment.progress < 100) {
      return res
        .status(400)
        .json({ message: "Complete course first" });
    }

    const existing = await Certificate.findOne({
      student: req.user.id,
      course: courseId,
    });
    if (existing) return res.json(existing);

    const student = await User.findById(req.user.id);
    const course = await Course.findById(courseId);

    const certId = `CERT-${Date.now()}`;
    const pdfUrl = await generateCertificatePDF(
      student.name,
      course.title,
      certId
    );

    const cert = await Certificate.create({
      certificateId: certId,
      student: req.user.id,
      course: courseId,
      pdfUrl,
    });

    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMyCertificates = async (req, res) => {
  try {
    const certs = await Certificate.find({
      student: req.user.id,
    }).populate("course", "title");

    res.json(certs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
