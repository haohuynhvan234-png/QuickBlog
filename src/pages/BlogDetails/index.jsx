import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "@/components/Layout";
import { getPostById } from "@/components/services/postService";

export default function BlogDetails() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const data = await getPostById(id);
        setPost(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading post...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !post) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
          <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">
            {error ? `Error: ${error}` : "Post not found"}
          </p>
          <Link
            className="font-semibold text-indigo-600 hover:text-indigo-700"
            to="/home"
          >
            &larr; Back to Home
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-5 pb-12 pt-2 sm:px-6 sm:pt-6">
        <div className="mb-4 text-center text-sm font-semibold text-indigo-600 sm:text-base">
          Published on{" "}
          <time>
            {new Date(post.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        </div>
        <h1 className="mx-auto mb-4 max-w-2xl text-center text-2xl font-semibold leading-snug tracking-normal text-slate-950 dark:text-white sm:text-4xl">
          {post.title}
        </h1>
        <div className="mb-10 flex flex-wrap justify-center gap-2 sm:mb-12">
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-white px-4 py-1 text-xs font-semibold text-indigo-600 dark:border-indigo-800 dark:bg-slate-950 dark:text-indigo-200">
            {post.tags}
          </span>
        </div>
        {post.image && (
          <img
            alt={post.title}
            className="mx-auto mb-9 max-h-[26rem] max-w-full rounded-[1.25rem] object-contain sm:mb-10"
            src={post.image}
          />
        )}
        <div
          className="prose-content mx-auto max-w-2xl text-left text-base leading-7 text-slate-900 dark:text-slate-100"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </Layout>
  );
}
