import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const config = (key) => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem(key)}` } });
export const assignJudgeAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/judging/assign`, data, config("organizerToken"));
  return response.data;
};
export const getJudgesAxiosFunction = async (code) => {
  const response = await axios.get(`${API_URL}/judging/judges/${code}`, config("organizerToken"));
  return response.data;
};
export const openAttendanceAxiosFunction = async (code) => {
  const response = await axios.post(`${API_URL}/judging/attendance/open`, { code }, config("organizerToken"));
  return response.data;
};
export const getAttendanceAxiosFunction = async (code) => {
  const response = await axios.get(`${API_URL}/judging/attendance/${code}`, config("organizerToken"));
  return response.data;
};
export const decideAttendanceAxiosFunction = async (code, data) => {
  const response = await axios.post(`${API_URL}/judging/attendance/${code}/decide`, data, config("organizerToken"));
  return response.data;
};
export const finalizeAttendanceAxiosFunction = async (code) => {
  const response = await axios.post(`${API_URL}/judging/attendance/${code}/finalize`, {}, config("organizerToken"));
  return response.data;
};
export const getMyJudgingAxiosFunction = async () => {
  const response = await axios.get(`${API_URL}/judging/my`, config("judgeToken"));
  return response.data;
};
export const getJudgeTeamsAxiosFunction = async (code) => {
  const response = await axios.get(`${API_URL}/judging/teams/${code}`, config("judgeToken"));
  return response.data;
};
export const saveDraftAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/judging/draft`, data, config("judgeToken"));
  return response.data;
};
export const submitScoresAxiosFunction = async (data) => {
  const response = await axios.post(`${API_URL}/judging/submit`, data, config("judgeToken"));
  return response.data;
};
