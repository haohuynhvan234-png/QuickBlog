import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { createPost } from "@/components/services/postService";

export default function Create() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [listPost, setListPost] = React.useState(() => {
    const savedPosts = localStorage.getItem("posts");
    return savedPosts ? JSON.parse(savedPosts) : [];
  });

  const addTask = (task) => {
    const newTask = {
      _id: Date.now(),
      text: task,
      title,
      content,
      image,
      tags,
      completed: false,
    };

    const updatedTasks = [...listPost, newTask];
    setListPost(updatedTasks);
    localStorage.setItem("posts", JSON.stringify(updatedTasks));
  };
  const [inputValue, setInputValue] = React.useState("");

  const handlePost = (e) => {
    e.preventDefault();
    if (inputValue.trim() !== "") {
      addTask(inputValue.trim());
      setInputValue("");
    }
  };
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  // tạo state cho id bài đăng theo ngày

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    let editorInstance = null;

    const initEditor = () => {
      if (window.tinymce) {
        window.tinymce.init({
          selector: "#tiny-editor",
          height: 420,
          menubar: true,
          plugins: [
            "advlist",
            "autolink",
            "lists",
            "link",
            "image",
            "charmap",
            "preview",
            "anchor",
            "searchreplace",
            "visualblocks",
            "code",
            "fullscreen",
            "insertdatetime",
            "media",
            "table",
            "help",
            "wordcount",
          ],
          toolbar:
            "undo redo | blocks | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image | code",
          branding: false,
          promotion: false,
          setup: (editor) => {
            editorInstance = editor;
            editor.on("change keyup undo redo", () => {
              setContent(editor.getContent());
            });
          },
          skin: "oxide",
          content_css: "default",
        });
      }
    };

    const scriptId = "tinymce-cdn-script";
    let script = document.getElementById(scriptId);

    if (!window.tinymce) {
      if (!script) {
        script = document.createElement("script");
        script.id = scriptId;
        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/tinymce/6.8.2/tinymce.min.js";
        script.referrerPolicy = "origin";
        document.body.appendChild(script);
      }
      script.addEventListener("load", initEditor);
    } else {
      initEditor();
    }

    return () => {
      if (editorInstance) {
        editorInstance.destroy();
      }
      if (window.tinymce) {
        window.tinymce.remove("#tiny-editor");
      }
    };
  }, []);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      //content=tagInput
      setContent(tagInput.trim());
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a blog title.");
      return;
    }

    // Lấy nội dung trực tiếp từ TinyMCE editor để đảm bảo dữ liệu mới nhất
    const editorContent = window.tinymce
      ? window.tinymce.get("tiny-editor")?.getContent()
      : content;

    if (
      !editorContent ||
      !editorContent.trim() ||
      editorContent === "<p></p>"
    ) {
      setError("Please enter blog content.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const postData = {
        title,
        content: editorContent,
        image:
          image ||
          "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
        tags,
        category: tags[0] || "General",
      };

      await createPost(postData);
      alert("Blog created successfully!");
      navigate("/home");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create blog post",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="mb-10 flex items-center justify-center gap-4 text-4xl font-bold text-indigo-600 sm:text-6xl">
          Create Blog
        </h1>

        {error && (
          <div className="mb-6 text-center text-sm font-semibold text-red-500 bg-red-50 dark:bg-red-950/20 p-2.5 rounded-md border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Blog Image Upload */}
          <label className="block">
            <span className="mb-3 block font-semibold text-slate-900 dark:text-slate-100">
              Blog Image
            </span>
            <div>
              <input
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                type="file"
                onChange={handleFileChange}
              />
              {image ? (
                <div className="relative group rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[300px] flex justify-center bg-slate-50 dark:bg-slate-900">
                  <img
                    alt="Blog preview"
                    className="max-h-[300px] object-contain w-full"
                    src={image}
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleImageClick}
                      className="bg-white text-slate-900 font-semibold px-4 py-2 rounded-md hover:bg-slate-100 transition text-sm cursor-pointer"
                    >
                      Change Image
                    </button>
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="bg-red-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-red-700 transition text-sm cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleImageClick}
                  className="flex h-24 w-full items-center justify-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 cursor-pointer"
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
                    className="lucide lucide-image-up h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"></path>
                    <path d="m14 19.5 3-3 3 3"></path>
                    <path d="M17 22v-5.5"></path>
                    <circle cx="9" cy="9" r="2"></circle>
                  </svg>
                  Click to upload image
                </button>
              )}
            </div>
          </label>

          {/* Blog Title */}
          <label className="block">
            <span className="mb-3 block font-semibold text-slate-900 dark:text-slate-100">
              Blog Title
            </span>
            <input
              className="h-11 w-full rounded-md border border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
              placeholder="Enter blog title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          {/* Blog Content (TinyMCE Rich Text Editor) */}
          <label className="block">
            <span className="mb-3 block font-semibold text-slate-900 dark:text-slate-100">
              Blog Content
            </span>
            <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white">
              <textarea
                id="tiny-editor"
                className="w-full min-h-[420px] p-4 text-sm text-slate-900 bg-white outline-none resize-none"
                placeholder="Write your blog post content here..."
                defaultValue=""
              />
            </div>
          </label>

          {/* Blog Tag Input */}
          <label className="block">
            <span className="mb-3 block font-semibold text-slate-900 dark:text-slate-100">
              Blog Tag
            </span>
            <div className="flex gap-2">
              <input
                className="h-11 w-full rounded-md border border-slate-200 bg-white px-4 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
                placeholder="Enter blog tag"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <button
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 h-10 px-4 shrink-0 cursor-pointer"
                type="button"
                onClick={handleAddTag}
              >
                Add Tag
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-200"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-500 ml-1 text-xs font-bold"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </label>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              disabled={loading}
              onClick={handlePost}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-60 bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 h-9 rounded-md px-4 text-sm cursor-pointer"
            >
              {loading ? "Creating..." : "Create Blog"}
            </button>
          </div>
        </form>
      </section>
    </Layout>
  );
}
