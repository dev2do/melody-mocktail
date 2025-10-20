"use client";
import React, { useEffect, useState } from "react";
import Banner from "../landing/banner";
import SearchBar from "../landing/header";
import Navbar from "../landing/navbar";

const Header = () => {
  const [isUserRoute, setIsUserRoute] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const pathname = window.location.pathname;
      setIsUserRoute(pathname.startsWith("/user"));
    }
  }, []);

  if (isUserRoute) return null;

  return (
    <div className="fixed top-0 w-full z-20 bg-[#fff] border-b-1 pb-2 flex flex-col items-center justify-center">
      <Banner />
      <SearchBar />
      <Navbar />
    </div>
  );
};

export default Header;