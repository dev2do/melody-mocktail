import React from "react";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  TrendingUp,
  Eye,
  Users,
  Loader2,
  Heart,
  Copy,
  ExternalLink,
} from "lucide-react";
import { getFieldDisplayName, getStatusColor } from "@/utils/validationHelper";
import ShareContent from "@/components/share/share-content";

const StatsCard = ({
  postingDate,
  postingExpiry,
  socialMediaBoosts,
  boostDate,
  boostExpiry,
  viewCount = 0,
  interestedCount = 0,
  wishlistCount = 0,
  onExtendPosting,
  onExtendBoost,
  onEdit,
  isExtendingPosting = false,
  isExtendingBoost = false,
  isEditing = false,
  className = "",
  postStatus = "",
  activeUpdateRequest = null,
  shareableUrl = "",
  postTitle = "",
  postUrl = "",
  shareText = "",
}) => {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [copied, setCopied] = React.useState(false);

  const handleCopyClick = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 600); // reset after 600ms
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not Set";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };
  const capitalizeFirstLetter = (str) => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const getDaysUntilExpiry = (dateString) => {
    if (!dateString) return null;
    const expiryDate = new Date(dateString);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return "Expired";
    if (diffDays === 0) return "Expires today";
    if (diffDays === 1) return "Expires in 1 day";
    return `Expires in ${diffDays} days`;
  };

  const isPostExpired = postStatus === "expired";
  const isPostInactive = postStatus === "inactive";
  const isPostNotAvailable = postStatus === "not_available";

  const metricCards = [
    {
      label: "Post Views",
      value: viewCount.toLocaleString(),
      subLabel: "Total",
      Icon: Eye,
      accent: "text-green-600",
    },
    {
      label: "Interest",
      value: interestedCount,
      subLabel: interestedCount === 1 ? "User " : "Users",
      Icon: Users,
      accent: "text-purple-600",
    },
    {
      label: "Wishlist",
      value: wishlistCount.toLocaleString(),
      subLabel: wishlistCount === 1 ? "Save" : "Saves",
      Icon: Heart,
      accent: "text-rose-500",
    },
  ];

  const cardShell = " rounded-sm  border-1 transition-shadow";
  const tileBase =
    "rounded-sm bg-gray-50 px-3 py-2 text-sm text-gray-700 flex flex-col justify-start";
  const buttonBase =
    "h-9 px-3 text-xs font-semibold rounded-sm flex items-center justify-center gap-2 transition-colors duration-150";
  const extendButtonClasses = `${buttonBase} border-2 border-sky-500 text-sky-600 hover:bg-sky-50 bg-white`;
  const boostButtonClasses = `${buttonBase} border-2 border-amber-400 text-amber-600 hover:bg-amber-50 bg-white`;
  const editButtonClasses = `${buttonBase} border-2 border-slate-500 text-slate-600 hover:bg-slate-50`;

  const isSocialDisabled =
    isPostExpired || isPostInactive || isPostNotAvailable;

  return (
    <div className={`space-y-2.5 md:space-y-3 ${className}`}>
      {/* CTA Sections - View Post and Share */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
        {/* View Post Section */}
        <div className={`${cardShell} p-3 md:p-3`}>
          <div className="flex flex-col h-full space-y-2.5">
            <h3 className="text-sm md:text-base font-semibold text-gray-900">
              View Your Post
            </h3>
            <p className="text-xs md:text-sm text-gray-600 flex-grow">
              Click the button below to open and view your post in a new tab
            </p>
            <Button
              onClick={() =>
                window.open(postUrl || "https://example.com/post", "_blank")
              }
              className={`${buttonBase} w-full border-2 border-blue-500 text-blue-600 hover:bg-blue-50 bg-white mt-auto`}
              disabled={!postUrl}
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              View Post
            </Button>
          </div>
        </div>

        {/* Share Section */}
        <div className={`${cardShell} p-3 md:p-3`}>
          <div className="flex flex-col h-full space-y-2.5">
            <h3 className="text-sm md:text-base font-semibold text-gray-900">
              Share Your Post
            </h3>
            <div className="flex-grow">
              <ShareContent
                shareUrl={shareableUrl || postUrl || "https://example.com/post"}
                title={postTitle || "Check out this post!"}
                shareText={shareText}
                iconSize={32}
                showCopyButton={true}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Grouped performance metrics */}
      <div
        className={`${cardShell} p-3 md:p-3 ${
          isPostInactive || isPostNotAvailable ? "opacity-70" : ""
        }`}
      >
        <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2">
          Performance Snapshot
        </h3>
        <div className="grid grid-cols-3 gap-2 md:gap-2.5">
          {metricCards.map(({ label, value, subLabel, Icon, accent }) => (
            <div
              key={label}
              className="rounded-lg border border-gray-100 bg-gray-50/60 px-2 py-3 md:px-3 md:py-4 text-center "
            >
              <div className="text-base md:text-lg font-semibold text-gray-900 leading-none">
                {value}
              </div>
              <div className="text-[10px] md:text-xs uppercase tracking-wide text-gray-500 mt-1">
                {label}
              </div>
              <div className="text-[10px] text-gray-400 mt-0.5">{subLabel}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
        {/* Posting Date & Expiry Card */}
        <div
          className={`${cardShell} p-3 md:p-3 ${
            isPostInactive || isPostNotAvailable
              ? "opacity-60 cursor-not-allowed bg-gray-50"
              : ""
          }`}
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3
                  className={`text-sm md:text-base font-semibold ${
                    isPostInactive || isPostNotAvailable
                      ? "text-gray-500"
                      : "text-gray-900"
                  }`}
                >
                  Post
                </h3>
              </div>
              <Button
                onClick={onExtendPosting}
                size="sm"
                className={extendButtonClasses}
                disabled={
                  isExtendingPosting || isPostInactive || isPostNotAvailable
                }
                title={
                  isPostInactive
                    ? "Post is inactive - activate to extend"
                    : isPostNotAvailable
                    ? "Post is not available - activate to extend"
                    : ""
                }
              >
                {isExtendingPosting ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin text-sky-600" />
                ) : (
                  <Calendar className="w-3 h-3 mr-1 text-sky-600" />
                )}
                {isPostInactive || isPostNotAvailable ? "Disabled" : "Extend"}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-stretch">
              <div className={tileBase}>
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Posted On
                </p>
                <p className="mt-1 font-semibold text-gray-900">
                  {formatDate(postingDate)}
                </p>
              </div>
              <div className={tileBase}>
                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Expires On
                </p>
                <p className="mt-1 font-semibold text-gray-900">
                  {formatDate(postingExpiry)}
                </p>
                {postingExpiry && (
                  <p className="mt-1 text-xs font-medium text-blue-600">
                    {getDaysUntilExpiry(postingExpiry)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Boost Date & Expiry Card */}
        <div
          className={`${cardShell} p-3 md:p-3 flex flex-col gap-2.5 ${
            isPostExpired || isPostInactive || isPostNotAvailable
              ? "opacity-60 cursor-not-allowed bg-gray-50"
              : ""
          }`}
          aria-disabled={isPostExpired || isPostInactive || isPostNotAvailable}
          title={
            isPostExpired
              ? "Boost is disabled - post has expired"
              : isPostInactive
              ? "Boost is disabled - post is inactive"
              : isPostNotAvailable
              ? "Boost is disabled - post is not available"
              : ""
          }
        >
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3
                  className={`text-sm md:text-base font-semibold ${
                    isPostExpired || isPostInactive || isPostNotAvailable
                      ? "text-gray-500"
                      : "text-gray-900"
                  }`}
                >
                  Boost
                </h3>
              </div>
              <Button
                onClick={onExtendBoost}
                size="sm"
                className={boostButtonClasses}
                disabled={
                  isExtendingBoost ||
                  isPostExpired ||
                  isPostInactive ||
                  isPostNotAvailable
                }
                title={
                  isPostExpired
                    ? "Post has expired - extend first to boost"
                    : isPostInactive
                    ? "Post is inactive - activate first to boost"
                    : isPostNotAvailable
                    ? "Post is not available - activate first to boost"
                    : ""
                }
                aria-label={
                  isPostExpired
                    ? "Boost disabled - post has expired"
                    : isPostInactive
                    ? "Boost disabled - post is inactive"
                    : isPostNotAvailable
                    ? "Boost disabled - post is not available"
                    : "Boost post"
                }
              >
                {isExtendingBoost ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin text-amber-600" />
                ) : (
                  <TrendingUp className="w-3 h-3 mr-1 text-amber-600" />
                )}
                {isPostExpired
                  ? "Post Expired"
                  : isPostInactive || isPostNotAvailable
                  ? "Disabled"
                  : "Boost"}
              </Button>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-2 items-stretch ${
                isPostExpired || isPostInactive || isPostNotAvailable
                  ? "pointer-events-none"
                  : ""
              }`}
            >
              {boostExpiry ? (
                <>
                  <div
                    className={`${tileBase} ${
                      isPostExpired ? "opacity-75" : ""
                    }`}
                  >
                    <p className="text-xs uppercase tracking-wide text-gray-400">
                      Boosted On
                    </p>
                    <p
                      className={`mt-1 font-semibold ${
                        isPostExpired ? "text-gray-500" : "text-gray-900"
                      }`}
                    >
                      {formatDate(boostDate)}
                    </p>
                  </div>
                  <div
                    className={`${tileBase} ${
                      isPostExpired ? "opacity-75" : ""
                    }`}
                  >
                    <p className="text-xs uppercase tracking-wide text-gray-400">
                      Boost Ends
                    </p>
                    <p
                      className={`mt-1 font-semibold ${
                        isPostExpired ? "text-gray-500" : "text-gray-900"
                      }`}
                    >
                      {formatDate(boostExpiry)}
                    </p>
                    {boostExpiry && (
                      <p
                        className={`mt-1 text-xs font-medium ${
                          isPostExpired ? "text-gray-400" : "text-yellow-600"
                        }`}
                      >
                        {getDaysUntilExpiry(boostExpiry)}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div
                  className={`${tileBase} sm:col-span-2 ${
                    isPostExpired ? "opacity-75" : ""
                  }`}
                >
                  <p className="text-xs uppercase tracking-wide text-gray-400">
                    Why Boost?
                  </p>
                  <p
                    className={`mt-1 text-sm ${
                      isPostExpired ? "text-gray-500" : "text-gray-600"
                    }`}
                  >
                    {isPostExpired
                      ? "Post has expired. Extend your post first to enable boosting."
                      : "Boost your post to get 3x more visibility and appear at the top of search results."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Social Media Boost Section */}
      <div
        className={`${cardShell} p-3 md:p-3 ${
          isPostInactive || isPostNotAvailable
            ? "opacity-60 cursor-not-allowed bg-gray-50"
            : ""
        }`}
      >
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <h3
              className={`text-sm md:text-base font-semibold ${
                isPostInactive || isPostNotAvailable
                  ? "text-gray-500"
                  : "text-gray-900"
              }`}
            >
              Social Media Boost
            </h3>
            <Button
              onClick={onExtendBoost}
              size="sm"
              className={boostButtonClasses}
              disabled={isExtendingBoost || isSocialDisabled}
              title={
                isPostExpired
                  ? "Post has expired - extend first to boost"
                  : isPostInactive
                  ? "Post is inactive - activate first to boost"
                  : isPostNotAvailable
                  ? "Post is not available - activate first to boost"
                  : ""
              }
            >
              {isExtendingBoost ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin text-amber-600" />
              ) : (
                <TrendingUp className="w-3 h-3 mr-1 text-amber-600" />
              )}
              {isPostInactive || isPostNotAvailable ? "Disabled" : "Boost"}
            </Button>
          </div>
          {socialMediaBoosts && socialMediaBoosts.length > 0 ? (
            <>
              {/* Boost Selection Buttons */}
              <div className="flex gap-1 mb-2.5">
                {socialMediaBoosts.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedIndex(index)}
                    className={`px-4 py-2 text-xs font-medium rounded-lg  transition-colors duration-150 flex-shrink-0 ${
                      selectedIndex === index
                        ? "bg-blue-200 text-black cursor-pointer shadow-sm"
                        : "bg-gray-200 text-gray-700 cursor-pointer hover:bg-gray-300"
                    } ${
                      isSocialDisabled ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    disabled={isSocialDisabled}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              {/* Selected Boost Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-stretch">
                {(() => {
                  const selectedBoost = socialMediaBoosts[selectedIndex];
                  return (
                    <>
                      <div className={tileBase}>
                        <p className="text-xs uppercase tracking-wide text-gray-400">
                          Platform
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {capitalizeFirstLetter(selectedBoost.platform)}
                        </p>
                      </div>
                      <div className={tileBase}>
                        <p className="text-xs uppercase tracking-wide text-gray-400">
                          Boost Type
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {capitalizeFirstLetter(selectedBoost.boost_type)}
                        </p>
                      </div>
                      <div className={tileBase}>
                        <p className="text-xs uppercase tracking-wide text-gray-400">
                          Duration
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {selectedBoost.duration_value}{" "}
                          {selectedBoost.duration_unit}
                        </p>
                      </div>
                      <div className={tileBase}>
                        <p className="text-xs uppercase tracking-wide text-gray-400">
                          Post Url
                        </p>
                        <div className="mt-1 font-semibold text-gray-900 flex items-center w-full">
                          {/* Scrollable URL */}
                          <div className="w-[90%] overflow-x-auto whitespace-nowrap scrollbar-hide">
                            {selectedBoost.social_media_url}
                          </div>

                          {/* Copy icon */}
                          <div className="w-[10%] flex justify-end">
                            <Copy
                              size={16}
                              className={`cursor-pointer text-blue-600 transition-all duration-200 ${
                                copied
                                  ? "animate-ping-once text-blue-800"
                                  : "hover:text-blue-800"
                              }`}
                              onClick={() =>
                                handleCopyClick(selectedBoost.social_media_url)
                              }
                              title="Copy to clipboard"
                            />
                          </div>
                        </div>
                      </div>

                      {/* <div className={tileBase}>
                        <p className="text-xs uppercase tracking-wide text-gray-400">
                          Activated At
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {formatDate(selectedBoost.activated_at)}
                        </p>
                      </div> */}
                      <div className={tileBase}>
                        <p className="text-xs uppercase tracking-wide text-gray-400">
                          Expires On
                        </p>
                        <p className="mt-1 font-semibold text-gray-900">
                          {formatDate(selectedBoost.expires_at)}
                        </p>
                        {selectedBoost.expires_at && (
                          <p className="mt-1 text-xs font-medium text-blue-600">
                            {getDaysUntilExpiry(selectedBoost.expires_at)}
                          </p>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
              {/* Proof Screenshot */}
              <div
                className={`${tileBase} sm:col-span-2 ${
                  isSocialDisabled ? "opacity-60" : ""
                }`}
              >
                <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">
                  Proof Screenshot
                </p>
                {(() => {
                  const selectedBoost = socialMediaBoosts[selectedIndex];
                  const proofUrl = selectedBoost.proof?.url;
                  if (proofUrl) {
                    return (
                      <img
                        src={proofUrl}
                        alt="Proof screenshot"
                        className="w-[30%] h-32 object-cover rounded-sm border border-gray-200"
                      />
                    );
                  } else {
                    return (
                      <div className="w-[30%] h-32 bg-gray-100 rounded-sm border border-dashed border-gray-300 flex items-center justify-center">
                        <p className="text-sm text-gray-500">No image</p>
                      </div>
                    );
                  }
                })()}
              </div>
            </>
          ) : (
            <div
              className={`${tileBase} sm:col-span-2 ${
                isSocialDisabled ? "opacity-60" : ""
              }`}
            >
              <p className="text-xs uppercase tracking-wide text-gray-400">
                Why Boost?
              </p>
              <p className="mt-1 text-sm text-gray-600">
                {isPostInactive || isPostNotAvailable
                  ? "Activate your post first to share on social media"
                  : "Share your post on social media to increase visibility"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Section */}
      {console.log("activeUpdateRequest", activeUpdateRequest)}
      {activeUpdateRequest && (
        <div className={`${cardShell} p-3 md:p-3`}>
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm md:text-base font-semibold text-gray-900">
                Update Request
              </h3>
              {activeUpdateRequest && (
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(
                    activeUpdateRequest.status
                  )}`}
                >
                  {activeUpdateRequest.status
                    .replace("_", " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                </span>
              )}
            </div>
            <div className={tileBase}>
              {activeUpdateRequest &&
              activeUpdateRequest.updated_fields?.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 items-center">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                      Updated Fields:
                    </p>
                    {activeUpdateRequest.updated_fields.map((field) => (
                      <span
                        key={field}
                        className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded border border-blue-200"
                      >
                        {getFieldDisplayName(field)}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-600">
                  Make changes to your post
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
