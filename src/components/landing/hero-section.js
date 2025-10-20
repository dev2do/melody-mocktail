"use client";
import React from "react";
import SearchBar from "./search-bar";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

const HeroSection = ({ showSearchBar = true }) => {
  return (
    <div className="w-full min-h-[120px] sm:min-h-[200px] flex flex-col items-center justify-center sm:px-6 py-4 sm:py-6">
      {/* Hero Content */}
      <div className="text-center mb-4 sm:mb-6 w-full ">
        <BlackGradientTitle
          variant="hero"
          size="responsive"
          className="text-back "
        >
          All your needs at one place
        </BlackGradientTitle>
      </div>

      {/* Search Bar */}
      {showSearchBar && (
        <div className="w-[90%] sm:w-[80%] md:w-[70%] lg:w-[60%] max-w-3xl mx-auto">
          <SearchBar showBorderBeam={true} placeholder="Find your service" />
        </div>
      )}
    </div>
  );
};

export default HeroSection;
