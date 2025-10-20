'use client'

import React from 'react'
import { Button } from "@/components/ui/button"

const PostStatusExtension = ({ status, onExtend }) => {
  // Only render when status is expired
  if (status !== 'expired') {
    return null
  }

  return (
    <div className="w-full bg-white rounded-lg border border-gray-200 shadow-sm p-4 mb-4">
      <div className="flex flex-col space-y-3">
        {/* Header */}
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
          <h3 className="text-sm font-medium text-gray-900">Post Status</h3>
        </div>
        
        {/* Status Message */}
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm text-orange-800">
                <span className="font-medium">Your post has expired.</span> Extend your post to keep it active and continue receiving applications.
              </p>
            </div>
          </div>
        </div>
        
        {/* Action Button */}
        <div className="flex justify-end">
          <Button 
            onClick={onExtend}
            className="bg-[#ff4f6e] hover:bg-[#e43d5a] text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
          >
            Extend Post
          </Button>
        </div>
      </div>
    </div>
  )
}

export default PostStatusExtension