
import React from "react";
import { RxCross2 } from "react-icons/rx";

const boostOptions = [
  { id: "7days", label: "1 Post for 7 days", price: "$7.99" },
  { id: "14days", label: "1 Post for 14 days", price: "$12.99" },
  { id: "3posts", label: "3 Posts + 1 free boost", price: "$19.99" },
  { id: "5posts", label: "5 Posts + 2 free boost", price: "$35.99" },
  { id: "7posts", label: "7 Posts + 3 free boost", price: "$49.99" },
];

export default function PostBuy({
  onProceed,
  onClose,
  onBack,
  boostOption,
  setBoostOption,
}) {
  return (
    <div className="xl:w-[562px] mx-auto bg-white py-2 xl:px-4 relative">
      <div
        className="absolute right-0 text-xl top-0 text-[#000000] cursor-pointer"
        onClick={onClose}
      >
        <RxCross2 />
      </div>

      {/* Header */}
      <div className="mb-6 px-3">
        <h2 className="text-xl font-semibold text-gray-800 mb-1">Buy Post</h2>
        <p className="text-sm text-gray-500">
          Your free posts are ended. Let’s buy more posts to get more leads on your listing.
        </p>
      </div>

      <div className="flex flex-col xl:gap-6">
        <div className="w-full space-y-6 shadow-md border border-[#919EAB1F] rounded-lg p-4">
          {boostOptions.map(({ id, label, price }) => (
            <label
              key={id}
              className="flex items-center justify-between mb-3 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  checked={boostOption === id}
                  onChange={() => setBoostOption(id)}
                  className="accent-[#637381] cursor-pointer"
                />
                <span>{label}</span>
              </div>
              <span className="font-bold text-xl text-[#1C252E]">{price}</span>
            </label>
          ))}

          <div className="ml-6 text-sm text-gray-700 space-y-1">
            <h1 className="flex gap-2 items-center my-3 text-lg text-[#1C252E] font-bold">
              <span className="w-4 h-4 bg-green-500 rounded flex items-center justify-center text-white text-xs">
                ✓
              </span>
              Benefits
            </h1>
            <div className="ml-6 text-sm text-gray-700 space-y-3">
              <p className="flex items-center gap-2">Listing in website home page.</p>
              <p className="flex items-center gap-2">Featured post card.</p>
              <p className="flex items-center gap-2">Listing in rental home screen.</p>
              <p className="flex items-center gap-2">Top listing in searches.</p>
            </div>
          </div>

          <div className="flex w-auto xl:justify-end gap-4 mt-6">
            <button
              onClick={onBack}
              className="text-sm  w-1/2  xl:w-auto border border-gray-300 font-bold text-[#EE436B] px-4 py-2 rounded-md cursor-pointer hover:bg-gray-100"
            >
              Back
            </button>
            <button
              className="text-sm w-1/2 xl:w-auto bg-[#EE436B] text-white px-5 py-2 cursor-pointer rounded-md"
              onClick={onProceed}
              disabled={!boostOption}
              
            >
              Proceed
            </button>
            
          </div>
        </div>
      </div>
    </div>
  );
}
