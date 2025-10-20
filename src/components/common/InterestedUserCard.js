import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Loader2,
  Users,
  ChevronDown,
  ChevronUp,
  Star,
  User,
  Check,
  X,
  MessageCircle,
  Eye,
  Briefcase,
  MapPin,
  Globe,
} from "lucide-react";

const InterestedUsersCard = ({
  title = "My Post",
  interestedUsers = [],
  onUserAction = null, // Callback for accept/reject actions
  type = "rental", // 'rental', 'seeking', 'companion'
  showActions = true, // Whether to show accept/reject buttons
}) => {
  const router = useRouter();
  const [expandedUser, setExpandedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [showAllResponses, setShowAllResponses] = useState(new Set());
  const hasInterestedUsers = interestedUsers.length > 0;

  return (
    <div className="w-full border-gray border-1 h-auto lg:h-[400px] rounded-sm  bg-white  flex flex-col">
      {/* Header */}
      <CardHeader className={`rounded-t-sm py-3 px-4 flex-shrink-0`}>
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-base md:text-lg truncate mr-2">
            {title}
          </h3>
          {hasInterestedUsers && (
            <Button
              onClick={() => router.push("/user/chat")}
              size="sm"
              variant="outline"
              className="border-[#EE436B] text-[#EE436B] hover:bg-[#EE436B] hover:text-white cursor-pointer font-medium transition-colors px-2 md:px-4 py-2 h-8 md:h-9 text-xs md:text-sm flex items-center gap-1"
            >
              <MessageCircle className="w-3 h-3 md:w-4 md:h-4" />
              Chat
            </Button>
          )}
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="p-1 space-y-3 flex-1 overflow-hidden flex flex-col">
        {/* Interested Users Section */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Users List or Empty State */}
          {hasInterestedUsers ? (
            <div className="space-y-2 flex-1 overflow-y-auto px-1">
              {interestedUsers.map((user, index) => (
                <div
                  key={user.id || index}
                  className="rounded-lg transition-all duration-200 bg-gray-50 hover:bg-white"
                >
                  {/* User Header - Always Visible */}
                  <div
                    className="flex items-center gap-3 p-3 cursor-pointer  "
                    onClick={() =>
                      setExpandedUser(expandedUser === user.id ? null : user.id)
                    }
                  >
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {typeof user === "string"
                          ? user.charAt(0)
                          : user.name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("") || "U"}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {typeof user === "string" ? user : user.name}
                        </p>
                        {user.verification_status === "verified" && (
                          <Badge
                            variant="outline"
                            className="text-green-600 border-green-200 text-xs"
                          >
                            ✓
                          </Badge>
                        )}
                        {user.owner_response === "pending" && (
                          <Badge
                            variant="outline"
                            className="text-orange-600 border-orange-200 text-xs"
                          >
                            Pending
                          </Badge>
                        )}
                        {user.owner_response === "accepted" && (
                          <Badge
                            variant="outline"
                            className="text-green-600 border-green-200 text-xs"
                          >
                            Accepted
                          </Badge>
                        )}
                        {user.owner_response === "rejected" && (
                          <Badge
                            variant="outline"
                            className="text-red-600 border-red-200 text-xs"
                          >
                            Rejected
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate">
                        {type === "seeking"
                          ? "Property suggestion"
                          : type === "companion"
                          ? "Travel companion"
                          : "Rental request"}{" "}
                        •
                        {user.interested_date
                          ? new Date(user.interested_date).toLocaleDateString()
                          : "Recently"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {user.rating && (
                        <div className="flex items-center text-xs text-gray-500">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 mr-1" />
                          {user.rating}
                        </div>
                      )}
                      {expandedUser === user.id ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {/* Expanded User Details */}
                  {expandedUser === user.id && (
                    <div className="px-3 pb-3 space-y-3 border-t bg-white max-w-full overflow-hidden max-h-64 overflow-y-auto">
                      {/* User Details - Only show if not companion type or no companion_sender_details */}
                      {!(
                        type === "companion" && user.companion_sender_details
                      ) && (
                        <div className="pt-3">
                          <div className="grid grid-cols-1 gap-2 text-xs">
                            {user.occupation && (
                              <div className="flex items-center gap-2">
                                <User className="w-3 h-3 text-gray-400" />
                                <span className="text-gray-600">
                                  Occupation:
                                </span>
                                <span className="font-medium">
                                  {user.occupation}
                                </span>
                              </div>
                            )}
                            {user.email && user.email !== "Coming soon" && (
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">Email:</span>
                                <span className="font-medium">
                                  {user.email}
                                </span>
                              </div>
                            )}
                            {user.phone && user.phone !== "Coming soon" && (
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">Phone:</span>
                                <span className="font-medium">
                                  {user.phone}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Companion Sender Details - For Travel Companion Type */}
                      {type === "companion" &&
                        user.companion_sender_details && (
                          <div className="pt-3 pb-2">
                            <p className="text-xs font-medium text-blue-700 mb-3">
                              Companion Details:
                            </p>
                            <div className="grid grid-cols-1 gap-2 text-xs">
                              {user.companion_sender_details.age && (
                                <div className="flex items-center gap-2">
                                  <User className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-600">Age:</span>
                                  <span className="font-medium">
                                    {user.companion_sender_details.age} years
                                  </span>
                                </div>
                              )}
                              {user.companion_sender_details.gender && (
                                <div className="flex items-center gap-2">
                                  <User className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-600">Gender:</span>
                                  <span className="font-medium capitalize">
                                    {user.companion_sender_details.gender || ""}
                                  </span>
                                </div>
                              )}
                              {user.companion_sender_details.user_type && (
                                <div className="flex items-center gap-2">
                                  <Briefcase className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-600">
                                    User Type:
                                  </span>
                                  <span className="font-medium capitalize">
                                    {user.companion_sender_details.user_type ===
                                    "working_professional"
                                      ? "Working Professional"
                                      : user.companion_sender_details.user_type}
                                  </span>
                                </div>
                              )}
                              {user.companion_sender_details.city && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3 text-gray-400" />
                                  <span className="text-gray-600">City:</span>
                                  <span className="font-medium">
                                    {user.companion_sender_details.city}
                                  </span>
                                </div>
                              )}
                              {user.companion_sender_details.languages_known &&
                                user.companion_sender_details.languages_known
                                  .length > 0 && (
                                  <div className="flex items-start gap-2">
                                    <Globe className="w-3 h-3 text-gray-400 mt-0.5" />
                                    <span className="text-gray-600">
                                      Languages:
                                    </span>
                                    <div className="flex flex-wrap gap-1 flex-1">
                                      {user.companion_sender_details.languages_known.map(
                                        (lang, idx) => (
                                          <Badge
                                            key={idx}
                                            variant="outline"
                                            className="text-blue-600 border-blue-200 text-xs capitalize"
                                          >
                                            {lang === "no_preference"
                                              ? "No Preference"
                                              : lang}
                                          </Badge>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                        )}

                      {/* Property Suggestions for Seeking Posts */}
                      {type === "seeking" &&
                        user.property_suggestions &&
                        user.property_suggestions.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-blue-700">
                              Property Suggestions:
                            </p>
                            {user.property_suggestions.map(
                              (suggestion, idx) => (
                                <div
                                  key={idx}
                                  className="bg-white p-2 rounded border border-blue-200"
                                >
                                  <p className="text-xs font-medium text-blue-900">
                                    {suggestion.title}
                                  </p>
                                  {/* <p className="text-xs text-blue-600">
                                    ID: {suggestion.property_id}
                                  </p> */}
                                  <p className="text-xs text-gray-500 mb-2">
                                    {new Date(
                                      suggestion.time
                                    ).toLocaleDateString()}
                                  </p>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      window.open(
                                        `/rentals/posting/${suggestion.property_id}`,
                                        "_blank"
                                      )
                                    }
                                    className="w-full h-7 text-xs border-blue-300 text-blue-600 hover:bg-blue-50"
                                  >
                                    <Eye className="w-3 h-3 mr-1" />
                                    View Details
                                  </Button>
                                </div>
                              )
                            )}
                          </div>
                        )}

                      {/* Rental Application Responses */}
                      {(type === "rental" || type === "companion") &&
                        user.responses &&
                        user.responses.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-gray-700">
                              {type === "companion"
                                ? "Application Details:"
                                : "Rental Application:"}
                            </p>
                            {(showAllResponses.has(user.id)
                              ? user.responses
                              : user.responses.slice(0, 3)
                            ).map((response, idx) => (
                              <div
                                key={idx}
                                className="bg-white p-2 rounded border"
                              >
                                <p className="text-xs text-gray-600 mb-1">
                                  {response.question}
                                </p>
                                <p className="text-xs font-medium text-gray-900">
                                  → {response.answer}
                                </p>
                              </div>
                            ))}
                            {user.responses.length > 3 &&
                              !showAllResponses.has(user.id) && (
                                <button
                                  className="text-xs text-blue-600 hover:text-blue-800 underline cursor-pointer"
                                  onClick={() => {
                                    const newSet = new Set(showAllResponses);
                                    newSet.add(user.id);
                                    setShowAllResponses(newSet);
                                  }}
                                >
                                  +{user.responses.length - 3} more responses
                                </button>
                              )}
                            {user.responses.length > 3 &&
                              showAllResponses.has(user.id) && (
                                <button
                                  className="text-xs text-blue-600 hover:text-blue-800 underline cursor-pointer"
                                  onClick={() => {
                                    const newSet = new Set(showAllResponses);
                                    newSet.delete(user.id);
                                    setShowAllResponses(newSet);
                                  }}
                                >
                                  Show less
                                </button>
                              )}
                          </div>
                        )}

                      {/* Accept/Reject Actions */}
                      {showActions &&
                        onUserAction &&
                        (user.owner_response === "pending" ||
                          user.owner_response === "initiated") && (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3">
                            <Button
                              size="sm"
                              onClick={async () => {
                                setActionLoading(user.id + "_reject");
                                try {
                                  await onUserAction(user.id, "reject");
                                } finally {
                                  setActionLoading(null);
                                }
                              }}
                              disabled={actionLoading === user.id + "_reject"}
                              variant="outline"
                              className="flex-1 sm:flex-none border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400 text-xs h-9 px-4 shadow-sm transition-all"
                            >
                              {actionLoading === user.id + "_reject" ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <X className="w-4 h-4 mr-1.5" />
                              )}
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              onClick={async () => {
                                setActionLoading(user.id + "_accept");
                                try {
                                  await onUserAction(user.id, "accept");
                                } finally {
                                  setActionLoading(null);
                                }
                              }}
                              disabled={actionLoading === user.id + "_accept"}
                              className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white text-xs h-9 px-4 shadow-sm transition-all"
                            >
                              {actionLoading === user.id + "_accept" ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Check className="w-4 h-4 mr-1.5" />
                              )}
                              Accept
                            </Button>
                          </div>
                        )}

                      {/* Response Status for non-pending requests */}
                      {user.owner_response === "accepted" && (
                        <div className="bg-green-50 border border-green-200 rounded p-2 mt-2">
                          <span className="text-xs font-medium text-green-800">
                            ✅ Request Accepted
                          </span>
                        </div>
                      )}

                      {user.owner_response === "rejected" && (
                        <div className="bg-red-50 border border-red-200 rounded p-2 mt-2">
                          <span className="text-xs font-medium text-red-800">
                            ❌ Request Rejected
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 md:py-8">
              <Users className="w-12 h-12 md:w-16 md:h-16 text-gray-300 mx-auto mb-3 md:mb-4" />
              <h5 className="font-medium text-gray-900 mb-2 text-sm md:text-base">
                {type === "seeking"
                  ? "No property suggestions yet"
                  : type === "companion"
                  ? "No interested companions yet"
                  : "No interested users yet"}
              </h5>
              <p className="text-xs md:text-sm text-gray-500 mb-3 md:mb-4 px-2">
                {type === "seeking"
                  ? "Property owners will suggest properties for your request here."
                  : type === "companion"
                  ? "Travel companions interested in your trip will appear here."
                  : "Boost your post to get more visibility and attract interested users"}
              </p>
              {/* <Button
                onClick={onBoostPost}
                size="default"
                className={`bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-amber-900 font-medium px-4 md:px-6 py-2 text-xs md:text-sm shadow-lg ${
                  boostDisabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={isLoading || boostDisabled}
                title={boostDisabled ? boostDisabledReason : ""}
              >
                {isLoading ? (
                  <Loader2 className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 animate-spin text-amber-900" />
                ) : (
                  <TrendingUp className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 text-amber-900" />
                )}
                Boost Post
              </Button> */}
            </div>
          )}
        </div>
      </CardContent>
    </div>
  );
};
export default InterestedUsersCard;
