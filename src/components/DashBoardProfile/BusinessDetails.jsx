"use client";

import React, { useState, useEffect } from "react";
import { IoCall, IoMail } from "react-icons/io5";
import { FaLocationDot } from "react-icons/fa6";
import { TbWorld } from "react-icons/tb";
import { MdEdit } from "react-icons/md";
import { Building2 } from "lucide-react";
import BusinessDetailsForm from "../userDashbord/BusignessDetailForm";
import Cookies from "js-cookie";
import api from "@/lib/axios"; // Use your configured axios instance



export default function BusinessDetails({ show }) {
  // Component state
  const [step, setStep] = useState(null);
  const [businessDetails, setBusinessDetails] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [moderation, setModeration] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isFetchingOnEdit, setIsFetchingOnEdit] = useState(false);
  const [isViewingDetails, setIsViewingDetails] = useState(false);

  useEffect(() => {
    if (show) {
      fetchBusinessDetails();
    }
  }, [show]);

  const fetchBusinessDetails = async () => {
    setIsLoading(true);
    const token = Cookies.get("userToken");

    try {
      const res = await api.get("/api/v1/user/business-details", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = res.data;

      if (res.status === 200 && json?.data?.businessDetails) {
        setBusinessDetails(json.data.businessDetails);
        setVerificationStatus(json.data.businessVerificationStatus);
        setModeration(json.data.moderationReason);

        if (json.data.businessVerificationStatus === "pending") {
          setStep(2);
        } else if (json.data.businessVerificationStatus === "verified") {
          setStep(3);
        } else if (json.data.businessVerificationStatus === "rejected") {
          setStep(4);
        } else {
          setStep(1);
        }
      } else {
        setStep(1);
        setBusinessDetails(null);
        setVerificationStatus(null);
        setModeration(null);
      }
    } catch (error) {
      console.error("Failed to fetch business details:", error);
      setStep(1);
      setBusinessDetails(null);
      setVerificationStatus(null);
      setModeration(null);
    } finally {
      setIsLoading(false);
      setIsFetchingOnEdit(false);
    }
  };

  // On clicking Edit button in verified step or rejected step
  const handleEditClick = async () => {
    setIsEditing(true);
    setIsFetchingOnEdit(true);
    await fetchBusinessDetails(); // Fetch fresh data before editing
    setStep(1); // show form step
  };

  const handleFormSuccess = async () => {
    setIsEditing(false);

    // Add a small loading state while fetching fresh data
    setIsFetchingOnEdit(true);

    // Fetch the updated data from the API
    await fetchBusinessDetails();

    // Make sure we're showing the pending step after submission
    setStep(2);

    // Reset viewing details state to show the updated information
    setIsViewingDetails(true);
  };

  // Helper to format address object into a string
  const formatAddress = (addressObj) => {
    if (!addressObj || typeof addressObj !== "object") {
      return "Address not available";
    }

    const parts = [
      addressObj.addressLine1 || "",
      addressObj.addressLine2 ? addressObj.addressLine2 : null, // Optional
      addressObj.city || "",
      addressObj.state
        ? `${addressObj.state} ${addressObj.zipCode || ""}`.trim()
        : "",
      addressObj.country || "",
    ].filter((part) => part !== null && part !== ""); // Remove empties

    return parts.length > 0 ? parts.join(", ") : "Address not available";
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {(isLoading || isFetchingOnEdit) && (
        <div className="w-full py-10 flex justify-center items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-pink-500"></div>
        </div>
      )}

      {/* Step 1: Form */}
      {!isLoading && !isFetchingOnEdit && step === 1 && (
        <div className="relative overflow-hidden bg-gradient-to-br from-card via-card/95 to-secondary/30 rounded-3xl border border-border/20 backdrop-blur-sm">
          <div className="absolute inset-0 bg-shimmer bg-size-200 animate-shimmer opacity-5"></div>
          <div className="relative p-0 xl:py-4">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-primary/10 rounded-xl">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Business Details
              </h3>
            </div>

            <BusinessDetailsForm
              onSuccess={handleFormSuccess}
              defaultValues={businessDetails}
            />

            {/* Show back button only if editing (from rejection) */}
            {isEditing && (
              <div className="mt-6">
                <button
                  onClick={() => {
                    // After cancel editing, show details according to status
                    if (verificationStatus === "verified") setStep(3);
                    else if (verificationStatus === "rejected") setStep(4);
                    else if (verificationStatus === "pending") setStep(2);
                    else setStep(1);
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 bg-secondary text-foreground cursor-pointer rounded-xl hover:bg-secondary/80 transition-all"
                >
                  ← Back
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Verification Pending */}
      {!isLoading && !isFetchingOnEdit && step === 2 && (
        <div className="relative overflow-hidden bg-gradient-to-br from-card via-card/95 to-secondary/30 rounded-3xl border border-border/20 backdrop-blur-sm">
          <div className="absolute inset-0 bg-shimmer bg-size-200 animate-shimmer opacity-5"></div>
          <div className="relative p-4 xl:p-4">
            {/* Click-based interaction instead of hover */}
            <div>
              {/* Compact view (always visible) */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary/10 rounded-2xl">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                      Business Details
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-amber-600 font-medium">
                        Under Review
                      </span>
                    </div>
                  </div>
                </div>

                {/* Click trigger button */}
                <button
                  onClick={() => setIsViewingDetails((prev) => !prev)}
                  className="px-4 py-2 flex items-center gap-2 bg-gradient-to-r from-secondary/40 to-secondary/20 hover:from-primary/20 hover:to-primary/10 rounded-xl transition-all duration-300 text-sm font-medium cursor-pointer"
                >
                  <span>{isViewingDetails ? "Hide Details" : "View Details"}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`transition-transform duration-300 ${
                      isViewingDetails ? "rotate-90" : ""
                    }`}
                  >
                    <path d="m9 18 6-6-6-6"></path>
                  </svg>
                </button>
              </div>

              {/* Details view - shown when "View Details" is clicked */}
              {isViewingDetails && businessDetails && (
                <div className="mt-4 transition-all duration-300">
                  {/* Status notification */}
                  <div className="bg-gradient-to-r from-secondary/50 to-secondary/30 rounded-2xl p-4 border border-primary/10 mb-4">
                    <p className="text-foreground/80 text-base text-center">
                      Your details have been submitted successfully! Our admin
                      team will verify them within{" "}
                      <span className="font-bold text-primary">24 hours</span>.
                    </p>
                  </div>

                  {/* Business details with edit button */}
                  <div className="space-y-3">
                    <div className="bg-gradient-to-r from-secondary/30 to-secondary/10 rounded-2xl p-4 border border-primary/10">
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="text-lg font-bold text-foreground mb-1">
                            {businessDetails.companyName}
                          </h2>
                          <div className="inline-flex items-center gap-2 px-2 py-1 bg-primary/10 rounded-full">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span className="text-sm font-medium text-primary">
                              License: {businessDetails.licenseNumber}
                            </span>
                          </div>
                        </div>

                        {/* Edit button */}
                        <button
                          onClick={handleEditClick}
                          className="px-3 py-1.5 bg-gray-100 text-black rounded-xl cursor-pointer transition-all flex items-center gap-1"
                        >
                          <span className="text-sm">Edit</span>
                          <MdEdit className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Business contact details */}
                    <div className="grid gap-3">
                      {[
                        {
                          icon: FaLocationDot,
                          value: formatAddress(businessDetails.address),
                          label: "Address",
                        },
                        {
                          icon: IoCall,
                          value:
                            businessDetails.companyPhone || "Phone not available",
                          label: "Phone",
                        },
                        {
                          icon: IoMail,
                          value:
                            businessDetails.companyEmail || "Email not available",
                          label: "Email",
                        },
                        {
                          icon: TbWorld,
                          value: businessDetails.websiteLink ? (
                            <a
                              href={businessDetails.websiteLink}
                              className="hover:text-primary transition-colors hover:underline"
                              target="_blank"
                              rel="noreferrer"
                            >
                              {businessDetails.websiteLink}
                            </a>
                          ) : (
                            "Website link"
                          ),
                          label: "Website",
                        },
                      ].map((item, index) => (
                        <div
                          key={index}
                          className="bg-gradient-to-r from-card to-secondary/20 rounded-xl p-3 border border-border/20"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-secondary/50 to-secondary/30 rounded-lg text-gray-500">
                              <item.icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <p className="text-xs text-muted-foreground font-medium mb-0.5">
                                {item.label}
                              </p>
                              <p className="text-foreground font-medium text-sm">
                                {item.value}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Verified */}
      {!isLoading && step === 3 && businessDetails && (
        <div className="relative overflow-hidden bg-gradient-to-br from-card via-card/95 to-secondary/30 rounded-3xl border border-border/20 backdrop-blur-sm">
          <div className="absolute inset-0 bg-shimmer bg-size-200 animate-shimmer opacity-5"></div>
          <div className="relative p-4 xl:p-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    Business Details
                  </h3>
                  {/* Show the verified badge only when verification status is "verified" */}
                  {verificationStatus === "verified" && (
                    <img
                      className="w-7 h-7"
                      src="/images/green.png"
                      alt="Verified"
                      srcSet=""
                    />
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditing(true);
                  setStep(1);
                }}
                className="px-3 py-1.5 bg-secondary/70 hover:bg-secondary rounded-lg cursor-pointer flex items-center gap-1 transition-all"
              >
                <span className="text-sm">Edit</span>
                <MdEdit className="w-4 h-4" />
              </button>
            </div>

            {/* Business details */}
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-secondary/30 to-secondary/10 rounded-2xl p-3 border border-primary/10">
                <h2 className="text-xl font-bold text-foreground mb-2">
                  {businessDetails.companyName}
                </h2>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-sm font-medium text-primary">
                    License: {businessDetails.licenseNumber}
                  </span>
                </div>
              </div>

              <div className="grid gap-3">
                {/* Business Contact Details */}
                {[
                  {
                    icon: FaLocationDot,
                    value: formatAddress(businessDetails.address),
                    label: "Address",
                  },
                  {
                    icon: IoCall,
                    value:
                      businessDetails.companyPhone || "Phone not available",
                    label: "Phone",
                  },
                  {
                    icon: IoMail,
                    value:
                      businessDetails.companyEmail || "Email not available",
                    label: "Email",
                  },
                  {
                    icon: TbWorld,
                    value: businessDetails.websiteLink ? (
                      <a
                        href={businessDetails.websiteLink}
                        className="text-primary hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {businessDetails.websiteLink}
                      </a>
                    ) : (
                      "Website link"
                    ),
                    label: "Website",
                  },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-r from-card to-secondary/20 rounded-xl p-3 border border-border/20"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-secondary/50 to-secondary/30 rounded-lg">
                        <item.icon className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground font-medium mb-0.5">
                          {item.label}
                        </p>
                        <p className="text-foreground font-medium text-sm">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Rejected */}
      {!isLoading && !isFetchingOnEdit && step === 4 && (
        <div className="relative overflow-hidden bg-gradient-to-br from-card via-card/95 to-secondary/30 rounded-3xl border border-border/20 backdrop-blur-sm">
          <div className="absolute inset-0 bg-shimmer bg-size-200 animate-shimmer opacity-5"></div>
          <div className="relative p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Building2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    Business Details
                  </h3>
                  {/* Rejection Badge */}
                  <div className="mt-1 inline-flex">
                    <div className="rounded-full bg-gradient-to-r from-red-500 to-red-600 py-1 px-3 flex items-center gap-2 shadow-sm">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-white"
                      >
                        <path d="M18 6 6 18"></path>
                        <path d="m6 6 12 12"></path>
                      </svg>
                      <span className="text-xs font-medium text-white">
                        Rejected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="max-w-xl mx-auto text-center">
              <h4 className="text-lg font-bold text-foreground mb-3">
                Your details were rejected
              </h4>
                        <p className="text-sm text-foreground/80 mb-4">
                Reason: {moderation || "No reason provided."}
              </p>

              <button
                onClick={() => {
                  setIsEditing(true);
                  setStep(1);
                }}
                className="px-4 py-2 text-sm cursor-pointer bg-primary text-white rounded-lg shadow-sm"
              >
                Edit and Resubmit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
