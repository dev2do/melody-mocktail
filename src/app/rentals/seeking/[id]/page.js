import React from "react";
import RentalsSeekingDetailPage from "@/components/details/rentals/seeking/index";
import propertyService from "@/api/services/property";
import { transformPropertySeekingForCard } from "@/api/utils/transformers";
import Notfound from "@/components/common/NotFound";

export const revalidate = 3600; // Revalidate every hour for ISR

const Page = async ({ params }) => {
  const { id } = await params;

  try {
    // Fetch property seeking data from API
    const apiResponse = await propertyService.getPropertySeekingById(id);

    if (!apiResponse?.data?.propertySeeking) {
      return <Notfound />;
    }

    // Transform the data using existing transformer
    const transformedData = transformPropertySeekingForCard(apiResponse);

    const status = transformedData.status;

    if (status === "disabled") {
      return <Notfound />;
    }

    if (!transformedData) {
      return <Notfound />;
    }

    // Extract any additional data that might be needed (similar to tenantQuestions in posting)
    const seekingRequirements =
      apiResponse.data.propertySeeking.seeking_requirements || [];

    return (
      <RentalsSeekingDetailPage
        transformedData={transformedData}
        seekingRequirements={seekingRequirements}
        propertySeekingId={id}
        apiResponse={apiResponse}
      />
    );
  } catch (error) {
    console.error("Error fetching property seeking data:", {
      propertySeekingId: id,
      error: error.message || error,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    return <Notfound />;
  }
};

export default Page;
