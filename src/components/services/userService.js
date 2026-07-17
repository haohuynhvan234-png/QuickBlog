import axios from "axios";

const API = "https://api-blog-af3u.onrender.com/api/users";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getAllUsers = () => {
  return axios.get(API, getHeaders());
};

export const deleteUser = (id) => {
  return axios.delete(`${API}/${id}`, getHeaders());
};

export const changeUserRole = (id, role) => {
  return axios.put(`${API}/${id}/role`, { role }, getHeaders());
};
