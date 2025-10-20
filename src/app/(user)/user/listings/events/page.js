
"use client";

import { ComingSoonState } from "@/components/ui/empty-states";

const page = () => {
  return (<div className="w-full bg-white rounded-lg border border-[#E5E7EB] p-12 text-center">
    <ComingSoonState
      category={"Events"}
    />
  </div>)
}

export default page;
