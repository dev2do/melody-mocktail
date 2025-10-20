import React from "react";

const FormOverlay = ({ 
  overlayMessage = "", 
  overlaySubMessage = "",
  showOverlay = false,
  children 
}) => {
  return (
    <div className="relative">
      {children}
      {showOverlay && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
          <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-center shadow-sm">
            <p className="text-sm font-medium text-gray-900">
              {overlayMessage}
            </p>
            {overlaySubMessage && (
              <p className="mt-1 text-xs text-gray-600">
                {overlaySubMessage}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FormOverlay;