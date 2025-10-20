import React from "react";

import BlogsDetail from "@/components/Blogs/BlogsDetail";

const Page = async ({ params }) => {
  const { id } = await params;
  return <BlogsDetail rentalId={id} />;
};

export default Page;
