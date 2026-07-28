import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

export async function uploadBills(files, onUploadProgress) {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });
  const response = await api.post("/bills/upload", formData, {
    onUploadProgress,
  });
  return response.data; // { uploaded: [{ billId }, ...] }
}

export async function fetchBills() {
  const response = await api.get("/bills");
  return response.data;
}

export async function fetchBillStatus(id) {
  const response = await api.get(`/bills/${id}/status`);
  return response.data; // { status }
}

export async function fetchBillById(id) {
  const response = await api.get(`/bills/${id}`);
  return response.data;
}

export async function updateBillFields(id, extractedFields) {
  const response = await api.patch(`/bills/${id}`, { extractedFields });
  return response.data;
}

export async function approveBill(id) {
  const response = await api.post(`/bills/${id}/approve`);
  return response.data;
}