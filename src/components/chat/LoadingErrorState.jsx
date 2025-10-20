import React from "react";

/**
 * Generic loading and error state components for chat
 * @param {boolean} loading - Whether to show loading state
 * @param {string} error - Error message to display
 * @returns Loading or error state, or null if neither
 */
export function LoadingErrorState({ loading, error }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return null;
}
