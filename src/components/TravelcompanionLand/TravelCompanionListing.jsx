"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { MdAirplaneTicket } from "react-icons/md";
import { LuTicketX } from "react-icons/lu";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Cookies from "js-cookie";
import api from "@/lib/axios";
import FlowYes from "./FlowYes";
import FlowNo from "./FlowNo";

import { useFormStore } from "../../store/useFormStore";
const propertyType = [
  {
    name: "Yes",
    icon: <MdAirplaneTicket size={48} className="text-[#EE436B]" />,
  },
  {
    name: "No",
    icon: <LuTicketX size={48} className="text-[#EE436B]" />,
  },
];

export default function TravelCompanionListing({setPostTitle,postTitle, onBack }) {
  const [value, setValue] = useState(null);
  const [postId, setPostId] = useState(null); 
  const [step, setStep] = useState(1);

  const { resetForm } = useFormStore();
  const handleProceed = async () => {
    if (!value) {
      toast.error("Please select Yes or No.");
      return;
    }
    if (!postTitle.trim()) {
      toast.error("Please enter a post title.");
      return;
    }

    try {
       const token = Cookies.get("userToken") || "";

      const res = await api.post(
        "/api/v1/travel-companion/add",
        {
          travelCompanion_name: postTitle,
          status: "draft",
        },
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      const result = res.data;
      const travelId = result?.data?.travelCompanion_id;
      if (!travelId) throw new Error("Missing travelCompanion_id from API.");

      setPostId(travelId);
      setStep(2);
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    }
  };

const handleInnerBack = () => {
  resetForm(); // 🧹 clears all form fields
  setStep(1);
  setPostId(null); // optional: reset post ID if needed
};

  const handleBackToPostType = () => {
    if (step === 1 && onBack) {
      onBack();
    } else {
      handleInnerBack();
    }
  };

  if (step === 2) {
    const handleSubmit = (formData) => {
      console.log("Form submitted data:", formData);
      alert("Form submitted successfully!");
      setStep(1);
    };

    return value === "Yes" ? (
      <FlowYes
        onBack={handleInnerBack}
        onSubmit={handleSubmit}
        postId={postId}
      />
    ) : (
      <FlowNo
        onBack={handleInnerBack}
        onSubmit={handleSubmit}
        postId={postId}
      />
    );
  }

  return (
    <div className="xl:p-6 pt-4 w-[90%] mx-auto xl:w-full flex flex-col gap-8 items-center text-center h-[80vh]">
      <button
        onClick={handleBackToPostType}
        className="top-8 ml-5 w-[100%] flex flex-row items-center text-[#000] cursor-pointer"
      >
        <ChevronLeft />
        <span className="ml-2">Back</span>
      </button>

      <h2 className="text-2xl font-semibold mt-8 lg:mt-16 max-w-[75%]">
        Have you already booked your ticket?
      </h2>

      <div className="flex flex-row items-center w-full lg:w-auto max-w-2xl gap-x-4">
        {propertyType.map((cat) => (
          <div
            key={cat.name}
            onClick={() => setValue(cat.name)}
            className={`p-6 border w-[48%] lg:w-[250px] h-[160px] lg:h-[200px] rounded-2xl shadow-sm cursor-pointer transition flex flex-col items-center justify-center
              ${
                value === cat.name
                  ? "border-[#EE436B] shadow-md bg-pink-50"
                  : "border-gray-200 bg-white"
              }`}
          >
            {cat.icon}
            <div className="mt-2">{cat.name}</div>
          </div>
        ))}
      </div>

      {/* 🆕 Post Title Input Field */}
      <div className="flex flex-col max-w-[650px] w-[90%] mt-2">
        <label className="text-sm font-medium w-full text-left text-[#1C252E]">
          Post Title
        </label>
        <input
          onChange={(e) => setPostTitle(e.target.value)}
          value={postTitle}
          placeholder="Eg: Looking for a travel buddy to Paris"
          className="h-12 rounded-md border-[2px] border-[#f3f2f2] px-3"
        />
      </div>

      <div className="flex justify-end gap-4 mt-8">
        <button
          onClick={handleBackToPostType}
          className="px-6 py-2 text-sm font-medium text-[#EE436B] cursor-pointer border rounded-md hover:bg-gray-100 transition"
        >
          Back
        </button>
        <button
          onClick={handleProceed}
          className="bg-[#EE436B] text-white px-8 py-3 rounded-md cursor-pointer hover:bg-[#cd5974] transition"
        >
          Proceed
        </button>
      </div>

      <ToastContainer
        position="bottom-right"
        toastStyle={{ backgroundColor: "black", color: "white" }}
      />
    </div>
  );
}
