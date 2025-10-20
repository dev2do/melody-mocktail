
    "use client"

import { useState, useRef, useEffect } from "react";
import {
 
  FaCheck,
  FaExclamationTriangle,
  FaChevronDown,

  FaFacebook,
  FaLinkedin,
  FaInstagram,
  FaTwitter,
  FaEnvelope,
  FaPhone,

  FaCheckCircle,
  FaUser,
  FaComments,
  FaStar,
} from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Cookies from "js-cookie";
import Link from "next/link";
import api from "@/lib/axios";

const inquiryOptions = ["Contact Us", "Feedback"];
const feedbackCategories = [ "Website", "Others"];

function useOutsideAlerter(ref, callback) {
  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        callback();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ref, callback]);
}

export default function ContactForm() {
  const [formData, setFormData] = useState({
    inquiryType: "",
    feedbackCategory: "",
    messageSubject: "",
    message: "",
    email: "",
    phone: "",
    rating: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Dropdown open states
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);

  // Refs for outside click detection
  const inquiryRef = useRef(null);
  const feedbackRef = useRef(null);
  const subjectRef = useRef(null);
  const ratingRef = useRef(null);

  useOutsideAlerter(inquiryRef, () => setInquiryOpen(false));
  useOutsideAlerter(feedbackRef, () => setFeedbackOpen(false));
  useOutsideAlerter(subjectRef, () => setSubjectOpen(false));
  useOutsideAlerter(ratingRef, () => setRatingOpen(false));

  // Prefill email/phone from token payload if present
  useEffect(() => {
    const token = Cookies.get("userToken");
    if (!token) return;
    try {
      const parts = token.split(".");
      if (parts.length === 3) {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const json = JSON.parse(
          decodeURIComponent(
            atob(base64)
              .split("")
              .map((c) => {
                return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
              })
              .join("")
          )
        );
        const payloadEmail = json?.email || json?.user?.email;
        const payloadPhone = json?.phone || json?.user?.phone;
        if (
          (payloadEmail || payloadPhone) &&
          (!formData.email || !formData.phone)
        ) {
          setFormData((prev) => ({
            ...prev,
            email: prev.email || payloadEmail || "",
            phone: prev.phone || payloadPhone || "",
          }));
        }
      }
    } catch (e) {
      // ignore decode errors
    }
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.inquiryType) {
      newErrors.inquiryType = "Please select an inquiry type";
    }

    if (formData.inquiryType === "Feedback" && !formData.feedbackCategory) {
      newErrors.feedbackCategory = "Please select a feedback category";
    }

    if (formData.inquiryType === "Contact Us") {
      const phoneRequired = !formData.phone?.trim();
      if (phoneRequired) newErrors.phone = "We need your phone number to complete this step.";
    }

    if (!formData.message?.trim()) {
      newErrors.message = "Message is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email?.trim()) {
      newErrors.email = "Email address is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Hmm, that doesn’t look like a valid email address. Could you try again?";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    if (field === "inquiryType") {
      setFormData((prev) => ({
        ...prev,
        inquiryType: value,
        feedbackCategory: "",
        messageSubject: "",
        message: "",
        phone: "",
      }));
      setErrors((prev) => ({
        ...prev,
        feedbackCategory: undefined,
        messageSubject: undefined,
        message: undefined,
        phone: undefined,
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const submitFeedback = async () => {
    const token = Cookies.get("userToken");

    if (!token) {
      toast.error("Please log in to submit feedback");
      return;
    }

    const feedbackData = {
      email: formData.email,
      feedback_type: formData.feedbackCategory?.toLowerCase() || "other",
      message: formData.message,
      rating: formData.rating || "",
      is_structured: true,
    };

    const response = await api.post(
      "/api/v1/feedbacks/add",
      feedbackData,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response;
  };

  const submitGeneralInquiry = async () => {
    const token = Cookies.get("userToken");

    if (!token) {
      toast.error("Please log in to submit your inquiry");
      return;
    }

    const payload = {
      message_subject: "general_enquiry",
      message: formData.message,
      email: formData.email,
      phone: formData.phone,
    };

    const response = await api.post(
      "/api/v1/contact-us/add",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      let response;

      if (formData.inquiryType === "Feedback") {
        response = await submitFeedback();
      } else {
        response = await submitGeneralInquiry();
      }

      if (response?.status === 200 || response?.status === 201) {
        setIsSuccess(true);
        toast.success(
          `Your ${formData.inquiryType.toLowerCase()} has been submitted successfully`
        );

        setFormData({
          inquiryType: "",
          feedbackCategory: "",
          messageSubject: "",
          message: "",
          email: "",
          phone: "",
          rating: "",
        });
      } else {
        throw new Error("Submission failed");
      }
    } catch (error) {
      toast.error("Failed to submit your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const socialLinks = [
    {
      name: "Facebook",
      icon: FaFacebook,
      url: "https://www.facebook.com/melodymocktail/",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      name: "LinkedIn",
      icon: FaLinkedin,
      url: "https://in.linkedin.com/company/melody-mocktail",
      color: "text-blue-700",
      bgColor: "bg-blue-50",
    },
    {
      name: "Instagram",
      icon: FaInstagram,
      url: "https://www.instagram.com/melody_mocktail/?hl=en",
      color: "text-pink-600",
      bgColor: "bg-pink-50",
    },
    {
      name: "Twitter",
      icon: FaTwitter,
      url: "https://x.com/MelodyMocktail",
      color: "text-blue-500",
      bgColor: "bg-blue-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-background">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {/* Success Modal */}
      {isSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsSuccess(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full animate-slide-up">
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FaCheckCircle className="text-green-600 text-3xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Thank You!
              </h3>
              <p className="text-gray-600 text-sm xl:text-lgmb-8">
                Your {formData.inquiryType ? formData.inquiryType.toLowerCase() : 'request'} has been submitted successfully. We'll get back to you soon.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setIsSuccess(false)}
                  className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Close
                </button>
                <button
                  onClick={() => setIsSuccess(false)}
                  className="flex-1 py-3 px-4 bg-gradient-primary text-white rounded-xl hover:opacity-90 transition-opacity font-medium"
                >
                  Submit Another
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-4 xl:py-8">


        <div className="grid lg:grid-cols-3 gap-4 max-w-7xl mx-auto">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-card  xl:p-4 animate-slide-up">
              <form onSubmit={handleSubmit} className=" space-y-5 max-h-[800px] ">
                {/* Inquiry Type */}
                <div className="relative" ref={inquiryRef}>
                  <label className="block text-sm xl:text-lgfont-semibold text-gray-900 mb-2 ">
                    <FaUser className="inline mr-2 text-primary" />
                    What can we help you with?{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(!inquiryOpen)}
                    className={`w-full flex justify-between items-center border-2 rounded-lg xl:rounded-xl px-3 py-2 xl:px-6 xl:py-4 text-left bg-white transition-all duration-200${
                      errors.inquiryType
                        ? "border-red-300 bg-red-50"
                        : inquiryOpen
                        ? "border-primary shadow-elegant"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-gray-900 font-medium text-sm ">
                      {formData.inquiryType || "Select an option"}
                    </span>
                    <FaChevronDown
                      className={`text-gray-400 transition-transform duration-200 ${
                        inquiryOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>
                  {inquiryOpen && (
                    <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl">
                      {inquiryOptions.map((option) => (
                        <button
                          key={option}
                          type="button"
                          className={`w-full text-left px-6 py-4 hover:bg-gray-50  text-sm cursor-pointer text-smfirst:rounded-t-xl last:rounded-b-xl transition-colors ${
                            formData.inquiryType === option
                              ? "bg-primary/5 text-primary font-semibold"
                              : "text-gray-900"
                          }`}
                          onClick={() => {
                            handleInputChange("inquiryType", option);
                            setInquiryOpen(false);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            {option}
                            {formData.inquiryType === option && (
                              <FaCheck className="text-primary" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {errors.inquiryType && (
                    <p className="text-red-500 text-sm mt-2 flex items-center">
                      <FaExclamationTriangle className="mr-2" />
                      {errors.inquiryType}
                    </p>
                  )}
                </div>

                {/* Feedback Category */}
                {formData.inquiryType === "Feedback" && (
                  <div className="relative animate-slide-up" ref={feedbackRef}>
                    <label className="block text-sm xl:text-lgfont-semibold text-gray-900 mb-2 ">
                      <FaComments className="inline mr-2 text-primary" />
                      Feedback Category{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setFeedbackOpen(!feedbackOpen)}
                      className={`w-full flex justify-between items-center border-2 rounded-lg xl:rounded-xl px-3 py-2 xl:px-6 xl:py-4 text-left bg-white transition-all duration-200${
                        errors.feedbackCategory
                          ? "border-red-300 bg-red-50"
                          : feedbackOpen
                          ? "border-primary shadow-elegant"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <span className="text-gray-900 font-medium text-sm ">
                        {formData.feedbackCategory || "Select a category"}
                      </span>
                      <FaChevronDown
                        className={`text-gray-400 transition-transform duration-200 ${
                          feedbackOpen ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </button>
                    {feedbackOpen && (
                      <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl">
                        {feedbackCategories.map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={`w-full text-left px-6 py-4 hover:bg-gray-50  text-sm cursor-pointer text-smfirst:rounded-t-xl last:rounded-b-xl transition-colors ${
                              formData.feedbackCategory === option
                                ? "bg-primary/5 text-primary font-semibold"
                                : "text-gray-900"
                            }`}
                            onClick={() => {
                              handleInputChange("feedbackCategory", option);
                              setFeedbackOpen(false);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              {option}
                              {formData.feedbackCategory === option && (
                                <FaCheck className="text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {errors.feedbackCategory && (
                      <p className="text-red-500 text-sm mt-2 flex items-center">
                        <FaExclamationTriangle className="mr-2" />
                        {errors.feedbackCategory}
                      </p>
                    )}
                  </div>
                )}

                {/* Rating for Feedback */}
                {formData.inquiryType === "Feedback" && (
                  <div className="relative animate-slide-up" ref={ratingRef}>
                    <label className="block text-sm xl:text-lgfont-semibold text-gray-900 mb-2 ">
                      <FaStar className="inline mr-2 text-primary" />
                      Rating{" "}
                      <span className="text-gray-500 text-sm font-normal">
                        (Optional)
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setRatingOpen(!ratingOpen)}
                      className={`w-full flex justify-between items-center border-2 rounded-lg xl:rounded-xl px-3 py-2 xl:px-6 xl:py-4 text-left bg-white transition-all duration-200${
                        ratingOpen
                          ? "border-primary shadow-elegant"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <span className="text-gray-900 font-medium text-sm ">
                        {formData.rating
                          ? `${formData.rating} Star${
                              formData.rating !== "1" ? "s" : ""
                            }`
                          : "Select rating"}
                      </span>
                      <FaChevronDown
                        className={`text-gray-400 transition-transform duration-200 ${
                          ratingOpen ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </button>
                    {ratingOpen && (
                      <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl">
                        {["1", "2", "3", "4", "5"].map((option) => (
                          <button
                            key={option}
                            type="button"
                            className={`w-full text-left px-6 py-4 hover:bg-gray-50  text-sm cursor-pointer text-smfirst:rounded-t-xl last:rounded-b-xl transition-colors ${
                              formData.rating === option
                                ? "bg-primary/5 text-primary font-semibold"
                                : "text-gray-900"
                            }`}
                            onClick={() => {
                              handleInputChange("rating", option);
                              setRatingOpen(false);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                {Array.from({ length: 5 }, (_, i) => (
                                  <FaStar
                                    key={i}
                                    className={`mr-1 ${
                                      i < parseInt(option)
                                        ? "text-yellow-400"
                                        : "text-gray-200"
                                    }`}
                                  />
                                ))}
                                <span className="ml-2">
                                  {option} Star{option !== "1" ? "s" : ""}
                                </span>
                              </div>
                              {formData.rating === option && (
                                <FaCheck className="text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Message Subject for Contact Us */}
                {formData.inquiryType === "Contact Us" && (
                  <div className="relative animate-slide-up" ref={subjectRef}>
                    <label className="block text-sm xl:text-lgfont-semibold text-gray-900 mb-2 ">
                      Subject <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setSubjectOpen(!subjectOpen)}
                      className={`w-full flex justify-between items-center border-2 rounded-lg xl:rounded-xl px-3 py-2 xl:px-6 xl:py-4 text-left bg-white transition-all duration-200${
                        subjectOpen
                          ? "border-primary shadow-elegant"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <span className="text-gray-900 font-medium text-sm ">
                        {(formData.messageSubject || "general_enquiry")
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (m) => m.toUpperCase())}
                      </span>
                      <FaChevronDown
                        className={`text-gray-400 transition-transform duration-200 ${
                          subjectOpen ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </button>
                    {subjectOpen && (
                      <div className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl">
                        {["general_enquiry"].map((option) => (
                          <button
                            key={option}
                            type="button"
                            className="w-full text-left px-6 py-4 hover:bg-gray-50  text-sm cursor-pointer text-smrounded-xl transition-colors text-gray-900"
                            onClick={() => {
                              handleInputChange("messageSubject", option);
                              setSubjectOpen(false);
                            }}
                          >
                            <div className="flex items-center justify-between">
                              {option
                                .replace(/_/g, " ")
                                .replace(/\b\w/g, (m) => m.toUpperCase())}
                              <FaCheck className="text-primary" />
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Email */}
                <div className="animate-slide-up">
                  <label className="block text-sm xl:text-lgfont-semibold text-gray-900 mb-2 ">
                    <FaEnvelope className="inline mr-2 text-primary" />
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className={`w-full flex justify-between items-center border-2 rounded-lg xl:rounded-xl px-3 py-2 xl:px-6 xl:py-4 text-sm  text-left bg-white transition-all duration-200${
                      errors.email
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 focus:border-primary focus:shadow-elegant"
                    } outline-none`}
                    placeholder="your.email@example.com"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-2 flex items-center">
                      <FaExclamationTriangle className="mr-2" />
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Phone for Contact Us */}
                {formData.inquiryType === "Contact Us" && (
                  <div className="animate-slide-up">
                    <label className="block text-sm font-semibold text-gray-900 mb-2 xl:mb-4">
                      <FaPhone className="inline mr-2 text-primary" />
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        handleInputChange("phone", e.target.value)
                      }
                      className={`w-full border-2 rounded-xl text-sm px-6 py-4 text-gray-900 bg-white transition-all duration-200 ${
                        errors.phone
                          ? "border-red-300 bg-red-50"
                          : "border-gray-200 focus:border-primary focus:shadow-elegant"
                      } outline-none`}
                      placeholder="+1 (555) 123-4567"
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-sm mt-2 flex items-center">
                        <FaExclamationTriangle className="mr-2" />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                )}

                {/* Message */}
                <div className="animate-slide-up">
                  <label className="block text-sm xl:text-lgfont-semibold text-gray-900 mb-2 ">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={6}
                    value={formData.message}
                    onChange={(e) =>
                      handleInputChange("message", e.target.value)
                    }
                    className={`w-full border-2 rounded-xl px-6 py-4 text-gray-900 bg-white resize-none transition-all duration-200 ${
                      errors.message
                        ? "border-red-300 bg-red-50"
                        : "border-gray-200 focus:border-primary focus:shadow-elegant"
                    } outline-none`}
                    placeholder="Please provide details about your inquiry..."
                  />
                  {errors.message && (
                    <p className="text-red-500 text-sm mt-2 flex items-center">
                      <FaExclamationTriangle className="mr-2" />
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Privacy Notice */}
            <div className="bg-gray-50 rounded-xl p-6 animate-slide-up">
  <label className="flex items-start space-x-2 text-sm text-gray-700">
    <input
      type="checkbox"
      required
      className="mt-1 h-4 w-4 cur-p text-primary border-gray-300 rounded focus:ring-primary"
    />
    <span className="leading-relaxed">
      I accept the{" "}
      <Link href="/termsandconditions" target="_blank">
        <span className="text-primary hover:underline font-medium">
          Terms & Conditions
        </span>
      </Link>{" "}
      and{" "}
      <Link href="/privacypolicy" target="_blank">
        <span className="text-primary hover:underline font-medium">
          Privacy Policy
        </span>
      </Link>
      .
    </span>
  </label>
</div>


                {/* Submit Button */}
            <button
  type="submit"
  disabled={isSubmitting}
  className="w-full bg-gradient-primary text-white cursor-pointer bg-[#EE436B] font-semibold py-2  px-8 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-elegant text-sm xl:text-lg"
>
  {isSubmitting ? (
    <div className="flex items-center justify-center">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
      Submitting...
    </div>
  ) : (
    <div className="flex items-center justify-center">
      Send Message
    </div>
  )}
</button>

              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8 max-h-[800px]  flex  flex-col justify-between">
            {/* Connect With Us */}
            <div className="bg-white rounded-3xl shadow-card animate-slide-up">
              <h3 className="text-2xl text-left font-bold text-gray-900 mb-4 ml-2 my-4 lg:text-center">
                Follow Us
              </h3>
              <div className="space-y-0">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                  >
                    <div
                      className={`w-12 h-12 ${social.bgColor} rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform`}
                    >
                      <social.icon className={`text-xl ${social.color}`} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {social.name}
                      </h4>
                    
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Need Help */}
            <div className="bg-white  rounded-lg xl:rounded-2xl shadow-card animate-slide-up">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Need Help?
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
               If there's anything you need help with, don’t hesitate to reach out to our support team.
              </p>
              <a
                href="mailto:help@melodymocktail.coml.com"
                className="flex items-center p-4 bg-primary/5 rounded-xl hover:bg-primary/10 transition-colors group"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <FaEnvelope className="text-xl text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Email Support</h4>
                  <p className="text-sm text-primary">
                    help@melodymocktail.coml.com
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}