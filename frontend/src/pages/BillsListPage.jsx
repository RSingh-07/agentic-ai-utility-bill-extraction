import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { fetchBills } from "../api/bills";

const REVIEWABLE_STATUSES = ["validated", "reviewed"];

function linkForBill(bill) {
  if (REVIEWABLE_STATUSES.includes(bill.status)) {
    return `/bills/${bill._id}/review`;
  }
  return `/bills/${bill._id}/status`;
}

// Pulls the distinct values actually present in the data for a given key,
// so filter dropdowns only ever offer choices that exist right now rather
// than a hardcoded list that could drift out of sync with real statuses.
function uniqueValues(bills, key) {
  const values = new Set(bills.map((bill) => bill[key] || "—"));
  return Array.from(values).sort();
}

function BillsListPage() {
  const [bills, setBills] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const [filenameFilter, setFilenameFilter] = useState("");
  const [documentTypeFilter, setDocumentTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");

  useEffect(() => {
    let isMounted = true;

    async function loadBills() {
      try {
        const data = await fetchBills();
        if (isMounted) setBills(data);
      } catch (err) {
        if (isMounted) {
          console.error("Failed to load bills:", err);
          setLoadError("Unable to load bills");
        }
      }
    }

    loadBills();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredBills = useMemo(() => {
    if (!bills) return [];
    return bills.filter((bill) => {
      const matchesFilename = bill.originalFilename
        .toLowerCase()
        .includes(filenameFilter.toLowerCase());
      const matchesDocType =
        documentTypeFilter === "all" ||
        (bill.documentType || "—") === documentTypeFilter;
      const matchesStatus = statusFilter === "all" || bill.status === statusFilter;
      const matchesApproval =
        approvalFilter === "all" || bill.approvalStatus === approvalFilter;
      return matchesFilename && matchesDocType && matchesStatus && matchesApproval;
    });
  }, [bills, filenameFilter, documentTypeFilter, statusFilter, approvalFilter]);

  if (loadError) return <p className="status-error">{loadError}</p>;
  if (!bills) return <p>Loading...</p>;

  return (
    <div>
      <h1>All Bills</h1>
      {bills.length === 0 ? (
        <p>
          No bills uploaded yet. <Link to="/upload">Upload one</Link>.
        </p>
      ) : (
        <>
          <div className="bills-filters">
            <input
              type="text"
              placeholder="Filter by filename..."
              value={filenameFilter}
              onChange={(e) => setFilenameFilter(e.target.value)}
            />
            <select
              value={documentTypeFilter}
              onChange={(e) => setDocumentTypeFilter(e.target.value)}
            >
              <option value="all">All document types</option>
              {uniqueValues(bills, "documentType").map((val) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              {uniqueValues(bills, "status").map((val) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </select>
            <select
              value={approvalFilter}
              onChange={(e) => setApprovalFilter(e.target.value)}
            >
              <option value="all">All approval states</option>
              {uniqueValues(bills, "approvalStatus").map((val) => (
                <option key={val} value={val}>
                  {val}
                </option>
              ))}
            </select>
          </div>

          {filteredBills.length === 0 ? (
            <p>No bills match the current filters.</p>
          ) : (
            <table className="bills-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Filename</th>
                  <th>Document Type</th>
                  <th>Status</th>
                  <th>Approval</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill, index) => (
                  <tr key={bill._id}>
                    <td>{index + 1}</td>
                    <td>{bill.originalFilename}</td>
                    <td>{bill.documentType || "—"}</td>
                    <td>{bill.status}</td>
                    <td>{bill.approvalStatus}</td>
                    <td>
                      <Link to={linkForBill(bill)}>
                        {REVIEWABLE_STATUSES.includes(bill.status) ? "Review" : "View"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}

export default BillsListPage;