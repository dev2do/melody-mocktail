'use client';

import React from 'react';
import { X, Shield, ArrowRight, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function VerificationPromptModal({ show, onClose, isPostLogin = false }) {
  const router = useRouter();

  // Handle the "Proceed" button click
  const handleProceed = () => {
    onClose();
    // Redirect to profile page with a query parameter to open verification modal at step 2
    if (isPostLogin) {
      // If already logged in, we can just use the router
      router.push('/user/profile?openVerifyModal=true&step=2');
    } else {
      // For post-registration, use window.location for a full page refresh
      window.location.href = '/user/profile?openVerifyModal=true&step=2';
    }
  };

  
  if (!show) return null;

  return (
    <div className="w-full flex items-center justify-center">
      <div className="bg-white rounded-3xl w-full p-2 animate-in fade-in-0 zoom-in-95 duration-300">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Verify Your Profile</h2>
       {/* <Button variant="ghost" size="icon" onClick={onClose} className="h-10 w-10 rounded-xl hover:bg-gray-100">
            <X className="h-5 w-5" />
          </Button> */}
        </div>

        {/* Icon and main heading */}
        <div className="flex flex-col items-center justify-center mb-6 text-center">
          <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mb-4">
            <UserCheck className="h-8 w-8 text-[#EE436B]" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Add Trust. Get More Responses.</h3>
          
        </div>

        {/* Benefits list */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <h4 className="flex items-center text-gray-800 font-medium mb-3">
            <Shield className="h-5 w-5 mr-2 text-[#EE436B]" />
     Why should you verify your profile
          </h4>
          <ul className="space-y-2 text-gray-600 pl-8 list-disc">
            <li>Verified Badge on Postings</li>
            <li>Higher Trust from Renters/Seekers</li>
            <li>Increased Leads & Faster Conversions</li>
            <li>Priority in search results </li>
  
          </ul>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col justify-center items-center md:flex-row gap-3">
          {/* <Button 
            variant="outline" 
            onClick={handleSkip} 
            className="flex-1 py-2.5 cursor-pointer border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Skip for now
          </Button> */}
          <Button 
            onClick={handleProceed} 
            className="flex-1 py-2.5 w-[100%]  flex justify-center items-center cursor-pointer bg-[#EE436B] hover:bg-[#d63960] text-white"
          >
            {isPostLogin ? "Verify Now" : "Proceed"} 
          </Button>
        </div>
      </div>
    </div>
  );
}
