"use client";
import React, { useState, useEffect } from "react";
import api from "@/lib/axios";
import { Button } from "../ui/button";
import Header from "../landing/header";
import Footer from "@/components/common/Footer";
import { ChevronDown } from "lucide-react";

// 🧠 React Icons (Font Awesome)
import {
  FaFacebookF,
  FaWhatsapp,
  FaLink,
} from "react-icons/fa";
import { BsTwitterX } from "react-icons/bs";

function BlogsDetailSkeleton() {
  const skeletonBlock = "bg-gray-300 rounded animate-pulse";

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background">
        <div className="mx-auto px-4 py-8 max-w-5xl">
          <article className="bg-card rounded-lg border shadow-sm overflow-hidden space-y-6 p-6">
            <div className={`${skeletonBlock} h-12 w-3/4`} />
            <div className="flex gap-4 text-sm text-muted-foreground">
              {[...Array(2)].map((_, i) => (
                <div key={i} className={`${skeletonBlock} h-4 w-20`} />
              ))}
            </div>
            <div className={`${skeletonBlock} w-full h-64 rounded-lg`} />
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className={`${skeletonBlock} h-4 ${
                    i === 5 ? "w-4/5" : "w-full"
                  }`}
                />
              ))}
            </div>
            <div className={`${skeletonBlock} h-10 w-32 rounded mx-auto`} />
          </article>
          <div className="mt-10 flex gap-4">
            <div className={`${skeletonBlock} w-1/2 h-40 rounded-lg`} />
            <div className={`${skeletonBlock} w-1/2 h-40 rounded-lg`} />
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default function BlogsDetail({ rentalId }) {
  const [blog, setBlog] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const fetchBlogDetail = async () => {
    try {
      const res = await api.get(`/api/v1/blogs/${rentalId}`);
      const blogData = res.data.data.blog;
      setBlog(blogData);
    } catch (err) {
      console.error("Error fetching blog detail:", err);
    }
  };

  useEffect(() => {
    if (rentalId) fetchBlogDetail();
  }, [rentalId]);

  if (!blog) {
    return <BlogsDetailSkeleton />;
  }

  const formattedDate = blog.published_at
    ? new Date(blog.published_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  // Helper function to capitalize only the first letter of a string (with string coercion for safety)
  const capitalizeFirstLetter = (input) => {
    const string = String(input || ""); // Coerce to string, default to empty if falsy
    if (!string) return "";
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  };

  // Share functions
  const shareOnSocialMedia = (platform) => {
    const url = window.location.href;
    const title = blog.title;

    switch (platform) {
      case "facebook":
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            url
          )}`,
          "_blank"
        );
        break;
      case "twitter":
        window.open(
          `https://twitter.com/intent/tweet?url=${encodeURIComponent(
            url
          )}&text=${encodeURIComponent(title)}`,
          "_blank"
        );
        break;
      case "whatsapp":
        window.open(
          `https://wa.me/?text=${encodeURIComponent(title)}%20${encodeURIComponent(url)}`,
          "_blank"
        );
        break;
     
      default:
        break;
    }
  };

  const copyUrl = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      alert("URL copied to clipboard!");
    });
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-white">
        <div className="mx-auto px-4 py-8 max-w-5xl">
          <article className="space-y-6">
            <div className="text-xs flex flex-col gap-2 text-muted-foreground tracking-wide">
              <div>
                {blog.category && (
                <p className="mb-1 font-semibold text-sm">
                  {capitalizeFirstLetter(blog.category)}
                </p>
              )}
              </div>
          
            <div className="flex gap-3 items-center justify-start">
                <p className=" flex items-center gap-3">
                <span className="text-[#EE436B] text-lg"> <span className="text-black text-sm">by</span>-{blog.author ? capitalizeFirstLetter(blog.author) : "Anonymous"}</span> | {formattedDate}
              </p>
      <p className="text-sm">{new Date(blog.createdAt).toLocaleDateString()}</p>
            </div>

            </div>

            <h1 className="text-4xl font-bold leading-tight text-gray-900">
              {blog.title}
            </h1>

            {/* Featured Image */}
            {blog.image && (
              <figure>
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full max-h-96 object-cover rounded-[5px]"
                  loading="lazy"
                />
                {blog.caption && (
                  <figcaption className="mt-2 text-xs italic text-gray-600">
                    {blog.caption}
                  </figcaption>
                )}
              </figure>
            )}
            {/* TAGS - Added Here */}
{blog.tags && blog.tags.length > 0 && (
  <div className="flex flex-wrap gap-4 mb-4">
    {blog.tags.map((tag, index) => (
      <span
        key={index}
        className="text-sm font-semibold px-2 py-2 bg-blue-100 rounded-[10px] text-[#000000] flex-wrap cursor-pointer "
      >
        {tag}
      </span>
    ))}
  </div>
)}

         <div className="flex gap-4 mt-6 justify-start">
  <div
    onClick={() => shareOnSocialMedia("facebook")}
    className="w-12 h-12 flex items-center justify-center bg-[#1877F2] text-white rounded-full cursor-pointer"
  >
    <FaFacebookF size={20} />
  </div>
  <div
    onClick={() => shareOnSocialMedia("twitter")}
    className="w-12 h-12 flex items-center justify-center bg-[#000000] text-white rounded-full cursor-pointer"
  >
    <BsTwitterX size={20} />
  </div>
  <div
    onClick={() => shareOnSocialMedia("whatsapp")}
    className="w-12 h-12 flex items-center justify-center bg-[#25D366] text-white rounded-full cursor-pointer"
  >
    <FaWhatsapp size={20} />
  </div>
  
  <div
    onClick={copyUrl}
    className="w-12 h-12 flex items-center justify-center bg-gray-700 text-white rounded-full cursor-pointer"
  >
    <FaLink size={20} />
  </div>
</div>


            {/* Blog Content */}
            <div className="prose prose-slate max-w-none mt-6">
              <div
                className={`transition-all duration-300 overflow-hidden ${
                  isExpanded ? "max-h-full" : "max-h-96"
                }`}
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
              {blog.content && (
                <div className="mt-6 text-center">
                  <Button
                    onClick={() => setIsExpanded(!isExpanded)}
                    variant="outline"
                    className="gap-2"
                  >
                    {isExpanded ? "Read Less" : "Read More"}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isExpanded ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </Button>
                </div>
              )}
            </div>
          </article>

          {/* Ad Section */}
          <div className="mt-12 flex gap-6">
            <div className="w-full h-[25vh] bg-card rounded-lg border shadow-sm overflow-hidden">
              <img
                src="/svg/ads.png"
                alt="Advertisement"
                className="w-full h-full object-cover rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
