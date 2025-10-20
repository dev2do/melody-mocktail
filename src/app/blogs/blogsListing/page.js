import { Suspense } from "react";
import Header from "@/components/landing/header";
import Footer from "@/components/common/Footer";
import BlogListing from "@/components/Blogs/BlogListing";


export default function TravelCompanionMainPage() {
  return (
    <div>
      <Suspense
        fallback={<div className="animate-pulse h-8 bg-gray-200 rounded"></div>}
      >

        <Header />


        <div className="min-h-[100vh]">
          
          <BlogListing />
        </div>
        <Footer />
      </Suspense>
    </div>
  );
}