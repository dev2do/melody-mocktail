"use client";
import React from "react";
import DetailPageLayout from "@/components/layouts/DetailPageLayout";
import DetailPageSidebar from "@/components/layouts/DetailPageSidebar";
import RentalPostingDetailCard from "@/components/cards/rental/room-posting-detail-card";
import SimilarRentalCarousel from "@/components/landing/similar-rental-carousel";
import CheckAvailabilityCTA from "@/components/CTA/check-availability-cta";
// import MobileCTA from "@/components/common/MobileCTA";
import DetailsBreadcrumbs from "@/components/bread-crumbs/details";
import AvailableFrom from "@/components/details/available-from";
import Title from "@/components/details/title.jsx";
import { useInterestRequestStore } from "@/store/useInterestRequestStore";

export default function RentalsPostingDetailPage({
  transformedData,
  tenantQuestions,
  propertySeekingId,
}) {
  const { hasRequestBeenSent, addSentRequest, getPostStatus } = useInterestRequestStore();

  // Check if a request has already been sent for this rental post
  const isRequestSent = hasRequestBeenSent(propertySeekingId, 'rental');
  const postStatus = getPostStatus(propertySeekingId, 'rental');
  const onSuccess = (response) => {
    addSentRequest({ 
      post_id: propertySeekingId, 
      type: "rental", 
      request_id: response.data.request_id,
      status: "initiated"
    })
  }
  // CTA component for rental posting - uses tenant questions from API
  const ctaComponent = (
    <CheckAvailabilityCTA
      propertyId={propertySeekingId}
      tenantQuestions={tenantQuestions}
      className="w-full"
      size="lg"
      disabled={isRequestSent}
      onSuccess={onSuccess}
      status={postStatus}
      ownerId={transformedData.postedByUserId}
      currentStatus={transformedData.propertyStats.status}
    />
  );

  // Use real data from API instead of placeholders
  const postedByInfo = {
    name: transformedData.postedBy,
    verified: transformedData.detailsVerified,
  };

  // Real share info from transformed data
  const shareInfo = {
    shareUrl: transformedData.shareUrl,
    title: transformedData.title,
  };

  const wishlistInfo = {
    id: propertySeekingId,
    itemType: "property_id",
    isWishlisted: transformedData.isWishlisted,
    title: transformedData.title,
    postOwnerId: transformedData.user_id,
  };

  // Status info for PostedBySection
  const statusInfo = {
    status: postStatus
  };

  // Rental info component for sidebar and mobile CTA
  const rentalInfoComponent = (
    <div className="space-y-3 p-4  rounded-lg ">
      <Title variant="small" as="h3" className="line-clamp-2">
        {transformedData.title}
      </Title>
      <div className="flex flex-row justify-between items-center gap-4">
        <div className="flex flex-col">
          <span className="text-xs text-gray-500">Available From</span>
          <span className="text-sm font-semibold text-gray-900">
            <AvailableFrom
              date={transformedData.availableFrom}
              variant="small"
              className="text-sm font-semibold text-gray-900"
              showLabel={false}
            />
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-gray-500 align-right">Price</span>
          <span className="text-sm font-semibold text-gray-900">
            {transformedData.pricing?.displayText ||
              transformedData.price ||
              "Contact for pricing"}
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
      {rentalInfoComponent}
    </DetailPageSidebar>
  );

  // Mobile CTA with the same information
  // const mobileCTA = (
  //   <MobileCTA
  //     ctaComponent={ctaComponent}
  //     postedByInfo={postedByInfo}
  //     shareInfo={shareInfo}
  //     wishlistInfo={wishlistInfo}
  //     sheetTitle="Property Information"
  //     sheetDescription="Contact this property owner to check availability and get more details."
  //     additionalSheetContent={rentalInfoComponent}
  //   />
  // );

  // Similar listings section
  const similarSection = (
    <SimilarRentalCarousel propertyId={propertySeekingId} />
  );

  // Header with breadcrumbs
  const header = (
    <DetailsBreadcrumbs transformedData={transformedData} className="px-2" />
  );

  return (
    <DetailPageLayout
      header={header}
      sidebar={sidebar}
      similarSection={similarSection}
      // mobileCTA={mobileCTA}
    >
      <RentalPostingDetailCard
        transformedData={transformedData}
        propertySeekingId={propertySeekingId}
        tenantQuestions={tenantQuestions}
        dashboard={isRequestSent}
        status={postStatus}
      />
    </DetailPageLayout>
  );
}
