import { useEffect, useState } from "react";
import { getMyCertificates } from "../../api/certificate.api";
import CertificateCard from "../../components/CertificateCard";

const Certificates = () => {
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    const load = async () => {
      const res = await getMyCertificates();
      setCertificates(res.data);
    };
    load();
  }, []);

  return (
    <div>
      <h2>My Certificates</h2>

      {certificates.length === 0 ? (
        <p>No certificates available</p>
      ) : (
        certificates.map(cert => (
          <CertificateCard key={cert._id} cert={cert} />
        ))
      )}
    </div>
  );
};

export default Certificates;
