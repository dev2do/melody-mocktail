"use client";

import React, { useState, useEffect } from "react";
import { FaChevronLeft } from "react-icons/fa";
import { FaChevronRight } from "react-icons/fa";
import { TbCurrencyDollar } from "react-icons/tb";
import { LuCopy } from "react-icons/lu";
import Cookies from "js-cookie";
import api from "@/lib/axios";


export default function UserLoyalityPointes() {
  const [rowsPerPage, setRowsPerPage] = useState();
  const [loyality, setLoyality] = useState(null);

  const token = Cookies.get('userToken');

    const fetchStats = async () => {
    try {
      const response = await api.get(
        "/api/v1/dashboard/loyalty-points/transactions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status !== 200) {
        throw new Error("Failed to fetch dashboard stats");
      }

      const data = response.data;
      setLoyality(data.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="w-full px-4 sm:px-6 md:px-10 py-4 bg-white">
      {/* Title */}
      <h2 className="text-lg font-medium text-[#1C252E] mb-8">
        Loyalty Points
      </h2>

      {/* Points and Referral Row */}

      {loyality && (
        <>
          <div className="flex flex-wrap w-[100%] xl:w-[90%] justify-center md:justify-between  items-center mb-10 gap-6">
            <div className=" text-xl xl:text-4xl  text-[#1C252E] font-bold">
              You have{" "}
              <span className="text-[#EE436B] font-semibold">
                {loyality.total_points}
              </span>{" "}
              Loyalty Points.
            </div>
            <div className="flex flex-col text-sm xl:text-xs ">
              <span className="text-[#EE436B] text-center ">Your Referral Code</span>
              <div
                className="flex items-center justify-between border border-[#919EAB] w-[292px] h-[65px] rounded-full px-8 py-5 mt-2 xl:mt-1 text-2xl text-[#1C252E] font-semibold gap-3"
                style={{ letterSpacing: "10px" }}
              >
                {loyality.referral_code}{" "}
                <LuCopy
                  className="w-[35px] h-[35px] cursor-pointer active:scale-90 transition-transform duration-150"
                  onClick={() =>
                    navigator.clipboard.writeText(loyality.referral_code)
                  }
                />
              </div>
            </div>
          </div>

          {/* Earn/Redeem Cards */}
          <div className="flex flex-wrap gap-6 md:gap-[2%] mb-10 w-[100%]">
            {/* Earn */}
            <div className="bg-white shadow rounded-[12px] p-6 w-full md:w-[49%]">
              <h3 className="font-medium text-lg xl:text-base text-[#1C252E] mb-4">
                How to earn Loyalty Points
              </h3>
              <div className="flex items-start gap-3 text-sm text-[#1C252E] mb-3">
                <span className=" w-[23px] h-[23px] bg-[#FFD666] flex items-center justify-center rounded-full">
                  {" "}
                  <TbCurrencyDollar className="  text-[#B76E00] " />
                </span>
                <span> 5.00 </span> <span> Sign up</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#1C252E]">
                <span className=" w-[23px] h-[23px] bg-[#FFD666] flex items-center justify-center rounded-full">
                  {" "}
                  <TbCurrencyDollar className="  text-[#B76E00] " />
                </span>
                <span> 5.00 </span>{" "}
                <span>
                  Refer the website, once the user signups successfully
                </span>
              </div>
            </div>

            {/* Redeem */}
            <div className="bg-white shadow rounded-[12px] p-6 w-full md:w-[49%]">
              <h3 className="font-medium  text-lg xl:text-base text-[#1C252E] mb-4">
                How to redeem Loyalty Points
              </h3>
              <div className="flex items-start gap-3 text-sm text-[#1C252E] mb-3">
                <span className=" w-[23px] h-[23px] bg-[#FFD666] flex items-center justify-center rounded-full">
                  {" "}
                  <TbCurrencyDollar className="  text-[#B76E00] " />
                </span>
                <span> 5.00 </span> <span> Property Posting</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#1C252E]">
                <span className=" w-[23px] h-[23px] bg-[#FFD666] flex items-center justify-center rounded-full">
                  {" "}
                  <TbCurrencyDollar className="  text-[#B76E00] " />
                </span>
                <span> 5.00 </span> <span> Boosting</span>
              </div>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="border border-gray-200  overflow-hidden">
            <div className="grid grid-cols-4 bg-[#919EAB33] text-[#102437] text-sm font-medium px-6 py-3">
              <div>Date</div>
              <div>Type</div>
              <div>Transaction</div>
              <div>Balance</div>
            </div>
            {loyality.transactions.map((txn, idx) => (
              <div
                key={idx}
                className="grid grid-cols-4 text-sm text-[#1C252E] px-6 py-4 border-t border-gray-200"
              >
                <div>
                  {new Date(txn.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
                <div>{txn.type}</div>
                <div>{txn.points}</div>
                <div>{txn.balance}</div>
              </div>
            ))}
          </div>

          {/* Footer Pagination */}
          <div className="flex justify-end gap-4 items-center mt-6 text-sm text-[#637381]">
            <div className="flex items-center gap-2">
              Rows per page:
              <select
                className=" rounded  py-[2px] outline-none cursor-pointer"
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(parseInt(e.target.value))}
              >
                {[5, 10, 15].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span>6–10 of 120</span>
              <span className="cursor-pointer">
                <FaChevronLeft />
              </span>
              <span className="cursor-pointer">
                <FaChevronRight />
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
