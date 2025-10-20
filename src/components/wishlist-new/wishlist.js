"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import ConfirmationDialog from "@/components/dialogs/confirmation-dialog";
import { wishlistService } from "@/api/services/wishlist";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useAuth2Store } from "@/store/useAuth2Store";

export default function WishlistComponent({
  id,
  itemType = "property_id",
  isWishlisted: propIsWishlisted = false,
  onSuccess = () => {},
  // title = 'item',
  className = "",
  size = "small",
  disabled = false,
  postOwnerId = null,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    itemId: null,
    itemType: null,
  });

  const { isAuthenticated, openAuthPopup, fetchDashboardStats, user } =
    useAuth2Store(); // 👈 Added fetchDashboardStats here
  const {
    isWishlisted: isWishlistedStore,
    addIdToWishlist,
    removeIdFromWishlist,
  } = useWishlistStore();
  console.log("user", user);

  // Use store state if available, fallback to prop
  const isWishlisted = isAuthenticated
    ? isWishlistedStore(id)
    : propIsWishlisted;

  const handleWishlistClick = async (e) => {
    e?.stopPropagation?.();

    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }

    if (disabled || !id) return;

    // Check if user is trying to wishlist their own post
    if (postOwnerId && user?.id && user.id === postOwnerId) {
      toast.info("You cannot wishlist your own post");
      return;
    }

    if (isWishlisted) {
      // Show confirmation dialog for removal
      setConfirmDialog({
        isOpen: true,
        itemId: id,
        itemType: itemType,
      });
    } else {
      // Add to wishlist directly
      await handleAddToWishlist();
    }
  };

  const handleAddToWishlist = async () => {
    try {
      setIsLoading(true);
      const result = await wishlistService.addToWishlist(id, itemType);
      if (result.status == "success") {
        const newState = result.status == "success";
        toast.success(
          newState ? "Added to wishlist!" : "Removed from wishlist"
        );
        addIdToWishlist(id, itemType);
        onSuccess(newState);

        // 👈 NEW: Refetch dashboard stats to update wishlist count (with small delay for server sync)
        setTimeout(() => {
          fetchDashboardStats().catch((err) => {
            console.error("Failed to refetch dashboard stats after add:", err);
            // Don't block UI on refetch error—count will update on next open/refresh
          });
        }, 100);
      }
    } catch (err) {
      toast.error(err.message || "Failed to add to wishlist");
      console.error("Error adding to wishlist:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const confirmRemoveFromWishlist = async () => {
    try {
      setIsLoading(true);
      const result = await wishlistService.removeFromWishlist(id, itemType);
      if (result) {
        removeIdFromWishlist(id, itemType);
        toast.success("Removed from wishlist");
        onSuccess(false);

        // 👈 NEW: Refetch dashboard stats to update wishlist count (with small delay for server sync)
        setTimeout(() => {
          fetchDashboardStats().catch((err) => {
            console.error(
              "Failed to refetch dashboard stats after remove:",
              err
            );
            // Don't block UI on refetch error—count will update on next open/refresh
          });
        }, 100);
      }
      closeConfirmDialog();
    } catch (err) {
      toast.error(err.message || "Failed to remove from wishlist");
      console.error("Error removing from wishlist:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const closeConfirmDialog = () => {
    setConfirmDialog({
      isOpen: false,
      itemId: null,
      itemType: null,
    });
  };

  const getHeartSize = () => {
    switch (size) {
      case "large":
        return "h-5 w-5";
      case "medium":
        return "h-4 w-4";
      case "small":
      default:
        return "h-[0.625rem] w-[0.625rem]";
    }
  };

  const getButtonSize = () => {
    switch (size) {
      case "large":
        return "size-10 p-2";
      case "medium":
        return "size-8 p-1.5";
      case "small":
      default:
        return "size-[1.25rem] p-[0.1875rem]";
    }
  };

  const getSpinnerSize = () => {
    switch (size) {
      case "large":
        return "w-5 h-5";
      case "medium":
        return "w-4 h-4";
      case "small":
      default:
        return "w-[0.625rem] h-[0.625rem]";
    }
  };

  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className={`bg-white/90 hover:bg-white border cursor-pointer ${getButtonSize()} ${className}`}
        onClick={handleWishlistClick}
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <div
            className={`border border-gray-400 border-t-[#EE436B] rounded-full animate-spin ${getSpinnerSize()}`}
          />
        ) : (
          <Heart
            className={getHeartSize()}
            color={isWishlisted ? "#ef4444" : "#000"}
            fill={isWishlisted ? "#ef4444" : "none"}
          />
        )}
        <span className="sr-only">
          {isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        </span>
      </Button>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirmDialog}
        onConfirm={confirmRemoveFromWishlist}
        title="Remove from Wishlist?"
        message={`Are you sure you want to remove  from your wishlist? `}
        confirmText="Remove"
        cancelText="Cancel"
        confirmVariant="destructive"
        icon={Heart}
        isLoading={isLoading}
      />
    </>
  );
}
