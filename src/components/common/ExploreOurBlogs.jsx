"use client";
import React, { useEffect, useState, useCallback } from "react";
import BlogCard from "./BlogCard";
import BlogsSkeleton from "./BlogsSkeleton";
import api from "@/lib/axios"; 
import BlackGradientTitle from "../titles/black-gradient-title";
import SeeMore from "../CTA/see-more";


const ExplorOurBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // For user-facing errors



  const fetchBlogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null); // Clear previous errors

    

      const res = await api.get("/api/v1/blogs"); // Uses your Axios instance (auto-handles auth, timeouts, etc.)

      // Handle API response (assumes nested structure)
      const apiBlogs = res.data.data || []; // Fallback to empty array

      // Filter and map active blogs (as in your original code)
      const activeBlogs = apiBlogs
        .filter((blog) => blog.status === "active")
        .map((blog) => ({
          id: blog.id,
          title: blog.title,
          content: blog.content,
          tags: blog.tags,
          image: blog.image,
          author: blog.author, // For BlogCard usage
          date: blog.createdAt, // For BlogCard if needed
        }));

      setBlogs(activeBlogs);
    } catch (err) {
     
      console.error("Error fetching blogs:", err);
      
      const errorMessage = err.response?.data?.message || err.message || "Failed to load blogs. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []); 

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);


  const handleRefetch = () => {
    fetchBlogs();
  };

  return (
    <>
      <div className="w-[99%] md:w-[100%] max-w-7xl pb-2 pt-10 px-5 mx-auto">
        <div className="flex items-center flex-col h-[100%] max-h-[102px] justify-between xl:justify-center my-4">
          <BlackGradientTitle variant="section-header">
            Explore Our Blog Posts
          </BlackGradientTitle>

          <p className="text-center text-[0.9rem] xl:text-[1.1rem] text-gray-500 w-[91%] mx-auto xl:mb-10">
            Explore blog posts about smarter property rental decisions.
          </p>
        </div>

        <div className="w-[100%] mx-auto cursor-pointer">
          {loading ? (
            <BlogsSkeleton rows={1} columns={2} />
          ) : error ? (
            // Error UI: Simple message; could be a toast or retry button
            <div className="text-center py-8 text-red-500">
              <p>{error}</p>
              <button
                onClick={handleRefetch}
                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Retry
              </button>
            </div>
          ) : blogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-4 space-y-6 xl:space-y-0 xl:gap-4">
              {blogs.slice(0, 4).map((blog, index) => (
                <BlogCard key={blog.id || index} data={blog} variant="cardUI" />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">No blogs found.</div>
          )}
        </div>

        <div className="flex justify-center mt-15">
          <SeeMore text="View All Blogs" href="/blogs/blogsListing" size="small" />
        </div>
      </div>
    </>
  );
};

export default ExplorOurBlogs;