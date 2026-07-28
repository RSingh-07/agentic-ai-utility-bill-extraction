function EditableField({ label, value, onChange, warnings }) {
  const highestSeverity = warnings.some((w) => w.severity === "high")
    ? "high"
    : warnings.length > 0
    ? "medium"
    : null;

  return (
    <div className={`field${highestSeverity ? ` field-${highestSeverity}` : ""}`}>
      <label>{label}</label>
      <input
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
      {warnings.map((w, i) => (
        <p key={i} className={`field-warning field-warning-${w.severity}`}>
          ⚠ {w.message}
        </p>
      ))}
    </div>
  );
}

export default EditableField;