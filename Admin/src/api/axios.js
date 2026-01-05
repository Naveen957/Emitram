import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:4000/api", 
  headers: {
    "Content-Type": "application/json",
  },
});

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem("accessToken"); 
      window.location.href = "http://localhost:5174/";
    }
    return Promise.reject(error);
  }
);



export default instance;