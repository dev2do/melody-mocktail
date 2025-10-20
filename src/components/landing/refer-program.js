import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAuth2Store } from "@/store/useAuth2Store";
import { MdPersonAddAlt1 } from "react-icons/md";
import {
  X,
  Copy,
  Check,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { RiTwitterXLine } from "react-icons/ri";
import { Facebook } from "lucide-react"; // Updated: Removed Instagram, added Twitter
import { FaWhatsapp } from "react-icons/fa";
import Cookies from 'js-cookie';
import api from "@/lib/axios";

const REFER_PROGRAM_CARDS = [
  {
    id: "list-property",
    title: "List With Melody Mocktail",
    description: (
      <>
        Post your offers or requirements in just a few clicks.{" "}
        <br />
        <strong className="font-bold text-[15px] bg-[#EE436B] text-white px-[6px] py-[2px] rounded-[4px]">Your first listing is absolutely free!</strong>{" "}
        Connect with leads and close deals hassle-free.
      </>
    ),
    buttonText: "List Your Property",
    gradientColor: "bg-gradient-to-br from-orange-100 to-orange-200",
    ariaLabel: "List your property with Melody Mocktail",
  },
  {
    id: "partner-with-us",
    title: "Partner With Melody Mocktail",
    description:
      "Expand your reach with our rental marketplace. Get qualified leads, boost visibility, and grow your business with us.",
    buttonText: "Partner With Us",
    gradientColor: "bg-gradient-to-br from-pink-100 to-pink-200",
    ariaLabel: "Partner with Melody Mocktail for business growth",
  },
  {
    id: "refer-earn",
    title: "Refer & Earn Credits",
    description:
      "Sign up and get 5 credits instantly. Invite friends — when they join, both of you earn 5 credits each.",
    buttonText: "Start Referring",
    gradientColor: "bg-gradient-to-br from-blue-100 to-blue-200",
    ariaLabel: "Refer friends and earn credits",
  },
];

export default function ReferProgram() {
  // State for tracking the current slide (only used on mobile)
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  // Check if we're on mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is typical md breakpoint
    };
    
    // Check on initial load
    checkIfMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIfMobile);
    
    // Clean up
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  // Function to move to the next slide
  const nextSlide = useCallback(() => {
    if (isMobile) {
      setCurrentIndex((prevIndex) =>
        prevIndex === REFER_PROGRAM_CARDS.length - 1 ? 0 : prevIndex + 1
      );
    }
  }, [isMobile]); // Added length for consistency with first code

  // Auto slide effect - only on mobile, now at 3 seconds to match first code
  useEffect(() => {
    if (isMobile) {
      const interval = setInterval(() => {
        nextSlide();
      }, 3000); // Changed to 3 seconds to match the first code's scroll speed (auto-advance interval)
      
      return () => clearInterval(interval);
    }
  }, [nextSlide, isMobile]);

  // Effect to scroll the carousel container when currentIndex changes (mobile only)
  useEffect(() => {
    if (isMobile && carouselRef.current) {
      const cardElements = carouselRef.current.children;
      if (cardElements[currentIndex]) {
        // Calculate position of the card to scroll to
        const cardWidth = cardElements[currentIndex].offsetWidth;
        const gapWidth = 16; // gap between cards (matches first code)
        const scrollAmount = currentIndex * (cardWidth + gapWidth);
        
        // Scroll the container horizontally (same smooth behavior as first code)
        carouselRef.current.scrollTo({
          left: scrollAmount,
          behavior: "smooth",
        });
      }
    }
  }, [currentIndex, isMobile]);

  return (
    <section
      className="w-full"
      role="region"
      aria-label="Referral program options"
    >
      {/* Add styles for webkit scrollbar hiding */}
      {typeof document !== "undefined" && (
        <style jsx global>{`
          .no-scrollbar::-webkit-scrollbar {
            display: none !important;
          }
        `}</style>
      )}
      
      <div 
        ref={carouselRef}
        className="flex overflow-x-auto md:overflow-visible pb-4 gap-4 xl:gap-10 no-scrollbar w-full px-2 sm:px-6 max-w-7xl mx-auto py-3 overflow-hidden scroll-smooth snap-x snap-mandatory"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {REFER_PROGRAM_CARDS.map((card, index) => (
          <ReferProgramCard 
            key={card.id} 
            card={card} 
            isActive={index === currentIndex}
          />
        ))}
      </div>
      
      {/* Dots indicator - only on mobile */}
      {isMobile && (
        <div className="flex justify-center gap-2 mt-1 mb-4">
          {REFER_PROGRAM_CARDS.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? "bg-[#EE436B] w-4" : "bg-gray-300"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function ReferProgramCard({ card, isActive = true }) {
  const router = useRouter();
  const { isAuthenticated, openAuthPopup } = useAuth2Store();
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [referralCode, setReferralCode] = useState(null);
  const [loadingReferral, setLoadingReferral] = useState(false);
  const modalRef = useRef(null);

  // Fetch referral code from API when modal opens (only if authenticated and not already fetched)
  useEffect(() => {
    const fetchReferralCode = async () => {
      if (!isAuthenticated || referralCode !== null || loadingReferral) return;
      
      setLoadingReferral(true);
      try {
        const token = Cookies.get('userToken');
        if (!token) {
          console.log('No token available, cannot fetch referral code');
          return;
        }
        
        console.log('Fetching dashboard stats API for referral code...');

        const response = await api.get('/api/v1/dashboard/stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = response.data;
        console.log('API Response:', data);
        
        if (data.status === 'success' && data.data && data.data.user_info) {
          const userInfo = data.data.user_info;
          setReferralCode(userInfo.referralCode || 'DEFAULT_CODE'); // Fallback if no code
          console.log('Referral code fetched:', userInfo.referralCode);
        } else {
          console.log('Invalid API response for referral code:', data);
          setReferralCode('DEFAULT_CODE'); // Fallback
        }
      } catch (error) {
        console.error('Error fetching referral code:', error);
        setReferralCode('DEFAULT_CODE'); // Fallback on error
      } finally {
        setLoadingReferral(false);
      }
    };
    
    if (modalOpen) {
      fetchReferralCode();
    }
  }, [modalOpen, isAuthenticated, referralCode, loadingReferral]);

  // Disable body scroll when modal is open
  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalOpen]);

  // Close modal on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setModalOpen(false);
      }
    }
    if (modalOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [modalOpen]);

  // Close modal on Escape key
  useEffect(() => {
    function handleEsc(e) {
      if (e.key === "Escape") setModalOpen(false);
    }
    if (modalOpen) {
      window.addEventListener("keydown", handleEsc);
    }
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [modalOpen]);

  const handleButtonClick = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }
    if (card.id === "partner-with-us") {
      router.push("/user/profile");
    } else if (card.id === "list-property") {
      router.push("/user/listings");
      localStorage.setItem("autoClickNew", "housing");
    } else if (card.id === "refer-earn") {
      setModalOpen(true);
    }
  };

  const copyCode = () => {
    if (!referralCode) return;
    navigator.clipboard
      .writeText(referralCode)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
      });
  };

  // If loading referral code, show a loading state in modal
  if (modalOpen && loadingReferral) {
    return (
      <>
        {/* Backdrop */}
        <div className="fixed inset-0 bg-white/10 bg-opacity-40 backdrop-blur-sm z-40" />
        {/* Loading Modal */}
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 relative">
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EE436B]"></div>
            </div>
            <p className="text-center text-gray-600">Loading referral details...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <article
        className={`w-[90%] md:w-auto xl:min-w-0 xl:flex-1 h-[180px] cursor-pointer relative rounded-lg shadow-md flex-shrink-0 transition hover:shadow-lg snap-center ${card.gradientColor} ${!isActive ? "md:opacity-100 opacity-70" : "opacity-100"}`}
        onClick={() => {
          if (!isAuthenticated) {
            openAuthPopup();
            return;
          }
          if (card.id === "partner-with-us") {
            router.push("/user/profile");
          } else if (card.id === "list-property") {
            router.push("/user/listings");
            localStorage.setItem("autoClickNew", "housing");
          } else if (card.id === "refer-earn") {
            setModalOpen(true);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!isAuthenticated) {
              openAuthPopup();
              return;
            }
            if (card.id === "partner-with-us") {
              router.push("/user/profile");
            } else if (card.id === "list-property") {
              router.push("/user/listings");
              localStorage.setItem("autoClickNew", "housing");
            } else if (card.id === "refer-earn") {
              setModalOpen(true);
            }
          }
        }}
        tabIndex={0}
        role="button"
        aria-label={card.ariaLabel}
      >
        <div className="relative z-10 h-full flex flex-col">
          {/* Content area with fixed spacing */}
          <div className="p-4 pb-16"> {/* Added extra bottom padding to make room for the button */}
            <h3 className="text-base md:text-lg font-bold text-gray-800 mb-1">
              {card.title}
            </h3>
            <div className="h-[70px] overflow-hidden">
              <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
                {card.description}
              </p>
            </div>
          </div>

          {/* Button area with absolute positioning but respecting the card padding */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <button
              onClick={handleButtonClick}
              tabIndex={-1}
              aria-label={`${card.buttonText} - ${card.title}`}
              className="px-3 py-1 xl:py-2 w-auto font-semibold flex items-center justify-center rounded-sm bg-white text-[14px]"
            >
              {card.buttonText}
              {/* Removed incomplete conditional; add icon/logic here if needed, e.g., {card.id === "list-property" && <Icon />} */}
            </button>
          </div>
        </div>
      </article>

      {modalOpen && referralCode && (
        <>
          {/* Backdrop with light blue blur */}
          <div className="fixed inset-0 bg-white/10 bg-opacity-40 backdrop-blur-sm z-40" />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
            <div
              ref={modalRef}
              className="bg-white rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto p-6 relative animate-fadeInScale"
              style={{ animationDuration: "0.25s" }}
              role="dialog"
              aria-modal="true"
            >
              <button
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="absolute top-3 cursor-pointer right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>

              {/* First card popup removed */}

              {card.id === "refer-earn" && (
                <>
                  <h2 className="text-xl font-semibold mb-4">Refer & Earn</h2>
                  <div className="w-[100%] justify-center flex ">
                    <MdPersonAddAlt1 className="px-2 py-2 rounded-xl w-12 h-12 bg-[#f0cfd6] text-[#EE436B] mx-auto mb-4" />
                  </div>


                  <label className="text-black text-xs font-semibold">
                    {" "}
                    Your Referral Code
                  </label>
                  <div className="flex items-center border border-gray-300 rounded mb-6 bg-gray-50">
                    <span className="flex-1 px-4 py-2 font-mono text-gray-800 select-all">
                      {referralCode}
                    </span>
                    <button
                      onClick={copyCode}
                      aria-label="Copy referral code"
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-100 cursor-pointer rounded-r"
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                    </button>
                  </div>

                  {/* Social Media Share Buttons */}
                  <div className="flex justify-center gap-6 mb-6">
                    {/* Twitter/X - opens Twitter share intent with pre-filled text and URL */}
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        `You are referred to Melody Mocktail! Use my referral code ${referralCode} to join and earn rewards.`
                      )}&url=${encodeURIComponent("https://melodymocktail.com")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on Twitter with pre-filled message"
                      className="text-black-500 hover:text-black transition"
                    >
                      <RiTwitterXLine size={28} />
                    </a>

                    {/* Facebook - opens Facebook share dialog with pre-filled message and URL */}
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://melodymocktail.com")}&quote=${encodeURIComponent(
                        `You are referred to Melody Mocktail! Use my referral code ${referralCode} to join and earn rewards.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on Facebook with pre-filled message"
                      className="text-blue-600 hover:text-blue-800 transition"
                    >
                      <Facebook size={28} />
                    </a>

                    {/* WhatsApp - opens WhatsApp share with pre-filled text */}
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `You are referred to Melody Mocktail! Use my referral code ${referralCode} to join and earn rewards. https://melodymocktail.com`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on WhatsApp with pre-filled message"
                      className="text-green-600 hover:text-green-800 transition"
                    >
                      <FaWhatsapp size={28} />
                    </a>
                  </div>

                  <p className="mt-6 text-center text-xs text-gray-500 border-t pt-3">
                    Earn{" "}
                    <span className="text-green-600 font-semibold">
                      5 credits
                    </span>{" "}
                    per referral
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Simple fadeInScale animation */}
          <style>{`
            @keyframes fadeInScale {
              0% {opacity: 0; transform: scale(0.95);}
              100% {opacity: 1; transform: scale(1);}
            }
            .animate-fadeInScale {
              animation-name: fadeInScale;
              animation-fill-mode: forwards;
            }
          `}</style>
        </>
      )}
    </>
  );
}
