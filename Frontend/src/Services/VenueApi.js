import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const getAdminConfig = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("adminToken")}` } });
export const getVenuesAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/venues`);
  return response.data;
};
export const createVenueAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/venues`, data, getAdminConfig());
  return response.data;
};
export const updateVenueAxiosFunction = async (id, data) => {
  const response = await axios.put(`${API_URL}/venues/${id}`, data, getAdminConfig());
  return response.data;
};
