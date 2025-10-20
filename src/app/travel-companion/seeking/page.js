import { Suspense } from "react";
import Filters from "@/components/filters/Filters";
import Header from "@/components/landing/header";
import TravelCompanionSeekingContainer from "@/components/listing/travel/seeking-container";
import Footer from "@/components/common/Footer";

function FiltersWithSuspense() {
  return (
    <Suspense
      fallback={<div className="animate-pulse h-8 bg-gray-200 rounded"></div>}
    >
      <Filters />
    </Suspense>
  );
}

export default function TravelCompanionSeekingPage() {
  return (
    <div>
      <Suspense
        fallback={<div className="animate-pulse h-8 bg-gray-200 rounded"></div>}
      >
        <Header showSearchBar={true} isSticky={true} />

        <div className="min-h-[100vh]">
          <div className="px-2 flex justify-between background-red-50 align-top">
            <FiltersWithSuspense />
          </div>
          <TravelCompanionSeekingContainer />
        </div>
        <Footer />
      </Suspense>
    </div>
  );
}
