const API_BASE_URL = "https://api-blog-af3u.onrender.com/api/posts";

const getRawToken = () => {
  const token = localStorage.getItem("token");
  console.log("[DEBUG] Token from localStorage:", token);
  if (!token) return null;
  if (token.startsWith("{")) {
    try {
      const parsed = JSON.parse(token);
      const extracted = parsed.accessToken || parsed.token || token;
      console.log("[DEBUG] Extracted parsed token:", extracted);
      return extracted;
    } catch (e) {
      return token;
    }
  }
  return token;
};

const handleResponse = async (response, requestToken) => {
  if (!response.ok) {
    if (response.status === 401) {
      const currentToken = getRawToken();
      if (currentToken === requestToken) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Request failed with status ${response.status}`,
    );
  }
  return response.json();
};

export const getAllPosts = async () => {
  const response = await fetch(API_BASE_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch posts: ${response.statusText}`);
  }
  const data = await response.json();
  return data;
};

export const getPostById = async (id) => {
  const response = await fetch(`${API_BASE_URL}/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch post: ${response.statusText}`);
  }
  const data = await response.json();
  return data;
};

export const deletePost = async (id) => {
  const token = getRawToken();
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  
  if (!response.ok) {
    if (response.status === 401) {
      const currentToken = getRawToken();
      if (currentToken === token) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Request failed with status ${response.status}`,
    );
  }
  return true;
};

export const createPost = async (postData) => {
  const token = getRawToken();
  console.log("[DEBUG] Authorization token being sent to server:", token);
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(postData),
  });

  return handleResponse(response, token);
};