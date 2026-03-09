import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

const generateCertificatePDF = async ({
  studentName,
  courseTitle,
  certificateId,
}) => {
  const dirPath = "uploads/certificates";

  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  const filePath = `${dirPath}/${certificateId}.pdf`;
  const doc = new PDFDocument();

  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(26).text("Certificate of Completion", { align: "center" });
  doc.moveDown(2);

  doc.fontSize(16).text(`This certifies that`, { align: "center" });
  doc.moveDown();

  doc.fontSize(22).text(studentName, { align: "center" });
  doc.moveDown();

  doc.fontSize(16).text(
    `has successfully completed the course`,
    { align: "center" }
  );
  doc.moveDown();

  doc.fontSize(20).text(courseTitle, { align: "center" });
  doc.moveDown(2);

  doc.fontSize(12).text(`Certificate ID: ${certificateId}`, {
    align: "center",
  });

  doc.end();

  return filePath;
};

export default generateCertificatePDF;
