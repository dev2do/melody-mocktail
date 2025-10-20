import React from "react";
import TravelCompanionSeekingDetailPage from "@/components/details/travel-companion/seeking/index";
import travelCompanionService from "@/api/services/travelCompanion";
import { transformTravelCompanionSeekingForCard } from "@/api/utils/transformers";
import Notfound from "@/components/common/NotFound";

export const revalidate = 3600;

const Page = async ({ params }) => {
  const { id } = await params;

  try {
    const apiResponse = await travelCompanionService.getTravelCompanionById(id);

    if (!apiResponse?.data?.travelCompanion) {
      return <Notfound />;
    }

    const transformedData = transformTravelCompanionSeekingForCard(
      apiResponse.data.travelCompanion
    );

    console.log({ transformedData });

    if (!transformedData) {
      return <Notfound />;
    }

    const status = transformedData.status;

    // Check for expired or disabled status and render Notfound component
    if (status === "disabled") {
      return <Notfound />;
    }

    // Extract any additional data that might be needed
    const additionalData = {
      userDetails: apiResponse.data.userDetails || null,
      contacts: apiResponse.data.contacts || [],
      matchingCriteria: apiResponse.data.matchingCriteria || {},
    };

    return (
      <TravelCompanionSeekingDetailPage
        transformedData={transformedData}
        additionalData={additionalData}
        companionSeekingId={id}
        apiResponse={apiResponse}
      />
    );
  } catch (error) {
    console.error("Error fetching travel companion seeking data:", {
      companionSeekingId: id,
      error: error.message || error,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    return <Notfound />;
  }
};

export default Page;
