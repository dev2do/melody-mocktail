"use client";

import React, { useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const DetailPageImageCarousel = ({
  media = [
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
    "https://pub-0786be26acbd478dbbded4c3b5781870.r2.dev/4e213668-21e6-48fb-986e-d1487bb4d1d5.jpeg",
  ],
  className = "",
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!media || media.length === 0) {
    return (
      <div
        className={`w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center ${className}`}
      >
        <p className="text-gray-500">No media available</p>
      </div>
    );
  }

  const openModal = (index) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = "unset";
  };

  const navigate = (dir) => {
    setCurrentIndex((prev) =>
      dir === "next"
        ? (prev + 1) % media.length
        : (prev - 1 + media.length) % media.length
    );
  };

  const displayMedia = media.slice(0, 5);
  const remainingCount = media.length - 5;

  return (
    <>
      {/* Preview Layout - Main Image + 2x2 Grid */}
      <div className={`w-full ${className}`}>
        <div className="flex flex-col md:flex-row gap-3 w-full">
          {/* First Image - Large */}
          <div className="w-full md:w-3/5">
            <AspectRatio ratio={16 / 9}>
              <div
                className="relative cursor-pointer rounded-lg w-full h-full"
                onClick={() => openModal(0)}
              >
                <Image
                  src={media[0]}
                  alt="Main media"
                  fill
                  className="object-cover rounded-lg"
                />
              </div>
            </AspectRatio>
          </div>

          {/* 2x2 Grid for Images 2-5 */}
          <div className="w-full md:w-2/5">
            <div className="grid grid-cols-2 gap-3 h-full">
              {displayMedia.slice(1, 5).map((item, index) => {
                const actualIndex = index + 1;
                const isLast = actualIndex === 4 && remainingCount > 0;

                return (
                  <AspectRatio key={actualIndex} ratio={4 / 3}>
                    <div
                      className="relative cursor-pointer rounded-lg w-full h-full"
                      onClick={() => openModal(actualIndex)}
                    >
                      <Image
                        src={item}
                        alt={`Media ${actualIndex + 1}`}
                        fill
                        className="object-cover rounded-lg"
                      />
                      {isLast && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
                          <span className="text-white text-lg font-semibold">
                            +{remainingCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </AspectRatio>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-80 bg-black/90 flex flex-col">
          <div className="flex justify-between items-center p-4">
            <span className="text-white text-sm">
              {currentIndex + 1} / {media.length}
            </span>
            <button onClick={closeModal} className="text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative">
            <button
              onClick={() => navigate("prev")}
              className="absolute left-4 text-white z-10"
            >
              <ChevronLeft className="w-10 h-10" />
            </button>

            <Image
              src={media[currentIndex]}
              alt={`Media ${currentIndex + 1}`}
              width={800}
              height={600}
              className="max-h-[60vh] object-contain"
            />

            <button
              onClick={() => navigate("next")}
              className="absolute right-4 text-white z-10"
            >
              <ChevronRight className="w-10 h-10" />
            </button>
          </div>

          {/* Thumbnail Navigation */}
          {media.length > 1 && (
            <div className="p-4 flex justify-center bg-black/20">
              <div 
                className="flex gap-2 overflow-x-auto max-w-full px-4 pb-2"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none'
                }}
              >
                {media.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 ${
                      index === currentIndex
                        ? 'border-white opacity-100 shadow-lg'
                        : 'border-transparent opacity-60 hover:opacity-80 hover:border-white/50'
                    }`}
                    aria-label={`View image ${index + 1}`}
                  >
                    <Image
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <style jsx>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default DetailPageImageCarousel;
