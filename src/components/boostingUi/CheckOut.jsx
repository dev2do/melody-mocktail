import React, { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import LocationSearch from '../editPost/components/LocationSearch';

const inputFields = [
  { name: "fname", placeholder: "First name", half: true },
  { name: "lname", placeholder: "Last name", half: true },
  { name: "address1", placeholder: "Address line 1" },
  { name: "address2", placeholder: "Address line 2" },
  { name: "country", placeholder: "Country", half: true },
  { name: "state", placeholder: "State", half: true },
  { name: "city", placeholder: "City", half: true },
  { name: "zip", placeholder: "Zip code", half: true },
  { name: "org", placeholder: "Organization name" },
];

export default function CheckOut({ onProceed, onClose , onBack }) {
  const [form, setForm] = useState(
    inputFields.reduce((acc, { name }) => ({ ...acc, [name]: "" }), {})
  );
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState("");
  const [showRedeem, setShowRedeem] = useState(false);
  const [redeemCode, setRedeemCode] = useState("");
  const [redeemStatus, setRedeemStatus] = useState(null);

  // Handle Google Places address selection for billing
  const handleLocationSelect = (locationData) => {
    const { address } = locationData;
    if (address) {
      setForm(prev => ({
        ...prev,
        address1: `${address.house_no || ''} ${address.address_details || ''}`.trim() || (address.formatted_address ? address.formatted_address.split(',')[0].trim() : ''),
        address2: address.formatted_address ? address.formatted_address.split(',').slice(1, 3).join(', ').trim() : '',
        city: address.city || '',
        state: address.state || '',
        country: address.country || '',
        zip: address.postal_code || '',
      }));
    }
  };

  const handleRedeem = () => {
    if (redeemCode.trim().toLowerCase() === "save10") {
      setRedeemStatus("success");
    } else {
      setRedeemStatus("error");
    }
  };

  const validateForm = () => {
    const newErrors = {};
    ["fname", "lname", "address1", "country", "state", "city", "zip"].forEach(
      (field) => {
        if (!form[field]?.trim()) newErrors[field] = "Required";
      }
    );
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInput = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleCheckout = () => {
    const isValid = validateForm();
    if (!agreed) {
      setAgreeError("You must agree to the Terms & Conditions.");
    } else {
      setAgreeError("");
    }

    if (isValid && agreed) {
      // You can safely trigger onProceed here if needed
      // onProceed();
      console.log("Proceeding to checkout (no redirect yet)");
    }
  };

  const baseInputClass =
    "border border-gray-300 px-3 py-4.5 text-sm rounded-md outline-none focus:ring-2 focus:ring-[#fd3c65] w-full";

  return (
    <div className="w-full  h-[90vh] overflow-y-auto relative mx-auto bg-white xl:p-4">
      <div
        className="absolute right-0 text-xl top-0  text-black cursor-pointer"
        onClick={onClose}
      >
        <RxCross2 />
      </div>

      <h2 className="text-xl font-semibold mb-6">Your Cart</h2>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Billing Info */}
        <div className="space-y-4 border shadow-md p-4 rounded-[10px] border-[#919EAB1F]">
          <h3 className="font-semibold text-md">Billing information</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                First name <span className="text-red-500">*</span>
              </label>
              <input
                name="fname"
                placeholder="e.g., John"
                value={form.fname || ""}
                onChange={handleInput}
                className={baseInputClass}
              />
              {errors.fname && (
                <p className="text-red-500 text-xs">{errors.fname}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Last name <span className="text-red-500">*</span>
              </label>
              <input
                name="lname"
                placeholder="e.g., Doe"
                value={form.lname || ""}
                onChange={handleInput}
                className={baseInputClass}
              />
              {errors.lname && (
                <p className="text-red-500 text-xs">{errors.lname}</p>
              )}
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
              name="address1"
              placeholder="e.g., 123 Main Street"
              value={form.address1 || ""}
              onChange={handleInput}
              className={baseInputClass}
            />
            {errors.address1 && (
              <p className="text-red-500 text-xs">{errors.address1}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Address line 2 (Optional)
            </label>
            <input
              name="address2"
              placeholder="e.g., Apt 4B"
              value={form.address2 || ""}
              onChange={handleInput}
              className={baseInputClass}
            />
            {errors.address2 && (
              <p className="text-red-500 text-xs">{errors.address2}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Country <span className="text-red-500">*</span>
              </label>
              <input
                name="country"
                placeholder="e.g., United States"
                value={form.country || ""}
                onChange={handleInput}
                className={baseInputClass}
              />
              {errors.country && (
                <p className="text-red-500 text-xs">{errors.country}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                State <span className="text-red-500">*</span>
              </label>
              <input
                name="state"
                placeholder="e.g., California"
                value={form.state || ""}
                onChange={handleInput}
                className={baseInputClass}
              />
              {errors.state && (
                <p className="text-red-500 text-xs">{errors.state}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                City <span className="text-red-500">*</span>
              </label>
              <input
                name="city"
                placeholder="e.g., San Francisco"
                value={form.city || ""}
                onChange={handleInput}
                className={baseInputClass}
              />
              {errors.city && (
                <p className="text-red-500 text-xs">{errors.city}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Zip code <span className="text-red-500">*</span>
              </label>
              <input
                name="zip"
                placeholder="e.g., 94102"
                value={form.zip || ""}
                onChange={handleInput}
                className={baseInputClass}
              />
              {errors.zip && (
                <p className="text-red-500 text-xs">{errors.zip}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Organization name (Optional)
            </label>
            <input
              name="org"
              placeholder="e.g., Acme Inc."
              value={form.org || ""}
              onChange={handleInput}
              className={baseInputClass}
            />
            {errors.org && (
              <p className="text-red-500 text-xs">{errors.org}</p>
            )}
          </div>

          <button
            onClick={validateForm}
            className="bg-[#EE436B] text-white font-bold px-4 py-2 rounded-md mt-2 cursor-pointer"
          >
            Save
          </button>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="space-y-4">
            {/* Header with Redeem toggle button */}
            <div className="flex justify-between h-[76px] items-center border shadow-md p-4 rounded-[10px] border-[#919EAB1F]">
              <p className="font-bold text-xl">Coupon code</p>
              <button
                onClick={() => setShowRedeem(!showRedeem)}
                className="bg-[#fd3c65] text-white px-3 py-2 rounded-md font-bold text-sm cursor-pointer"
              >
                {showRedeem ? "Hide" : "Redeem"}
              </button>
            </div>

            {/* Redeem form area (toggle) */}
            <div
              className={`transition-all duration-500 ease-in-out overflow-hidden ${
                showRedeem ? "max-h-40 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="bg-gray-50 px-4 py-4 rounded-md">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <input
                    type="text"
                    value={redeemCode}
                    onChange={(e) => {
                      setRedeemCode(e.target.value);
                      setRedeemStatus(null);
                    }}
                    placeholder="Enter your code"
                    className="w-full sm:w-auto flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
                  />
                  <button
                    onClick={handleRedeem}
                    className="bg-[#EE436B] text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-[#d83058] transition"
                  >
                    Apply
                  </button>
                </div>

                {redeemStatus === "success" && (
                  <p className="text-green-600 text-sm mt-2">
                    Code applied successfully!
                  </p>
                )}
                {redeemStatus === "error" && (
                  <p className="text-red-500 text-sm mt-2">
                    Invalid code. Please try again.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-6 order border shadow-md px-4 py-6 rounded-[10px] border-[#919EAB1F]">
              <h1 className="w-full text-xl font-bold">Order Summery</h1>
              <p className="text-[#EE436B] text-sm font-medium my-3">2 Items</p>

              {[
                { label: "Pro Boost", price: "$9.99" },
                { label: "Verified Badge", price: "$1.00" },
              ].map(({ label, price }) => (
                <div
                  key={label}
                  className="flex justify-between text-sm text-[#1C252E] font-semibold"
                >
                  <span>{label}</span>
                  <span className="text-lg font-bold">{price}</span>
                </div>
              ))}

              <hr className="my-3 h-[2px] bg-black font-bold" />

              {[
                { label: "Sub Total", price: "$10.99" },
                { label: "Taxes & fees", price: "$1.22" },
              ].map(({ label, price }) => (
                <div
                  key={label}
                  className="flex justify-between text-sm text-[#1C252E] font-semibold"
                >
                  <span>{label}</span>
                  <span className="text-lg font-bold">{price}</span>
                </div>
              ))}

              <hr className="my-3 h-[2px] bg-black font-bold" />

              <div className="flex justify-between text-sm text-[#1C252E] font-semibold">
                <span>Total (USD)</span>
                <span className="text-lg font-bold">$12.11</span>
              </div>
            </div>
          </div>

          <div>
            <label className="flex items-start  gap-2 text-sm">
              <input
                type="checkbox"
                className="accent-black mt-1"
                checked={agreed}
                onChange={() => {
                  setAgreed((prev) => !prev);
                  if (agreeError) setAgreeError("");
                }}
              />
              I agree to Melody Mocktail Terms & Conditions
            </label>
            {agreeError && (
              <p className="text-red-500 text-xs mt-1">{agreeError}</p>
            )}
          </div>

          <div className="flex justify-end gap-4">
            <button
              onClick={onBack}
              className="text-sm border border-gray-300 font-bold text-[#EE436B] px-4 py-2 rounded-md cursor-pointer hover:bg-gray-100"
            >
              Back
            </button>
            <button
              onClick={handleCheckout}
              className="text-sm bg-[#EE436B] text-white px-4 py-2 font-bold rounded-md cursor-pointer"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
