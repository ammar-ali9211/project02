import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const config = (key) => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem(key)}` } });
export const getResultsAxiosFunction = async (code, version) => {
  const response = await axios.get(`${API_URL}/results/${code}`, { params: version ? { version } : {} });
  return response.data;
};
export const publishResultsAxiosFunction = async (code) => {
  const response = await axios.post(`${API_URL}/results/publish`, { code }, config("organizerToken"));
  return response.data;
};
export const submitAppealAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/results/appeal`, data, config("participantToken"));
  return response.data;
};
export const getAppealsAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/results/admin/appeals`, config("adminToken"));
  return response.data;
};
export const ruleAppealAxiosFunction = async (id, data) => {
  const response = await axios.post(`${API_URL}/results/admin/appeals/${id}/rule`, data, config("adminToken"));
  return response.data;
};
export const cancelEventAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/admin/cancel-event`, data, config("adminToken"));
  return response.data;
};
export const refundAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/admin/refund`, data, config("adminToken"));
  return response.data;
};
export const getReportAxiosFunction = async (params = {}) => {
  const response = await axios.get(`${API_URL}/admin/report`, { ...config("adminToken"), params });
  return response.data;
};
export const lookupAxiosFunction = async (params) => {
  const response = await axios.get(`${API_URL}/admin/lookup`, { ...config("adminToken"), params });
  return response.data;
};
export const getAuditAxiosFunction = async (params = {}) => {
  const response = await axios.get(`${API_URL}/admin/audit`, { ...config("adminToken"), params });
  return response.data;
};
