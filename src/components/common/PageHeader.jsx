"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Plus, Zap, Clock, FileText } from 'lucide-react';
import { InlineSpinner } from "@/components/ui/themed-loaders";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const PageHeader = ({ 
  breadcrumbs = [], 
  showStats = false, 
  statsData = null,
  statsLoading = false,
  showCreateButton = false,
  onCreateClick = null,
}) => {
  const router = useRouter();

  const BreadcrumbItem = ({ item, isLast }) => (
    <div className="flex items-center">
      {item.href && !isLast ? (
        <button
          onClick={() => router.push(item.href)}
          className="text-gray-600 hover:text-gray-800 font-medium transition-colors"
        >
          {item.label}
        </button>
      ) : (
        <span className={isLast ? "text-gray-900 font-semibold" : "text-gray-600 font-medium"}>
          {item.label}
        </span>
      )}
      {!isLast && <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />}
    </div>
  );

  const StatCard = ({ icon: Icon, label, value, loading, iconColor, bgColor, tooltip }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 hover:bg-gray-50 transition-all duration-200 cursor-default">
          <Icon size={16} className={iconColor} />
          <span className="text-sm font-semibold text-gray-900">
            {loading ? <InlineSpinner size="xs" /> : value}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p>{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  );

  return (
    <div className="mb-3">
      {/* Single Row: Breadcrumbs on left, Stats and Button on right */}
      <div className="flex items-center justify-between">
        {/* Left Side - Breadcrumbs */}
        <nav className="flex items-center text-sm">
          {breadcrumbs.map((breadcrumb, index) => (
            <BreadcrumbItem 
              key={breadcrumb.key || index} 
              item={breadcrumb} 
              isLast={index === breadcrumbs.length - 1} 
            />
          ))}
        </nav>

        {/* Right Side - Stats and Create Button */}
        {(showStats || showCreateButton) && (
          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Stats Section */}
            {showStats && statsData && (
              <TooltipProvider>
                <div className="flex items-center gap-2">
                  <StatCard
                    icon={FileText}
                    value={statsData.post?.total || 0}
                    loading={statsLoading}
                    iconColor="text-blue-600"
                    tooltip="Posts"
                  />
                  <StatCard
                    icon={Zap}
                    value={statsData.boost?.total || 0}
                    loading={statsLoading}
                    iconColor="text-green-600"
                    tooltip="Boosts"
                  />
                </div>
              </TooltipProvider>
            )}

            {/* Create Button */}
            {showCreateButton && onCreateClick && (
              <button
                onClick={onCreateClick}
                className="hidden sm:flex bg-[#FF4F6E] cursor-pointer text-white px-3 sm:px-4 py-2 rounded-full font-medium items-center gap-1 hover:bg-[#FF3355] transition-all duration-200"
              >
                <Plus className="w-5 h-5" />
                {/* {createButtonText} */}New
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;