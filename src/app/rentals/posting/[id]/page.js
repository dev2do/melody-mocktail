import React from "react";
import RentalsPostingDetailPage from "@/components/details/rentals/posting";
import propertyService from "@/api/services/property";
import { transformPropertyPostingForCard } from "@/api/utils/transformers";
import Notfound from "@/components/common/NotFound";

export const revalidate = 3600; // Revalidate every hour for ISR

const Page = async ({ params }) => {
  const { id } = params;  // Note: You don't need "await" here since params is synchronous

  try {
    // Fetch property data from API
    const apiResponse = await propertyService.getPropertyById(id);

    if (!apiResponse?.data?.property) {
      return <Notfound />;
    }

    // Transform the data using existing transformer
    const transformedData = transformPropertyPostingForCard(apiResponse);
    const status = transformedData.propertyStats.status;

    // Check for expired or disabled status and handle as not found
    if (status === 'expired' || status === 'disabled') {
      <Notfound/>;
    }

    if (!transformedData) {
      return <Notfound />;
    }



    // Check for expired or disabled status and return Notfound if true
    if (status === 'expired' || status === 'disabled') {
      return <Notfound />;  // Now this will actually return the Notfound component
    }

    // Extract tenant questions for availability modal
    const tenantQuestions = apiResponse.data.property.tenant_questions || [];

    return (
      <RentalsPostingDetailPage
        transformedData={transformedData}
        tenantQuestions={tenantQuestions}
        propertySeekingId={id}
        apiResponse={apiResponse}
      />
    );
  } catch (error) {
    console.error("Error fetching property posting data:", {
      propertyId: id,
      error: error.message || error,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    return <Notfound />;
  }
};

export default Page;
