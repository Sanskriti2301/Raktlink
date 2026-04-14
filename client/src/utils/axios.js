import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Har request mein JWT token automatically add karo
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;