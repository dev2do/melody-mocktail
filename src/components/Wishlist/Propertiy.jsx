
"use client";
import PropertyListing from "./PropertyListing";
import PropertySeeking from "./PropertySeeking";


export default function Propertiy({activeTab,propertyList}) {

  return (
    <div>
      {activeTab === "Property Listing" ? (
        <PropertyListing data={propertyList} />
      ) : (
        <PropertySeeking data={propertyList} />
      )}
    </div>
  );
}
