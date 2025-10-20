import { Suspense } from "react";
import Filters from "@/components/filters/Filters";
import Banner from "@/components/landing/banner";
import Header from "@/components/landing/header";
import Navbar from "@/components/landing/navbar";
import TravelCompanionPostingCards from "@/components/listing/travel/posting-cards";
import Footer from "@/components/common/Footer";

function FiltersWithSuspense() {
  return (
    <Suspense
      fallback={<div className="animate-pulse h-8 bg-gray-200 rounded"></div>}
    >
      <Filters searchType={"companion"} />
    </Suspense>
  );
}

export default function TravelCompanionMainPage() {
  return (
    <div>
      <Suspense
        fallback={<div className="animate-pulse h-8 bg-gray-200 rounded"></div>}
      >
        <Banner />
        <Header />
        <Navbar />

        <div className="min-h-[100vh]">
          <div className="px-2 flex justify-between background-red-50 align-top">
            <FiltersWithSuspense />
          </div>
          <TravelCompanionPostingCards />
        </div>
        <Footer />
      </Suspense>
    </div>
  );
}