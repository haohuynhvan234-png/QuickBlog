import axios from "axios";

const API = "https://api-blog-af3u.onrender.com/api";

export const loginUser = (email, password) => {
  return axios.post(`${API}/auth/login`, { email, password });
};

export const registerUser = (email, username, password) => {
  return axios.post(`${API}/auth/register`, { email, username, password });
};

export const getMe = (token) => {
  return axios.get(`${API}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getStoredToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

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

export const getStoredUser = () => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

export const isLoggedIn = () => !!getStoredToken();

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

const getRawTokenFromValue = (token) => {
  if (!token) return null;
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

// Cấu hình interceptor toàn cục cho Axios để xử lý 401 Unauthorized an toàn
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const authHeader = error.config.headers?.Authorization;
      const requestToken = getRawTokenFromValue(
        authHeader?.replace("Bearer ", ""),
      );
      const currentToken = getRawTokenFromValue(localStorage.getItem("token"));

      // Chỉ xoá token và redirect về login nếu token hiện tại vẫn trùng khớp với token bị lỗi 401
      if (currentToken === requestToken) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);
