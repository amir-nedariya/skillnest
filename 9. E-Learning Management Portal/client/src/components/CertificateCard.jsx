const CertificateCard = ({ cert }) => {
  return (
    <div style={{ border: "1px solid #ccc", padding: 10 }}>
      <h4>{cert.course.title}</h4>
      <a href={cert.pdfUrl} target="_blank">
        Download Certificate
      </a>
    </div>
  );
};

export default CertificateCard;
