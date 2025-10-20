import React from "react";
import { Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CompleteProfileSection({
  verificationState,
  idvData,
  remainingAttempts,
  onVerifyClick,
  loading = false
}) {
  return (
    <div className="bg-white py-3 px-3 rounded-2xl border border-gray-100">
      <div className="flex flex-col h-full">
        {loading ? (
          <div className="w-full py-10 flex justify-center items-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-pink-500"></div>
          </div>
        ) : verificationState === 'verified' ? (
          <>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">
                  Account Verification
                </h3>
              </div>
              <span className="text-xs font-medium bg-emerald-50 text-emerald-700 rounded-lg px-3 py-1.5">
                Verified
              </span>
            </div>

            <div className="flex flex-col items-center justify-center mb-4 text-center">
              <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center mb-3">
                <img
                  className="w-8 h-8"
                  src="/images/green.png"
                  alt="Verified"
                />
              </div>
              <p className="text-sm font-medium text-gray-900">
                Your account is fully verified
              </p>
            </div>

            <div className="bg-emerald-50/50 rounded-lg p-4 flex-grow border border-emerald-100">
              <p className="text-xs text-gray-900 font-semibold mb-3 flex items-center">
                Active Benefits
              </p>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></div>
                  <span>Verified Badge Active on Your Postings</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></div>
                  <span>Enhanced Trust Score with Renters</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></div>
                  <span>Priority in Search Results</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0"></div>
                  <span>Access to Premium Features</span>
                </li>
              </ul>
            </div>
          </>
        ) : verificationState === 'payment_pending' ? (
          <>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">
                  Account Verification
                </h3>
              </div>
              <span className="text-xs font-medium bg-amber-50 text-amber-700 rounded-lg px-3 py-1.5">
                Pending
              </span>
            </div>

            <div className="flex flex-col items-center justify-center mb-4 text-center">
              <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center mb-3">
                <Clock className="text-amber-600 w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-gray-900">
                Verification pending payment
              </p>
            </div>

            <div className="bg-amber-50/50 rounded-lg p-4 mb-4 flex-grow border border-amber-100">
              <p className="text-xs text-gray-900 font-semibold mb-3 flex items-center">
                Benefits After Completion
              </p>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-amber-600 mt-1.5 flex-shrink-0"></div>
                  <span>Verified Badge on Postings</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-amber-600 mt-1.5 flex-shrink-0"></div>
                  <span>Higher Trust from Renters</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-amber-600 mt-1.5 flex-shrink-0"></div>
                  <span>Priority in Search Results</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-amber-600 mt-1.5 flex-shrink-0"></div>
                  <span>Access to Premium Features</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={onVerifyClick}
              className="w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:via-amber-600 hover:to-amber-700 text-white font-medium shadow-md hover:shadow-lg transition-all duration-300"
            >
              Complete Verification
            </Button>
          </>
        ) : verificationState === 'verification_failed' ? (
          <>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">
                  Account Verification
                </h3>
              </div>
              <span className="text-xs font-medium bg-red-50 text-red-700 rounded-lg px-3 py-1.5">
                Failed
              </span>
            </div>

            <div className="flex flex-col items-center justify-center mb-4 text-center">
              <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center mb-3">
                <XCircle className="text-red-600 w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-gray-900">
                Verification unsuccessful
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Please re-enter your details <span>(Remaining Attempts {remainingAttempts})</span>
              </p>
            </div>

            <div className="bg-red-50/50 rounded-lg p-4 mb-4 flex-grow border border-red-100">
              <p className="text-xs text-gray-900 font-semibold mb-3 flex items-center">
                Try Again to Unlock
              </p>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-red-600 mt-1.5 flex-shrink-0"></div>
                  <span>Verified Badge on Postings</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-red-600 mt-1.5 flex-shrink-0"></div>
                  <span>Enhanced Trust Score</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-red-600 mt-1.5 flex-shrink-0"></div>
                  <span>Priority in Results</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={onVerifyClick}
              disabled={idvData && idvData.remaining_attempts === 0}
              className="w-full bg-red-400 hover:bg-red-500 text-white font-medium shadow-md hover:shadow-lg transition-all duration-300"
            >
              Verify Again
            </Button>
          </>
        ) : verificationState === 'verification_pending' ? (
          <>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">
                  Account Verification
                </h3>
              </div>
              <span className="text-xs font-medium bg-blue-50 text-blue-700 rounded-lg px-3 py-1.5">
                Pending
              </span>
            </div>

            <div className="flex flex-col items-center justify-center mb-4 text-center">
              <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center mb-3">
                <Clock className="text-blue-600 w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-gray-900">
                Payment is done. Passport verification is pending
              </p>
            </div>

            <div className="bg-blue-50/50 rounded-lg p-4 flex-grow border border-blue-100">
              <p className="text-xs text-gray-900 font-semibold mb-3 flex items-center">
                Benefits After Completion
              </p>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></div>
                  <span>Verified Badge on Postings</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></div>
                  <span>Higher Trust from Renters</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></div>
                  <span>Priority in Search Results</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></div>
                  <span>Access to Premium Features</span>
                </li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-900">
                  Verify Your Identity
                </h3>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center mb-4 text-center">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3">
                <img
                  className="w-8 h-8"
                  src="/images/green.png"
                  alt="Verification Badge"
                />
              </div>
              <p className="text-sm font-medium text-gray-900">
                Add Trust. Get More Responses.
              </p>
            </div>

            <div className="bg-gray-50/50 rounded-lg p-4 mb-4 flex-grow border border-gray-200">
              <p className="text-xs text-gray-900 font-semibold mb-3 flex items-center">
                Verification Benefits
              </p>
              <ul className="space-y-2 text-xs text-gray-700">
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-[#EE436B] mt-1.5 flex-shrink-0"></div>
                  <span>Verified Badge on Postings</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-[#EE436B] mt-1.5 flex-shrink-0"></div>
                  <span>Higher Trust from Renters</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-[#EE436B] mt-1.5 flex-shrink-0"></div>
                  <span>Faster Conversions</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={onVerifyClick}
              className="w-full bg-[#EE436B] hover:bg-[#d63960] text-white font-medium shadow-md hover:shadow-lg transition-all duration-300"
            >
              Verify Now
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
