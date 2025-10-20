"use client";
import { useState, useEffect } from "react";
import Header from "@/components/landing/header";
import HeroSection from "@/components/landing/hero-section";
import Footer from "@/components/common/Footer";
import PopularCitiesSection from "@/components/popularCity/PopularCitiesSection";
import Tabs from "@/components/landing/rentals/tabs";
import TravelCompanionCarousel from "@/components/landing/travel-companion-carousel";
import RentalSeekingCarousel from "@/components/landing/rental-seeking-carousel";
import ServiceHeroCards from "@/components/landing/service-hero-cards";
import { DotPattern } from "@/components/magicui/dot-pattern";
import { cn } from "@/lib/utils";
// import PartnerList from "@/components/landing/partner-list";
import ReferProgram from "@/components/landing/refer-program";
import WhyMelodyMocktails from "@/components/landing/why-melody";
import PartnerList from "./partner-list";
import InstagramBoost from "./instaBoost";
import ExplorOurBlogs from "../common/ExploreOurBlogs";

export default function Home() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showHeroSearchBar, setShowHeroSearchBar] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const heroSectionHeight = 400; // Approximate height of hero section

      // If scrolled past hero section, show sticky header search bar
      if (scrollPosition > heroSectionHeight) {
        setIsScrolled(true);
        setShowHeroSearchBar(false);
      } else {
        setIsScrolled(false);
        setShowHeroSearchBar(true);
      }
    };

    // Add scroll event listener
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Cleanup
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Sticky Header */}
      <Header showSearchBar={isScrolled} isSticky={isScrolled} />

      {/* Main Content */}
      <div className="relative">
        {/* Background Pattern */}
        <DotPattern
          className={cn(
            "[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]",
            "absolute inset-0 h-full w-full"
          )}
        />

        {/* Hero Section */}
        <HeroSection showSearchBar={showHeroSearchBar} />

        {/* Service Cards */}
        <ServiceHeroCards />
      </div>

      {/* Rentals Section */}
      <div className="">
        <Tabs />
        <TravelCompanionCarousel />
        <RentalSeekingCarousel />
      </div>
      <ReferProgram />
      <WhyMelodyMocktails />
      <PopularCitiesSection />

      <PartnerList />
      {/* Travel Companion Section */}

      {/* Rental Seeking Section */}

      {/* Popular Cities */}
      <ExplorOurBlogs />

      {/* <TravelCompanionCarousel /> */}
      <InstagramBoost />

      {/* Footer */}
      <Footer />
    </div>
  );
}
