const CertificateCard = ({ certificate, onGenerate }) => {
  return (
    <div className="border p-4 rounded bg-white shadow">
      <h3 className="text-lg font-bold">
        {certificate?.course?.title || "Course Certificate"}
      </h3>

      {certificate?.certificateId ? (
        <>
          <p className="text-sm mt-1">
            Certificate ID: {certificate.certificateId}
          </p>

          <a
            href={certificate.pdfUrl}
            target="_blank"
            className="inline-block mt-3 bg-green-600 text-white px-4 py-2 rounded"
          >
            Download Certificate
          </a>
        </>
      ) : (
        <button
          onClick={onGenerate}
          className="mt-3 bg-blue-600 text-white px-4 py-2 rounded"
        >
          Generate Certificate
        </button>
      )}
    </div>
  );
};

export default CertificateCard;
