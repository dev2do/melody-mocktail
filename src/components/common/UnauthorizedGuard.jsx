"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * UnauthorizedGuard Component
 *
 * A reusable component that displays an unauthorized access message
 * and redirects users after a countdown timer.
 *
 * @param {string} redirectPath - Path to redirect after countdown (required)
 * @param {string} message - Custom unauthorized message (optional)
 * @param {number} countdown - Seconds before redirect (default: 3)
 */
const UnauthorizedGuard = ({
  redirectPath,
  message = "You are not authorized to view this page",
  countdown = 3
}) => {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(countdown);

  useEffect(() => {
    // Countdown timer
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Redirect when countdown reaches 0
      router.push(redirectPath);
    }
  }, [timeLeft, router, redirectPath]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center px-4">
        <div className="mb-6">
          <svg
            className="mx-auto h-16 w-16 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Unauthorized Access
        </h2>
        <p className="text-gray-600 mb-6">
          {message}
        </p>
        <p className="text-gray-500 text-sm">
          Redirecting in {timeLeft} second{timeLeft !== 1 ? 's' : ''}...
        </p>
        <div className="mt-6">
          <button
            onClick={() => router.push(redirectPath)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-[#EE436B] hover:bg-[#d93a5e] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#EE436B]"
          >
            Go Back Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnauthorizedGuard;
