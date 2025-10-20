"use client";

import React, { useEffect, useState, useCallback } from "react";
import BlogCard from "../../components/common/BlogCard";
import BlogsSkeleton from "../../components/common/BlogsSkeleton";
import api from "@/lib/axios";

const BlogListing = () => {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null); // single category selection
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Fetch all blogs or filtered blogs by category
  const fetchBlogs = async (category = null) => {
    try {
      setLoading(true);
      setApiError(null);
      let url = "/api/v1/blogs";
      if (category && category !== "all") {
        url += `/?category=${category}`;
      }
      const res = await api.get(url);
      const allBlogs = res.data.data;
      const activeBlogs = allBlogs.filter(blog => blog.status === "active");
      setBlogs(activeBlogs);
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setApiError("Failed to fetch blogs. Please try again.");
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch categories from API
  const fetchCategories = async () => {
    try {
      const res = await api.get("/api/v1/blogs/categories");
      if (res.data.status === "success") {
        // Map API categories to { label, value } format
        const apiCategories = res.data.data.map(cat => ({
          label: cat.name.charAt(0).toUpperCase() + cat.name.slice(1),
          value: cat.name,
        }));
        setCategories([{ label: "All", value: "all" }, ...apiCategories]);
      } else {
        setCategories([{ label: "All", value: "all" }]);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategories([{ label: "All", value: "all" }]);
    }
  };

  // On mount, fetch categories and all blogs
  useEffect(() => {
    fetchCategories();
    fetchBlogs();
  }, []);

  // Memoized handlers for performance
  const handleCategoryClick = useCallback((categoryValue) => {
    setSelectedCategory(categoryValue === "all" ? null : categoryValue);
    fetchBlogs(categoryValue === "all" ? null : categoryValue);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedCategory(null);
    fetchBlogs();
  }, []);

  const handleRetry = useCallback(() => {
    fetchBlogs(selectedCategory);
  }, [selectedCategory]);

  // Determine active category for button highlighting
  const isCategoryActive = (categoryValue) => {
    return selectedCategory === categoryValue || (!selectedCategory && categoryValue === "all");
  };

  return (
    <div className="w-[99%] md:w-[90%] max-w-[1920px] p-4 pb-2 my-4 pt-5 mx-auto flex flex-wrap justify-between gap-4">
      {/* Category Filter Buttons - Order: top on mobile, right sidebar on xl */}
      <div className="w-[99%] xl:w-[25%] mb-6 order-1 xl:order-2">
        <h2 className="text-lg md:text-xl font-semibold mb-4">Filter By Categories :</h2>
        <div className="flex flex-nowrap lg:flex-wrap overflow-x-auto lg:overflow-visible gap-2 lg:gap-3 pb-2 lg:pb-0 scrollbar-hide">
          {categories.map((category) => (
            <button
              key={category.value}
              onClick={() => handleCategoryClick(category.value)}
              aria-label={`Filter by ${category.label}`}
              className={`px-3 py-1.5 text-xs rounded-xl border transition-colors whitespace-nowrap ${
                isCategoryActive(category.value)
                  ? "bg-[#EE436B] text-white border-[#EE436B] cursor-pointer"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100 cursor-pointer"
              }`}
            >
              {category.label}
            </button>
          ))}
          {selectedCategory && (
            <button
              onClick={handleClearSelection}
              aria-label="Clear category filter"
              className="px-3 py-1.5 text-xs rounded-xl border bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200 cursor-pointer whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Blog Content - Order: below filters on mobile, left on xl */}
      <div className="w-[99%] xl:w-[70%] max-w-[1719px] order-2 xl:order-1">
        {loading ? (
          <BlogsSkeleton rows={3} variant="listing" /> 
        ) : apiError ? (
          <div className="p-10 text-center text-red-600 font-semibold bg-red-50 rounded-lg">
            <p>{apiError}</p>
            <button
              onClick={handleRetry}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:gap-6 mb-6">
            {blogs.map((blog) => (
              <BlogCard key={blog.id} data={blog} variant="listing" />
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-gray-500 font-medium bg-gray-50 rounded-lg">
            No blogs found. Try a different category.
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogListing;
