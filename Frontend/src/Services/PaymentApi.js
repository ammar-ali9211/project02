import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const config = (key) => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem(key)}` } });
export const getMyStatementsAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/payments/my`, config("participantToken"));
  return response.data;
};
export const submitPaymentAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/payments`, data, config("participantToken"));
  return response.data;
};
export const getPendingPaymentsAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/payments/pending`, config("adminToken"));
  return response.data;
};
export const verifyPaymentAxiosFunction = async (id) => {
  const response = await axios.post(`${API_URL}/payments/${id}/verify`, {}, config("adminToken"));
  return response.data;
};
export const rejectPaymentAxiosFunction = async (id, reason) => {
  const response = await axios.post(`${API_URL}/payments/${id}/reject`, { reason }, config("adminToken"));
  return response.data;
};
