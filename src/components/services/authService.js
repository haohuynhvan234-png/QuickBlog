import axios from "axios";

const API = "https://api-blog-af3u.onrender.com/api";

const getRawTokenFromValue = (token) => {
  if (!token) return null;
  if (typeof token !== "string") token = String(token);
  if (token.startsWith("{")) {
    try {
      const parsed = JSON.parse(token);
      return parsed.accessToken || parsed.token || token;
    } catch (e) {
      return token;
    }
  }
  return token;
};

export const getStoredToken = () =>
  getRawTokenFromValue(localStorage.getItem("token"));

export const getStoredUser = () => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

export const setStoredToken = (token) => {
  localStorage.setItem("token", token);
};

export const setStoredUser = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearStoredAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const isAuthenticated = () => !!getStoredToken();

export const getAuthHeaders = () => {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

axios.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export const loginUser = (email, password) => {
  return axios.post(`${API}/auth/login`, { email, password });
};

export const registerUser = (email, username, password) => {
  return axios.post(`${API}/auth/register`, { email, username, password });
};

export const getMe = (token) => {
  const authToken = token || getStoredToken();
  return axios.get(`${API}/auth/me`, {
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });
};

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const authHeader = error.config.headers?.Authorization;
      const requestToken = getRawTokenFromValue(
        authHeader?.replace("Bearer ", ""),
      );
      const currentToken = getStoredToken();

      if (currentToken && requestToken && currentToken === requestToken) {
        clearStoredAuth();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);
