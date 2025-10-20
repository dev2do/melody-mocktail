import React, { useState, useEffect, useRef } from "react";
import { RxCross2 } from "react-icons/rx";
import {
  ChevronLeft,
  Check,
  CreditCard,
  Zap,
  ShoppingCart,
  Loader,
  User,
  Rocket,
  Share2,
  Receipt,
} from "lucide-react";
import api from "@/lib/axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import useConfigurationPlanStore from "@/store/useConfigurationPlanStore";
import LocationSearch from "@/components/editPost/components/LocationSearch";

export default function PostBuyMultiStep({
  onProceed,
  onClose,
  startFromBoost = false,
  serviceType = "", // rental, seeking, companion
  initialType = "post_credits", // post_credits, boost_credits, expiry_extension, boost_instagram, verification
  fullScreen = false,
  onTermsClick = () => {}, // Function to handle terms navigation
  propertyId = null, // Optional property ID for the checkout
}) {
  const router = useRouter();
  const {
    getPlansForService,
    initiatePayment,
    buildPaymentActions,
    loading: configLoading,
    error: configError,
  } = useConfigurationPlanStore();

  const [currentStep, setCurrentStep] = useState(() => {
    if (startFromBoost) return 1; // For 3-step flow, start at step 1 (boost options)
    if (initialType === "post_credits") return 1;
    if (initialType === "boost_credits") return 1; // Start at step 1 in 3-step flow (boost options)
    if (initialType === "boost_instagram") return 2; // Step 2 in 3-step flow (social media)
    if (initialType === "expiry_extension") return 1; // Start at step 1 in 3-step flow (extend options)
    if (initialType === "verification") return 3; // Step 3 in 3-step flow (checkout)
    return 1;
  });
  const [selectedPost, setSelectedPost] = useState("");
  const [selectedBoost, setSelectedBoost] = useState("");
  const [selectedSocial, setSelectedSocial] = useState("");
  const [selectedExtend, setSelectedExtend] = useState("");
  const [selectedVerification, setSelectedVerification] = useState("");
  const [useExistingCredit, setUseExistingCredit] = useState(false);
  const [useCreditForDiscount, setUseCreditForDiscount] = useState(false);
  const [creditsToUse, setCreditsToUse] = useState(0);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [paymentSessionId, setPaymentSessionId] = useState(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const paymentVerificationInterval = useRef(null);
  const hasFetchedRef = useRef(false);

  // Prevent body scroll when modal is open (for both fullscreen and regular modal)
  useEffect(() => {
    // Save current scroll position
    const scrollY = window.scrollY;

    // Prevent scrolling on body
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    return () => {
      // Restore scrolling
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.width = "";

      // Restore scroll position
      window.scrollTo(0, scrollY);
    };
  }, []);

  // Prevent step changes on scroll
  useEffect(() => {
    const handleWheel = (e) => {
      // Prevent any scroll-based step changes by stopping event propagation
      e.stopPropagation();
    };

    const handleKeyDown = (e) => {
      // Prevent arrow key navigation between steps
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "PageUp" ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
      }
    };

    if (fullScreen) {
      document.addEventListener("wheel", handleWheel, { passive: false });
      document.addEventListener("keydown", handleKeyDown);

      return () => {
        document.removeEventListener("wheel", handleWheel);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [fullScreen]);

  // Cleanup payment verification interval on unmount
  useEffect(() => {
    return () => {
      if (paymentVerificationInterval.current) {
        clearInterval(paymentVerificationInterval.current);
        paymentVerificationInterval.current = null;
      }
    };
  }, []);

  const verifyPayment = async (sessionId) => {
    try {
      console.log(
        `📡 Making API call to verify payment for session: ${sessionId}`
      );
      const response = await api.get(`/api/v1/payment-status/${sessionId}`);

      console.log("📥 Payment verification response:", response.data);

      const status = response.data.status;
      console.log(
        `🎯 Payment status: ${status}`,
        "Full response:",
        response.data
      );

      // Check if payment is successful - only when status is actually completed
      if (
        (status === "success" ||
          status === "completed" ||
          status === "succeeded") &&
        response.data.is_completed
      ) {
        console.log("✅ Payment completed successfully!");
        toast.success("Payment successful! Your purchase has been completed.");
        // Payment successful
        setVerifyingPayment(false);
        if (paymentVerificationInterval.current) {
          clearInterval(paymentVerificationInterval.current);
          paymentVerificationInterval.current = null;
        }

        // Show success message and close modal
        toast.success("Payment successful! Your purchase has been completed.");
        onProceed();
        return true;
      }

      // Check if status is still pending - continue polling
      if (
        status === "pending" ||
        status === "processing" ||
        status === "requires_payment_method" ||
        status === "requires_action" ||
        status === "unknown"
      ) {
        console.log(`⏳ Payment status is ${status}, continuing to poll...`);
        // Continue polling for pending payments
        return false;
      }

      // For any other status (failed, canceled, expired, not_found, etc.) - stop polling and show status
      console.log(`❌ Payment status changed to ${status}, stopping polling`);
      setVerifyingPayment(false);
      if (paymentVerificationInterval.current) {
        clearInterval(paymentVerificationInterval.current);
        paymentVerificationInterval.current = null;
      }

      // Show appropriate message based on status
      if (status === "failed") {
        toast.error("Payment failed. Please try again.");
      } else if (status === "canceled" || status === "cancelled") {
        toast.warning("Payment was cancelled.");
      } else if (status === "expired") {
        toast.error("Payment session expired. Please try again.");
      } else if (status === "not_found") {
        toast.error("Payment session not found or expired. Please try again.");
      } else {
        toast.error(`Payment status: ${status}. Please try again.`);
      }

      return true; // Stop polling
    } catch (error) {
      console.error("❌ Payment verification error:", error);

      // If it's a 404 or payment not found, payment might be cancelled
      if (error.response?.status === 404) {
        console.log("🚫 Payment session not found (404), stopping polling");
        setVerifyingPayment(false);
        if (paymentVerificationInterval.current) {
          clearInterval(paymentVerificationInterval.current);
          paymentVerificationInterval.current = null;
        }
        toast.error(
          "Payment session not found or was cancelled. Please try again."
        );
        return true; // Stop polling
      }

      // If it's a 401, token might be expired
      if (error.response?.status === 401) {
        console.log("🚫 Unauthorized (401), stopping polling");
        setVerifyingPayment(false);
        if (paymentVerificationInterval.current) {
          clearInterval(paymentVerificationInterval.current);
          paymentVerificationInterval.current = null;
        }
        toast.error("Session expired. Please login again and retry.");
        return true; // Stop polling
      }

      // For other errors, continue polling (might be temporary network issue)
      console.log(
        `🔄 Network/temporary error, continuing to poll. Error:`,
        error.message
      );
      return false;
    }
  };

  const startPaymentVerification = (sessionId) => {
    setPaymentSessionId(sessionId);
    setVerifyingPayment(true);

    console.log("🔄 Starting payment verification for session:", sessionId);

    // Clear any existing interval first
    if (paymentVerificationInterval.current) {
      console.log("🧹 Clearing existing payment verification interval");
      clearInterval(paymentVerificationInterval.current);
      paymentVerificationInterval.current = null;
    }

    // Start polling every 1 second
    const intervalId = setInterval(async () => {
      console.log(
        "⏰ Polling payment status at:",
        new Date().toLocaleTimeString()
      );
      const shouldStop = await verifyPayment(sessionId);
      if (shouldStop) {
        console.log("🛑 Stopping payment verification polling");
        clearInterval(intervalId);
        paymentVerificationInterval.current = null;
      } else {
        console.log("🔄 Continuing to poll payment status...");
      }
    }, 2000); // 1 second

    paymentVerificationInterval.current = intervalId;
    console.log(
      "✅ Payment verification interval started with ID:",
      intervalId
    );

    // Also check immediately
    console.log("🚀 Running initial payment check");
    verifyPayment(sessionId);
  };

  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
    billingAddress: "",
  });

  // API data states
  const [postOptions, setPostOptions] = useState([]);
  const [boostSubscriptions, setBoostSubscriptions] = useState([]);
  const [socialSubscriptions, setSocialSubscriptions] = useState([]);
  const [extendOptions, setExtendOptions] = useState([]);
  const [verificationOptions, setVerificationOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [walletData, setWalletData] = useState(null);
  const [existingCredits, setExistingCredits] = useState({
    posts: [],
    boosts: [],
  });
  const [userStats, setUserStats] = useState({
    wallet_summary: {
      services: {
        rental: {
          post: { total: 0 },
          boost: { total: 0 },
          extension: { total: 0 },
        },
        seeking: {
          post: { total: 0 },
          boost: { total: 0 },
          extension: { total: 0 },
        },
        companion: {
          post: { total: 0 },
          boost: { total: 0 },
          extension: { total: 0 },
        },
      },
    },
  });

  // Base URL and token are handled by axios interceptor

  const TAX_RATE = 0; // 5% tax rate

  // Get service-specific credits
  const getServiceCredits = () => {
    return (
      userStats.wallet_summary?.services?.[serviceType] || {
        post: { total: 0 },
        boost: { total: 0 },
        extension: { total: 0 },
      }
    );
  };

  // Check if user can publish directly without buying plans
  const canPublishDirectly = () => {
    const credits = getServiceCredits();
    if (initialType === "post_credits") return credits.post.total > 0;
    if (initialType === "boost_credits") return credits.boost.total > 0;
    if (initialType === "expiry_extension") return credits.extension.total > 0;
    return false;
  };

  // Fetch pricing data from APIs
  useEffect(() => {
    // Prevent duplicate calls in React Strict Mode
    if (hasFetchedRef.current || !serviceType) {
      return;
    }

    hasFetchedRef.current = true;

    const fetchPricingData = async () => {
      try {
        setLoading(true);
        setApiError(null);

        // Fetch user stats, wallet data, and pricing data in parallel
        const apiCalls = [
          // User stats
          api.get("/api/v1/dashboard/stats"),
          // User wallet
          api.get("/api/v1/user/wallet"),
          // Pricing data using new configuration plans API
          getPlansForService(serviceType),
        ];

        const [statsResponse, walletResponse, pricingData] = await Promise.all(
          apiCalls
        );

        // Set user stats
        setUserStats(statsResponse.data.data || {});

        // Process wallet data
        const walletData = walletResponse.data?.data || {};
        setWalletData(walletData);

        // Extract existing credits based on service type
        const serviceWallet = walletData.wallet?.[serviceType] || {};
        const existingPosts = serviceWallet.posts || [];
        const existingBoosts = serviceWallet.boosts || [];

        // Convert existing credits to selectable options format
        const existingPostCredits = existingPosts.map((credit) => ({
          id: `existing_${credit.id}`,
          label: credit.current_display_label,
          price: 0,
          credits: credit.available_units,
          duration: credit.duration,
          isExisting: true,
          category: credit.category,
          groupKey: credit.groupKey,
        }));

        const existingBoostCredits = existingBoosts.map((credit) => ({
          id: `existing_${credit.id}`,
          label: credit.current_display_label,
          price: 0,
          duration: `${credit.duration} days`,
          isExisting: true,
          category: credit.category,
          groupKey: credit.groupKey,
        }));

        setExistingCredits({
          posts: existingPostCredits,
          boosts: existingBoostCredits,
        });
        // Process pricing data from new API structure
        if (pricingData) {
          // Process post options (including combo plans)
          const postPlans = [
            ...(pricingData.posts || []),
            ...(pricingData.combo || []).filter((plan) =>
              plan.supported_actions?.includes("post")
            ),
          ];
          setPostOptions(
            postPlans.map((plan) => ({
              id: plan.id,
              label: plan.title,
              price: plan.price,
              credits: plan.posts?.[0]?.count || 1,
              duration: plan.posts?.[0]?.duration || 30,
              freeBoosts:
                plan.boosts?.filter((boost) => boost.type === "free") || [],
              discount: plan.discount || null,
              benefits: plan.benefits || [],
              isCombo: plan.is_combo || false,
              supportedActions: plan.supported_actions || [],
              operation_type: plan.operation_type || null,
              groupKey: plan.groupKey || plan.group_key || null,
            }))
          );
          // Process boost options (including combo plans)
          const boostPlans = [...pricingData.boosts];
          setBoostSubscriptions(
            boostPlans.map((plan) => ({
              id: plan.id,
              label: plan.title,
              price: plan.price,
              duration: `${plan.boosts?.[0]?.duration || 7} days`,
              features: plan.benefits || [],
              platforms: plan.platforms || [],
              category: plan.service_category || serviceType,
              isCombo: plan.is_combo || false,
              supportedActions: plan.supported_actions || [],
              groupKey: plan.groupKey || plan.group_key || null,
            }))
          );

          // Process social media boost options
          const socialPlans = pricingData.boost_instagram || [];
          setSocialSubscriptions(
            socialPlans.map((plan) => ({
              id: plan.id,
              label: plan.title,
              price: plan.price,
              duration: `${plan.social_media_boost?.[0]?.duration || 7} days`,
              features: plan.platforms || [],
              benefits: plan.benefits || [],
            }))
          );

          // Process extension options
          const extensionPlans = pricingData.extensions || [];
          setExtendOptions(
            extensionPlans.map((plan) => ({
              id: plan.id,
              label: plan.title,
              price: plan.price,
              duration: plan.extensions?.[0]?.duration || 30,
              benefits: plan.benefits || [],
            }))
          );

          // Process verification options
          const verificationPlans = pricingData.verification || [];
          setVerificationOptions(
            verificationPlans.map((plan) => ({
              id: plan.id,
              label: plan.title,
              price: plan.price,
              benefits: plan.benefits || [],
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching pricing data:", error);
        setApiError("Failed to load pricing information. Please try again.");

        // Reset ref on error so it can retry
        hasFetchedRef.current = false;

        // Fallback to empty arrays - let user know service is unavailable
        setPostOptions([]);
        setBoostSubscriptions([]);
        setSocialSubscriptions([]);
        setExtendOptions([]);
        setVerificationOptions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPricingData();
  }, [serviceType]);

  const calculateTotal = () => {
    let subtotal = 0;

    // Add post cost if selected and not an existing credit
    if (selectedPost) {
      const postOption =
        postOptions.find((p) => p.id === selectedPost) ||
        existingCredits.posts?.find((p) => p.id === selectedPost);
      if (postOption && !postOption.isExisting) {
        subtotal += parseFloat(postOption?.price || 0);
      }
    }

    // Add boost cost if selected and not an existing credit
    if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
      const boostOption =
        boostSubscriptions.find((b) => b.id === selectedBoost) ||
        existingCredits.boosts?.find((b) => b.id === selectedBoost);
      if (boostOption && !boostOption.isExisting) {
        subtotal += parseFloat(boostOption?.price || 0);
      }
    }

    if (selectedSocial && selectedSocial !== "none" && selectedSocial !== "") {
      const socialOption = socialSubscriptions.find(
        (s) => s.id === selectedSocial
      );
      subtotal += parseFloat(socialOption?.price || 0);
    }

    if (selectedExtend) {
      const extendOption = extendOptions.find((e) => e.id === selectedExtend);
      subtotal += parseFloat(extendOption?.price || 0);
    }

    if (selectedVerification) {
      const verificationOption = verificationOptions.find(
        (v) => v.id === selectedVerification
      );
      subtotal += parseFloat(verificationOption?.price || 0);
    }

    // Apply credit discount if enabled
    let creditDiscount = 0;
    if (useCreditForDiscount && creditsToUse > 0) {
      creditDiscount = Math.min(creditsToUse, subtotal); // Can't discount more than the subtotal
    }

    const discountedSubtotal = Math.max(0, subtotal - creditDiscount);
    const tax = discountedSubtotal * TAX_RATE;
    const total = discountedSubtotal + tax;

    return {
      subtotal,
      creditDiscount,
      discountedSubtotal,
      tax,
      total,
      availableCredits: walletData?.credits || 0,
    };
  };

  // Add function to create subscription checkout session
  const createCheckoutSession = async (paymentPayload) => {
    try {
      const response = await api.post(
        "/api/v1/payment/create-subscription-checkout-session",
        paymentPayload
      );

      return response.data;
    } catch (error) {
      console.error("Checkout session error:", error);
      throw error;
    }
  };

  // Add function for extend-boost API call
  const extendBoost = async (payload) => {
    try {
      const response = await api.post("/api/v1/publish/extend-boost", payload);
      return response.data;
    } catch (error) {
      console.error("Extend boost error:", error);
      throw error;
    }
  };

  // Add function for extend-post-expiry API call
  const extendPostExpiry = async (payload) => {
    try {
      const response = await api.post(
        "/api/v1/publish/extend-post-expiry",
        payload
      );
      return response.data;
    } catch (error) {
      console.error("Extend post expiry error:", error);
      throw error;
    }
  };

  // Handle Google Places address selection for billing
  const handleBillingLocationSelect = (locationData) => {
    const { address } = locationData;
    if (address) {
      setPaymentInfo({
        ...paymentInfo,
        address1:
          `${address.house_no || ""} ${address.address_details || ""}`.trim() ||
          (address.formatted_address
            ? address.formatted_address.split(",")[0].trim()
            : ""),
        address2: address.formatted_address
          ? address.formatted_address.split(",").slice(1, 3).join(", ").trim()
          : "",
        city: address.city || "",
        state: address.state || "",
        country: address.country || "",
        zip: address.postal_code || "",
      });
    }
  };

  // New payment initiate function using the new API structure
  const handlePaymentInitiate = async () => {
    if (processing) return;

    // Validate required fields
    if (!agreedToTerms) {
      toast.warning("Please agree to the Terms & Conditions to proceed.");
      return;
    }

    if (!propertyId) {
      toast.error("Property ID is required for checkout.");
      return;
    }

    setProcessing(true);

    try {
      // Build selections object for payment actions
      const selections = {};

      // Post selection
      if (selectedPost && selectedPost !== "none" && selectedPost !== "") {
        const postOption = postOptions.find((p) => p.id === selectedPost);
        const existingCredit = existingCredits.posts?.find(
          (p) => p.id === selectedPost
        );

        if (existingCredit && existingCredit.isExisting) {
          // For existing credits, use groupKey
          selections.post = {
            isFree: true,
            groupKey: existingCredit.groupKey,
          };
        } else if (postOption) {
          // For new purchases, use plan_id
          selections.post = {
            plan_id: postOption.id,
            isFree: postOption.price === 0,
            groupKey: postOption.groupKey || null,
          };
        }
      }

      // Boost selection
      if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
        // Check if it's the free 14-day boost from combo plan
        if (selectedBoost === "free_14_day_boost") {
          // For free boost with combo plan, only pass plan_id
          const selectedPostOption = postOptions.find(
            (option) => option.id === selectedPost
          );
          selections.boost = {
            plan_id: selectedPostOption?.id,
          };
        } else {
          const boostOption = boostSubscriptions.find(
            (b) => b.id === selectedBoost
          );
          const existingCredit = existingCredits.boosts?.find(
            (b) => b.id === selectedBoost
          );

          if (existingCredit && existingCredit.isExisting) {
            // For existing credits, use groupKey
            selections.boost = {
              isFree: true,
              groupKey: existingCredit.groupKey,
            };
          } else if (boostOption) {
            // For new purchases, use plan_id
            selections.boost = {
              plan_id: boostOption.id,
              isFree: boostOption.price === 0,
              groupKey: boostOption.groupKey || null,
            };
          }
        }
      }

      // Extension selection
      if (
        selectedExtend &&
        selectedExtend !== "none" &&
        selectedExtend !== ""
      ) {
        const extendOption = extendOptions.find((e) => e.id === selectedExtend);
        if (extendOption) {
          selections.extension = {
            plan_id: extendOption.id,
            isFree: extendOption.price === 0,
            groupKey: extendOption.groupKey || null,
          };
        }
      }

      // Social media boost selection
      if (
        selectedSocial &&
        selectedSocial !== "none" &&
        selectedSocial !== ""
      ) {
        const socialOption = socialSubscriptions.find(
          (s) => s.id === selectedSocial
        );
        if (socialOption) {
          selections.social_media_boost = {
            plan_id: socialOption.id,
            isFree: socialOption.price === 0,
            groupKey: socialOption.groupKey || null,
          };
        }
      }

      // Build payment payload
      console.log("Selections before buildPaymentActions:", selections);
      const actions = buildPaymentActions(selections);
      console.log("Actions after buildPaymentActions:", actions);

      // Check if there are any paid selections (not free/existing credits)
      const hasPaidSelections = Object.values(selections).some(
        (selection) => selection && !selection.isFree && selection.plan_id
      );

      console.log("Has paid selections:", hasPaidSelections);

      const paymentPayload = {
        service: serviceType,
        post_id: propertyId,
        actions: actions,
        use_credits_for_discount: useCreditForDiscount,
        credits_to_use: creditsToUse,
      };

      // Only include billing_info if there are paid selections
      if (hasPaidSelections) {
        console.log("Including billing_info for paid selections");
        paymentPayload.billing_info = {
          firstName: paymentInfo.firstName || "",
          lastName: paymentInfo.lastName || "",
          addressLine1: paymentInfo.address1 || "",
          country: paymentInfo.country || "",
          state: paymentInfo.state || "",
          city: paymentInfo.city || "",
          zipCode: paymentInfo.zip || "",
        };
      } else {
        console.log(
          "Excluding billing_info - only free/existing credits selected"
        );
      }

      console.log("Payment initiate payload:", paymentPayload);

      // Call the new payment initiate API
      const response = await initiatePayment(paymentPayload);

      console.log("Payment initiate response:", response);

      // Check if response has the expected structure
      if (response.status === "success" && response.data) {
        const { data } = response;

        if (data.requires_payment && data.url && data.session_id) {
          // Redirect to payment URL (Stripe checkout)
          window.location.href = data.url;
          startPaymentVerification(data.session_id);
        } else if (data.transaction_id && !data.requires_payment) {
          // Direct success (no payment required)
          toast.success("Purchase completed successfully!");
          onProceed();
        } else {
          throw new Error("Invalid response structure from payment service");
        }
      } else {
        throw new Error(response.message || "Payment initiation failed");
      }
    } catch (error) {
      console.error("Payment initiate error:", error);
      toast.error(
        error.message || "Failed to initiate payment. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Legacy checkout function - kept for fallback scenarios (extension, boost-only flows)
  const handleCheckout = async () => {
    if (processing) return;

    const { total } = calculateTotal();

    // Validate required fields
    if (!agreedToTerms) {
      toast.warning("Please agree to the Terms & Conditions to proceed.");
      return;
    }

    // Check if user has made any purchase selections (not existing credits)
    const usingExistingPost =
      selectedPost &&
      existingCredits.posts?.find((p) => p.id === selectedPost)?.isExisting;
    const usingExistingBoost =
      selectedBoost &&
      selectedBoost !== "none" &&
      selectedBoost !== "" &&
      existingCredits.boosts?.find((b) => b.id === selectedBoost)?.isExisting;

    const hasPurchaseSelection =
      (selectedPost && !usingExistingPost) ||
      (selectedBoost &&
        selectedBoost !== "none" &&
        selectedBoost !== "" &&
        !usingExistingBoost) ||
      (selectedSocial && selectedSocial !== "none" && selectedSocial !== "") ||
      selectedExtend ||
      selectedVerification;

    // // If using only existing credits, proceed without API call
    // if (!hasPurchaseSelection) {
    //   onProceed();
    //   return;
    // }

    if (!propertyId) {
      toast.error("Property ID is required for checkout.");
      return;
    }

    setProcessing(true);

    try {
      // Use extend-boost API for boost_credits initialType
      if (initialType === "boost_credits") {
        const extendBoostPayload = {
          service: serviceType,
          post_id: propertyId,
          boost: {},
          instagram_boost: {},
          use_credits_for_discount: useCreditForDiscount,
          credits_to_use: useCreditForDiscount ? creditsToUse : 0,
        };

        // Only include billing_info if user has made purchase selections (not just using existing credits)
        if (hasPurchaseSelection) {
          extendBoostPayload.billing_info = {
            firstName: paymentInfo.firstName,
            lastName: paymentInfo.lastName,
            addressLine1: paymentInfo.address1,
            addressLine2: paymentInfo.address2,
            country: paymentInfo.country,
            state: paymentInfo.state,
            city: paymentInfo.city,
            zipCode: paymentInfo.zip,
            organizationName: paymentInfo.organization,
          };
        }

        // Handle boost selection
        if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
          const isExistingBoost = existingCredits.boosts?.find(
            (b) => b.id === selectedBoost
          )?.isExisting;
          if (isExistingBoost) {
            const existingBoost = existingCredits.boosts.find(
              (b) => b.id === selectedBoost
            );
            const walletItemId = existingBoost.id.replace("existing_", "");
            extendBoostPayload.boost = {
              type: "wallet",
              wallet_item_id: walletItemId,
            };
          } else {
            extendBoostPayload.boost = {
              type: "new_purchase",
              plan_id: selectedBoost,
            };
          }
        } else {
          extendBoostPayload.boost = {
            type: "not_purchased",
          };
        }

        // Handle Instagram boost selection
        if (
          selectedSocial &&
          selectedSocial !== "none" &&
          selectedSocial !== ""
        ) {
          extendBoostPayload.instagram_boost = {
            type: "new_purchase",
            plan_id: selectedSocial,
          };
        } else {
          extendBoostPayload.instagram_boost = {
            type: "not_purchased",
          };
        }

        const response = await extendBoost(extendBoostPayload);

        // Handle response similar to normal checkout
        if (response.status === "payment_required") {
          const paymentPayload = response.data.payment_payload;
          const checkoutResponse = await createCheckoutSession(paymentPayload);

          if (
            checkoutResponse.success &&
            checkoutResponse.url &&
            checkoutResponse.sessionId
          ) {
            window.location.href = checkoutResponse.url;
            startPaymentVerification(checkoutResponse.sessionId);
            setProcessing(false);
          } else {
            throw new Error("Failed to create checkout session");
          }
        } else if (response.success) {
          if (response.url && response.sessionId) {
            window.location.href = response.url;
            startPaymentVerification(response.sessionId);
            setProcessing(false);
          } else {
            toast.success("Boost applied successfully!");
            onProceed();
          }
        } else if (response.status == "success") {
          toast.success(response.message);
          onProceed();
        } else {
          throw new Error(response.message || "Failed to boost property");
        }
        return;
      }

      // Use extend-post-expiry API for expiry_extension initialType
      if (initialType === "expiry_extension") {
        const extendExpiryPayload = {
          service: serviceType,
          post_id: propertyId,
          extension: {},
          boost: {},
          instagram_boost: {},
          use_credits_for_discount: useCreditForDiscount,
          credits_to_use: useCreditForDiscount ? creditsToUse : 0,
        };

        // Only include billing_info if user has made purchase selections (not just using existing credits)
        if (hasPurchaseSelection) {
          extendExpiryPayload.billing_info = {
            firstName: paymentInfo.firstName,
            lastName: paymentInfo.lastName,
            addressLine1: paymentInfo.address1,
            addressLine2: paymentInfo.address2,
            country: paymentInfo.country,
            state: paymentInfo.state,
            city: paymentInfo.city,
            zipCode: paymentInfo.zip,
            organizationName: paymentInfo.organization,
          };
        }

        // Handle extension selection
        if (selectedExtend) {
          extendExpiryPayload.extension = {
            type: "new_purchase",
            plan_id: selectedExtend,
          };
        }

        // Handle boost selection
        if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
          const isExistingBoost = existingCredits.boosts?.find(
            (b) => b.id === selectedBoost
          )?.isExisting;
          if (isExistingBoost) {
            const existingBoost = existingCredits.boosts.find(
              (b) => b.id === selectedBoost
            );
            const walletItemId = existingBoost.id.replace("existing_", "");
            extendExpiryPayload.boost = {
              type: "wallet",
              wallet_item_id: walletItemId,
            };
          } else {
            extendExpiryPayload.boost = {
              type: "new_purchase",
              plan_id: selectedBoost,
            };
          }
        } else {
          extendExpiryPayload.boost = {
            type: "not_purchased",
          };
        }

        // Handle Instagram boost selection
        if (
          selectedSocial &&
          selectedSocial !== "none" &&
          selectedSocial !== ""
        ) {
          extendExpiryPayload.instagram_boost = {
            type: "new_purchase",
            plan_id: selectedSocial,
          };
        } else {
          extendExpiryPayload.instagram_boost = {
            type: "not_purchased",
          };
        }

        const response = await extendPostExpiry(extendExpiryPayload);

        // Handle response similar to normal checkout
        if (response.status === "payment_required") {
          const paymentPayload = response.data.payment_payload;
          const checkoutResponse = await createCheckoutSession(paymentPayload);

          if (
            checkoutResponse.success &&
            checkoutResponse.url &&
            checkoutResponse.sessionId
          ) {
            window.location.href = checkoutResponse.url;
            startPaymentVerification(checkoutResponse.sessionId);
            setProcessing(false);
          } else {
            throw new Error("Failed to create checkout session");
          }
        } else if (response.success) {
          if (response.url && response.sessionId) {
            window.location.href = response.url;
            startPaymentVerification(response.sessionId);
            setProcessing(false);
          } else {
            toast.success("Post expiry extended successfully!");
            onProceed();
          }
        } else {
          throw new Error(response.message || "Failed to extend post expiry");
        }
        return;
      }

      // Original checkout payload for other types
      const payload = {
        service: serviceType, // rental, seeking, companion
        post_id: propertyId,
        post: {},
        boost: {},
        instagram_boost: {},
        use_credits_for_discount: useCreditForDiscount,
        credits_to_use: useCreditForDiscount ? creditsToUse : 0,
      };

      // Only include billing_info if user has made purchase selections (not just using existing credits)
      if (hasPurchaseSelection) {
        payload.billing_info = {
          firstName: paymentInfo.firstName,
          lastName: paymentInfo.lastName,
          addressLine1: paymentInfo.address1,
          addressLine2: paymentInfo.address2,
          country: paymentInfo.country,
          state: paymentInfo.state,
          city: paymentInfo.city,
          zipCode: paymentInfo.zip,
          organizationName: paymentInfo.organization,
        };
      }
      // Handle post selection
      if (selectedPost) {
        const isExistingPost = existingCredits.posts?.find(
          (p) => p.id === selectedPost
        )?.isExisting;
        if (isExistingPost) {
          // Extract wallet_item_id from existing credit
          const existingPost = existingCredits.posts.find(
            (p) => p.id === selectedPost
          );
          const walletItemId = existingPost.id.replace("existing_", "");
          payload.post = {
            type: "wallet",
            wallet_item_id: walletItemId,
          };
          // payload.use_credits_for_discount = true;
          // payload.credits_to_use = 1;
        } else {
          payload.post = {
            type: "new_purchase",
            plan_id: selectedPost,
          };
        }
      }

      // Handle boost selection
      if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
        // Check if it's the free 14-day boost from combo plan
        if (selectedBoost === "free_14_day_boost") {
          // Get the selected post's plan_id (combo plan)
          const selectedPostOption = postOptions.find(
            (option) => option.id === selectedPost
          );
          payload.boost = {
            type: "new_purchase",
            plan_id: selectedPostOption?.id,
          };
        } else {
          const isExistingBoost = existingCredits.boosts?.find(
            (b) => b.id === selectedBoost
          )?.isExisting;
          if (isExistingBoost) {
            // Extract wallet_item_id from existing credit
            const existingBoost = existingCredits.boosts.find(
              (b) => b.id === selectedBoost
            );
            const walletItemId = existingBoost.id.replace("existing_", "");
            payload.boost = {
              type: "wallet",
              wallet_item_id: walletItemId,
            };
          } else {
            payload.boost = {
              type: "new_purchase",
              plan_id: selectedBoost,
            };
          }
        }
      } else {
        payload.boost = {
          type: "not_purchased",
        };
      }

      // Handle Instagram boost selection
      if (
        selectedSocial &&
        selectedSocial !== "none" &&
        selectedSocial !== ""
      ) {
        payload.instagram_boost = {
          type: "new_purchase",
          plan_id: selectedSocial,
        };
      } else {
        payload.instagram_boost = {
          type: "not_purchased",
        };
      }

      console.log("payload", payload);

      // Use new publish-new endpoint
      const response = await api.post("/api/v1/publish/post-new", payload);

      // Check for payment_required response
      if (response.data.status === "payment_required") {
        console.log("Payment required, creating checkout session...");

        // Extract payment payload from response
        const paymentPayload = response.data.data.payment_payload;

        // Create checkout session
        const checkoutResponse = await createCheckoutSession(paymentPayload);

        if (
          checkoutResponse.success &&
          checkoutResponse.url &&
          checkoutResponse.sessionId
        ) {
          // Open payment URL in new tab
          window.location.href = checkoutResponse.url;
          if (serviceType == "rental") {
            toast.success(
              "Your property has been sent for admin approval and will be reviewed within 12 hours."
            );
          }
          // Start payment verification polling with the checkout session ID
          startPaymentVerification(checkoutResponse.sessionId);

          // Don't close modal immediately - wait for payment verification
          setProcessing(false); // Stop the initial processing state
        } else {
          throw new Error("Failed to create checkout session");
        }
      } else if (response.data.success) {
        // Direct success case (no payment required)
        if (response.data.url && response.data.sessionId) {
          // Open payment URL in new tab
          window.location.href = response.data.url;

          // Start payment verification polling
          startPaymentVerification(response.data.sessionId);

          // Don't close modal immediately - wait for payment verification
          setProcessing(false); // Stop the initial processing state
        } else {
          // No payment required, complete the process
          toast.success("Post published successfully!");
          // Your property has been sent for admin approval and will be reviewed within 12 hours.
          onProceed();
        }
      } else if (response.data.status === "success") {
        toast.success(response.data.message);
        onProceed();
      } else {
        throw new Error(response.data.message || "Failed to publish property");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Failed to process request. Please try again.";
      toast.error(errorMessage);
      setProcessing(false);
    }
  };

  const handleNext = () => {
    const maxSteps = initialType === "boost_credits" ? 3 : 4;

    if (currentStep < maxSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Handle final checkout - use new payment initiate API
      handlePaymentInitiate();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      onClose();
      // For boost_credits flow, close modal on step 1 back click
      // if (initialType === 'boost_credits') {
      //   onClose();
      // } else {
      //   router.push('/user/listings');
      // }
    }
  };

  const getStepNames = () => {
    if (initialType === "boost_credits") {
      // 3-step flow for boost_credits
      return {
        1: "Boost Options",
        2: "Instagram boost",
        3: "Checkout",
      };
    }
    if (initialType === "expiry_extension") {
      // 4-step flow for expiry_extension
      return {
        1: "Extension Options",
        2: "Boost Selection",
        3: "Instagram Boost",
        4: "Checkout",
      };
    }

    // 4-step flow
    const stepNames = {
      1:
        initialType === "post_credits"
          ? "Select Credits"
          : initialType === "boost_instagram"
          ? "Select Plan"
          : initialType === "verification"
          ? "Verification"
          : "Select Plan",
      2: "Boost Selection",
      3: "Instagram boost",
      4: initialType === "verification" ? "Verification Options" : "Checkout",
    };
    return stepNames;
  };

  const getStepIcon = (step, isMobile = false) => {
    const iconSize = isMobile ? "w-3 h-3" : "w-3 h-3 sm:w-4 sm:h-4";

    switch (step) {
      case 1:
        if (initialType === "post_credits")
          return <CreditCard className={iconSize} />;
        if (initialType === "boost_credits")
          return <Zap className={iconSize} />;
        if (initialType === "expiry_extension")
          return <Rocket className={iconSize} />;
        if (initialType === "verification")
          return <User className={iconSize} />;
        return <ShoppingCart className={iconSize} />;
      case 2:
        return <Zap className={iconSize} />;
      case 3:
        return <Share2 className={iconSize} />;
      case 4:
        if (initialType === "expiry_extension")
          return <Rocket className={iconSize} />;
        if (initialType === "verification")
          return <User className={iconSize} />;
        return <Receipt className={iconSize} />;
      default:
        return step;
    }
  };

  const renderProgressBar = () => {
    const stepNames = getStepNames();
    const is3StepFlow = initialType === "boost_credits";
    const steps = is3StepFlow ? [1, 2, 3] : [1, 2, 3, 4];
    const maxSteps = steps.length;

    const getButtonText = () => {
      if (verifyingPayment) return "Verifying Payment...";
      if (processing) return "Processing...";
      if (loading) return "Loading...";
      if (
        (initialType === "boost_credits" && currentStep === 3) ||
        (initialType === "expiry_extension" && currentStep === 4) ||
        currentStep === 4
      ) {
        return "Complete Purchase";
      }
      return "Next";
    };

    return (
      <div className="bg-white py-3 border-b border-gray-100">
        <div
          className={`flex flex-col md:flex-row items-center justify-between gap-3 md:gap-6 ${
            fullScreen ? "max-w-7xl mx-auto px-4 md:px-6" : "px-3"
          }`}
        >
          {/* Close button (top left on mobile) */}
          <div className="flex w-full md:w-auto justify-between items-center">
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-full hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
            >
              <RxCross2 className="w-5 h-5 text-gray-700" />
            </button>

            {/* Total (shown right on desktop, top-right on mobile) */}
            <div className="md:hidden px-3 py-1.5 bg-gray-100 rounded-lg border border-gray-200 text-sm font-semibold text-gray-900">
              Total: ${calculateTotal().total.toFixed(2)}
            </div>
          </div>

          {/* Stepper (centered & scrollable on mobile) */}
          <div className="flex flex-col items-center gap-2">
            <div
              className="flex items-center justify-center w-full md:w-auto overflow-x-auto no-scrollbar gap-2 md:gap-3 py-1"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={maxSteps}
              aria-valuenow={currentStep}
            >
              {steps.map((step, index) => {
                const isCompleted = currentStep > step;
                const isCurrent = currentStep === step;
                const isClickable = isCompleted;

                return (
                  <React.Fragment key={step}>
                    <div
                      className="flex items-center gap-2 whitespace-nowrap"
                      onClick={() => isClickable && setCurrentStep(step)}
                      onKeyDown={(e) => {
                        if (isClickable && e.key === "Enter")
                          setCurrentStep(step);
                      }}
                      tabIndex={isClickable ? 0 : -1}
                      aria-current={isCurrent ? "step" : undefined}
                      aria-label={`Step ${step}: ${stepNames[step]}${
                        isCurrent
                          ? " (current)"
                          : isCompleted
                          ? " (completed)"
                          : ""
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                          isCompleted
                            ? "bg-green-500 text-white cursor-pointer hover:bg-green-600"
                            : isCurrent
                            ? "bg-[#EE436B] text-white"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <span>{step}</span>
                        )}
                      </div>

                      <span
                        className={`hidden md:inline text-xs md:text-sm font-medium ${
                          isClickable
                            ? "cursor-pointer hover:text-green-600"
                            : ""
                        } ${
                          currentStep >= step
                            ? "text-gray-900"
                            : "text-gray-500"
                        }`}
                      >
                        {stepNames[step]}
                      </span>
                    </div>

                    {index < steps.length - 1 && (
                      <div
                        aria-hidden
                        className={`h-px w-8 md:w-10 transition-all ${
                          currentStep > step ? "bg-green-500" : "bg-gray-300"
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Current step title - Mobile only */}
            <div className="md:hidden text-sm font-medium text-gray-700 text-center px-4">
              {stepNames[currentStep]}
            </div>
          </div>

          {/* Total (right side on desktop only) */}
          <div className="hidden md:block px-3 py-2 bg-gray-100 rounded-lg border border-gray-200 text-sm font-semibold text-gray-900">
            Total: ${calculateTotal().total.toFixed(2)}
          </div>
        </div>

        {/* Fixed bottom navigation for mobile */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 md:hidden z-[70]">
          <div className="flex items-center justify-between gap-3">
            {/* Back button */}
            <button
              onClick={handleBack}
              className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-all font-medium text-sm flex-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {/* Next/Complete button - Hidden on checkout step */}
            {!(
              (initialType === "boost_credits" && currentStep === 3) ||
              (initialType === "expiry_extension" && currentStep === 4) ||
              (initialType !== "boost_credits" &&
                initialType !== "expiry_extension" &&
                currentStep === 4)
            ) && (
              <button
                onClick={handleNext}
                disabled={
                  !isStepValid() || loading || processing || verifyingPayment
                }
                className="flex items-center justify-center gap-2 px-4 py-3 bg-[#EE436B] hover:bg-[#d63958] text-white rounded-lg transition-all font-medium text-sm disabled:bg-gray-400 disabled:cursor-not-allowed flex-1"
                aria-live="polite"
              >
                <span>{getButtonText()}</span>
                <ChevronLeft className="w-4 h-4 rotate-180" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderNavigationButtons = () => {
    const is3StepFlow = initialType === "boost_credits";
    const maxSteps = is3StepFlow ? 3 : 4;

    // Check if we're on the checkout step
    const isCheckoutStep =
      (initialType === "boost_credits" && currentStep === 3) ||
      (initialType === "expiry_extension" && currentStep === 4) ||
      (initialType !== "boost_credits" &&
        initialType !== "expiry_extension" &&
        currentStep === 4);

    // Determine button text based on current step and flow type
    const getButtonText = () => {
      if (verifyingPayment) return "Verifying Payment...";
      if (processing) return "Processing...";
      if (loading) return "Loading...";

      // Check if we're on the final step
      if (
        (initialType === "boost_credits" && currentStep === 3) ||
        (initialType === "expiry_extension" && currentStep === 4) ||
        currentStep === 4
      ) {
        return "Complete Purchase";
      }
      return "Next";
    };

    return (
      <div className="pb-4">
        <div
          className={`flex items-center ${
            isCheckoutStep ? "justify-start" : "justify-between"
          }`}
        >
          {/* Back button */}
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-all font-medium text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {/* Next/Complete button - Hidden on checkout step */}
          {!isCheckoutStep && (
            <button
              onClick={handleNext}
              disabled={
                !isStepValid() || loading || processing || verifyingPayment
              }
              className="flex items-center gap-2 px-4 py-2 bg-[#EE436B] hover:bg-[#d63958] text-white rounded-lg transition-all font-medium text-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <span>{getButtonText()}</span>
              <ChevronLeft className="w-4 h-4 rotate-180" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderCheckoutButton = () => {
    // Determine button text based on payment/loading state
    const getButtonText = () => {
      if (verifyingPayment) return "Verifying Payment...";
      if (processing) return "Processing...";
      if (loading) return "Loading...";
      return "Complete Purchase";
    };

    return (
      <button
        onClick={handleNext}
        disabled={!isStepValid() || loading || processing || verifyingPayment}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#EE436B] hover:bg-[#d63958] text-white rounded-lg transition-all font-semibold text-base disabled:bg-gray-400 disabled:cursor-not-allowed mt-4"
      >
        <span>{getButtonText()}</span>
        {!verifyingPayment && !processing && !loading && (
          <ChevronLeft className="w-5 h-5 rotate-180" />
        )}
      </button>
    );
  };

  const renderExtendStep = () => (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
      {/* Left Side - Extension Options */}
      <div className="w-full lg:w-[60%] space-y-4 lg:space-y-6">
        {/* Header */}
        {/* <div className="mb-4 lg:mb-6">
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
            Extend Post Duration
          </h2>
        </div> */}

        {/* Extension Options */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-6 h-6 animate-spin text-[#EE436B]" />
              <span className="ml-2 text-gray-500">
                Loading extension options...
              </span>
            </div>
          ) : (
            <>
              {/* Purchase Extension Options */}
              {extendOptions.length > 0 && (
                <>
                  {/* <h3 className="font-bold text-lg text-gray-900 mb-4 mt-6">
                    Purchase Extension
                  </h3> */}
                  {extendOptions.map(({ id, label, price, duration }) => (
                    <label
                      key={id}
                      className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                        selectedExtend === id
                          ? "border-[#EE436B] bg-[#EE436B]/5"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          checked={selectedExtend === id}
                          onChange={() => setSelectedExtend(id)}
                          className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="font-medium text-gray-800 block">
                            {label}
                          </span>
                          {/* <p className="text-sm text-gray-500">+{duration} days extension</p> */}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-xl text-[#1C252E]">
                          ${price}
                        </span>
                      </div>
                    </label>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Side - Benefits */}
      <div className="w-full lg:w-[40%] mt-4 lg:mt-0">
        {!loading && (
          <div className="lg:sticky lg:top-4">
            <div className=" rounded-lg p-4 lg:p-6 border">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
                <h3 className="font-bold text-lg text-gray-900">Benefits</h3>
              </div>
              <div className="space-y-3 text-gray-700">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Extended visibility period</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Continued search rankings</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Maintained listing priority</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Additional exposure time</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderVerificationStep = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
          <Check className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Verification Services
          </h2>
          <p className="text-sm text-gray-500">
            Build trust with verified profiles
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-500">
              Loading verification options...
            </span>
          </div>
        ) : (
          verificationOptions.map(({ id, label, price, benefits }) => (
            <label
              key={id}
              className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                selectedVerification === id
                  ? "border-blue-400 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked={selectedVerification === id}
                  onChange={() => setSelectedVerification(id)}
                  className="accent-blue-500 cursor-pointer"
                />
                <div>
                  <span className="font-medium">{label}</span>
                  {Object.keys(benefits).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.keys(benefits).map((benefit, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                        >
                          {benefit}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <span className="font-bold text-lg text-[#1C252E]">${price}</span>
            </label>
          ))
        )}
      </div>
    </div>
  );

  const renderStep1 = () => {
    const availableCredits = getServiceCredits().post.total;

    return (
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Left Side - Prices */}
        <div className="w-full lg:w-[60%] space-y-4 lg:space-y-6">
          {apiError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
              <p className="text-red-600 text-sm">{apiError}</p>
            </div>
          )}

          {/* All Credit Options */}
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="w-6 h-6 animate-spin text-[#EE436B]" />
                <span className="ml-2 text-gray-500">Loading options...</span>
              </div>
            ) : (
              <>
                {/* Existing Credits */}
                {existingCredits.posts && existingCredits.posts.length > 0 && (
                  <>
                    {/* <h3 className="font-bold text-lg text-gray-900 mb-4">
                      Available Post(s)
                    </h3> */}
                    {(() => {
                      // Deduplicate by groupKey - keep only first occurrence
                      const seenGroupKeys = new Set();
                      const uniqueCredits = existingCredits.posts.filter((credit) => {
                        if (seenGroupKeys.has(credit.groupKey)) {
                          return false;
                        }
                        seenGroupKeys.add(credit.groupKey);
                        return true;
                      });

                      return uniqueCredits.map((credit) => (
                      <label
                        key={credit.id}
                        className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                          selectedPost === credit.id
                            ? "border-[#EE436B] bg-[#EE436B]/5"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="credit-option"
                            checked={selectedPost === credit.id}
                            onChange={() => {
                              setSelectedPost(credit.id);
                              setUseExistingCredit(true);
                            }}
                            className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                          />
                          <div className="flex-1">
                            <span className="font-medium text-gray-800 block">
                              {credit.label}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-xl text-[#1C252E]">
                            Free
                          </span>
                        </div>
                      </label>
                      ));
                    })()}
                  </>
                )}

                {/* Purchase Options */}
                {postOptions.length > 0 &&
                  (() => {
                    // Separate regular and combo plans
                    const regularPlans = postOptions.filter(
                      (plan) => plan.operation_type !== "combo"
                    );
                    const comboPlans = postOptions.filter(
                      (plan) => plan.operation_type === "combo"
                    );

                    return (
                      <>
                        {/* Regular Plans */}
                        {regularPlans.map(
                          ({ id, label, price, credits, discount }) => (
                            <label
                              key={id}
                              className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                                selectedPost === id
                                  ? "border-[#EE436B] bg-[#EE436B]/5"
                                  : "border-gray-300 hover:border-gray-400"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <input
                                  type="radio"
                                  name="credit-option"
                                  checked={selectedPost === id}
                                  onChange={() => {
                                    setSelectedPost(id);
                                    setUseExistingCredit(false);
                                    // Clear boost if it's no longer available based on new post duration
                                    // if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
                                    //   const newPostOption = postOptions.find(p => p.id === id);
                                    //   const newPostDuration = newPostOption?.duration || 7;
                                    //   const validBoost = boostSubscriptions.find(b => {
                                    //     const boostDays = parseInt(b.duration.match(/\d+/)?.[0] || 0);
                                    //     return b.id === selectedBoost && boostDays <= newPostDuration;
                                    //   });
                                    //   if (!validBoost) {
                                    //     setSelectedBoost("");
                                    //   }
                                    // }
                                  }}
                                  className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                                />
                                <div className="flex-1">
                                  <span className="font-medium text-gray-800 block">
                                    {label}
                                  </span>
                                  {discount && (
                                    <span className="ml-0 mt-1 px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full inline-block">
                                      {discount}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="font-bold text-xl text-[#1C252E]">
                                  ${price}
                                </span>
                              </div>
                            </label>
                          )
                        )}

                        {/* Combo Plans Section */}
                        {comboPlans.length > 0 && (
                          <>
                            <h3 className="font-bold text-lg text-gray-900 mb-4 mt-6">
                              Combo Plans
                            </h3>
                            {comboPlans.map(
                              ({ id, label, price, credits, discount }) => (
                                <label
                                  key={id}
                                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                                    selectedPost === id
                                      ? "border-[#EE436B] bg-[#EE436B]/5"
                                      : "border-gray-300 hover:border-gray-400"
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <input
                                      type="radio"
                                      name="credit-option"
                                      checked={selectedPost === id}
                                      onChange={() => {
                                        setSelectedPost(id);
                                        setUseExistingCredit(false);
                                        // Clear boost if it's no longer available based on new post duration
                                        // if (selectedBoost && selectedBoost !== "none" && selectedBoost !== "") {
                                        //   const newPostOption = postOptions.find(p => p.id === id);
                                        //   const newPostDuration = newPostOption?.duration || 7;
                                        //   const validBoost = boostSubscriptions.find(b => {
                                        //     const boostDays = parseInt(b.duration.match(/\d+/)?.[0] || 0);
                                        //     return b.id === selectedBoost && boostDays <= newPostDuration;
                                        //   });
                                        //   if (!validBoost) {
                                        //     setSelectedBoost("");
                                        //   }
                                        // }
                                      }}
                                      className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                                    />
                                    <div className="flex-1">
                                      <span className="font-medium text-gray-800 block">
                                        {label}
                                      </span>
                                      {discount && (
                                        <span className="ml-0 mt-1 px-2 py-1 text-xs bg-green-100 text-green-600 rounded-full inline-block">
                                          {discount}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <span className="font-bold text-xl text-[#1C252E]">
                                      ${price}
                                    </span>
                                  </div>
                                </label>
                              )
                            )}
                          </>
                        )}
                      </>
                    );
                  })()}
              </>
            )}
          </div>
        </div>

        {/* Right Side - Benefits */}
        <div className="w-full lg:w-[40%] mt-4 lg:mt-0">
          {!loading && (
            <div className="lg:sticky lg:top-4">
              <div className=" rounded-lg p-4 lg:p-6 border">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900">Benefits</h3>
                </div>
                <div className="space-y-4 text-gray-700">
                  {/* 7 Days selection */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">7 Days</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">7 Days Listing</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">Option to Boost post anytime</p>
                      </div>
                    </div>
                  </div>

                  {/* 14 Days selection */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">14 Days</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">14 Days Listing</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">Enhanced Support</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">Option to Boost post anytime</p>
                      </div>
                    </div>
                  </div>

                  {/* Combo Benefits */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Combo</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">Default listing for 14 days</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">
                          Freely boosted posts of your own choice
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">Priority support</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderStep2 = () => {
    // Get selected post duration to filter boost options
    const getSelectedPostDuration = () => {
      if (useExistingCredit) return null; // No filtering for existing credits

      const selectedPostOption = postOptions.find(
        (option) => option.id === selectedPost
      );
      if (!selectedPostOption) return null;

      // Extract duration from the post option (assuming duration is in the data structure)
      return selectedPostOption.duration || 7; // Default to 7 days if not specified
    };

    const selectedPostDuration = getSelectedPostDuration();

    // Check if selected post is a combo plan
    const selectedPostOption = postOptions.find(
      (option) => option.id === selectedPost
    );
    const isComboSelected = selectedPostOption?.operation_type === "combo";

    // Check if user has any 14-day boost in wallet
    const has14DayBoostInWallet = existingCredits.boosts?.some(
      (boost) => boost.duration === 14 || boost.duration === "14 days"
    );

    // Show free 14-day boost only if combo selected and no 14-day boost in wallet
    const showFree14DayBoost = isComboSelected && !has14DayBoostInWallet;

    // Filter boost options based on selected post duration
    const filteredBoostOptions = boostSubscriptions;

    return (
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Left Side - Boost Options */}
        <div className="w-full lg:w-[60%] space-y-4 lg:space-y-6">
          {/* Header */}
          {/* <div className="mb-4 lg:mb-6">
            <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
              Boost Your Post
            </h2>
          </div> */}

          {/* Post Duration Info */}
          {selectedPostDuration && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-blue-700">
                <span className="font-medium">Selected post duration:</span>{" "}
                {selectedPostDuration} days
              </p>
            </div>
          )}

          {/* Boost Options */}
          <div className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="w-6 h-6 animate-spin text-[#EE436B]" />
                <span className="ml-2 text-gray-500">
                  Loading boost options...
                </span>
              </div>
            ) : (
              <>
                {/* Existing Boost Credits */}
                {existingCredits.boosts &&
                  existingCredits.boosts.length > 0 && (
                    <>
                      {/* <h3 className="font-bold text-lg text-gray-900 mb-4">
                        Available Boosts
                      </h3> */}
                      {(() => {
                        // Deduplicate by groupKey - keep only first occurrence
                        const seenGroupKeys = new Set();
                        const uniqueBoosts = existingCredits.boosts.filter((credit) => {
                          if (seenGroupKeys.has(credit.groupKey)) {
                            return false;
                          }
                          seenGroupKeys.add(credit.groupKey);
                          return true;
                        });

                        return uniqueBoosts.map((credit) => (
                        <label
                          key={credit.id}
                          className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                            selectedBoost === credit.id
                              ? "border-[#EE436B] bg-[#EE436B]/5"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              checked={selectedBoost === credit.id}
                              onChange={() => setSelectedBoost(credit.id)}
                              className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                            />
                            <div className="flex-1">
                              <span className="font-medium text-gray-800 block">
                                {credit.label}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-xl text-[#1C252E]">
                              Free
                            </span>
                          </div>
                        </label>
                        ));
                      })()}
                    </>
                  )}

                {/* Free 14-Day Boost for Combo Plans */}
                {showFree14DayBoost && (
                  <label
                    className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                      selectedBoost === "free_14_day_boost"
                        ? "border-[#EE436B] bg-[#EE436B]/5"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked={selectedBoost === "free_14_day_boost"}
                        onChange={() => setSelectedBoost("free_14_day_boost")}
                        className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                      />
                      <div className="flex-1">
                        <span className="font-medium text-gray-800 block">
                          14 Day
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-xl text-[#1C252E]">
                        Free
                      </span>
                    </div>
                  </label>
                )}

                {/* Purchase Boost Options */}
                {filteredBoostOptions.length > 0 && (
                  <>
                    {/* <h3 className="font-bold text-lg text-gray-900 mb-4 mt-6">
                      Purchase Boost
                    </h3> */}
                    {filteredBoostOptions.map(
                      ({ id, label, price, duration, features }) => (
                        <label
                          key={id}
                          className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                            selectedBoost === id
                              ? "border-[#EE436B] bg-[#EE436B]/5"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              checked={selectedBoost === id}
                              onChange={() => setSelectedBoost(id)}
                              className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                            />
                            <div className="flex-1">
                              <span className="font-medium text-gray-800 block">
                                {duration}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-xl text-[#1C252E]">
                              ${price}
                            </span>
                          </div>
                        </label>
                      )
                    )}
                  </>
                )}

                {filteredBoostOptions.length === 0 && !loading && (
                  <div className="text-center py-8 text-gray-500">
                    <p>
                      No boost options available for the selected post duration.
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Continue without boosting option */}
            <label
              className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[70px] ${
                selectedBoost === "none"
                  ? "border-[#EE436B] bg-[#EE436B]/5"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked={selectedBoost === "none"}
                  onChange={() => setSelectedBoost("none")}
                  className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                />
                <div className="flex-1">
                  <span className="font-medium text-gray-800 block">
                    Continue without boosting
                  </span>
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Right Side - Benefits */}
        <div className="w-full lg:w-[40%] mt-4 lg:mt-0">
          <div className="lg:sticky lg:top-4">
            <div className=" rounded-lg p-4 lg:p-6 border">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
                <h3 className="font-bold text-lg text-gray-900">Benefits</h3>
              </div>
              <div className="space-y-3 text-gray-700">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Listing in website home page</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Featured post card</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Listing in rental home screen</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Top listing in searches</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Enhanced visibility</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getBenefitsForSocialOption = (optionId) => {
    const selectedOption = socialSubscriptions.find(
      (option) => option.id === optionId
    );

    // Default comprehensive benefits for social media options
    const defaultBenefits = {
      // 24 Hour Story option
      "24hr_story": [
        "Your post will be featured in Melody Mocktail's Instagram story",
        "Maximum social media exposure",
        "Duration: 24 Hours",
      ],
      // Featured Post option
      featured_post: [
        "Your post will be pinned & featured on Melody Mocktail's Instagram",
      ],
      // 7 Day Instagram option
      "7day_instagram": [
        "Your post will be pinned & featured on Melody Mocktail's Instagram",
      ],
    };

    // Get the label to determine option type
    if (selectedOption) {
      const label = selectedOption.label.toLowerCase();

      if (label.includes("24 hours") || label.includes("24hr")) {
        return [
          "Your post will be featured in Melody Mocktail's Instagram story",
          "Maximum social media exposure",
          "Duration: 24 Hours",
        ];
      } else if (label.includes("featured") || label.includes("7 days")) {
        return [
          "Your post will be pinned & featured on Melody Mocktail's Instagram",
        ];
      }

      // Try to get benefits from API data
      if (
        selectedOption.benefits &&
        typeof selectedOption.benefits === "object"
      ) {
        const benefitValues = Object.values(selectedOption.benefits).filter(
          (val) => typeof val === "string" && val.length > 1
        );
        if (benefitValues.length > 0) return benefitValues;
      }
    }

    // Fallback to default
    return (
      defaultBenefits[optionId] || [
        "Enhanced social media visibility",
        "Increased engagement and reach",
        "Professional promotion on our platform",
      ]
    );
  };

  const renderStep3 = () => (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
      {/* Left Side - Instagram boost Options */}
      <div className="w-full lg:w-[60%] space-y-4 lg:space-y-6">
        {/* Header */}
        <div className="mb-4 lg:mb-6">
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 text-center">
            Get more leads with Melody Mocktail
          </h2>
        </div>

        {/* Instagram Profile Display */}
        <div className="bg-white rounded-lg p-6 mb-6 text-center">
          <div className="mb-4">
            <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </div>
          </div>
          <h3 className="font-bold text-lg text-gray-900 mb-2">
            Melody Mocktail
          </h3>
          <div className="flex items-center justify-center space-x-6 mb-4">
            <div className="flex items-center gap-2 text-center">
              <p className="font-bold text-lg">355k+</p>
              <p className="text-gray-500 text-sm">Follower</p>
            </div>
            {/* <div className="flex space-x-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-12 h-8 bg-gray-300 rounded"></div>
              ))}
              <div className="w-12 h-8 bg-gray-200 rounded flex items-center justify-center text-xs">+27</div>
            </div> */}
          </div>
        </div>

        {/* Instagram boost Options */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-6 h-6 animate-spin text-[#EE436B]" />
              <span className="ml-2 text-gray-500">
                Loading social media options...
              </span>
            </div>
          ) : (
            socialSubscriptions.map(({ id, label, price, duration }) => (
              <label
                key={id}
                className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                  selectedSocial === id
                    ? "border-[#EE436B] bg-[#EE436B]/5"
                    : "border-gray-300 hover:border-gray-400"
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    checked={selectedSocial === id}
                    onChange={() => setSelectedSocial(id)}
                    className="w-5 h-5 accent-[#EE436B] cursor-pointer"
                  />
                  <div>
                    <div className="font-medium text-gray-800">{label}</div>
                    {/* <div className="text-sm text-red-500 font-medium">{duration}</div> */}
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-xl text-[#1C252E]">
                    ${price}
                  </span>
                </div>
              </label>
            ))
          )}

          {/* Continue without Instagram leads option */}
          <label
            className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
              selectedSocial === "none"
                ? "border-[#EE436B] bg-[#EE436B]/5"
                : "border-gray-300 hover:border-gray-400"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                checked={selectedSocial === "none"}
                onChange={() => setSelectedSocial("none")}
                className="w-5 h-5 accent-[#EE436B] cursor-pointer"
              />
              <div>
                <span className="font-medium text-gray-800">
                  Continue without Instagram leads
                </span>
              </div>
            </div>
          </label>
        </div>
      </div>

      {/* Right Side - Benefits */}
      <div className="w-full lg:w-[40%] mt-4 lg:mt-0">
        {selectedSocial && selectedSocial !== "none" && (
          <div className="lg:sticky lg:top-4">
            <div className=" rounded-lg p-4 lg:p-6 border">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
                <h3 className="font-bold text-lg text-gray-900">Benefits</h3>
              </div>
              <div className="space-y-3 text-gray-700">
                {getBenefitsForSocialOption(selectedSocial).map(
                  (benefit, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <p className="text-sm">{benefit}</p>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
        {(!selectedSocial || selectedSocial === "") && (
          <div className="lg:sticky lg:top-4">
            <div className="rounded-lg p-4 lg:p-6 ">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 bg-green-500 rounded flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
                <h3 className="font-bold text-lg text-gray-900">Benefits</h3>
              </div>
              <div className="space-y-3 text-gray-700">
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Enhanced social media visibility</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Increased engagement and reach</p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">
                    Professional promotion on our platform
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <p className="text-sm">Feature in Instagram stories</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => {
    const {
      subtotal,
      creditDiscount,
      discountedSubtotal,
      tax,
      total,
      availableCredits,
    } = calculateTotal();

    // Check if user is using any existing credits
    const usingExistingPost =
      selectedPost &&
      existingCredits.posts?.find((p) => p.id === selectedPost)?.isExisting;
    const usingExistingBoost =
      selectedBoost &&
      existingCredits.boosts?.find((b) => b.id === selectedBoost)?.isExisting;
    const usingAnyExistingCredits = usingExistingPost || usingExistingBoost;

    const requiresPayment = total > 0 && !usingAnyExistingCredits;

    // Show billing details if user selects any new purchase (not existing credits)
    const hasPurchaseSelection =
      (selectedPost && !usingExistingPost) ||
      (selectedBoost &&
        selectedBoost !== "none" &&
        selectedBoost !== "" &&
        !usingExistingBoost) ||
      (selectedSocial && selectedSocial !== "none" && selectedSocial !== "") ||
      selectedExtend ||
      selectedVerification;

    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="text-center mb-4">
          {/* <h2 className="text-xl font-bold text-gray-900 mb-1">Your Cart</h2>
          {!requiresPayment && (
            <p className="text-green-600 font-medium">
              {usingAnyExistingCredits ? "Using existing credits - no payment required" : "No charges - free services selected"}
            </p>
          )} */}
          {verifyingPayment && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
              <div className="flex items-center justify-center space-x-2">
                <Loader className="w-4 h-4 animate-spin text-blue-600" />
                <p className="text-blue-700 font-medium text-sm">
                  Verifying payment... Please complete your payment in the new
                  tab.
                </p>
              </div>
              <p className="text-blue-600 text-xs mt-1 text-center">
                We're checking every 5 seconds for payment confirmation.
              </p>
              <button
                onClick={() => {
                  if (paymentVerificationInterval.current) {
                    clearInterval(paymentVerificationInterval.current);
                    paymentVerificationInterval.current = null;
                  }
                  setVerifyingPayment(false);
                  setPaymentSessionId(null);
                }}
                className="mt-2 px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors block mx-auto"
              >
                Cancel Payment Verification
              </button>
            </div>
          )}
        </div>

        <div
          className={`${
            hasPurchaseSelection
              ? "flex flex-col lg:flex-row gap-4 lg:gap-6"
              : "flex flex-col items-center gap-4"
          }`}
        >
          {/* Mobile: Summary first, then billing */}
          {/* Desktop: Billing left, summary right */}

          {/* Order Summary - Show first on mobile, second on desktop */}
          <div
            className={`${
              hasPurchaseSelection
                ? "w-full lg:w-[40%] order-1 lg:order-2"
                : "w-full max-w-[500px]"
            }`}
          >
            {/* Coupon Section - Only show if payment is required */}
            {/* {requiresPayment && (
              <div className="flex justify-between h-[60px] items-center border shadow-md p-3 rounded-[10px] border-[#919EAB1F]">
                <p className="font-bold text-lg">Coupon code</p>
                <button className="bg-[#EE436B] text-white px-3 py-2 rounded-md font-bold text-sm cursor-pointer">
                  Redeem
                </button>
              </div>
            )} */}

            {/* Order Summary */}
            <div className="order px-3 py-1 rounded-[10px]">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                <h1 className="text-lg font-bold">Order Summary</h1>

                {/* Show items count */}
                <p className="text-[#EE436B] text-sm font-medium flex items-center gap-1 whitespace-nowrap">
                  <span>
                    {
                      [
                        selectedPost,
                        selectedBoost &&
                        selectedBoost !== "none" &&
                        selectedBoost !== ""
                          ? selectedBoost
                          : null,
                        selectedSocial &&
                        selectedSocial !== "none" &&
                        selectedSocial !== ""
                          ? selectedSocial
                          : null,
                        selectedExtend,
                        selectedVerification,
                      ].filter(Boolean).length
                    }
                  </span>
                  <span>Items</span>
                </p>
              </div>

              {/* Show selected items */}
              {selectedPost &&
                (() => {
                  const postOption =
                    postOptions.find((p) => p.id === selectedPost) ||
                    existingCredits.posts?.find((p) => p.id === selectedPost);
                  return (
                    <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-[#1C252E] font-semibold mb-2">
                      <span className="break-words">
                        Post - {postOption?.label}
                      </span>
                      <span className="text-lg text-[#1C252E] whitespace-nowrap">
                        {postOption?.isExisting
                          ? "wallet"
                          : `$${postOption?.price || 0}`}
                      </span>
                    </div>
                  );
                })()}

              {selectedBoost &&
                selectedBoost !== "none" &&
                selectedBoost !== "" &&
                (() => {
                  const boostOption =
                    boostSubscriptions.find((b) => b.id === selectedBoost) ||
                    existingCredits.boosts?.find((b) => b.id === selectedBoost);
                  return (
                    <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-[#1C252E] font-semibold mb-2">
                      <span className="break-words">
                        Boost - {boostOption?.label || boostOption?.duration}
                      </span>
                      <span className="text-lg text-[#1C252E] whitespace-nowrap">
                        {boostOption?.isExisting
                          ? "wallet"
                          : `$${boostOption?.price || 0}`}
                      </span>
                    </div>
                  );
                })()}

              {selectedSocial &&
                selectedSocial !== "none" &&
                selectedSocial !== "" && (
                  <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-[#1C252E] font-semibold mb-2">
                    <span className="break-words">
                      {
                        socialSubscriptions.find((s) => s.id === selectedSocial)
                          ?.label
                      }
                    </span>
                    <span className="text-lg whitespace-nowrap">
                      $
                      {socialSubscriptions.find((s) => s.id === selectedSocial)
                        ?.price || 0}
                    </span>
                  </div>
                )}

              {selectedExtend &&
                (() => {
                  if (selectedExtend === "existing") {
                    return (
                      <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-[#1C252E] font-semibold mb-2">
                        <span className="break-words">Extension Credit</span>
                        <span className="text-lg font-bold text-[#1C252E] whitespace-nowrap">
                          Free
                        </span>
                      </div>
                    );
                  } else {
                    const extendOption = extendOptions.find(
                      (e) => e.id === selectedExtend
                    );
                    return (
                      <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-[#1C252E] font-semibold mb-2">
                        <span className="break-words">
                          Extension - {extendOption?.label}
                        </span>
                        <span className="text-lg font-bold text-[#1C252E] whitespace-nowrap">
                          ${extendOption?.price || 0}
                        </span>
                      </div>
                    );
                  }
                })()}

              {selectedVerification && (
                <div className="flex flex-wrap justify-between items-center gap-2 text-sm text-[#1C252E] font-semibold mb-2">
                  <span className="break-words">
                    {
                      verificationOptions.find(
                        (v) => v.id === selectedVerification
                      )?.label
                    }
                  </span>
                  <span className="text-lg font-bold whitespace-nowrap">
                    $
                    {verificationOptions.find(
                      (v) => v.id === selectedVerification
                    )?.price || 0}
                  </span>
                </div>
              )}

              <hr className="my-3 h-[2px] bg-black font-bold" />

              {/* Show totals only if there are charges */}
              {subtotal > 0 && (
                <>
                  <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                    <span>Sub Total</span>
                    <span className="text-lg font-bold">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Use Credit Checkbox - Only show when there's a subtotal and user has credits */}
                  {availableCredits > 0 && (
                    <div className="mt-3 mb-3">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useCreditForDiscount}
                          onChange={(e) => {
                            setUseCreditForDiscount(e.target.checked);
                            if (e.target.checked) {
                              const maxCredit = Math.min(
                                availableCredits,
                                subtotal
                              );
                              setCreditsToUse(maxCredit);
                            } else {
                              setCreditsToUse(0);
                            }
                          }}
                          className="accent-[#EE436B] cursor-pointer"
                        />
                        <span className="text-gray-700">
                          Use credits (${availableCredits.toFixed(2)})
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Show credit discount if applied */}
                  {useCreditForDiscount && creditDiscount > 0 && (
                    <div className="flex justify-between text-sm text-green-600 font-semibold">
                      <span>Credit Discount</span>
                      <span className="text-lg font-bold">
                        -${creditDiscount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                    <span>Taxes & fees</span>
                    <span className="text-lg font-bold">${tax.toFixed(2)}</span>
                  </div>

                  <hr className="my-3 h-[2px] bg-black font-bold" />

                  <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                    <span>Total (USD)</span>
                    <span className="text-lg font-bold">
                      ${total.toFixed(2)}
                    </span>
                  </div>
                </>
              )}

              {subtotal === 0 && (
                <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                  <span>Total (USD)</span>
                  <span className="text-lg font-bold text-green-600">
                    $0.00
                  </span>
                </div>
              )}
            </div>

            {/* Terms & Conditions - Show within summary side on desktop only */}
            <div className="hidden lg:block py-2 px-4  rounded-[10px] border-[#919EAB1F]">
              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="accent-black mt-1"
                />
                <span>
                  I agree to Melody Mocktail{" "}
                  <button
                    type="button"
                    onClick={onTermsClick}
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Terms & Conditions
                  </button>
                </span>
              </label>
            </div>

            {/* Complete Purchase Button - Desktop */}
            <div className="hidden lg:block">{renderCheckoutButton()}</div>
          </div>

          {/* Left Side - Billing Information (Only if purchase selected) - Show second on mobile, first on desktop */}
          {hasPurchaseSelection && (
            <div className="w-full lg:w-[60%] order-2 lg:order-1">
              <div className="space-y-3">
                <h3 className="font-semibold text-base">Billing information</h3>

                {/* Section 1: First name and Last name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      First name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., John"
                      value={paymentInfo.firstName || ""}
                      onChange={(e) =>
                        setPaymentInfo({
                          ...paymentInfo,
                          firstName: e.target.value,
                        })
                      }
                      className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                        !paymentInfo.firstName?.trim() ? "border-gray-300" : ""
                      }`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Last name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Doe"
                      value={paymentInfo.lastName || ""}
                      onChange={(e) =>
                        setPaymentInfo({
                          ...paymentInfo,
                          lastName: e.target.value,
                        })
                      }
                      className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                        !paymentInfo.lastName?.trim() ? "border-gray-300" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* Section 2: Address Search - Helper to autofill address fields */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    You can search your address here..
                  </label>
                  <LocationSearch
                    onLocationSelect={handleBillingLocationSelect}
                    className="w-full"
                  />
                </div>

                {/* Section 3: Address fields and other information */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Address line 1 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 123 Main Street"
                    value={paymentInfo.address1 || ""}
                    onChange={(e) =>
                      setPaymentInfo({
                        ...paymentInfo,
                        address1: e.target.value,
                      })
                    }
                    className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                      !paymentInfo.address1?.trim() ? "border-gray-300" : ""
                    }`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Address line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Apt 4B"
                    value={paymentInfo.address2 || ""}
                    onChange={(e) =>
                      setPaymentInfo({
                        ...paymentInfo,
                        address2: e.target.value,
                      })
                    }
                    className="border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Country <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., United States"
                      value={paymentInfo.country || ""}
                      onChange={(e) =>
                        setPaymentInfo({
                          ...paymentInfo,
                          country: e.target.value,
                        })
                      }
                      className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                        !paymentInfo.country?.trim() ? "border-gray-300" : ""
                      }`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., California"
                      value={paymentInfo.state || ""}
                      onChange={(e) =>
                        setPaymentInfo({
                          ...paymentInfo,
                          state: e.target.value,
                        })
                      }
                      className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                        !paymentInfo.state?.trim() ? "border-gray-300" : ""
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., San Francisco"
                      value={paymentInfo.city || ""}
                      onChange={(e) =>
                        setPaymentInfo({ ...paymentInfo, city: e.target.value })
                      }
                      className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                        !paymentInfo.city?.trim() ? "border-gray-300" : ""
                      }`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Zip code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 94102"
                      value={paymentInfo.zip || ""}
                      onChange={(e) =>
                        setPaymentInfo({ ...paymentInfo, zip: e.target.value })
                      }
                      className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${
                        !paymentInfo.zip?.trim() ? "border-gray-300" : ""
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Organization name (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Acme Inc."
                    value={paymentInfo.organization || ""}
                    onChange={(e) =>
                      setPaymentInfo({
                        ...paymentInfo,
                        organization: e.target.value,
                      })
                    }
                    className="border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Terms & Conditions for Mobile - Show below everything on mobile only */}
          <div className="block lg:hidden w-full mt-4 order-3">
            <div className="p-4 rounded-[10px] border border-gray-200">
              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="accent-black mt-1"
                />
                <span>
                  I agree to Melody Mocktail{" "}
                  <button
                    type="button"
                    onClick={onTermsClick}
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    Terms & Conditions
                  </button>
                </span>
              </label>
            </div>

            {/* Complete Purchase Button - Mobile */}
            {renderCheckoutButton()}
          </div>
        </div>
      </div>
    );
  };

  const isStepValid = () => {
    const is3StepFlow = initialType === "boost_credits";

    if (initialType === "boost_credits") {
      // 3-step flow validation for boost_credits
      switch (currentStep) {
        case 1:
          return selectedBoost !== ""; // Require boost selection (including "none")
        case 2:
          return selectedSocial !== ""; // Require Instagram boost selection (including "none")
        case 3:
          // Step 3: Checkout - validate required fields
          const { total } = calculateTotal();

          // Check if user is using any existing credits
          const usingExistingBoost =
            selectedBoost &&
            existingCredits.boosts?.find((b) => b.id === selectedBoost)
              ?.isExisting;

          // Check if user has made any purchase selections (not existing credits)
          const hasPurchaseSelection =
            (selectedBoost &&
              selectedBoost !== "none" &&
              selectedBoost !== "" &&
              !usingExistingBoost) ||
            (selectedSocial &&
              selectedSocial !== "none" &&
              selectedSocial !== "") ||
            selectedExtend;

          // If no purchases made (only existing credits), only check terms agreement
          if (!hasPurchaseSelection) {
            return agreedToTerms;
          }

          // For any purchase, validate billing info and terms
          return (
            agreedToTerms &&
            paymentInfo.firstName &&
            paymentInfo.lastName &&
            paymentInfo.address1 &&
            paymentInfo.country &&
            paymentInfo.state &&
            paymentInfo.city &&
            paymentInfo.zip
          );
        default:
          return false;
      }
    }

    if (initialType === "expiry_extension") {
      // 4-step flow validation for expiry_extension
      switch (currentStep) {
        case 1:
          return selectedExtend !== ""; // Extension options required
        case 2:
          return selectedBoost !== ""; // Boost selection required (including "none")
        case 3:
          return selectedSocial !== ""; // Instagram boost required (including "none")
        case 4:
          // Checkout - validate required fields
          const { total } = calculateTotal();
          // Check if user is using any existing credits
          const usingExistingBoost =
            selectedBoost &&
            existingCredits.boosts?.find((b) => b.id === selectedBoost)
              ?.isExisting;
          // Check if user has made any purchase selections (not existing credits)
          const hasPurchaseSelection =
            (selectedBoost &&
              selectedBoost !== "none" &&
              selectedBoost !== "" &&
              !usingExistingBoost) ||
            (selectedSocial &&
              selectedSocial !== "none" &&
              selectedSocial !== "") ||
            selectedExtend;
          // If no purchases made (only existing credits), only check terms agreement
          if (!hasPurchaseSelection) {
            return agreedToTerms;
          }
          // For any purchase, validate billing info and terms
          return (
            agreedToTerms &&
            paymentInfo.firstName &&
            paymentInfo.lastName &&
            paymentInfo.address1 &&
            paymentInfo.country &&
            paymentInfo.state &&
            paymentInfo.city &&
            paymentInfo.zip
          );
        default:
          return false;
      }
    }

    // 4-step flow validation (original logic for other types)
    switch (currentStep) {
      case 1:
        return selectedPost !== "";
      case 2:
        return selectedBoost !== ""; // Boost selection required (including "none")
      case 3:
        return selectedSocial !== ""; // Instagram boost required (including "none")
      case 4:
        // Check if we're on verification step
        if (initialType === "verification" && selectedVerification === "")
          return false;

        // For checkout, validate required fields
        const { total } = calculateTotal();

        // Check if user is using any existing credits
        const usingExistingPost =
          selectedPost &&
          existingCredits.posts?.find((p) => p.id === selectedPost)?.isExisting;
        const usingExistingBoost =
          selectedBoost &&
          existingCredits.boosts?.find((b) => b.id === selectedBoost)
            ?.isExisting;
        const usingAnyExistingCredits = usingExistingPost || usingExistingBoost;

        // Check if user has made any purchase selections (not existing credits)
        const hasPurchaseSelection =
          (selectedPost && !usingExistingPost) ||
          (selectedBoost &&
            selectedBoost !== "none" &&
            selectedBoost !== "" &&
            !usingExistingBoost) ||
          (selectedSocial &&
            selectedSocial !== "none" &&
            selectedSocial !== "") ||
          selectedVerification;

        // If no purchases made (only existing credits), only check terms agreement
        if (!hasPurchaseSelection) {
          return agreedToTerms;
        }

        // For any purchase, validate billing info and terms
        return (
          agreedToTerms &&
          paymentInfo.firstName &&
          paymentInfo.lastName &&
          paymentInfo.address1 &&
          paymentInfo.country &&
          paymentInfo.state &&
          paymentInfo.city &&
          paymentInfo.zip
        );
      default:
        return false;
    }
  };

  if (fullScreen) {
    return (
      <div className="w-full h-[80vh] p-1 sm:h-full bg-white relative flex flex-col overflow-hidden z-[70]">
        {/* Progress bar - fixed */}
        <div className="flex-shrink-0">{renderProgressBar()}</div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto">
          <div className="w-[80%] mx-auto py-3 sm:py-4 pb-20 md:pb-4">
            <div className="bg-white rounded-lg p-3">
              {/* Navigation buttons at top - Desktop and Tablet */}
              <div className="hidden md:block">{renderNavigationButtons()}</div>

              {/* 3-step flow for boost_credits and expiry_extension */}
              {initialType === "boost_credits" ? (
                <>
                  {currentStep === 1 && renderStep2()}
                  {currentStep === 2 && renderStep3()}
                  {currentStep === 3 && renderStep4()}
                </>
              ) : initialType === "expiry_extension" ? (
                <>
                  {currentStep === 1 && renderExtendStep()}
                  {currentStep === 2 && renderStep2()}
                  {currentStep === 3 && renderStep3()}
                  {currentStep === 4 && renderStep4()}
                </>
              ) : (
                <>
                  {/* 4-step flow for other types */}
                  {currentStep === 1 && renderStep1()}
                  {currentStep === 2 && renderStep2()}
                  {currentStep === 3 && renderStep3()}
                  {currentStep === 4 &&
                    (initialType === "verification"
                      ? renderVerificationStep()
                      : renderStep4())}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[600px] h-[10vh] sm:h-full sm:max-h-[700px] min-h-[500px] mx-auto bg-white py-2 sm:py-4 px-3 sm:px-6 relative shadow-2xl rounded-none sm:rounded-lg border overflow-hidden z-[70]">
      <div
        className="absolute right-3 sm:right-4 top-3 sm:top-4 text-lg sm:text-xl text-[#000000] cursor-pointer z-10 p-1"
        onClick={onClose}
      >
        <RxCross2 />
      </div>

      {renderProgressBar()}

      {/* Navigation buttons at top - Desktop and Tablet */}
      <div className="hidden md:block">{renderNavigationButtons()}</div>

      <div className="px-2 sm:px-4 h-[calc(85vh-160px)] sm:h-[580px] max-h-[580px] overflow-y-auto overscroll-contain">
        <div className="min-h-full flex flex-col pb-20 md:pb-4">
          <div className="flex-1">
            {/* 3-step flow for boost_credits */}
            {initialType === "boost_credits" ? (
              <>
                {currentStep === 1 && renderStep2()}
                {currentStep === 2 && renderStep3()}
                {currentStep === 3 && renderStep4()}
              </>
            ) : initialType === "expiry_extension" ? (
              <>
                {/* 4-step flow for expiry_extension */}
                {currentStep === 1 && renderExtendStep()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}
                {currentStep === 4 && renderStep4()}
              </>
            ) : (
              <>
                {/* 4-step flow for other types */}
                {currentStep === 1 && renderStep1()}
                {currentStep === 2 && renderStep2()}
                {currentStep === 3 && renderStep3()}
                {currentStep === 4 &&
                  (initialType === "verification"
                    ? renderVerificationStep()
                    : renderStep4())}
              </>
            )}
          </div>

          {/* Navigation buttons at bottom - Mobile only */}
          <div className="md:hidden mt-4 sticky bottom-0 bg-white pt-2 pb-2">
            {renderNavigationButtons()}
          </div>
        </div>
      </div>
    </div>
  );
}
