import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import uploadPDF from "./uploadPDF.js";

const generateCertificatePDF = async (studentName, courseName) => {
  const doc = new PDFDocument({ size: "A4", layout: "landscape" });

  const filePath = path.join(
    "temp",
    `certificate-${Date.now()}.pdf`
  );

  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(30).text("Certificate of Completion", { align: "center" });
  doc.moveDown(2);
  doc.fontSize(20).text(`This is to certify that`, { align: "center" });
  doc.moveDown(1);
  doc.fontSize(26).text(studentName, { align: "center" });
  doc.moveDown(1);
  doc.fontSize(18).text(`has successfully completed`, { align: "center" });
  doc.moveDown(1);
  doc.fontSize(24).text(courseName, { align: "center" });

  doc.end();

  const pdfUrl = await uploadPDF(filePath);
  return pdfUrl;
};

export default generateCertificatePDF;
