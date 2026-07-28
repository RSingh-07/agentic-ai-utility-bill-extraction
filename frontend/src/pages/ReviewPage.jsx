import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchBillById, updateBillFields, approveBill } from "../api/bills";
import { useToast } from "../components/Toast";
import EditableField from "../components/EditableField";

function ReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();

  const [fields, setFields] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [documentType, setDocumentType] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadBill() {
      try {
        const bill = await fetchBillById(id);
        if (!isMounted) return;

        setFields(bill.extractedFields || {});
        setWarnings(bill.validationWarnings || []);
        setDocumentType(bill.documentType);
      } catch (err) {
        if (!isMounted) return;
        console.error("Failed to load bill:", err);
        setLoadError("Unable to load this bill");
      }
    }

    loadBill();
    return () => {
      isMounted = false;
    };
  }, [id]);

  function warningsForField(fieldName) {
    return warnings.filter((w) => w.field === fieldName);
  }

  function handleFieldChange(fieldName, value) {
    setFields((prev) => ({ ...prev, [fieldName]: value }));
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const result = await updateBillFields(id, fields);
      setWarnings(result.bill.validationWarnings || warnings);
      showToast("Changes saved", "success");
    } catch (err) {
      console.error("Save failed:", err);
      showToast("Failed to save changes", "error");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleApprove() {
    setIsApproving(true);
    try {
      await approveBill(id);
      showToast("Bill approved", "success");
      navigate("/");
    } catch (err) {
      console.error("Approval failed:", err);
      const message =
        err.response?.status === 409
          ? "This bill is already approved"
          : "Failed to approve bill";
      showToast(message, "error");
    } finally {
      setIsApproving(false);
    }
  }

  if (loadError) return <p className="status-error">{loadError}</p>;
  if (!fields) return <p>Loading...</p>;

  return (
    <div>
      <h1>Review Bill</h1>
      <p className="review-doctype">Document type: {documentType}</p>

      {Object.keys(fields).map((fieldName) => (
        <EditableField
          key={fieldName}
          label={fieldName}
          value={fields[fieldName]}
          onChange={(value) => handleFieldChange(fieldName, value)}
          warnings={warningsForField(fieldName)}
        />
      ))}

      <div className="review-actions">
        <button onClick={handleSave} disabled={isSaving || isApproving}>
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
        <button onClick={handleApprove} disabled={isSaving || isApproving}>
          {isApproving ? "Approving..." : "Approve"}
        </button>
      </div>
    </div>
  );
}

export default ReviewPage;