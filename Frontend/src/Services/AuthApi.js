import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const registerAxiosFunction = async (data) => {
  console.log("Register Data:", { ...data, password: "hidden" });
  const response = await axios.post(`${API_URL}/auth/register`, data);
  console.log("Register Response:", response.data);
  return response.data;
};

export const loginAxiosFunction = async (data) => {
  console.log("Login Data:", { ...data, password: "hidden" });
  const response = await axios.post(`${API_URL}/auth/login`, data);
  console.log("Login Response:", response.data);
  return response.data;
};

export const saveSession = (token, user) => {
  sessionStorage.setItem(`${user.role}Token`, token);
  sessionStorage.setItem("user", JSON.stringify(user));
};

export const getSessionUser = () => {
  const user = sessionStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

export const clearSession = () => {
  ["participantToken", "organizerToken", "adminToken", "judgeToken", "user"].forEach((key) =>
    sessionStorage.removeItem(key)
  );
};

export const roleHomePath = (role) => {
  if (role === "admin") return "/admin-dashboard";
  if (role === "organizer") return "/organizer-dashboard";
  if (role === "judge") return "/judge-profile";
  return "/participant-dashboard";
};

const getTokenConfig = () => {
  const user = getSessionUser();
  const token = user ? sessionStorage.getItem(`${user.role}Token`) : null;
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getMeAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/auth/me`, getTokenConfig());
  console.log("Me Response:", response.data);
  return response.data;
};

export const updateProfileAxiosFunction = async (data) => {
  console.log("Update Profile Data:", data);
  const response = await axios.put(`${API_URL}/auth/profile`, data, getTokenConfig());
  console.log("Update Profile Response:", response.data);
  return response.data;
};
