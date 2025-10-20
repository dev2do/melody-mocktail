"use client";
import React, { useState } from "react";
import { TbX, TbHome, TbUsers } from "react-icons/tb";
import PostCreationDialog from "@/components/dialogs/PostCreationDialog";

const PostCreationModal = ({ isOpen, onClose }) => {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  if (!isOpen && !showCategoryDialog) return null;

  const handleOptionClick = (type) => {
    const categoryMap = {
      "housing": "Housing",
      "travel": "Travel Companion"
    };
    
    setSelectedCategory(categoryMap[type]);
    setShowCategoryDialog(true);
    // Don't close the main modal yet - wait for creation dialog to complete
  };

  const handleCreationDialogClose = () => {
    setShowCategoryDialog(false);
    setSelectedCategory(null);
    onClose(); // Close the main modal when creation dialog closes
  };

  return (
    <>
      {/* Category Selection Modal */}
      {isOpen && !showCategoryDialog && (
        <div className="fixed inset-0 z-40 flex items-end justify-center md:hidden" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="w-full bg-white rounded-t-2xl p-6 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Create Post</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <TbX size={24} className="text-gray-600" />
              </button>
            </div>

            {/* Options */}
            <div className="space-y-4">
              {/* Housing Option */}
              <button
                onClick={() => handleOptionClick("housing")}
                className="w-full p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#EE436B] hover:bg-pink-50 transition-all duration-200 flex items-center space-x-4"
              >
                <div className="w-12 h-12 bg-[#EE436B]/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <TbHome size={24} className="text-[#EE436B]" style={{ display: 'block' }} />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-800">Housing</h3>
                  <p className="text-sm text-gray-600">
                    Post your property for rent or find accommodation
                  </p>
                </div>
              </button>

              {/* Travel Companion Option */}
              <button
                onClick={() => handleOptionClick("travel")}
                className="w-full p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#EE436B] hover:bg-pink-50 transition-all duration-200 flex items-center space-x-4"
              >
                <div className="w-12 h-12 bg-[#EE436B]/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <TbUsers size={24} className="text-[#EE436B]" style={{ display: 'block' }} />
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-gray-800">Travel Companion</h3>
                  <p className="text-sm text-gray-600">
                    Find travel buddies or offer to accompany others
                  </p>
                </div>
              </button>
            </div>

            {/* Cancel Button */}
            <button
              onClick={onClose}
              className="w-full mt-6 p-3 bg-gray-100 hover:bg-gray-200 rounded-xl text-gray-700 font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Post Creation Dialog */}
      <PostCreationDialog 
        isOpen={showCategoryDialog}
        onClose={handleCreationDialogClose}
        category={selectedCategory}
        defaultPostType="rental"
      />
    </>
  );
};

export default PostCreationModal;