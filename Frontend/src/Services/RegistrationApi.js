import axios from "axios";
import { getSessionUser } from "./AuthApi.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const getConfig = () => {
  const user = getSessionUser();
  const token = user ? sessionStorage.getItem(`${user.role}Token`) : null;
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getEventStatusAxiosFunction = async (code) => {
  const response = await axios.get(`${API_URL}/registration/events/${code}/status`, getConfig());
  return response.data;
};

export const getMyRegistrationAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/registration/my`, getConfig());
  return response.data;
};

export const createTeamAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/registration/teams`, data, getConfig());
  return response.data;
};

export const getMyTeamsAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/registration/teams`, getConfig());
  return response.data;
};

export const inviteToTeamAxiosFunction = async (teamId, email) => {
  const response = await axios.post(`${API_URL}/registration/teams/${teamId}/invite`, { email }, getConfig());
  return response.data;
};

export const leaveTeamAxiosFunction = async (teamId) => {
  const response = await axios.post(`${API_URL}/registration/teams/${teamId}/leave`, {}, getConfig());
  return response.data;
};

export const transferCaptainAxiosFunction = async (teamId, memberId) => {
  const response = await axios.post(`${API_URL}/registration/teams/${teamId}/transfer`, { memberId }, getConfig());
  return response.data;
};

export const getMyInvitationsAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/registration/invitations`, getConfig());
  return response.data;
};

export const revokeInvitationAxiosFunction = async (id) => {
  const response = await axios.post(`${API_URL}/registration/invitations/${id}/revoke`, {}, getConfig());
  return response.data;
};

export const respondInvitationAxiosFunction = async (id, accept) => {
  const response = await axios.post(`${API_URL}/registration/invitations/${id}/respond`, { accept }, getConfig());
  return response.data;
};

export const enterEventAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/registration/enter`, data, getConfig());
  return response.data;
};

export const withdrawEntryAxiosFunction = async (id, reason = "") => {
  const response = await axios.post(`${API_URL}/registration/entries/${id}/withdraw`, { reason }, getConfig());
  return response.data;
};

export const getOrganizerClaimsAxiosFunction = async (code) => {
  const response = await axios.get(`${API_URL}/registration/organizer/events/${code}`, getConfig());
  return response.data;
};

export const getMyNoticesAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/registration/notices`, getConfig());
  return response.data;
};

export const markNoticeReadAxiosFunction = async (id) => {
  const response = await axios.post(`${API_URL}/registration/notices/${id}/read`, {}, getConfig());
  return response.data;
};
