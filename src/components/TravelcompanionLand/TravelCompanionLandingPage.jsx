import React from "react";
import ExplorOurBlogs from "../common/ExploreOurBlogs";
import TravelCompanionFilterBar from "./TravelCompanionFilterBar";
import TravelCompanioLandingPageCrads from "./TravelCompanioLandingPageCrads";



export default function TravelCompanionLandingPage() {
  return (
    <>
     
    <TravelCompanionFilterBar/>
      <div className=" w-[100%] ">
        <TravelCompanioLandingPageCrads />
        <ExplorOurBlogs />
      </div>
    </>
  );
}
