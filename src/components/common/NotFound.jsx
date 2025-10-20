"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from 'lucide-react'; // Chosen Lucide icon for 404/error state (alert triangle for caution)
import Header from "../landing/header";
import Footer from "@/components/common/Footer";

export default function Notfound() {
  const router = useRouter();

  const handleGoToHome = () => {
    router.push("/"); // Adjust if your home route is different (e.g., "/home")
  };

  return (

    <>
    <Header/>
     <div className="min-h-[85vh] bg-[#ffffff] flex items-center justify-center py-8 px-4">
      <div className="w-full flex flex-col items-center justify-center py-16 px-4 max-w-md text-center">
        <div className="mb-6">
          <AlertTriangle className="w-20 h-20 mx-auto text-gray-300" />
        </div>
        <h3 className="text-xl lg:text-2xl font-semibold text-gray-700 mb-3">
          Post Not Found
        </h3>
        <p className="text-sm lg:text-base text-gray-500 mb-6 leading-relaxed">
       This post is no longer available. We apologize for any inconvenience caused.
        </p>
        <div className="flex justify-center">
          <button
            onClick={handleGoToHome}
            className="px-6 py-2 bg-[#EE436B] text-white rounded-lg font-medium flex items-center justify-center transition-colors cursor-pointer"
          >
            Go to Home
          </button>
        </div>
      </div>
    </div>
    <Footer/>
    </>
   
  );
}