"use client";
import { ComingSoonState } from "@/components/ui/empty-states";

const WishlistLegalPage = () => {
  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-center min-h-[400px] w-full">
        <div className="w-full bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
          <ComingSoonState category="Legal" />
        </div>
      </div>
    </div>
  );
};

export default WishlistLegalPage;