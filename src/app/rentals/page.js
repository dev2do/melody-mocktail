"use client";

import { Suspense } from "react";
import Filters from "@/components/filters/Filters";
// import Banner from "@/components/landing/banner";
import Header from "@/components/landing/header";
// import Navbar from "@/components/landing/navbar";
import ButtonToggle from "@/components/filters/rental/toggle.jsx";
import SeekingCards from "@/components/listing/rental/seeking-container";

export default function Home() {
  return (
    <div>
      <Suspense fallback={<div>Loading...</div>}>
        <Header showSearchBar={true} isSticky={true} />
      </Suspense>
      {<div className="h-18"></div>}

      <div className="px-2 flex justify-between background-red-50 align-top">
        <Suspense fallback={<div>Loading...</div>}>
          <Filters />
          <ButtonToggle />
        </Suspense>
      </div>
      <Suspense fallback={<div>Loading listings...</div>}>
        <SeekingCards />
      </Suspense>
    </div>
  );
}
