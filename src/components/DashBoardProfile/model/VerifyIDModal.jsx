import React, { useState, useEffect, useRef } from "react";
import {
  X,
  FileText,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LocationSearch from '../../editPost/components/LocationSearch';  
import api from '@/lib/axios';

export default function VerifyIDModal({ show, onClose, initialStep = 1, onPaymentSuccess, userData, onVerificationFailure, billingInfo: propBillingInfo }) {
  const [step, setStep] = useState(initialStep);
  const [plan, setPlan] = useState(null);
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [error, setError] = useState(null);
  const [passportNumber, setPassportNumber] = useState("");
  const [passportDob, setPassportDob] = useState("");
  const [billingInfo, setBillingInfo] = useState({
    firstName: "",
    lastName: "",
    addressLine1: "",
    addressLine2: "",
    country: "",
    state: "",
    city: "",
    zipCode: "",
    organization: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentSessionId, setPaymentSessionId] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const popupRef = useRef(null);
  const [isVerificationFailed, setIsVerificationFailed] = useState(false); 

  const idvData = userData?.idv || null;
  const isVerificationFailedState = idvData && idvData.payment_success === "completed" && idvData.verification_status === "failed";

  const onTermsClick = () => {
    console.log("Terms clicked");
  };

  const handleLocationSelect = (locationData) => {
    const { address } = locationData;
    if (address) {
      setBillingInfo(prev => ({
        ...prev,
        addressLine1: `${address.house_no || ''} ${address.address_details || ''}`.trim() || (address.formatted_address ? address.formatted_address.split(',')[0].trim() : ''),
        addressLine2: address.formatted_address ? address.formatted_address.split(',').slice(1, 3).join(', ').trim() : '', 
        city: address.city || '',
        state: address.state || '',
        country: address.country || '',
        zipCode: address.postal_code || '',
      }));
      setError(null);
    }
  };

  useEffect(() => {
    async function fetchPlan() {
      setLoadingPrices(true);
      setError(null);
      try {
        const response = await api.get('/api/v1/configuration-plan/get', {
          params: { 
            category: 'verification',
            type: 'idv_verification',
            configuration_type: 'billing'
          }
        });
        const { data } = response;
        const fetchedPlan = data?.data?.plans?.[0];
        if (fetchedPlan) {
          setPlan(fetchedPlan);
        } else {
          setError("Verification service is currently unavailable. Please try again later.");
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load verification details. Please check your connection and try again.");
      } finally {
        setLoadingPrices(false);
      }
    }

    if (show) {
      fetchPlan();
      setStep(initialStep);
      setPassportNumber(idvData?.file_number || ""); 
      setPassportDob(idvData?.dob ? idvData.dob.split('T')[0] : ""); 
      // Use propBillingInfo if available (for re-verification), otherwise use default values
      if (propBillingInfo && isVerificationFailedState) {
        setBillingInfo(propBillingInfo);
      } else {
        setBillingInfo({
          firstName: userData?.name ? userData.name.split(' ')[0] || '' : "",
          lastName: userData?.name ? userData.name.split(' ').slice(1).join(' ') || '' : "",
          addressLine1: "",
          addressLine2: "",
          country: "",
          state: "",
          city: "",
          zipCode: "",
          organization: "",
        });
      }
      setIsSubmitting(false);
      setPaymentSessionId(null);
      setPaymentSuccess(false);
      setPaymentError(null);
      setError(null);
      setAgreedToTerms(false);
      setIsVerificationFailed(isVerificationFailedState);
    }
  }, [show, initialStep, userData, idvData, isVerificationFailedState]);

  const getMaxDateForDOB = () => {
    const today = new Date();
    today.setFullYear(today.getFullYear() - 18);
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const updateUserDetails = async () => {
    try {
      await api.put('/api/v1/dashboard/update-user-details', {
        file_number: passportNumber,
        dob: passportDob,
      });
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save your passport details. Please try again.");
      return false;
    }
  };

  const handleProceedFromStep1 = async () => {
    if (!passportNumber.trim() || !passportDob) {
      setError("Please fill in all fields.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    
    const updateSuccess = await updateUserDetails();
    if (!updateSuccess) {
      setIsSubmitting(false);
      return;
    }

    if (isVerificationFailedState) {
      // Use existing billing info for re-verification
      const billingData = propBillingInfo || {
        firstName: userData?.name ? userData.name.split(' ')[0] || '' : "",
        lastName: userData?.name ? userData.name.split(' ').slice(1).join(' ') || '' : "",
        addressLine1: "",
        addressLine2: "",
        country: "",
        state: "",
        city: "",
        zipCode: "",
        organization: "",
      };

      try {
        const response = await api.post('/api/v1/payment/initiate-idv', {
          plan_id: plan.id,
          billing_info: billingData,
        });
        const { data } = response;

        if (data.status === "success") {
          const apiData = data.data;
          const sessionId = apiData.session_id;
          const paymentAlreadyCompleted = apiData.payment_already_completed || false;
          const url = apiData.url;
          const requiresPayment = apiData.requires_payment || true;

          setPaymentSessionId(sessionId);

          if (paymentAlreadyCompleted || !requiresPayment) {
            setPaymentSuccess(true);
            setIsSubmitting(false);
            if (onClose) onClose();
            if (onPaymentSuccess) onPaymentSuccess();
          } else if (url) {
            // Keep loading state active during redirect
            setTimeout(() => {
              window.location.href = url;
            }, 100);
          } else {
            setError("Unable to proceed with payment. Please try again or contact support if the issue persists.");
            setIsSubmitting(false);
          }
        } else {
          setError(data.message || "We couldn't start your verification. Please try again.");
          setIsSubmitting(false);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Something went wrong. Please check your connection and try again.");
        setIsSubmitting(false);
      }
      return; 
    }

    setStep(2);
    setIsSubmitting(false);
  };

  const handleProceedFromStep2 = async () => {
    if (!plan) {
      setError("Verification service is not available. Please refresh the page and try again.");
      return;
    }

    const { firstName, lastName, addressLine1, addressLine2, country, state, city, zipCode, organization } = billingInfo;
    
    if (!firstName.trim() || !lastName.trim() || !addressLine1.trim() || !country.trim() || !state.trim() || !city.trim() || !zipCode.trim()) {
      setError("Please fill in all required billing information fields.");
      return;
    }

    if (!agreedToTerms) {
      setError("Please agree to the Terms & Conditions.");
      return;
    }

    // Set loading state and keep it active throughout
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await api.post('/api/v1/payment/initiate-idv', {
        plan_id: plan.id,
        billing_info: {
          firstName,
          lastName,
          addressLine1,
          addressLine2,
          country,
          state,
          city,
          zipCode,
          organization,
        },
      });
      
      const { data } = response;

      if (data.status === "success") {
        const apiData = data.data;
        const sessionId = apiData.session_id;
        const paymentAlreadyCompleted = apiData.payment_already_completed || false;
        const url = apiData.url;
        const requiresPayment = apiData.requires_payment || true;

        setPaymentSessionId(sessionId);

        if (paymentAlreadyCompleted || !requiresPayment) {
          setPaymentSuccess(true);
          setIsSubmitting(false);
          if (onClose) onClose();
          if (onPaymentSuccess) onPaymentSuccess();
        } else if (url) {
          // Keep loading state active - redirect will happen and component will unmount
          // Do NOT call setIsSubmitting(false) here
          setTimeout(() => {
            window.location.href = url;
          }, 100);
        } else {
          setError("Unable to proceed with payment. Please try again or contact support if the issue persists.");
          setIsSubmitting(false);
        }
      } else {
        setError(data.message || "We couldn't start your verification. Please try again.");
        setIsSubmitting(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please check your connection and try again.");
      setIsSubmitting(false);
    }
  };

  const handleBillingChange = (e) => {
    const { name, value } = e.target;
    setBillingInfo(prev => ({ ...prev, [name]: value }));
  };

  if (!show) return null;

  return (
    <>
      {step === 1 && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          {loadingPrices ? (
            <div className="bg-white rounded-3xl w-full max-w-lg p-6 h-[60vh] shadow-xl border border-gray-200 animate-in fade-in-0 zoom-in-95 duration-300 flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EE436B]"></div>
              <p className="mt-4 text-gray-600">Loading verification details...</p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl w-full max-w-lg shadow-xl border border-gray-200 animate-in fade-in-0 zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
              <div className="flex-1 overflow-y-auto p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-800">
                    {isVerificationFailedState ? "Re-Verify Passport" : "Passport Verification"}
                  </h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="h-10 w-10 rounded-xl hover:bg-gray-100"
                  >
                    <div className="w-[40px] h-[40px] flex justify-center items-center bg-gray-200 rounded-full">
                      <X className="h-5 w-5" />
                    </div>
                  </Button>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md mb-4">
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-[#fce7eb] rounded-lg">
                      <FileText className="h-6 w-6 text-[#EE436B]" />
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm mt-1">
                        <span className="font-semibold">
                          ${plan?.price ?? "--"}
                        </span>{" "}
                        for passport verification
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      File Number
                    </label>
                    <Input
                      type="text"
                      value={passportNumber}
                      onChange={(e) => setPassportNumber(e.target.value)}
                      placeholder="Enter your file number"
                      className={`h-10 text-base border-gray-300 ${
                        error && !passportNumber.trim() ? "border-red-500" : ""
                      }`}
                      required
                    />
                    <p className="text-xs text-gray-500">
                      You can find your file number on the first page of your passport.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Date of Birth
                    </label>
                    <Input
                      type="date"
                      value={passportDob}
                      onChange={(e) => setPassportDob(e.target.value)}
                      max={getMaxDateForDOB()}
                      className={`h-10 text-base border-gray-300 ${
                        error && !passportDob ? "border-red-500" : ""
                      }`}
                      required
                    />
                    <p className="text-xs text-gray-500">
                      Please enter your date of birth as shown on your passport.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200 p-6 bg-white rounded-b-3xl">
                <Button
                  onClick={handleProceedFromStep1}
                  disabled={
                    isSubmitting ||
                    !passportNumber.trim() ||
                    !passportDob
                  }
                  className="px-6 py-2 bg-[#EE436B] hover:bg-[#d63960] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <>
                      {isVerificationFailedState ? "Re-Verify" : "Proceed"} <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 2 && !isVerificationFailedState && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-6xl shadow-xl border border-gray-200 animate-in fade-in-0 zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex justify-end items-center mb-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setStep(1)}
                  className="h-10 w-10 rounded-xl hover:bg-gray-100"
                >
                  <div className="w-[40px] h-[40px] flex justify-center items-center bg-gray-200 rounded-full">
                    <X className="h-5 w-5" />
                  </div>
                </Button>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md mb-4">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                <div className="w-full lg:w-[40%] order-1 lg:order-2 space-y-4">
                  <div className="px-3 py-4 rounded-[10px] border border-gray-200">
                    <h1 className="w-full text-lg font-bold text-gray-800">Order Summary</h1>

                    <p className="text-[#EE436B] text-sm font-medium my-3">
                      1 Item
                    </p>

                    <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                      <span>Passport Verification</span>
                      <span className="text-lg font-bold text-[#1C252E]">
                        ${plan?.price?.toFixed(2) || "0.00"}
                      </span>
                    </div>

                    <hr className="my-3 h-[2px] bg-black" />
                    <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                      <span>Sub Total</span>
                      <span className="text-lg font-bold">${plan?.price?.toFixed(2) || "0.00"}</span>
                    </div>
                    <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                      <span>Taxes & fees</span>
                      <span className="text-lg font-bold">$0.00</span>
                    </div>

                    <hr className="my-3 h-[2px] bg-black" />

                    <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                      <span>Total (USD)</span>
                      <span className="text-lg font-bold">${plan?.price?.toFixed(2) || "0.00"}</span>
                    </div>
                  </div>

                  <div className="hidden lg:block p-4 rounded-[10px] border border-[#919EAB1F]">
                    <label className="flex items-start gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="accent-black mt-1"
                      />
                      <span className="text-gray-700">
                        I agree to{' '}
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
                </div>

                <div className="w-full lg:w-[60%] order-2 lg:order-1">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-base text-gray-800">Billing information</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          First name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="firstName"
                          placeholder="e.g., John"
                          value={billingInfo.firstName || ''}
                          onChange={handleBillingChange}
                          className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.firstName.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Last name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          placeholder="e.g., Doe"
                          value={billingInfo.lastName || ''}
                          onChange={handleBillingChange}
                          className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.lastName.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        You can search your address here..
                      </label>
                      <LocationSearch onLocationSelect={handleLocationSelect} />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Address line 1 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="addressLine1"
                        placeholder="e.g., 123 Main Street"
                        value={billingInfo.addressLine1 || ''}
                        onChange={handleBillingChange}
                        className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.addressLine1.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Address line 2 (Optional)
                      </label>
                      <input
                        type="text"
                        name="addressLine2"
                        placeholder="e.g., Apt 4B"
                        value={billingInfo.addressLine2 || ''}
                        onChange={handleBillingChange}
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
                          name="country"
                          placeholder="e.g., United States"
                          value={billingInfo.country || ''}
                          onChange={handleBillingChange}
                          className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.country.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          State <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="state"
                          placeholder="e.g., California"
                          value={billingInfo.state || ''}
                          onChange={handleBillingChange}
                          className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.state.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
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
                          name="city"
                          placeholder="e.g., San Francisco"
                          value={billingInfo.city || ''}
                          onChange={handleBillingChange}
                          className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.city.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Zip code <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="zipCode"
                          placeholder="e.g., 94102"
                          value={billingInfo.zipCode || ''}
                          onChange={handleBillingChange}
                          className={`border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full ${error && !billingInfo.zipCode.trim() ? 'border-red-500 focus:ring-red-500' : ''}`}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Organization name (Optional)
                      </label>
                      <input
                        type="text"
                        name="organization"
                        placeholder="e.g., Acme Inc."
                        value={billingInfo.organization || ''}
                        onChange={handleBillingChange}
                        className="border border-gray-300 px-3 py-3 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#EE436B] w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="block lg:hidden w-full mt-4 order-3">
                <div className="p-4 rounded-[10px] border border-gray-200">
                  <label className="flex items-start gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="accent-black mt-1"
                    />
                    <span className="text-gray-700">
                      I agree to{' '}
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
              </div>
            </div>

            <div className="flex justify-between space-x-4 pt-4 border-t border-gray-200 p-6 bg-white rounded-b-3xl">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="px-6 py-2 border-gray-300 hover:bg-gray-50"
              >
                Back
              </Button>
              <Button
                onClick={handleProceedFromStep2}
                disabled={
                  isSubmitting ||
                  !billingInfo.firstName.trim() ||
                  !billingInfo.lastName.trim() ||
                  !billingInfo.addressLine1.trim() ||
                  !billingInfo.country.trim() ||
                  !billingInfo.state.trim() ||
                  !billingInfo.city.trim() ||
                  !billingInfo.zipCode.trim() ||
                  !agreedToTerms
                }
                className="px-6 py-2 bg-[#EE436B] hover:bg-[#d63960] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Redirecting to payment...</span>
                  </div>
                ) : (
                  <>
                    Proceed to Payment <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {paymentSuccess && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-xl border border-gray-200 animate-in fade-in-0 zoom-in-95 duration-300 text-center">
            <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">Your verification process has been initiated.</p>
            <Button onClick={onClose} className="bg-[#EE436B] text-white">
              Close
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
