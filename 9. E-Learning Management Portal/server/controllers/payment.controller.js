import Payment from "../models/Payment.js";
import Enrollment from "../models/Enrollment.js";

/**
 * @desc Create payment
 * @route POST /api/payment/create
 */
export const createPayment = async (req, res) => {
  try {
    const { courseId, amount } = req.body;

    const payment = await Payment.create({
      student: req.user.id,
      course: courseId,
      amount,
      paymentId: "PAY_" + Date.now(),
    });

    res.status(201).json({
      message: "Payment created",
      payment,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Verify payment
 * @route POST /api/payment/verify
 */
export const verifyPayment = async (req, res) => {
  try {
    const { paymentId, success } = req.body;

    const payment = await Payment.findOne({ paymentId });
    if (!payment)
      return res.status(404).json({ message: "Payment not found" });

    payment.status = success ? "success" : "failed";
    await payment.save();

    // Auto-enroll on success
    if (success) {
      await Enrollment.create({
        student: payment.student,
        course: payment.course,
      });
    }

    res.json({ message: "Payment verified", payment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
