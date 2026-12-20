import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const config = (key) => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem(key)}` } });
export const getSessionAxiosFunction = async (code) => {
  const response = await axios.get(`${API_URL}/program/session/${code}`, config("organizerToken"));
  return response.data;
};
export const assignSessionAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/program/assign`, data, config("organizerToken"));
  return response.data;
};
export const getProgramAxiosFunction = async (params = {}) => {
  const response = await axios.get(`${API_URL}/program`, { params });
  return response.data;
};
export const getMySessionsAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/program/my`, config("participantToken"));
  return response.data;
};
