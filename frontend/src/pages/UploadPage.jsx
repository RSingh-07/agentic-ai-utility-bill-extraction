import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FileDropzone from "../components/FileDropzone";
import { uploadBills } from "../api/bills";
import { useToast } from "../components/Toast";

function UploadPage() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();
  const showToast = useToast();

  async function handleUpload() {
    if (selectedFiles.length === 0) {
      showToast("Select at least one file first", "error");
      return;
    }

    setIsUploading(true);
    setProgress(0);

    try {
      const result = await uploadBills(selectedFiles, (progressEvent) => {
        if (progressEvent.total) {
          const percent = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percent);
        }
      });

      showToast(`${result.uploaded.length} bill(s) uploaded successfully`, "success");

      if (result.uploaded.length === 1) {
        navigate(`/bills/${result.uploaded[0].billId}/status`);
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Upload failed:", err);
      const message =
        err.response?.data?.error || "Upload failed — please try again";
      showToast(message, "error");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div>
      <h1>Upload a Bill</h1>
      <FileDropzone onFilesSelected={setSelectedFiles} />
      {isUploading && <p>Uploading... {progress}%</p>}
      <button onClick={handleUpload} disabled={isUploading || selectedFiles.length === 0}>
        {isUploading ? "Uploading..." : "Upload"}
      </button>
    </div>
  );
}

export default UploadPage;