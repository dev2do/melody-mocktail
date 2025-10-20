
import React from "react";
import { RxCross2 } from "react-icons/rx";

const boostOptions = [
  { id: "7days", label: "7 Days", price: "$5.99" },
  { id: "14days", label: "14 Days", price: "$9.99" },
  { id: "none", label: "Continue without boosting" },
];

const boostBenefits = [
  "Listing in website home page.",
  "Featured post card.",
  "Listing in rental home screen.",
  "Top listing in searches.",
];

const leadOptions = [
  {
    id: "24hr",
    label: "24 Hours status in Melody Mocktail Instagram",
    price: "$49",
    benefits: [
      "Your post will be featured in Melody Mocktail's Instagram story",
      "Maximum social media exposure",
      "Duration: 24 Hours",
    ],
  },
  {
    id: "featured",
    label: "Status + Featured Post in Melody Mocktail (7 Days in Instagram)",
    price: "$149",
    benefits: [
      "Your post will be pinned & featured on Melody Mocktail's Instagram",
      "Include 24 hours story boost",
    ],
  },
  {
    id: "none",
    label: "Continue without Instagram leads",
    benefits: [],
  },
];

export default function BoostSubscrip({
  selectedBoostOption,
  setSelectedBoostOption,
  selectedLeadOption,
  setSelectedLeadOption,
  onProceed,
  onBack,
  onClose,
}) {
  return (
    <div className="w-full h-[90vh] mx-auto bg-white py-2 xl:px-6 relative">
      <div
        className="absolute right-0 text-xl top-0 text-black cursor-pointer"
        onClick={onClose}
      >
        <RxCross2 />
      </div>

      {/* Header */}
      <div className="mb-6 p-3">
        <h2 className="text-xl font-semibold text-gray-800 mb-1">Boost this post</h2>
        <p className="text-sm text-gray-500">
          Choosing the recommended budget means your listing will get better visibility and
          show up more often in search results, making it easier for people looking for a property
          like yours to contact!
        </p>
      </div>

      <div className="flex flex-col h-[65vh] overflow-y-scroll xl:flex-row xl:gap-6">
        {/* Left Side */}
        <div className="w-full xl:w-1/2 space-y-6">
          <div className="shadow-md border border-[#919EAB1F] rounded-lg p-4">
            <h3 className="text-xl text-[#1C252E] font-bold mb-4">Boost Your Post</h3>

            {boostOptions.map(({ id, label, price }) => (
              <label
                key={id}
                className={`flex items-center justify-between mb-3 cursor-pointer ${
                  id === "none" ? "ml-0 mt-4" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    checked={selectedBoostOption === id}
                    onChange={() => setSelectedBoostOption(id)}
                    className="accent-[#637381]"
                  />
                  <span>{label}</span>
                </div>
                {price && <span className="font-bold text-xl text-[#1C252E]">{price}</span>}
              </label>
            ))}

            {selectedBoostOption !== "none" && (
              <div className="ml-6 text-sm text-gray-700 space-y-1">
                <h1 className="flex gap-2 items-center my-3 text-lg text-[#1C252E] font-bold">
                  <span className="w-4 h-4 bg-green-500 rounded flex items-center justify-center text-white text-xs">
                    ✓
                  </span>
                  Benefits
                </h1>
                <div className="ml-6 text-sm text-gray-700 space-y-3">
                  {boostBenefits.map((b, i) => (
                    <p key={i} className="flex items-center gap-2">
                      {b}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side */}
        <div className="w-full border border-[#919EAB1F] p-3 xl:w-1/2 rounded-[10px] space-y-4">
          <div className="shadow-md w-[95%] border border-[#919EAB1F] mx-auto rounded-lg py-4">
            <div className="flex flex-col items-center gap-2 mb-3">
              <div className="flex flex-col justify-center items-center pb-4 border-b border-dashed w-full">
                <img src="../svg/insta.svg" alt="Instagram" />
                <p className="font-semibold text-lg my-2">Melody Mocktail</p>
              </div>

              <div className="flex xl:flex-row flex-col mx-auto gap-2 items-center justify-center pt-3">
                <div className="flex flex-col text-center">
                  <p className="text-sm text-[#637381]">Follower</p>
                  <p className="font-bold text-lg">355k+</p>
                </div>
                <div className="flex gap-1 cursor-pointer">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-14 h-10 bg-gray-300 rounded overflow-hidden"
                    ></div>
                  ))}
                  <div className="w-14 h-10 bg-gray-200 text-xs flex items-center justify-center rounded">
                    +27
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg p-4">
            <h3 className="text-lg text-[#1C252E] font-bold mb-4">
              Get more leads with Melody Mocktail
            </h3>

            {leadOptions.map(({ id, label, price, benefits }) => (
              <label
                key={id}
                className="flex items-start gap-3 mb-4 cursor-pointer"
              >
                <input
                  type="radio"
                  checked={selectedLeadOption === id}
                  onChange={() => setSelectedLeadOption(id)}
                  className="accent-[#637381] mt-1"
                />
                <div className="space-y-3">
                  <p className="font-semibold text-[#1C252E] text-sm mb-2">
                    {label}{" "}
                    {price && <span className="font-bold">{price}</span>}
                  </p>

                  {selectedLeadOption === id && benefits.length > 0 && (
                    <ul className="space-y-3">
                      {benefits.map((b, i) => (
                        <li key={i} className="flex items-start h-auto gap-2">
                          <span className="flex-shrink-0 w-4 h-4 mt-0.5 bg-green-500 rounded flex items-center justify-center text-white text-xs font-bold leading-none">
                            ✓
                          </span>
                          <span className="text-sm text-gray-700">{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex xl:justify-end gap-4 mt-6">
        <button
          onClick={onBack}
          className="text-sm w-1/2 xl:w-auto border border-gray-300 font-bold text-[#EE436B] px-4 py-2 rounded-md cursor-pointer hover:bg-gray-100"
        >
          Back
        </button>
        <button
          className="text-sm w-1/2 xl:w-auto bg-[#EE436B] text-white px-5 py-2 cursor-pointer rounded-md"
          onClick={onProceed}
        >
          Proceed
        </button>
      </div>
    </div>
  );
}
