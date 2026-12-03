import axios from "axios";

const API = axios.create({
      //baseURL: "https://localhost:7214/api"
      baseURL: import.meta.env.VITE_API_URL,
    //baseURL: "http://52.66.137.60:5000/api"
    //baseURL: "http://13.127.217.238:5000/api"
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/auth/login");

    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

export default API;