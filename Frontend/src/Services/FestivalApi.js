import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const getAdminConfig = () => {
  const token = sessionStorage.getItem("adminToken");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getFestivalAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/festival`);
  console.log("Festival Response:", response.data);
  return response.data;
};

export const updateFestivalAxiosFunction = async (data) => {
  console.log("Update Festival Data:", data);
  const response = await axios.put(`${API_URL}/festival`, data, getAdminConfig());
  console.log("Update Festival Response:", response.data);
  return response.data;
};

export const advanceClockAxiosFunction = async (data) => {
  console.log("Advance Clock Data:", data);
  const response = await axios.post(
    `${API_URL}/festival/advance-clock`,
    data,
    getAdminConfig()
  );
  console.log("Advance Clock Response:", response.data);
  return response.data;
};

export const formatFestivalTime = (value) => {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
};

export const formatFestivalDate = (value) => {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00Z`));
};

export const toDateTimeLocalValue = (value) => {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(value));
  const part = (type) => parts.find((p) => p.type === type).value;
  const hour = part("hour") === "24" ? "00" : part("hour");
  return `${part("year")}-${part("month")}-${part("day")}T${hour}:${part("minute")}`;
};
