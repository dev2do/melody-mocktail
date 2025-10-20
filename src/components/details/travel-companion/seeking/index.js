"use client";
import React from "react";
import DetailPageLayout from "@/components/layouts/DetailPageLayout";
import DetailPageSidebar from "@/components/layouts/DetailPageSidebar";
import TravelCompanionSeekingDetailCard from "@/components/cards/travel/travel-companion-seeking-detail-card";
import SimilarTravelCompanionCarousel from "@/components/carousels/travel/similar-companion-posts";
import ContactTravelerCTA from "@/components/CTA/travel/contact-traveler-cta";
import MobileCTA from "@/components/common/MobileCTA";
import DetailsBreadcrumbs from "@/components/bread-crumbs/details";
import Title from "@/components/details/title.jsx";
import { useInterestRequestStore } from "@/store/useInterestRequestStore";

export default function TravelCompanionSeekingDetailPage({
  transformedData,
  additionalData,
  companionSeekingId,
  apiResponse,
}) {
  const { hasRequestBeenSent, addSentRequest, getPostStatus } = useInterestRequestStore();
  const isRequestSent = hasRequestBeenSent(companionSeekingId, 'companion');
  const postStatus = getPostStatus(companionSeekingId, 'companion');
  console.log("apiResponse", apiResponse);
  
  const onSuccess = (response) => {
    addSentRequest({ 
      post_id: companionSeekingId, 
      type: "companion", 
      request_id: response.data.request_id,
      status: "initiated"
    })
  }
  
  // CTA component for travel companion seeking - uses real data from API
  const ctaComponent = (
    <ContactTravelerCTA
      companionId={companionSeekingId}
      travelerName={transformedData.travelerName}
      disabled={isRequestSent}
      className="w-full"
      size="lg"
      onSuccess={onSuccess}
      status={postStatus}
      ownerId={transformedData.postedByUserId}
      currentStatus={transformedData.status}
    />
  );

  // Extract posted_by from nested travelCompanion data safely
  const postedBy = apiResponse?.data?.travelCompanion?.posted_by || {};


  // Pass only name and idvStatus to postedByInfo
  const postedByInfo = {
    name: postedBy.name || "Anonymous",
    idvStatus: postedBy.idvStatus || null,
  };

  // Real share info from transformed data
  const shareInfo = {
    shareUrl: transformedData.shareUrl,
    title: transformedData.title,
  };

  const wishlistInfo = {
    id: companionSeekingId,
    itemType: "travelCompanion_id",
    isWishlisted: transformedData.isWishlisted,
    title: transformedData.title,
    postOwnerId: transformedData.user_id,
  };

  // Status info for PostedBySection
  const statusInfo = {
    status: postStatus
  };

  // Travel companion info component for sidebar and mobile CTA
  const travelInfoComponent = (
    <div className="space-y-3 p-4 rounded-lg">
      <Title variant="small" as="h3" className="line-clamp-2">
        {apiResponse.data.travelCompanion.title}
      </Title>
      <div className="flex flex-row justify-between items-center gap-4">
        <div className="flex flex-col">
          <span className="text-xs text-gray-500">Departure</span>
          <span className="text-sm font-semibold text-gray-900">
            {transformedData.departureDate || "Flexible"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 align-right">Route</span>
          <span className="text-sm font-semibold text-gray-900">
            {transformedData.route || "Flexible Route"}
          </span>
        </div>
      </div>
    </div>
  );

  // Enhanced sidebar with posted by info, share, wishlist, and CTA
  const sidebar = (
    <DetailPageSidebar 
      ctaComponent={ctaComponent}
      postedByInfo={postedByInfo}
      shareInfo={shareInfo}
      wishlistInfo={wishlistInfo}
      statusInfo={statusInfo}
    >
      {travelInfoComponent}
    </DetailPageSidebar>
  );

  // Mobile CTA with the same information
  const mobileCTA = (
    <MobileCTA
      ctaComponent={ctaComponent}
      postedByInfo={postedByInfo}
      shareInfo={shareInfo}
      wishlistInfo={wishlistInfo}
      statusInfo={statusInfo}
      sheetTitle="Travel Companion Information"
      sheetDescription="Get in touch with this traveler to plan your journey together."
      additionalSheetContent={travelInfoComponent}
    />
  );

  // Similar listings section
  const similarSection = (
    <SimilarTravelCompanionCarousel id={companionSeekingId} />
  );

  // Header with breadcrumbs
  const header = (
    <DetailsBreadcrumbs transformedData={transformedData} apiResponse={apiResponse} className="px-2" />
  );

  return (
    <DetailPageLayout 
      header={header}
      sidebar={sidebar}
      similarSection={similarSection}
      mobileCTA={mobileCTA}
    >
      <TravelCompanionSeekingDetailCard
        transformedData={transformedData}
        additionalData={additionalData}
          postedByInfo={  apiResponse}
        companionSeekingId={companionSeekingId}
        apiResponse={apiResponse}
        isRequestSent={isRequestSent}
        status={postStatus}
      />
    </DetailPageLayout>
  );
}
