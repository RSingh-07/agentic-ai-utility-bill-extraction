import { useRef, useState } from "react";

function FileDropzone({ onFilesSelected }) {
  const inputRef = useRef(null);
  const [selectedFiles, setSelectedFiles] = useState([]);

  function handleChange(event) {
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    onFilesSelected(files);
  }

  function handleClick() {
    inputRef.current.click();
  }

  return (
    <div className="dropzone" onClick={handleClick}>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={handleChange}
        style={{ display: "none" }}
      />
      {selectedFiles.length === 0 ? (
        <p>Click to select one or more bills (PDF, PNG, JPG)</p>
      ) : (
        <ul>
          {selectedFiles.map((file) => (
            <li key={`${file.name}-${file.lastModified}`}>{file.name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileDropzone;