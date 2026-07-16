import React, { useState, useEffect } from "react";
import HeroSection from "../../components/HeroSection";
import BlogCard from "../../components/BlogCard";
import Layout from "@/components/Layout";
import { getAllPosts } from "@/components/services/postService";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const data = await getAllPosts();
        setPosts(data.items || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <Layout>
      <section className="mx-auto max-w-7xl px-5 pb-10 pt-9 sm:px-6 lg:pt-10">
        <HeroSection />

        {loading && (
          <div className="mt-12 flex justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading posts...
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-12 text-center">
            <p className="text-red-500 font-semibold">Error: {error}</p>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="mt-12 text-center">
            <p className="text-slate-500 dark:text-slate-400">
              No posts found.
            </p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div className="mt-9 grid place-items-center gap-6 sm:mt-12 sm:grid-cols-2 sm:place-items-stretch lg:grid-cols-4">
            {posts.map((post) => (
              <BlogCard
                key={post._id}
                id={post._id}
                title={post.title}
                excerpt={post.content}
                category={post.tags}
                image={post.image}
              />
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
};

export default Home;
