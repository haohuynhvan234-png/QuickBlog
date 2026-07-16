import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { getAllPosts, deletePost } from "@/components/services/postService";

const getLoggedInUser = () => {
  let token = localStorage.getItem("token");
  if (!token) return null;
  if (token.startsWith("{")) {
    try {
      const parsed = JSON.parse(token);
      token = parsed.token || parsed.accessToken || token;
    } catch (e) {}
  }
  try {
    const payloadBase64 = token.split(".")[1];
    return JSON.parse(atob(payloadBase64));
  } catch (e) {
    return null;
  }
};

export default function MyPost() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const currentUser = getLoggedInUser();

  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
      return;
    }

    const fetchMyPosts = async () => {
      try {
        setLoading(true);
        const data = await getAllPosts();
        const allPosts = data.items || data;
        setPosts(allPosts);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyPosts();
  }, [navigate]);

  const handleDelete = async (postId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
      return;
    }

    try {
      const success = await deletePost(postId);
      if (success) {
        setPosts((prevPosts) => prevPosts.filter((p) => p._id !== postId));
        alert("Post deleted successfully!");
      } else {
        alert("Failed to delete the post.");
      }
    } catch (err) {
      alert(`Error deleting post: ${err.message}`);
    }
  };

  const stripHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };

  return (
    <Layout>
      <section className="mx-auto min-h-[calc(100vh-24rem)] max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="mb-14 flex items-center justify-center gap-4 text-4xl font-bold text-indigo-600 sm:text-5xl">
          <span aria-hidden="true" className="text-5xl leading-none">
            ✍️
          </span>
          My Post
        </h1>
        <div className="min-h-[420px]">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Loading your posts...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="mt-12 text-center text-red-500 font-semibold">
              Error: {error}
            </div>
          ) : posts.length === 0 ? (
            <div className="mt-12 text-center text-slate-500 dark:text-slate-400">
              <p className="mb-4">You haven't created any posts yet.</p>
              <Link
                to="/create"
                className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                Create your first post
              </Link>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-4 font-bold uppercase tracking-wide dark:border-slate-800 text-base text-slate-950 dark:text-slate-100">
                      Title
                    </th>
                    <th className="border-b border-slate-200 px-4 py-4 font-bold uppercase tracking-wide dark:border-slate-800 text-base text-slate-950 dark:text-slate-100">
                      Content
                    </th>
                    <th className="border-b border-slate-200 px-4 py-4 font-bold uppercase tracking-wide dark:border-slate-800 w-36 text-base text-slate-950 dark:text-slate-100">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {posts.map((post) => (
                    <tr key={post._id}>
                      <td className="border-b border-slate-100 px-4 py-4 align-top dark:border-slate-800 font-semibold text-slate-900 dark:text-slate-100">
                        {post.title}
                      </td>
                      <td className="border-b border-slate-100 px-4 py-4 align-top dark:border-slate-800 text-slate-600 dark:text-slate-300">
                        <div className="max-w-lg line-clamp-3">
                          {post.excerpt || stripHtml(post.content)}
                        </div>
                      </td>
                      <td className="border-b border-slate-100 px-4 py-4 align-top dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <Link
                            aria-label={`View ${post.title}`}
                            className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 h-9 w-11 rounded-[10px] bg-blue-500 text-white shadow-none hover:bg-blue-600"
                            to={`/posts/${post._id}`}
                          >
                            <svg
                              className="h-5 w-5"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M7 6v11"></path>
                              <path d="M17 6v11"></path>
                              <path d="M7 8h10"></path>
                              <path d="M7 13h10"></path>
                              <path d="M5 10.5 3.5 16.5a3 3 0 0 0 5.8 1.5l1.2-4.5"></path>
                              <path d="M19 10.5 20.5 16.5a3 3 0 0 1-5.8 1.5l-1.2-4.5"></path>
                              <path d="M9 6a2 2 0 0 1 4 0"></path>
                              <path d="M15 6a2 2 0 0 0-4 0"></path>
                            </svg>
                          </Link>
                          {post.author?._id === currentUser?.sub && (
                            <button
                              onClick={() => handleDelete(post._id, post.title)}
                              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 h-9 w-11 rounded-[10px] bg-red-500 text-white shadow-none hover:bg-red-600 cursor-pointer"
                              aria-label={`Delete ${post.title}`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="lucide lucide-trash2 lucide-trash-2 h-5 w-5 stroke-[2.5]"
                                aria-hidden="true"
                              >
                                <path d="M10 11v6"></path>
                                <path d="M14 11v6"></path>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                                <path d="M3 6h18"></path>
                                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
