"use client";

import React, { useState, useEffect } from "react";
import { FiEdit2 } from "react-icons/fi";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { OTPInput } from "input-otp";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { useAuth } from "@/store/useAuth2Store";
import api from "@/lib/axios";

const EmailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4 text-gray-400"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);

const OtherDetailsForm = () => {
  const {
    email,
    phoneNumber,
    firstName,
    lastName,
    referralCode,
    user,
    setEmail,
    setPhoneNumber,
    setFirstName,
    setLastName,
    setReferralCode,
    setUser,
  } = useAuth();

  const isDetailsCompletion = user?.isDetailsCompletion === true;
  const [otpValue, setOtpValue] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [userVerified, setUserVerified] = useState(isDetailsCompletion || false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [methodToVerify, setMethodToVerify] = useState("");

  useEffect(() => {
    if (user) {
      const emailVerified = user.emailVerified === true;
      const phoneVerified = user.phoneVerified === true;

      if (emailVerified && phoneVerified) {
        setMethodToVerify(null);
        setUserVerified(true);
      } else if (emailVerified && !phoneVerified) {
        setMethodToVerify("phone");
      } else if (phoneVerified && !emailVerified) {
        setMethodToVerify("email");
      } else if (!emailVerified && !phoneVerified) {
        const defaultMethod = email ? "phone" : "email";
        setMethodToVerify(defaultMethod);
      }
    } else {
      const defaultMethod = email ? "phone" : "email";
      setMethodToVerify(defaultMethod);
    }
  }, [email, phoneNumber, user]);

  useEffect(() => {
    if (countdown > 0 && showOtpInput) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setCanResend(true);
    }
  }, [countdown, showOtpInput]);

  const requestOtp = async () => {
    if (isSendingOtp) return;

    setIsSendingOtp(true);
    setOtpError("");
    setApiError("");
    
    try {
      if (methodToVerify === "phone") {
        if (!phoneNumber || phoneNumber === "+" || phoneNumber.length <= 1) {
          const errorMsg =
            "We need a valid phone number, including the country code.";
          setApiError(errorMsg);
          setIsSendingOtp(false);
          return;
        }
        const cleanPhone = phoneNumber.replace(/\D/g, "");
        if (cleanPhone.length < 10) {
          const errorMsg =
            "We need a valid phone number, including the country code.";
          setApiError(errorMsg);
          setIsSendingOtp(false);
          return;
        }
      } else if (methodToVerify === "email") {
        if (!email || email.trim() === "" || !email.includes("@") || !email.includes(".")) {
          setApiError("Valid email address is required");
          setIsSendingOtp(false);
          return;
        }
      }
      const formattedPhone =
        phoneNumber && !phoneNumber.startsWith("+")
          ? "+" + phoneNumber
          : phoneNumber;
      const payload = {
        email,
        phone: formattedPhone,
        completeVerification: true,
        verificationMethod: methodToVerify,
      };
      const response = await api.post("/api/v1/auth/send-otp", payload);
      const data = response.data;
      if (data.status === "success") {
        setShowOtpInput(true);
        setOtpValue("");
        setIsEditingContact(false);
        setCountdown(30);
        setCanResend(false);
        setApiError("");
      } else {
        setApiError(data.message || "Failed to send OTP");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to send OTP";
      setApiError(errorMsg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const resendOtp = async () => {
    if (!canResend || isSendingOtp) return;
    setOtpValue("");
    await requestOtp();
  };

  const verifyOtp = async (otp) => {
    if (!otp || otp.length !== 6) {
      setOtpError("Please enter a valid 6-digit OTP");
      return;
    }

    setVerifyingOtp(true);
    setOtpError("");
    setApiError("");

    try {
      const formattedPhone =
        phoneNumber && !phoneNumber.startsWith("+")
          ? "+" + phoneNumber
          : phoneNumber;
      const payload = {
        email,
        phone: formattedPhone,
        otp,
        verificationMethod: methodToVerify,
      };
      const response = await api.post("/api/v1/auth/verify-otp", payload);
      const data = response.data;
      if (data.status === "success") {
        setUserVerified(true);
        setOtpError("");
        setApiError("");
        // Update user.id in the auth store if userId is present
        if (data.data?.userId) {
          const updatedUser = { ...user, id: data.data.userId };
          if (methodToVerify === "email") {
            updatedUser.emailVerified = true;
          } else if (methodToVerify === "phone") {
            updatedUser.phoneVerified = true;
          }
          setUser(updatedUser);
        } else if (user) {
          if (methodToVerify === "email") {
            user.emailVerified = true;
          } else if (methodToVerify === "phone") {
            user.phoneVerified = true;
          }
        }
      } else {
        const errorMsg = data.message || "Invalid OTP";
        setOtpError(errorMsg);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Invalid OTP";
      setOtpError(errorMsg);
    } finally {
      setVerifyingOtp(false);
    }
  };

  const initiateProfile = async (event) => {
    event.preventDefault();
    setFirstNameError("");
    setLastNameError("");
    setApiError("");
    let hasError = false;

    const nameRegex = /^[A-Za-z\s]+$/;

    if (!firstName || firstName.trim() === "") {
      const errorMsg = "We need your first name to proceed.";
      setFirstNameError(errorMsg);
      hasError = true;
    } else if (!nameRegex.test(firstName.trim())) {
      const errorMsg = "First name should contain only letters ";
      setFirstNameError(errorMsg);
      hasError = true;
    }

    if (!lastName || lastName.trim() === "") {
      const errorMsg = "Please provide your last name too";
      setLastNameError(errorMsg);
      hasError = true;
    } else if (!nameRegex.test(lastName.trim())) {
      const errorMsg = "Last name should contain only letters ";
      setLastNameError(errorMsg);
      hasError = true;
    }

    if (hasError) {
      return;
    }

    if (!isDetailsCompletion && !userVerified) {
      const errorMsg = "Please complete verification before proceeding";
      setApiError(errorMsg);
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedPhone =
        phoneNumber && !phoneNumber.startsWith("+")
          ? "+" + phoneNumber
          : phoneNumber;
      const payload = {
        firstName,
        lastName,
        email,
        phone: formattedPhone,
        ...(referralCode && { redeemReferralCode: referralCode }),
        isDetailsCompletion,
      };
      const response = await api.post(
        "/api/v1/auth/initiate-profile",
        payload
      );
      const data = response.data;
      if (data.status === "success") {
        window.location.reload();
      } else {
        throw new Error(data.message || "Failed to complete registration");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to complete registration";
      setApiError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };
  

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">First Name</label>
        <Input
          placeholder="Enter your first name"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value);
            if (firstNameError) setFirstNameError("");
          }}
          className={`h-10 text-base border-gray-300 ${
            firstNameError ? "border-red-500" : ""
          }`}
          required
        />
        {firstNameError && (
          <div className="flex items-center justify-between mt-1">
            <p className="text-red-600 text-sm font-medium">{firstNameError}</p>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">Last Name</label>
        <Input
          placeholder="Enter your last name"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value);
            if (lastNameError) setLastNameError("");
          }}
          className={`h-10 text-base border-gray-300 ${
            lastNameError ? "border-red-500" : ""
          }`}
          required
        />
        {lastNameError && (
          <div className="flex items-center justify-between mt-1">
            <p className="text-red-600 text-sm font-medium">{lastNameError}</p>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">
          Referral Code (Optional)
        </label>
        <Input
          placeholder="Enter referral code"
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
          className="h-10 text-base border-gray-300"
        />
      </div>
      {!isDetailsCompletion && (
        <>
          {methodToVerify === "phone" ? (
            <div className="space-y-2 mb-6">
              <label className="text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <EmailIcon />
                </div>
                <Input
                  type="email"
                  value={email}
                  disabled={true}
                  className="pl-10 h-10 text-base bg-gray-50 border-gray-200 pr-20"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                  <span className="text-xs text-green-600 font-medium">
                    Verified
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2 mb-6">
              <label className="text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <div className="relative">
                <PhoneInput
                  country="us"
                  value={phoneNumber.replace("+", "")}
                  disabled={true}
                  inputProps={{
                    name: "phone",
                    className:
                      "w-full h-10 px-12 py-2 text-base border rounded-md transition-colors outline-none border-gray-300 bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed",
                  }}
                  buttonClass="border-gray-300 bg-gray-50 opacity-50 cursor-not-allowed"
                  containerClass="w-full"
                  dropdownClass="z-50"
                  searchClass="px-3 py-2 border-b border-gray-200"
                  specialLabel=""
                  placeholder="Verified phone number"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                  <span className="text-xs text-green-600 font-medium">
                    Verified
                  </span>
                </div>
              </div>
            </div>
          )}
          {methodToVerify === "email" ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Email Address
                {!userVerified && (
                  <span className="text-red-500 text-xs ml-1">
                    (Verification Required)
                  </span>
                )}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <EmailIcon />
                </div>
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={showOtpInput && !isEditingContact}
                  className={`pl-10 h-10 text-base border-gray-300 pr-28`}
                />
                {!showOtpInput && !userVerified && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <button
                      type="button"
                      onClick={requestOtp}
                      disabled={isSendingOtp}
                      className="text-xs font-medium text-[#EE436B] cursor-pointer hover:text-[#d63960] bg-pink-50 hover:bg-pink-100 py-1 px-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      {isSendingOtp ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#EE436B]"></div>
                          <span>Sending...</span>
                        </>
                      ) : (
                        "Send OTP"
                      )}
                    </button>
                  </div>
                )}
                {showOtpInput && !userVerified && !isEditingContact && (
                  <div
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex  items-center cursor-pointer"
                    onClick={() => {
                      setIsEditingContact(true);
                      setShowOtpInput(false);
                      setOtpValue("");
                    }}
                  >
                    <FiEdit2 className="text-gray-500 " size={18} />
                    <span className="ml-1 text-xs text-gray-500 ">Edit</span>
                  </div>
                )}
                {userVerified && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                    <span className="text-xs text-green-600 font-medium">
                      Verified
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <div className="relative">
                <PhoneInput
                  country="us"
                  value={phoneNumber ? phoneNumber.replace(/^\+/, "") : ""}
                  onChange={(val) => {
                    const formattedNumber = val.startsWith("+")
                      ? val
                      : "+" + val;
                    setPhoneNumber(formattedNumber);
                  }}
                  disabled={showOtpInput && !isEditingContact}
                  inputProps={{
                    name: "phone",
                    required: true,
                    className: `w-full h-10 px-12 py-2 text-base border rounded-md transition-colors outline-none pr-28 border-gray-300 ${
                      showOtpInput && !isEditingContact
                        ? "disabled:opacity-50 disabled:cursor-not-allowed"
                        : ""
                    }`,
                    disabled: showOtpInput && !isEditingContact,
                  }}
                  buttonClass={`border-gray-300 bg-gray-50 hover:bg-gray-100 ${
                    showOtpInput && !isEditingContact
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                  containerClass="w-full"
                  dropdownClass="z-50"
                  searchClass="px-3 py-2 border-b border-gray-200"
                  enableAreaCodes={true}
                  enableSearch={true}
                  disableSearchIcon={false}
                  searchPlaceholder="Search countries..."
                  specialLabel=""
                  placeholder="Enter phone number"
                />
                {!showOtpInput && !userVerified && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <button
                      type="button"
                      onClick={requestOtp}
                      disabled={isSendingOtp}
                      className="text-xs font-medium cursor-pointer text-[#EE436B] hover:text-[#d63960] bg-pink-50 hover:bg-pink-100 py-1 px-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      {isSendingOtp ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-[#EE436B]"></div>
                          <span>Sending...</span>
                        </>
                      ) : (
                        "Send OTP"
                      )}
                    </button>
                  </div>
                )}
                {showOtpInput && !userVerified && !isEditingContact && (
                  <div
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center cursor-pointer"
                    onClick={() => {
                      setIsEditingContact(true);
                      setShowOtpInput(false);
                      setOtpValue("");
                    }}
                  >
                    <FiEdit2
                      className="text-gray-500 hover:text-[#EE436B]"
                      size={18}
                    />
                    <span className="ml-1 text-xs text-gray-500 hover:text-[#EE436B]">
                      Edit
                    </span>
                  </div>
                )}
                {userVerified && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                    <span className="text-xs text-green-600 font-medium">
                      Verified
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          {showOtpInput && !userVerified && (
            <div className="space-y-4 mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Enter 6-digit OTP
                </label>
                <OTPInput
                  value={otpValue}
                  onChange={(val) => {
                    const newVal = String(val);
                    setOtpValue(newVal);
                    if (otpError) setOtpError("");
                    if (newVal.length === 6) verifyOtp(newVal);
                  }}
                  maxLength={6}
                  containerClassName="group flex items-center justify-center has-[:disabled]:opacity-30"
                  disabled={verifyingOtp}
                  render={({ slots }) => (
                    <div className="flex gap-2">
                      {slots.slice(0, 6).map((slot, idx) => (
                        <div
                          key={idx}
                          className={`w-10 h-10 border-2 rounded-md flex items-center justify-center text-lg font-medium ${
                            slot.isActive
                              ? "border-[#EE436B]"
                              : "border-gray-300"
                          } ${
                            otpError &&
                            (otpError.includes("OTP") ||
                              otpError.includes("code") ||
                              otpError.includes("Invalid"))
                              ? "border-red-500"
                              : ""
                          } ${verifyingOtp ? "opacity-50" : ""}`}
                        >
                          {slot.char ?? (
                            <span className="text-gray-400">
                              {slot.placeholderChar}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                />
                {otpError && (
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-red-600 text-sm font-medium">
                      {otpError}
                    </p>
                  </div>
                )}
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Didn&apos;t receive code?</span>
                <button
                  type="button"
                  onClick={() => {
                    setOtpValue("");
                    resendOtp();
                  }}
                  disabled={!canResend || verifyingOtp || isSendingOtp}
                  className={`font-medium ${
                    canResend && !verifyingOtp && !isSendingOtp
                      ? "text-[#EE436B] cursor-pointer hover:text-[#d63960]"
                      : "text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {canResend ? "Resend OTP" : `Resend in ${countdown}s`}
                </button>
              </div>
              <p className="text-xs text-gray-500 text-center">
                We&apos;ve sent a verification code to{" "}
                {methodToVerify === "email" ? (
                  <strong className="font-medium">your email address</strong>
                ) : (
                  <strong className="font-medium">your phone number</strong>
                )}
              </p>
              <Button
                type="button"
                onClick={() => verifyOtp(otpValue)}
                className="w-full py-2 px-4 bg-[#EE436B] hover:bg-[#d63960] cursor-pointer text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={otpValue.length !== 6 || verifyingOtp}
              >
                {verifyingOtp ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Verifying...</span>
                  </div>
                ) : (
                  "Verify OTP"
                )}
              </Button>
            </div>
          )}
        </>
      )}
      {isDetailsCompletion && (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <div className="relative">
              <PhoneInput
                country="us"
                value={phoneNumber.replace("+", "")}
                disabled={true}
                inputProps={{
                  name: "phone",
                  className:
                    "w-full h-10 px-12 py-2 text-base border rounded-md transition-colors outline-none border-gray-300 bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed",
                }}
                buttonClass="border-gray-300 bg-gray-50 opacity-50 cursor-not-allowed"
                containerClass="w-full"
                dropdownClass="z-50"
                searchClass="px-3 py-2 border-b border-gray-200"
                enableAreaCodes={true}
                enableSearch={true}
                disableSearchIcon={false}
                searchPlaceholder="Search countries..."
                specialLabel=""
                placeholder="Verified phone number"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                <span className="text-xs text-green-600 font-medium">
                  Verified
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <EmailIcon />
              </div>
              <Input
                type="email"
                value={email}
                disabled={true}
                className="pl-10 h-10 text-base bg-gray-50 border-gray-200 pr-20"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                <span className="text-xs text-green-600 font-medium">
                  Verified
                </span>
              </div>
            </div>
          </div>
          
        </div>
      )}
      {apiError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md mt-3">
          <div className="flex items-center justify-between">
            <p className="text-red-600 text-sm font-medium">{apiError}</p>
          </div>
        </div>
      )}
      <div className="space-y-4 pt-2">
        <Button
          type="submit"
          onClick={initiateProfile}
          className="w-full py-3 px-4 bg-[#EE436B] hover:bg-[#d63960] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!userVerified || isSubmitting}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Submitting...</span>
            </div>
          ) : (
            <span className="text-sm cursor-pointer">
              {isDetailsCompletion
                ? "Complete Your Profile"
                : "Complete Registration"}
            </span>
          )}
        </Button>
      </div>
    </form>
  );
};

export default OtherDetailsForm;
