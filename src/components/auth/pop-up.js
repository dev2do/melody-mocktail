"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/store/useAuth2Store";
import { X } from "lucide-react";
import PhoneAuthTab from "./phone-auth-tab";
import EmailAuthTab from "./email-auth-tab";
import OTPVerification from "./otp-verification";
import OtherDetailsForm from "./otherdetails-auth";

const AuthPopUp = () => {
  const {
    authPopupOpen,
    authStep,
    authMode,
    activeTab,
    error,
    closeAuthPopup,
    authPopupBlocking,
    setActiveTab,
    setAuthMode,
    clearError,
  } = useAuth();

  const isBlockingStep = authStep === "otherDetails";

  const handleClose = () => {
    if (authPopupBlocking || isBlockingStep) return; // prevent close when blocking or on otherDetails step
    closeAuthPopup();
    clearError();
  };

  const handleModeSwitch = () => {
    setAuthMode(authMode === "login" ? "signup" : "login");
  };

  const getTitle = () => {
    switch (authStep) {
      case "otp":
        return "Verify Your Account";
      case "otherDetails":
        return "Complete Your Profile";
      default:
        return authMode === "login"
          ? "Login to Your Account"
          : "Create New Account";
    }
  };

  return (
    <Dialog open={authPopupOpen} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-[400px] md:max-w-[500px] p-4 md:p-6 rounded-2xl bg-white"
        // Prevent outside click and Escape key - only close via X button
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        showCloseButton={false}
      >
        <DialogHeader>
          <div className="flex items-center justify-between -mt-2.5 pb-3 border-b border-gray-200">
            <DialogTitle className="text-[#000] text-2xl font-semibold">
              {getTitle()}
            </DialogTitle>
            {!(authPopupBlocking || isBlockingStep) && (
              <div
                onClick={handleClose}
                className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center -mr-3 z-10 cursor-pointer hover:bg-gray-300 transition-colors"
              >
                <X color="#9C9C9C" size={24} />
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {error && (
            <div className="px-3 py-6 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {authStep === "otp" && <OTPVerification />}
          {authStep === "otherDetails" && <OtherDetailsForm />}

          {authStep !== "otp" && authStep !== "otherDetails" && (
            <>
              <p className="text-gray-600 text-center mb-4">
                Welcome to Melody Mocktail
              </p>

              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="phone" className="text-sm">
                    Phone Number
                  </TabsTrigger>
                  <TabsTrigger value="email" className="text-sm">
                    Email Address
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="phone" className="mt-4">
                  <PhoneAuthTab />
                </TabsContent>

                <TabsContent value="email" className="mt-4">
                  <EmailAuthTab />
                </TabsContent>
              </Tabs>

              <div className="text-center pt-4 border-t border-gray-200 mt-4">
                <p className="text-sm text-gray-600">
                  {authMode === "login" ? (
                    <>
                      Don&apos;t have an account?{" "}
                      <button
                        onClick={handleModeSwitch}
                        className="text-[#EE436B] hover:text-[#d63960] font-medium transition-colors"
                      >
                        Sign Up
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <button
                        onClick={handleModeSwitch}
                        className="text-[#EE436B] hover:text-[#d63960] font-medium transition-colors"
                      >
                        Login
                      </button>
                    </>
                  )}
                </p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthPopUp;
