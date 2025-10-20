"use client";
import React, { useEffect, useState } from "react";
import { IoMdClose, IoIosArrowBack } from "react-icons/io";
import usePhoneVerificationStore from "@/store/userPhoneVerificationStore";
import Cookies from "js-cookie";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

export default function VerifyNumber({ show, onClose, onPhoneUpdate }) {
  const [isResending, setIsResending] = useState(false);
  
  const {
    step,
    phone,
    otp,
    error,
    loading,
    cooldown,
    token,
    phonedata,
    setPhoneData,
    setPhone,
    setStep,
    setOtp,
    setError,
    setLoading,
    setCooldown,
    setToken,
    handleRequestOtp,
    handleVerifyOtp,
  } = usePhoneVerificationStore();

  useEffect(() => {
    if (show) {
      const tokenFromCookie = Cookies.get("userToken");
      setStep(1);
      setPhone("");
      setOtp(new Array(6).fill(""));
      setError("");
      setCooldown(0);
      setLoading(false);
      setIsResending(false);
      if (tokenFromCookie) {
        setToken(tokenFromCookie);
      }
    }
  }, [show]);

  // Sync phone with phonedata when entering Step 2
  useEffect(() => {
    if (step === 2 && phonedata) {
      setPhone(phonedata);
    }
  }, [step, phonedata, setPhone]);

  // Auto-verify when all OTP digits are entered, but only if no error exists
  useEffect(() => {
    if (step === 2 && otp.every(digit => digit !== "") && !loading && !isResending && !error) {
      handleVerifyOtp();
    }
  }, [otp, step, loading, isResending, error]);  // Added error to dependencies

  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        document.getElementById(`otp-${index - 1}`)?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleClose = () => {
    if (step === 3) {
      onPhoneUpdate(phone, token);
    }
    onClose();
  };

  // Resend handler with OTP clear
  const handleResendOtp = async () => {
    setOtp(new Array(6).fill(""));  // Clear OTP to prevent immediate re-trigger
    setError("");
    setIsResending(true);
    await handleRequestOtp();
    setIsResending(false);
    // Focus first OTP input after clear
    setTimeout(() => {
      document.getElementById("otp-0")?.focus();
    }, 0);
  };

  if (!show) return null;


  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#00000052] z-50">
      {/* Step 1: Enter Phone */}
      {step === 1 && (
        <div className="bg-white rounded-xl p-6 w-[95%] max-w-[502px] relative shadow-md">
           <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-black flex items-center justify-center rounded-full transition-colors w-12 h-12 bg-gray-200"
                    aria-label="Close modal"
                  >
                    <IoMdClose size={20} className="cursor-pointer w-6 h-6 text-gray-400 " />
                  </button>
          <div className="flex justify-center mb-4">
            <img src="../images/numverify.png" alt="Phone Verification Visual" />
          </div>
          <h2 className="text-center text-lg font-bold text-[#1C252E] mb-1">
            Verify Your Phone Number
          </h2>
          <div className="mt-8">
            <label className="block text-base font-semibold text-[#1C252E] mb-4">
              Phone Number
            </label>
            <PhoneInput
              country={"in"}
              value={phonedata}
              onChange={setPhoneData}
              inputProps={{
                name: "phone",
                required: true,
                className: "w-full h-12 px-12 py-2 text-base border border-gray-300 rounded-md transition-colors outline-none focus:border-[#EE436B] focus:ring-[#EE436B]/20 focus:ring-[3px]",
              }}
              buttonClass="border-gray-300 bg-gray-50 hover:bg-gray-100"
              containerClass="w-full"
              dropdownClass="z-50"
              searchClass="px-3 py-2 border-b border-gray-200"
              enableAreaCodes={true}
              enableSearch={true}
              disableSearchIcon={false}
              searchPlaceholder="Search countries..."
              specialLabel=""
              placeholder="Enter phone number"
              countryCodeEditable={true}
              disableCountryCode={false}
            />
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <button
            onClick={handleRequestOtp}
            disabled={loading || cooldown > 0}
            className={`mt-5 w-full py-3 px-4 text-white rounded-lg text-base font-medium transition-all ${
              loading || cooldown > 0
                ? "bg-[#EE436B] opacity-50 cursor-not-allowed"
                : "bg-[#EE436B] hover:bg-[#d63960]"
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Sending OTP...</span>
              </div>
            ) : cooldown > 0 ? (
              `Resend in ${cooldown}s`
            ) : (
              "Request an OTP"
            )}
          </button>
        </div>
      )}

      {/* Step 2: Enter OTP */}
      {step === 2 && (
        <div className="bg-white rounded-xl px-6 py-2 w-[95%] max-w-[502px] relative shadow-md">
          {/* Back Button */}
          <button
            onClick={() => setStep(1)}
            className="absolute top-3 left-3 text-gray-500 hover:text-black transition-colors"
            aria-label="Back to phone input"
          >
            <IoIosArrowBack size={20} className="cursor-pointer" />
          </button>
          {/* Close Button */}
           <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-black flex items-center justify-center rounded-full transition-colors w-12 h-12 bg-gray-200"
                    aria-label="Close modal"
                  >
                    <IoMdClose size={20} className="cursor-pointer w-6 h-6 text-gray-400 " />
                  </button>
          <div className="flex justify-center mb-4">
            <img src="../images/numverify.png" alt="OTP Verification Visual" />
          </div>
          <h2 className="text-center text-lg font-bold text-[#1C252E] mb-1">
            Verify Your Phone Number
          </h2>
          <label className="block font-semibold text-base text-[#1C252E] my-3 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            value={phone || phonedata}
            readOnly
            className="w-full h-[54px] px-4 my-3 text-base border border-[#C4CDD5] rounded-lg outline-none bg-gray-50 cursor-not-allowed"
            placeholder="Enter your phone number"
          />

          <div className="mt-2">
            <label className="block text-base font-semibold text-[#1C252E] mb-1">
              Your OTP
            </label>
            <div className="flex gap-5 my-2 justify-center">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target.value, index)}
                  onKeyDown={(e) => handleOtpKeyDown(e, index)}
                  className="w-[54px] h-[54px] text-center text-xl border border-[#C4CDD5] rounded-lg outline-none focus:ring-2 focus:ring-[#EE436B] transition-all"
                />
              ))}
            </div>
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <button
            onClick={handleVerifyOtp}
            disabled={loading || isResending}
            className="mt-5 w-full py-3 px-4 text-white bg-[#EE436B] hover:bg-[#d63960] rounded-lg text-base font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isResending ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Resending...</span>
              </div>
            ) : loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Verifying...</span>
              </div>
            ) : (
              "Verify my phone number"
            )}
          </button>
          <div className="my-4 text-center">
            <p className="text-[#1C252E] text-base">
              Didn't get the code?{" "}
              <span
                onClick={cooldown === 0 ? handleResendOtp : null}
                className={`${
                  cooldown === 0
                    ? "text-[#00A76F] cursor-pointer hover:underline"
                    : "text-[#00A76F] opacity-50 cursor-not-allowed"
                }`}
              >
                {cooldown === 0 ? "Resend code" : `Resend in ${cooldown}s`}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Step 3: Success */}
      {step === 3 && (
        <div className="bg-white rounded-xl w-[95%] max-w-[502px] p-6 relative text-center shadow-md">
          <button
                    onClick={handleClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-black flex items-center justify-center rounded-full transition-colors w-12 h-12 bg-gray-200"
                    aria-label="Close modal"
                  >
                    <IoMdClose size={20} className="cursor-pointer w-6 h-6 text-gray-400 " />
                  </button>
          <div className="flex justify-center mb-5">
            <img src="../images/ok.png" alt="Success icon" className="w-[96px] h-[96px]" />
          </div>
          <h2 className="text-lg font-bold text-[#1C252E]">
            Your phone number is updated.
          </h2>
        </div>
      )}
    </div>
  );
}
