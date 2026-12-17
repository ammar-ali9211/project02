import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const getAdminConfig = () => {
  const token = sessionStorage.getItem("adminToken");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const createUserAxiosFunction = async (data) => {
  console.log("Create User Data:", { ...data, password: "hidden" });
  const response = await axios.post(`${API_URL}/users`, data, getAdminConfig());
  console.log("Create User Response:", response.data);
  return response.data;
};
