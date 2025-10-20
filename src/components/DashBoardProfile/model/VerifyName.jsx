"use client";
import React, { useEffect } from "react";
import { IoMdClose } from "react-icons/io";
import useNameUpdateStore from "@/store/userNameUpdateStore";
import Cookies from "js-cookie";

export default function VerifyName({ show, onClose, currentName, onNameUpdate }) {
  const {
    step,
    name,
    error,
    loading,
    token,
    setName,
    setStep,
    setError,
    setLoading,
    setToken,
    handleUpdateName,
  } = useNameUpdateStore();

  useEffect(() => {
    if (show) {
      const tokenFromCookie = Cookies.get("userToken");
      setStep(1);
      setName(currentName || "");
      setError("");
      setLoading(false);
      if (tokenFromCookie) {
        setToken(tokenFromCookie);
      }
    }
  }, [show, currentName]);

  const handleClose = () => {
    if (step === 2) {
      onNameUpdate(name);
    }
    onClose();
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#00000052] z-50">
      {/* Step 1: Update Name */}
      {step === 1 && (
        <div className="bg-white rounded-xl p-6 w-[502px] relative shadow-md">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-500 hover:text-black"
            aria-label="Close modal"
          >
            <IoMdClose size={20} className="cursor-pointer" />
          </button>
          <div className="flex justify-center mb-4">
            <img src="../images/userid.png" alt="User Name Update" className="w-24 h-24" />
          </div>
          <h2 className="text-center text-lg font-bold text-[#1C252E] mb-1">
            Update Your Name
          </h2>
          <div className="mt-8">
            <label className="block text-base font-semibold text-[#1C252E] mb-1">Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-4 border my-2 border-[#C4CDD5] rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#EE436B]"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            onClick={handleUpdateName}
            disabled={loading}
            className={`mt-5 w-full py-4 text-white ${
              loading
                ? "bg-[#EE436B] cursor-not-allowed"
                : "bg-[#EE436B] hover:bg-[#e2315f]"
            } rounded-lg text-sm font-medium transition-all`}
          >
            {loading ? "Updating..." : "Update Name"}
          </button>
        </div>
      )}

      {/* Step 2: Success Message */}
      {step === 2 && (
        <div className="bg-white rounded-xl w-[95%] max-w-[502px] p-6 relative text-center">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-[#637381] text-xl"
            aria-label="Close modal"
          >
            <IoMdClose />
          </button>
          <div className="flex justify-center mb-5">
            <img
              src="../images/ok.png"
              alt="Success icon"
              className="w-[96px] h-[96px]"
            />
          </div>
          <h2 className="text-lg font-bold text-[#1C252E]">
            Congratulations! Your name is updated.
          </h2>
          <p className="text-sm text-[#637381] mt-2">
            Your profile has been updated with your new name.
          </p>
        </div>
      )}
    </div>
  );
}
