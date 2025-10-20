"use client";
import React from "react";
import DetailPageLayout from "@/components/layouts/DetailPageLayout";
import DetailPageSidebar from "@/components/layouts/DetailPageSidebar";
import RoomSeekingDetailCard from "@/components/cards/rental/room-seeking-detail-card";
import SimilarRentalCarousel from "@/components/landing/similar-rentalproperty-carousel";
import SuggestYourProperty from "@/components/CTA/rental/seeking/suggest-your-property";
import MobileCTA from "@/components/common/MobileCTA";
import DetailsBreadcrumbs from "@/components/bread-crumbs/details";
import Title from "@/components/details/title.jsx";
import { useInterestRequestStore } from "@/store/useInterestRequestStore";


export default function RentalsSeekingDetailPage({
  transformedData,
  seekingRequirements,
  propertySeekingId,
  apiResponse,
}) {
  const { hasRequestBeenSent, getPostStatus } = useInterestRequestStore();
  
  // Check if a request has already been sent for this seeking post
  
  // Get the post status
  const postStatus = getPostStatus(propertySeekingId, 'seeking');
  
  console.log("checking requ", hasRequestBeenSent);
  
  // CTA component for rental seeking
  const ctaComponent = (
    <SuggestYourProperty
      propertySeekingId={propertySeekingId}
      seekingRequirements={seekingRequirements}
      className="w-full"
      size="lg"
      ownerId={transformedData.postedByUserId}
      currentStatus={transformedData?.status}
    />
  );

  // Posted by info from API
  const postedByInfo = {
    name: apiResponse.data.propertySeeking.posted_by?.name,
    idvStatus: apiResponse.data.propertySeeking.posted_by?.idvStatus,
    verified: apiResponse.detailsVerified,
  };

  // Share info
  const shareInfo = {
    shareUrl: transformedData.shareUrl,
    title: transformedData.title,
  };

  const wishlistInfo = {
    id: propertySeekingId,
    itemType: "propertySeeking_id",
    isWishlisted: transformedData.isWishlisted,
    title: transformedData.title,
    postOwnerId: transformedData.user_id,
  };

  // Status info
  const statusInfo = {
    status: postStatus
  };

  // Seeking info component
  const seekingInfoComponent = (
    <div className="space-y-3 p-4 rounded-lg">
      <Title variant="small" as="h3" className="line-clamp-2">
        {transformedData.title}
      </Title>
      <div className="flex flex-row justify-between items-center gap-4">
        <div className="flex flex-col">
          <span className="text-xs text-gray-500">Move-in Date</span>
          <span className="text-sm font-semibold text-gray-900">
            {transformedData.moveInDate || "Flexible"}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 align-right">Budget</span>
          <span className="text-sm font-semibold text-gray-900">
            {transformedData.budget || "Contact for budget"}
          </span>
        </div>
      </div>
    </div>
  );

  // Sidebar component
  const sidebar = (
    <DetailPageSidebar
      ctaComponent={ctaComponent}
      postedByInfo={postedByInfo}
      shareInfo={shareInfo}
      wishlistInfo={wishlistInfo}
      statusInfo={statusInfo}
    >
      {seekingInfoComponent}
    </DetailPageSidebar>
  );

  // Mobile CTA component
  const mobileCTA = (
    <MobileCTA
      ctaComponent={ctaComponent}
      postedByInfo={postedByInfo}
      shareInfo={shareInfo}
      wishlistInfo={wishlistInfo}
      statusInfo={statusInfo}
      sheetTitle="Rental Request Information"
      sheetDescription="Suggest your property to this person looking for a rental."
      additionalSheetContent={seekingInfoComponent}
    />
  );

  // Similar listings section
  const similarSection = (
    <SimilarRentalCarousel propertyId={propertySeekingId} />
  );

  // Header with breadcrumbs
  const header = (
    <DetailsBreadcrumbs transformedData={transformedData} className="px-2" />
  );

  console.log("apiResponse", apiResponse, transformedData);
  return (
    <DetailPageLayout
      header={header}
      sidebar={sidebar}
      similarSection={similarSection}
      mobileCTA={mobileCTA}
    >
      <RoomSeekingDetailCard
        transformedData={transformedData}
        propertySeekingId={propertySeekingId}
        seekingRequirements={seekingRequirements}
        postedByInfo={postedByInfo}
        status={postStatus}
      />
    </DetailPageLayout>
  );
}
