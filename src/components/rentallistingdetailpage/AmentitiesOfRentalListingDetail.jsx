import React from "react";

import { TbBed } from "react-icons/tb";
import { FiWifi } from "react-icons/fi";
import { RiGroupLine } from "react-icons/ri";
import { CiCircleCheck } from "react-icons/ci";
import { CgTrees } from "react-icons/cg";

const iconSet = [TbBed, FiWifi, RiGroupLine, CiCircleCheck, CgTrees];

export default function AmentitiesOfRentalListingDetail({
  property,
  sectionRefs,
  LastPrefrencesForEntier,
  LastPrefrencesForAll
}) {
  return (
    <>
      <div className=" w-[100%]  mx-auto xl:mt-6 flex  items-center">
        <div className=" w-[100%]  mx-auto xl:mx-0 ">
          <div className="w-[100%] py-3  ">
            <div ref={sectionRefs.commonamenities} className=" flex flex-col">
              {property?.rental_type === "multiple_rooms" && (
                <div
                  ref={sectionRefs.commonamenities}
                  className="flex flex-col"
                >
                  <h1 className="font-bold">Common Amenities</h1>
                  <div className="w-full flex flex-wrap overflow-hidden mt-5 my-3">
                    <div className="flex flex-wrap gap-5 xl:gap-8 w-full py-3">
                      {property?.common_amenities?.map((text, idx) => {
                        const Icon = iconSet[idx % iconSet.length];
                        return (
                          <div
                            key={idx}
                            className="flex cursor-pointer items-center space-x-2 px-3 xl:px-2 py-4 xl:py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px]"
                          >
                            <Icon color="#525252" size={18} />
                            <span className="ml-1">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {["single_room", "entire_property", "shared_room"].includes(
              property?.rental_type
            ) && (
              <>
                <div className="hidden xl:flex flex-col">
                  <h1 className="font-bold mt-2 text-base">Top Amenities</h1>
                  <div className="w-full flex flex-wrap overflow-hidden mt-5 my-3">
                    <div className="flex flex-wrap gap-5 xl:gap-8 w-full py-3">
                      {property?.top_amenities?.map((text, idx) => {
                        const Icon = iconSet[idx % iconSet.length];
                        return (
                          <div
                            key={idx}
                            className="flex cursor-pointer items-center space-x-2 px-3 xl:px-2 py-4 xl:py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px]"
                          >
                            <Icon color="#525252" size={18} />
                            <span className="ml-1">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div
                  ref={sectionRefs.amenities}
                  className="hidden xl:flex flex-col"
                >
                  <h1 className="font-bold mt-2 text-base">Amenities</h1>
                  <div className="w-full flex flex-wrap overflow-hidden mt-5 my-3">
                    <div className="flex flex-wrap gap-5 xl:gap-8 w-full py-3">
                      {property?.amenities?.map((text, idx) => {
                        const Icon = iconSet[idx % iconSet.length];
                        return (
                          <div
                            key={idx}
                            className="flex cursor-pointer items-center space-x-2 px-3 xl:px-2 py-4 xl:py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px]"
                          >
                            <Icon color="#525252" size={18} />
                            <span className="ml-1">{text}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div ref={sectionRefs.billsIncluded} className=" flex flex-col">
              <h1 className=" font-bold mt-3 xl:my-2 "> Bills Included</h1>
              <div className=" w-full flex flex-wrap overflow-hidden xl:mt-5 my-3">
                <div className="flex flex-wrap gap-5 xl:gap-8 w-[100%] py-3">
                  {property?.bills_included?.map((text, idx) => {
                    const Icon = iconSet[idx % iconSet.length];
                    return (
                      <div
                        key={idx}
                        className="flex  cursor-pointer items-center space-x-2 px-3 xl:px-2 py-4 xl:py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px]"
                      >
                        <Icon color="#525252" size={18} />
                        <span className=" ml-1 ">{text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            {console.log("LastPrefrencesForAll" , property?.preferences)}
            <div ref={sectionRefs.additionalInfo} className=" flex flex-col ]">
              <h1 className=" font-bold  xl:mt-5 "> Additional Information</h1>
              <div className=" flex flex-col mt-4">
                <h2 className="p">Preferences :</h2>
                <div className="w-full flex flex-wrap xl:overflow-hidden my-3">
                  <div className="flex flex-wrap gap-5 xl:gap-8 w-[100%] py-3">
                    {Object.entries(property?.preferences || {}).map(
                      ([key, value], idx) => {
                        if (key === "pet_policy") return null; // skip pet_policy
                        const displayValue =
                          typeof value === "boolean"
                            ? value
                              ? "Yes"
                              : "No"
                            : value;
                        const Icon = iconSet[idx % iconSet.length]; // rotate icons if needed
                        return (
                          <div
                            key={key}
                            className="flex cursor-pointer items-center space-x-2 px-3 xl:px-2 py-4 xl:py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px]"
                          >
                            <Icon color="#525252" size={18} />
                            <span className="ml-1 capitalize">
                              {displayValue}
                            </span>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-9 items-center">
                {LastPrefrencesForEntier.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-start gap-3 flex-col"
                  >
                    <p className="text-start text-base font-semibold">
                      {item.label}
                    </p>
                    <p className="text-start text-sm">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className=" w-[100%] h-[200px] xl:hidden flex mb-5 bg-green-200 "></div>
    </>
  );
}
