import React from "react";
import { Badge } from "@/components/ui/badge";

/**
 * Section header with count badge for accordion sections
 * @param {string} title - Section title text
 * @param {number} count - Count to display in badge
 * @param {string} badgeColor - Background color class for badge (e.g., "bg-orange-500")
 */
export function ChatSectionHeader({ title, count, badgeColor = "bg-blue-500" }) {
  return (
    <div className="flex items-center gap-2 flex-shrink-0 pl-2">
      <span className="text-md font-medium text-gray-700">{title}</span>
      <Badge
        size="small"
        className={`h-5 min-w-5 rounded-full px-1 font-mono tabular-nums ${badgeColor}`}
      >
        {count}
      </Badge>
    </div>
  );
}
