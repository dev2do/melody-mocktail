"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { TbBuildingCommunity } from "react-icons/tb";
import { PiAirplaneTilt } from "react-icons/pi";
import { LuPartyPopper, LuPlus, LuSearch, LuClock } from "react-icons/lu";
import { MdOutlineGavel } from "react-icons/md";
import { RiEmotionSadLine } from "react-icons/ri";
import { HiOutlineSparkles } from "react-icons/hi";

// Generic Empty State Component
export const EmptyState = ({ 
  icon: Icon, 
  title, 
  description, 
  actionButton, 
  className = "" 
}) => {
  return (
    <div className={`w-full flex flex-col items-center justify-center py-16 px-4 ${className}`}>
      <div className="text-center max-w-md">
        <div className="mb-6">
          <Icon className="w-20 h-20 mx-auto text-gray-300" />
        </div>
        <h3 className="text-xl lg:text-2xl font-semibold text-gray-700 mb-3">
          {title}
        </h3>
        <p className="text-sm lg:text-base text-gray-500 mb-6 leading-relaxed">
          {description}
        </p>
        {actionButton && (
          <div className="flex justify-center">
            {actionButton}
          </div>
        )}
      </div>
    </div>
  );
};

// Housing Empty State
export const HousingEmptyState = ({ 
  type = "listings", 
  onCreateClick,
  filter = "All"
}) => {
  const getContent = () => {
    switch (type) {
      case "create":
        return {
          title: "Create Your First Property Listing",
          description: "Start earning by listing your property on MelodyMocktail. It's easy to get started!",
          actionButton: (
            <Button 
              onClick={onCreateClick}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
            >
              <LuPlus className="w-4 h-4 mr-2" />
              Create Listing
            </Button>
          )
        };
      case "search":
        return {
          title: "No Properties Found",
          description: "Try adjusting your search criteria or create a new listing to get started.",
          actionButton: (
            <Button 
              onClick={onCreateClick}
              variant="outline"
              className="border-[#EE436B] text-[#EE436B] hover:bg-[#EE436B]/10"
            >
              <LuSearch className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          )
        };
      default:
        return {
          title: filter === "All" ? "No Property Listings Yet" : `No ${filter} Properties`,
          description: filter === "All" 
            ? "You haven't created any property listings yet. Start by creating your first listing!"
            : `You don't have any ${filter.toLowerCase()} properties at the moment.`,
          actionButton: (
            <Button 
              onClick={onCreateClick}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
            >
              <LuPlus className="w-4 h-4 mr-2" />
              Create Property Listing
            </Button>
          )
        };
    }
  };

  const content = getContent();

  return (
    <EmptyState
      icon={TbBuildingCommunity}
      title={content.title}
      description={content.description}
      actionButton={content.actionButton}
    />
  );
};

// Travel Companion Empty State
export const TravelEmptyState = ({ 
  type = "listings", 
  onCreateClick,
  filter = "All"
}) => {
  const getContent = () => {
    switch (type) {
      case "create":
        return {
          title: "Find Your Travel Companion",
          description: "Connect with fellow travelers and share amazing journeys together. Post your travel plans now!",
          actionButton: (
            <Button 
              onClick={onCreateClick}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
            >
              <LuPlus className="w-4 h-4 mr-2" />
              Create Travel Post
            </Button>
          )
        };
      case "search":
        return {
          title: "No Travel Companions Found",
          description: "No one is traveling to your destination right now. Be the first to post your travel plans!",
          actionButton: (
            <Button 
              onClick={onCreateClick}
              variant="outline"
              className="border-[#EE436B] text-[#EE436B] hover:bg-[#EE436B]/10"
            >
              <PiAirplaneTilt className="w-4 h-4 mr-2" />
              Post Travel Plans
            </Button>
          )
        };
      default:
        return {
          title: filter === "All" ? "No Travel Posts Yet" : `No ${filter} Travel Posts`,
          description: filter === "All" 
            ? "You haven't posted any travel plans yet. Start by sharing your next adventure!"
            : `You don't have any ${filter.toLowerCase()} travel posts at the moment.`,
          actionButton: (
            <Button 
              onClick={onCreateClick}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
            >
              <LuPlus className="w-4 h-4 mr-2" />
              Create Travel Post
            </Button>
          )
        };
    }
  };

  const content = getContent();

  return (
    <EmptyState
      icon={PiAirplaneTilt}
      title={content.title}
      description={content.description}
      actionButton={content.actionButton}
    />
  );
};

// Legal Services Empty State
export const LegalEmptyState = ({ 
  type = "listings"
}) => {
  const getContent = () => {
    switch (type) {
      case "create":
        return {
          title: "Legal Services Coming Soon",
          description: "Our legal services platform is under development. Connect with legal experts for your property needs soon!",
          actionButton: null
        };
      case "search":
        return {
          title: "No Legal Services Available",
          description: "Legal services are not available in your area yet. We're working to expand our network!",
          actionButton: null
        };
      default:
        return {
          title: "Legal Services Coming Soon",
          description: "We're building a comprehensive legal services platform. Stay tuned for updates!",
          actionButton: null
        };
    }
  };

  const content = getContent();

  return (
    <EmptyState
      icon={MdOutlineGavel}
      title={content.title}
      description={content.description}
      actionButton={content.actionButton}
    />
  );
};

// Events Empty State
export const EventsEmptyState = ({ 
  type = "listings", 
  onCreateClick,
  filter = "All"
}) => {
  const getContent = () => {
    switch (type) {
      case "create":
        return {
          title: "Create Amazing Events",
          description: "Host memorable events and bring people together. Start planning your next event now!",
          actionButton: (
            <Button 
              onClick={onCreateClick}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
            >
              <LuPlus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          )
        };
      case "search":
        return {
          title: "No Events Found",
          description: "There are no events matching your criteria. Be the first to create an event!",
          actionButton: (
            <Button 
              onClick={onCreateClick}
              variant="outline"
              className="border-[#EE436B] text-[#EE436B] hover:bg-[#EE436B]/10"
            >
              <LuPartyPopper className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          )
        };
      default:
        return {
          title: filter === "All" ? "No Events Yet" : `No ${filter} Events`,
          description: filter === "All" 
            ? "You haven't created any events yet. Start by planning your first event!"
            : `You don't have any ${filter.toLowerCase()} events at the moment.`,
          actionButton: (
            <Button 
              onClick={onCreateClick}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
            >
              <LuPlus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          )
        };
    }
  };

  const content = getContent();

  return (
    <EmptyState
      icon={LuPartyPopper}
      title={content.title}
      description={content.description}
      actionButton={content.actionButton}
    />
  );
};

// Coming Soon Component
export const ComingSoonState = ({ 
  category = "Feature", 
  icon: Icon = HiOutlineSparkles,
  className = ""
}) => {
  const getContent = () => {
    switch (category) {
      case "Legal":
        return {
          title: "Legal Services Coming Soon",
          description: "We're building a comprehensive legal services platform to help you with property law, contracts, and legal consultations.",
          features: [
            "Property Legal Consultations",
            "Contract Review Services", 
            "Legal Document Preparation",
            "Expert Legal Advice"
          ]
        };
      case "Events":
        return {
          title: "Events Platform Coming Soon",
          description: "Create, discover, and join amazing events in your area. From property meetups to community gatherings.",
          features: [
            "Event Creation & Management",
            "Community Gatherings",
            "Property Meetups",
            "Networking Events"
          ]
        };
      default:
        return {
          title: `${category} Coming Soon`,
          description: "This feature is currently under development. We're working hard to bring you the best experience!",
          features: [
            "Enhanced User Experience",
            "Advanced Features",
            "Better Performance",
            "Mobile Optimization"
          ]
        };
    }
  };

  const content = getContent();

  return (
    <div className={`w-full flex flex-col items-center justify-center py-20 px-4 ${className}`}>
      <div className="text-center max-w-2xl">
        <div className="mb-8">
          <div className="relative">
            <Icon className="w-24 h-24 mx-auto text-[#EE436B] animate-pulse" />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-[#EE436B] to-[#FF6B8A] rounded-full flex items-center justify-center">
              <LuClock className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <h2 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-4">
          {content.title}
        </h2>
        
        <p className="text-base lg:text-lg text-gray-600 mb-8 leading-relaxed">
          {content.description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {content.features.map((feature, index) => (
            <div 
              key={index}
              className="flex items-center justify-center p-3 bg-gray-50 rounded-lg border border-gray-200"
            >
              <HiOutlineSparkles className="w-5 h-5 text-[#EE436B] mr-2" />
              <span className="text-sm font-medium text-gray-700">{feature}</span>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-[#EE436B]/10 to-[#FF6B8A]/10 rounded-lg p-6 border border-[#EE436B]/20">
          <p className="text-sm text-gray-600 mb-3">
            Want to be notified when this feature launches?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
            <Button 
              variant="outline"
              className="border-[#EE436B] text-[#EE436B] hover:bg-[#EE436B]/10"
            >
              <span className="mr-2">🔔</span>
              Notify Me
            </Button>
            <Button 
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white"
            >
              <span className="mr-2">💬</span>
              Send Feedback
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Smart Empty State that chooses the right component based on category
export const SmartEmptyState = ({ 
  category, 
  type = "listings", 
  onCreateClick,
  filter = "All"
}) => {
  switch (category) {
    case "Housing":
      return (
        <HousingEmptyState 
          type={type} 
          onCreateClick={onCreateClick} 
          filter={filter}
        />
      );
    case "Travel Companion":
      return (
        <TravelEmptyState 
          type={type} 
          onCreateClick={onCreateClick} 
          filter={filter}
        />
      );
    case "Legal":
      return (
        <LegalEmptyState 
          type={type} 
          onCreateClick={onCreateClick} 
          filter={filter}
        />
      );
    case "Events":
      return (
        <EventsEmptyState 
          type={type} 
          onCreateClick={onCreateClick} 
          filter={filter}
        />
      );
    default:
      return (
        <EmptyState
          icon={RiEmotionSadLine}
          title="No Data Available"
          description="There's nothing to show right now. Please check back later or try a different action."
          actionButton={
            onCreateClick && (
              <Button 
                onClick={onCreateClick}
                className="bg-[#EE436B] hover:bg-[#EE436B]/90 text-white px-6 py-2"
              >
                <LuPlus className="w-4 h-4 mr-2" />
                Create New
              </Button>
            )
          }
        />
      );
  }
};