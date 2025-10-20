

"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import WishlistHandler from "../common/WishlistHandler"; // adjust path if needed

export default function RentalSeekingCards({ data, onWishlistToggle })  {
  return (
    <div className="relative bg-white my-4 rounded-xl shadow-md md:mx-auto xl:mx-0 overflow-hidden xl:w-[100%] cursor-pointer pt-0">
      <div className="w-[120px] absolute top-0 right-0 flex justify-between items-center xl:bg-[#EE436B08] bg-[#009dff00]">
        {!data.isBoosted && (
          <div className="bg-gradient-to-r w-[120px] text-center from-yellow-400 to-orange-400 text-black text-[13px] mt-0 xl:text-[14px] px-3 py-1 rounded-bl-xl">
            Promoted
          </div>
        )}
      </div>

      <div className="absolute top-2 left-2">
        <WishlistHandler
          idKey="propertySeeking_id"
          idValue={data.id}
          initialLiked={data.is_wishlisted || false}
          onToggle={onWishlistToggle} // now works because prop is passed down
        />
      </div>

      <Link href={`/rentalSeeking/${data.id}`}>
        <div className="w-[100%] h-[198px] flex items-center justify-center xl:bg-[#EE436B08] bg-[#009CFF33]">
          <div className="py-4 w-[81%] mx-auto border-gray-200">
            <h3 className="text-base xl:text-[0.87rem] font-semibold text-black mb-1 mt-2 xl:mt-0">
              {data.title}
            </h3>
            <p className="text-sm xl:text-[0.87rem] leading-[30px] xl:mt-2 font-semibold text-[#000000]">
              Preferred Locations :
            </p>
            <p className="text-base xl:text-[0.87rem] pt-1 xl:pt-0 text-[#3C0508] font-semibold leading-[30px]">
              {data.locations}
            </p>
          </div>
        </div>
      </Link>

      <Link href={`/rentalSeeking/${data.id}`}>
        <div className="grid grid-cols-2 gap-y-2 w-[83%] mx-auto my-5 text-[2vh] text-gray-700">
          {[
            ["moveinform.svg", "Move in From", data.moveInDate],
            ["gender.svg", "Preferred Gender", data.gender],
            ["room.svg", "Room", data.roomType],
            ["Group.svg", "Budget", "$" + data.budget],
            ["room.svg", "No of People", data.people],
            ["Group.svg", "Lease Duration", data.leaseType],
          ].map(([icon, label, value], index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="mt-1 h-[5vh] flex items-center">
                <Image src={`/svg/${icon}`} alt="icon" width={29} height={28} />
              </div>
              <div>
                <p className="text-sm font-medium xl:text-[0.75rem]">{label}</p>
                <p className="font-medium text-sm text-black xl:text-[0.75rem]">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </Link>

      <div className="py-4 mb-4 grid grid-cols-2 gap-6 w-[85%] mx-auto text-[2vh] text-gray-700">
        <div className="flex col-span-1 items-center gap-2">
          <div className="w-9 h-9 bg-gray-300 rounded-full">
            <Image src="/svg/user.svg" alt="user" width={47} height={47} />
          </div>
          <div>
            <p className="text-[0.62rem]">Posted By:</p>
            <p className="font-semibold text-[0.87rem] line-clamp-1">{data.postedBy}</p>
          </div>
        </div>
        <div className="col-span-1 ml-3">
          <p className="text-[0.62rem]">Posted on :</p>
          <p className="text-[#EE436B] font-semibold text-[0.87rem]">{data.postedOn}</p>
        </div>
      </div>
    </div>
  );
}
