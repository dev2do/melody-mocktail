import React from "react";
import { ChevronRight, ChevronLeft } from 'lucide-react';

const Pagination = ({ totalItems, itemsPerPage, currentPage, onPageChange }) => {
  // Calculate total pages
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Do not render pagination if there’s only one or zero pages
  if (totalPages <= 1) return null;

  // Generate array of page numbers
  const getPageNumbers = () => {
    const pageNumbers = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      pageNumbers.push(1);

      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      if (startPage > 2) {
        pageNumbers.push("...");
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      if (endPage < totalPages - 1) {
        pageNumbers.push("...");
      }

      pageNumbers.push(totalPages);
    }

    return pageNumbers;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="flex items-center justify-center mt-2 mb-2 p-4">
        <div className="flex items-center space-x-2">
          {/* Previous Button */}
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`px-2 py-2 text-lg font-medium rounded-lg ${
              currentPage === 1
                ? "text-gray-400 cursor-not-allowed"
                : "bg-white hover:bg-gray-50 text-[#EE436B] cursor-pointer"
            }`}
          >
            <ChevronLeft size={20} />
          </button>

          {/* Page Numbers */}
          {pageNumbers.map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === "number" && onPageChange(page)}
              disabled={typeof page !== "number"}
              className={`w-6 h-6 text-lg font-medium flex items-center justify-center rounded-sm ${
                typeof page !== "number"
                  ? "bg-white text-gray-400 cursor-default"
                  : page === currentPage
                  ? "bg-[#EE436B] text-white cursor-pointer border-[#EE436B]"
                  : "bg-white hover:border-[#EE436B] cursor-pointer hover:text-[#EE436B]"
              }`}
            >
              {page}
            </button>
          ))}

          {/* Next Button */}
          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`px-2 py-2 text-lg font-medium rounded-lg ${
              currentPage === totalPages
                ? "text-gray-400 cursor-not-allowed"
                : "bg-white hover:bg-gray-50 text-[#EE436B] cursor-pointer"
            }`}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
