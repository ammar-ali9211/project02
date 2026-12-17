import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const getOrganizerConfig = () => {
  const token = sessionStorage.getItem("organizerToken");
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getHomeAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/events/home`);
  console.log("Home Response:", response.data);
  return response.data;
};

export const getPublicEventsAxiosFunction = async (params) => {
  const response = await axios.get(`${API_URL}/events`, { params });
  console.log("Public Events Response:", response.data);
  return response.data;
};

export const getEventDetailsAxiosFunction = async (code) => {
  const token =
    sessionStorage.getItem("organizerToken") ||
    sessionStorage.getItem("adminToken") ||
    sessionStorage.getItem("participantToken") ||
    sessionStorage.getItem("judgeToken");
  const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  const response = await axios.get(`${API_URL}/events/${code}`, config);
  console.log("Event Details Response:", response.data);
  return response.data;
};

export const createEventAxiosFunction = async (data) => {
  console.log("Create Event Data:", data);
  const response = await axios.post(`${API_URL}/events`, data, getOrganizerConfig());
  console.log("Create Event Response:", response.data);
  return response.data;
};

export const getMyEventsAxiosFunction = async (search = "") => {
  const response = await axios.get(`${API_URL}/events/my`, {
    ...getOrganizerConfig(),
    params: { search },
  });
  console.log("My Events Response:", response.data);
  return response.data;
};

export const updateEventAxiosFunction = async (id, data) => {
  console.log("Update Event Data:", data);
  const response = await axios.put(`${API_URL}/events/${id}`, data, getOrganizerConfig());
  console.log("Update Event Response:", response.data);
  return response.data;
};

export const publishEventAxiosFunction = async (id) => {
  const response = await axios.post(
    `${API_URL}/events/${id}/publish`,
    {},
    getOrganizerConfig()
  );
  console.log("Publish Event Response:", response.data);
  return response.data;
};

export const unpublishEventAxiosFunction = async (id) => {
  const response = await axios.post(
    `${API_URL}/events/${id}/unpublish`,
    {},
    getOrganizerConfig()
  );
  console.log("Unpublish Event Response:", response.data);
  return response.data;
};
