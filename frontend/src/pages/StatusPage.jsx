import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchBillStatus } from "../api/bills";
import { useToast } from "../components/Toast";

const POLL_INTERVAL_MS = 3000;

const TERMINAL_STATUSES = [
  "validated",
  "reviewed",
  "failed",
  "ocr_insufficient",
  "unsupported_document_type",
];

const STATUS_LABELS = {
  queued: "Queued",
  ocr_done: "Reading document (OCR)",
  ocr_insufficient: "Document could not be read — insufficient text",
  classified: "Identifying document type",
  extracted: "Extracting bill data",
  validated: "Validation complete — ready for review",
  reviewed: "Reviewed",
  failed: "Processing failed",
  unsupported_document_type: "Document type not supported",
};

function StatusPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function poll() {
      try {
        const data = await fetchBillStatus(id);
        if (!isMounted) return; // request resolved after unmount — ignore it

        setStatus(data.status);
        setError(null);

        if (TERMINAL_STATUSES.includes(data.status)) {
          clearInterval(intervalRef.current);

          if (data.status === "validated") {
            showToast("Bill ready for review", "success");
            navigate(`/bills/${id}/review`);
          } else if (data.status === "failed") {
            showToast("Bill processing failed", "error");
          } else if (data.status === "ocr_insufficient") {
            showToast("Document could not be read — try a clearer scan", "error");
          } else if (data.status === "unsupported_document_type") {
            showToast("This document type isn't supported yet", "error");
          }
        }
      } catch (err) {
        if (!isMounted) return; // request rejected after unmount — ignore it

        console.error("Status polling failed:", err);
        setError("Unable to fetch status");
        clearInterval(intervalRef.current);
      }
    }

    poll();
    intervalRef.current = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      isMounted = false;
      clearInterval(intervalRef.current);
    };
  }, [id, navigate, showToast]);

  return (
    <div>
      <h1>Processing Status</h1>
      {error && <p className="status-error">{error}</p>}
      {!error && status && (
        <p className="status-label">{STATUS_LABELS[status] || status}</p>
      )}
      {!error && !status && <p>Loading...</p>}
    </div>
  );
}

export default StatusPage;