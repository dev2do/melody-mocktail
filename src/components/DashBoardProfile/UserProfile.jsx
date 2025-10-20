import React, { useState, useEffect } from "react";
import { MdEdit } from "react-icons/md";
import { CheckCircle2, User, Phone, Mail, UserCog } from "lucide-react";
import { useSearchParams, usePathname } from "next/navigation";
import BusinessDetails from "./BusinessDetails";
import VerifyIDModal from "./model/VerifyIDModal";
import VerifyNumber from "./model/VerifyNumber";
import VerifyEmail from "./model/VerifyEmail";
import EditProfileModal from "./model/EditProfileModal";
import CompleteProfileSection from "../common/CompleteProfileSection";
import { Skeleton } from "../ui/skeleton";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "@/store/useAuth2Store";

export default function UserProfile() {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Get auth state from global store
  const {
    user,
    userDetails,
    fetchingUserDetails,
    fetchUserDetails,
    refreshUserDetails,
  } = useAuth();

  // Local UI state
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [initialVerifyStep, setInitialVerifyStep] = useState(1);
  const [showVerifyNumber, setShowVerifyNumber] = useState(false);
  const [showVerifyEmail, setShowVerifyEmail] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);

  // Derive data from store
  const email = user?.email || userDetails?.email || "";
  const phone = user?.phone || userDetails?.phone || "";

  // Fallback to splitting userDetails.name if firstName/lastName not in store
  const firstName = user?.firstName || (userDetails?.name ? userDetails.name.split(' ')[0] : "") || "";
  const lastName = user?.lastName || (userDetails?.name ? userDetails.name.split(' ').slice(1).join(' ') : "") || "";
  const name = firstName && lastName ? `${firstName} ${lastName}` : (user?.name || userDetails?.name || "User");
  const type = user?.userType || userDetails?.user_type || "general_user";
  const idvStatus = user?.idvStatus || userDetails?.idv_status || "";
  const emailVerified = user?.emailVerified || userDetails?.email_verified || false;
  const phoneVerified = user?.phoneVerified || userDetails?.phone_verified || false;
  const idvData = userDetails?.idv || null;

  useEffect(() => {
    // Fetch user details if not already loaded
    if (!userDetails) {
      fetchUserDetails();
    }

    // Handle searchParams and pathname logic
    try {
      if (searchParams && typeof searchParams.get === 'function') {
        const openVerifyModal = searchParams.get("openVerifyModal");
        const step = searchParams.get("step");
        const status = searchParams.get("status");

        if (openVerifyModal === "true") {
          setShowVerifyModal(true);
          if (step) {
            setInitialVerifyStep(parseInt(step) || 1);
          }
        }

        let shouldOpenModal = false;
        let detectedStep = 1;

        if (pathname.includes('passportdetails')) {
          detectedStep = 1;
          shouldOpenModal = true;
        } else if (pathname.includes('billinginfo')) {
          detectedStep = 2;
          shouldOpenModal = true;
        } else if (pathname.includes('verificationstatus')) {
          detectedStep = 3;
          shouldOpenModal = true;
        }

        if (status === 'failure') {
          setShowVerifyModal(true);
          setInitialVerifyStep(3);
          return;
        }

        if (shouldOpenModal) {
          setShowVerifyModal(true);
          setInitialVerifyStep(detectedStep);
        }
      }
    } catch (error) {
      console.log("Error reading search params or pathname:", error);
    }
  }, [searchParams, pathname, userDetails, fetchUserDetails]);

  const handleEmailUpdate = async (newEmail, newToken) => {
    // Refresh user details from store
    await refreshUserDetails();
    setShowVerifyEmail(false);
  };

  const handlePhoneUpdate = async (newPhone, newToken) => {
    // Refresh user details from store
    await refreshUserDetails();
    setShowVerifyNumber(false);
  };

  const handleBusinessDetailsSuccess = async () => {
    // Refresh user details from store
    await refreshUserDetails();
  };

  const handlePaymentSuccess = async () => {
    // Refresh user details from store
    await refreshUserDetails();
    setShowVerifyModal(false);
    toast.success("Payment success", {
      containerId: "user-profile-toast",
      position: "top-right",
      autoClose: 8000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const handleProfileUpdateSuccess = async () => {
    // Refresh user details from store
    await refreshUserDetails();
    toast.success("Profile updated successfully", {
      containerId: "user-profile-toast",
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const formatUserType = (type) => {
    return type
      ? type.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())
      : "General User";
  };

  const showVerifiedIcon = emailVerified && phoneVerified;

  const getVerificationState = () => {
    if (!idvData) return 'unverified';
    const p = idvData.payment_success;
    const ve = idvData.verification_status;
    if (p === "completed" && ve === "completed") {
      return 'verified';
    } else if (p === "pending" && ve === "pending") {
      return 'payment_pending';
    } else if (p === "completed" && ve === "failed") {
      return 'verification_failed';
    } else if (p === "completed" && ve === "pending") {
      return 'verification_pending';
    } else {
      return 'unverified';
    }
  };
  const remainingAttempts = idvData?.remaining_attempts;

  const verificationState = getVerificationState();

  return (
    // The rest of the return statement remains the same
    <>
      <ToastContainer
        containerId="user-profile-toast"
        position="top-right"
        autoClose={8000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <VerifyIDModal
        show={showVerifyModal}
        onClose={() => setShowVerifyModal(false)}
        initialStep={initialVerifyStep}
        onPaymentSuccess={handlePaymentSuccess}
        userData={userDetails}
      />
      <VerifyNumber
        show={showVerifyNumber}
        onClose={() => setShowVerifyNumber(false)}
        currentPhone={phone}
        onPhoneUpdate={handlePhoneUpdate}
      />
      <VerifyEmail
        show={showVerifyEmail}
        onClose={() => setShowVerifyEmail(false)}
        currentEmail={email}
        onEmailUpdate={handleEmailUpdate}
      />
      <EditProfileModal
        show={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        currentFirstName={firstName}
        currentLastName={lastName}
        onUpdateSuccess={handleProfileUpdateSuccess}
      />

      <div className="w-full max-h-[220px] my-2">
        <div className="w-full h-[20vh] max-h-[120px] px-4 py-2">
          <div className="w-auto h-full flex flex-col justify-center items-center gap-1 xl:gap-3 mx-auto">
            <div className="relative w-12 h-12 xl:w-24 xl:h-24 rounded-full border-2 border-border shadow-sm">
              <img
                src="/svg/account.svg"
                alt="Avatar"
                className="object-cover w-full h-full rounded-full"
              />
              <button
                onClick={() => setShowEditProfile(true)}
                className="absolute flex right-0 top-0 cursor-pointer h-4 w-4 xl:h-6 xl:w-6 rounded-full justify-center items-center bg-[#EE436B] shadow-md hover:bg-[#d63960] transition-colors"
                aria-label="Edit profile"
              >
                <MdEdit className="text-white w-3 h-3 xl:w-4 xl:h-4" />
              </button>
            </div>
            <div className="h-full flex mb-6 xl:flex-row flex-col gap-2 justify-center items-center">
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm xl:text-lg mb-1 font-semibold text-foreground">
                  {name}
                </h2>
                {idvStatus === "verified" && (
                  <img
                    className="w-4 h-4 xl:w-5 xl:h-5"
                    src="/images/green.png"
                    alt="Verified"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full flex flex-col gap-4 my-3">
        {/* Profile Information Card */}
        <div className="bg-card rounded-lg shadow-sm border border-border p-4 w-full">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <User className="text-primary w-4 h-4" />
            </div>
            <h2 className="font-semibold text-base text-foreground">
              Profile Information
            </h2>
          </div>

          {fetchingUserDetails ? (
            <div className="space-y-3">
              {/* Skeleton for Phone Number */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
                <Skeleton className="w-8 h-8 rounded-lg" />
              </div>

              {/* Skeleton for Email Address */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-40" />
                  </div>
                </div>
                <Skeleton className="w-8 h-8 rounded-lg" />
              </div>

              {/* Skeleton for Account Type */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-lg" />
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Phone Number */}
              <div className="group flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-all duration-200 border border-transparent hover:border-border">
                <div className="flex  items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-50 rounded-lg cursor-pointer flex items-center justify-center">
                    <Phone className="text-emerald-600 w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2 ">
                      <span className="text-xs font-medium text-muted-foreground mb-0.5">
                        Phone Number
                      </span>
                      {showVerifiedIcon && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </div>
                    <span className="text-sm text-foreground font-medium">
                      {phone || "No phone available"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowVerifyNumber(true)}
                  className="p-2 rounded-lg hover:bg-background transition-colors duration-200"
                >
                  <MdEdit className="text-muted-foreground cursor-pointer hover:text-foreground w-4 h-4 transition-colors" />
                </button>
              </div>

              {/* Email Address */}
              <div className="group flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-all duration-200 border border-transparent hover:border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Mail className="text-blue-600 w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground mb-0.5">
                        Email Address
                      </span>
                      {showVerifiedIcon && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </div>
                    <span className="text-sm text-foreground font-medium">
                      {email || "No email available"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowVerifyEmail(true)}
                  className="p-2 rounded-lg hover:bg-background transition-colors duration-200"
                >
                  <MdEdit className="text-muted-foreground cursor-pointer hover:text-foreground w-4 h-4 transition-colors" />
                </button>
              </div>

              {/* Account Type */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-transparent">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
                    <UserCog className="text-purple-600 w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-muted-foreground mb-0.5">
                      Account Type
                    </span>
                    <span className="text-sm text-foreground font-medium">
                      {formatUserType(type)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Complete Profile Section - Reusable Component */}
        {/* <div className="w-full md:w-[30%]">
          <CompleteProfileSection
            verificationState={verificationState}
            idvData={idvData}
            remainingAttempts={remainingAttempts}
            onVerifyClick={() => setShowVerifyModal(true)}
            loading={fetchingUserDetails}
          />
        </div> */}
      </div>

      <div className="my-3">
        <BusinessDetails
          show={true}
          defaultValues={userDetails}
          onSuccess={handleBusinessDetailsSuccess}
        />
      </div>
    </>
  );
}